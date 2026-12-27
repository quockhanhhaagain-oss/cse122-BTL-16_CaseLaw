"""Kiểm tra tĩnh cấu trúc trang và các liên kết dữ liệu, dùng Python chuẩn."""
import json
import re
import subprocess
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
PAGES = {
    '': 'index visitor-tree-preview visitor-law-overview login register forgot-password 403 404',
    'student': 'student-dashboard student-decision-tree student-contract-case student-quiz student-exercise',
    'teacher': 'teacher-dashboard teacher-case-manage teacher-topic-manage teacher-exercise-build teacher-analysis',
    'admin': 'admin-dashboard admin-user admin-config',
    'student,teacher,admin': 'profile settings notifications',
}


class Page(HTMLParser):
    def __init__(self, name):
        super().__init__()
        self.scripts = []
        self.ids = []
        self.body = {}
        self.feed((ROOT / (name + '.html')).read_text(encoding='utf-8'))
        self.close()

    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        if tag == 'body':
            self.body = attributes
        if 'id' in attributes:
            self.ids.append(attributes['id'])
        if tag == 'script' and 'src' in attributes:
            self.scripts.append(attributes['src'])
        for key in ('src', 'href'):
            link = urlsplit(attributes.get(key, ''))
            if link.path and not link.scheme and not link.netloc:
                assert (ROOT / link.path).is_file(), link.path


def check_pages():
    names = {name for group in PAGES.values() for name in group.split()}
    assert names == {path.stem for path in ROOT.glob('*.html')}, 'Danh sách trang không khớp'
    for roles, group in PAGES.items():
        for name in group.split():
            page = Page(name)
            assert 'pageRoot' in page.ids and len(set(page.ids)) == len(page.ids), name
            assert page.body['data-auth'] == ('required' if roles else 'public'), name
            assert page.body.get('data-role', '') == roles, name
            assert page.scripts[:4] == ['js/theme.js', 'js/seed-fallback.js', 'js/api.js', 'js/ui.js'], name
            assert page.scripts[-1] == 'js/app.js', name
            handler = "CL.registerPage('" + page.body['data-page'] + "'"
            assert any(handler in (ROOT / f).read_text(encoding='utf-8') for f in page.scripts[4:-1]), name
    for path in ROOT.glob('js/*.js'):
        for file in re.findall(r'''["'`](\w[\w-]*\.html)\b''', path.read_text(encoding='utf-8')):
            assert (ROOT / file).is_file(), (path.name, file)
    print(f'OK: {len(names)} trang và các tệp liên kết')


def by_id(rows):
    result = {row['id']: row for row in rows}
    assert len(result) == len(rows), 'Trùng ID'
    return result


def check_data():
    data = json.loads((ROOT / 'db.json').read_text(encoding='utf-8'))
    tables = {k: by_id(v) for k, v in data.items() if isinstance(v, list)}
    users, topics, cases = tables['users'], tables['topics'], tables['cases']
    branches, rules = tables['lawBranches'], tables['rules']
    assert len({u['email'].strip().lower() for u in users.values()}) == len(users)
    assert any(u['role'] == 'admin' and u['status'] == 'active' for u in users.values())
    for branch in branches.values():
        assert branch['kind'] == 'root' or branch['parentId'] in branches, branch['id']
    for rule in rules.values():
        assert branches[rule['branchId']]['kind'] == 'branch', rule['id']
    for topic in topics.values():
        assert set(topic['ruleIds']) <= rules.keys(), topic['id']
    for case in cases.values():
        assert case['topicId'] in topics and case['branchId'] in branches and case['clauses']
        for clause in by_id(case['clauses']).values():
            assert clause.get('ruleId') is None or clause['ruleId'] in rules, clause['id']
            assert set(clause.get('extraRuleIds', [])) <= rules.keys(), clause['id']
            answer = clause['suggested']
            assert bool(answer['liabilities']) == answer['violated'], clause['id']
    for tree in data['decisionTrees']:
        assert tree['caseId'] in cases and tree['topicId'] in topics
        nodes = by_id(tree['nodes'])
        visited = set()
        todo = [tree['startNodeId']]
        while todo:
            key = todo.pop()
            if key in visited:
                continue
            visited.add(key)
            node = nodes[key]
            if node['type'] == 'question':
                assert any(o['correct'] for o in node['options']), key
                todo.extend(o['nextId'] for o in node['options'])
        assert visited == nodes.keys(), tree['id']
        assert any(n.get('outcome') == 'success' for n in nodes.values()), tree['id']
    for quiz in data['quizzes']:
        assert quiz['topicId'] in topics
        for item in by_id(quiz['questions']).values():
            assert 0 <= item['correctIndex'] < len(item['options']) and item['explanation']
            assert item.get('ruleId') is None or item['ruleId'] in rules
    for exercise in data['exercises']:
        assert exercise['caseId'] in cases and exercise['topicId'] in topics
        assert sum(r['points'] for r in exercise['rubric']) <= exercise['maxScore'] + 1e-6
    for key in ('submissions', 'progress', 'quizAttempts', 'caseAnalyses'):
        for row in data[key]:
            assert users[row['studentId']]['role'] == 'student', (key, row['id'])
    for row in data['submissions']:
        exercise = tables['exercises'][row['exerciseId']]
        assert row['score'] is None or 0 <= row['score'] <= exercise['maxScore']
    for row in data['progress']:
        assert row['topicId'] in topics and 0 <= row['percent'] <= 100
    for row in data['caseAnalyses']:
        assert row['clauses'].keys() <= by_id(cases[row['caseId']]['clauses']).keys()
    for row in data['quizAttempts']:
        questions = by_id(tables['quizzes'][row['quizId']]['questions'])
        assert len(row['answers']) == len(questions) == row['total']
        correct = sum(questions[a['questionId']]['correctIndex'] == a['selectedIndex'] for a in row['answers'])
        assert correct == row['correct'] and abs(row['score'] - correct * 10 / row['total']) <= .05
        assert row['passed'] == (row['score'] >= row['passScore'])
    for notice in data['notifications']:
        if notice.get('link'):
            assert (ROOT / urlsplit(notice['link']).path).is_file(), notice['link']
    print(f'OK: {len(tables)} bảng dữ liệu, {len(rules)} điều luật, {len(cases)} hợp đồng')


if __name__ == '__main__':
    if not __debug__:
        raise SystemExit('Chạy Python ở chế độ thường để thực hiện kiểm tra.')
    check_pages()
    check_data()
    subprocess.run([sys.executable, '-X', 'utf8', str(ROOT / 'tools/sync_seed.py'), '--check'], check=True)
