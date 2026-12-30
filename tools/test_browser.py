"""Kiểm tra nhanh trình duyệt với Playwright, dữ liệu chỉ tồn tại trong phiên thử."""
import argparse
import json
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
DB = json.loads((ROOT / 'db.json').read_text(encoding='utf-8'))


class StaticFiles(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def quiz_review(page):
    def stored():
        return page.evaluate('''() => {
            const db = JSON.parse(localStorage.getItem('caselaw.db.v1'));
            return [db.quizAttempts, db.submissions];
        }''')

    initial = stored()
    page.clock.install()
    page.locator('#pageRoot a[href="student-quiz.html"]').click()
    page.locator('[data-start-quiz="2"]').click()
    questions = next(q['questions'] for q in DB['quizzes'] if q['id'] == 2)
    # Câu 1 và 3 đúng, câu 2 sai. Hết giờ trước câu 4 và 5.
    for i, question in enumerate(questions[:3]):
        choice = question['correctIndex']
        if i == 1:
            choice = (choice + 1) % len(question['options'])
        page.click(f'[data-quiz-opt="{choice}"]')
        page.click('#quizNextBtn')
    page.clock.fast_forward(10 * 60 * 1000)
    score = page.locator('.quiz-score-big strong')
    expect(score).to_have_text('4')
    saved = stored()
    assert len(saved[0]) == len(initial[0]) + 1 and saved[1] == initial[1]
    missed = page.get_by_role('button', name='Câu sai và bỏ trống', exact=True)
    show_all = page.get_by_role('button', name='Tất cả', exact=True)
    visible = page.locator('.quiz-review-item:visible')
    answers = visible.locator('.quiz-review-expl').all_text_contents()
    expect(visible).to_have_count(5)
    missed.press('Enter')
    expect(missed).to_be_focused()
    expect(missed).to_have_attribute('aria-pressed', 'true')
    expect(visible.locator('.qri-num')).to_have_text(['2', '4', '5'])
    expect(visible.locator('.badge')).to_have_text(['Sai', 'Bỏ trống', 'Bỏ trống'])
    expect(page.locator('#quizReviewCount')).to_have_text('Hiển thị 3/5 câu')
    assert visible.locator('.quiz-review-expl').all_text_contents() == [answers[i] for i in (1, 3, 4)]
    fit(page, '07 Lọc câu sai và bỏ trống')
    show_all.press('Space')
    expect(visible.locator('.qri-num')).to_have_text(['1', '2', '3', '4', '5'])
    expect(score).to_have_text('4')
    assert stored() == saved
    page.reload()
    expect(show_all).to_have_attribute('aria-pressed', 'true')
    missed.click()
    expect(visible).to_have_count(3)
    assert stored() == saved
    page.click('#resultRetakeBtn')
    for question in questions:
        page.click('[data-quiz-opt="%s"]' % question['correctIndex'])
        expect(page.locator('.quiz-feedback.good')).to_contain_text('Giải thích')
        fit(page, 'Trắc nghiệm ' + question['id'])
        page.click('#quizNextBtn')
    expect(score).to_have_text('10')
    expect(visible).to_have_count(5)
    missed.click()
    expect(visible).to_have_count(0)
    expect(page.locator('.quiz-review-empty')).to_be_visible()
    fit(page, '07 Lượt toàn đúng')
    show_all.click()
    expect(visible).to_have_count(5)
    expect(page.locator('.quiz-review-empty')).to_be_hidden()
    page.reload()
    expect(score).to_have_text('10')
    page.click('#resultListBtn')
    attempt_id = saved[0][-1]['id']
    page.locator(f'[data-review-attempt="{attempt_id}"]').click()
    missed.click()
    expect(visible.locator('.qri-num')).to_have_text(['2', '4', '5'])
    expect(score).to_have_text('4')
    page.locator('.quiz-result-actions a[href="student-exercise.html"]').click()
    expect(page.locator('[data-pick-ex]').first).to_be_visible()
    final = stored()
    assert len(final[0]) == len(initial[0]) + 2 and final[1] == initial[1]
    fit(page, '08 Trạng thái bài tập sau khi xem lại')


def demo(page, user_id):
    user = next(u for u in DB['users'] if u['id'] == user_id)
    page.goto('/login.html')
    page.fill('#loginEmail', user['email'])
    page.fill('#loginPassword', user['password'])
    page.click('#loginSubmit')
    page.wait_for_url('**/' + user['role'] + '-dashboard.html')
    page.wait_for_selector('.stat-card')


def fit(page, name):
    page.evaluate('document.fonts.ready')
    widths = page.evaluate('''() => {
        const root = document.querySelector('#pageRoot');
        return [document.documentElement.clientWidth, document.documentElement.scrollWidth,
                root.clientWidth, root.scrollWidth];
    }''')
    if widths[0] < widths[1] - 1 or widths[2] < widths[3] - 1:
        raise AssertionError(f'{name}: tràn ngang {widths}')
    print('OK:', name)


def tab_to(page, target):
    """Đi theo thứ tự phím Tab thực tế, không đặt focus thẳng vào phần tử."""
    for _ in range(35):
        if target.evaluate('el => el === document.activeElement'):
            return
        page.keyboard.press('Tab')
    expect(target).to_be_focused(timeout=500)


def guest_link(page, destination):
    menu = page.locator('#guestMenuBtn')
    nav = page.locator('#guestNav')
    if menu.is_visible():
        tab_to(page, menu)
        page.keyboard.press('Enter')
        expect(menu).to_have_attribute('aria-expanded', 'true')
        expect(nav.locator('a').first).to_be_focused()
        page.keyboard.press('Escape')
        expect(menu).to_be_focused()
        expect(menu).to_have_attribute('aria-expanded', 'false')
        page.keyboard.press('Enter')
    tab_to(page, nav.locator(f'a[href="{destination}"]'))
    page.keyboard.press('Enter')
    page.wait_for_url('**/' + destination)


def visitor_flow(page):
    page.goto('/index.html')
    expect(page.locator('.method-card')).to_have_count(4)
    fit(page, '01 Trang chủ')
    guest_link(page, 'visitor-tree-preview.html')
    expect(page.locator('#previewTreeStage .tree-option')).to_have_count(3)
    fit(page, '02 Cây mẫu')
    tab_to(page, page.locator('[data-tree-opt="1"]'))
    page.keyboard.press('Enter')
    expect(page.locator('.tree-feedback.bad')).to_contain_text('Chưa chính xác')
    page.locator('[data-tree-next]').press('Enter')
    page.locator('[data-tree-reset]').press('Enter')
    expect(page.locator('#previewTreeSide .tree-history-item')).to_have_count(0)
    for choice in [0, 1]:
        page.locator(f'[data-tree-opt="{choice}"]').press('Enter')
        expect(page.locator('.tree-feedback.good')).to_be_visible()
        page.locator('[data-tree-next]').press('Enter')
    expect(page.locator('.tree-result')).to_contain_text('Căn cứ pháp lý')
    expect(page.locator('#previewTreeSide .tree-history-item')).to_have_count(2)
    fit(page, '02 Kết luận cây mẫu')
    page.locator('#pageRoot a[href="index.html"]').press('Enter')
    expect(page.locator('.method-card')).to_have_count(4)
    guest_link(page, 'visitor-law-overview.html')
    expect(page.locator('[data-law-node]')).to_have_count(12)
    expect(page.locator('.law-link')).to_have_count(11)
    fit(page, '03 Sơ đồ pháp luật')
    civil = page.locator('[data-law-node="luat-dan-su"]')
    tab_to(page, civil)
    page.keyboard.press('Enter')
    expect(civil).to_be_focused()
    expect(page.locator('.law-detail-banner h2')).to_have_text('Luật Dân sự')
    page.reload()
    expect(page.locator('.law-detail-banner h2')).to_have_text('Luật Dân sự')
    page.locator('#lawQuickChips [data-law-chip="luat-thuong-mai"]').click()
    expect(page.locator('.law-detail-banner h2')).to_have_text('Luật Thương mại')
    fit(page, '03 Chọn ngành luật')
    page.locator('#pageRoot a[href="index.html"]').press('Enter')
    expect(page.locator('.method-card')).to_have_count(4)


def run(page):
    visitor_flow(page)

    demo(page, 3)
    page.locator('[data-open-topic="4"]').first.click()
    page.click('#lessonDoneBtn')
    expect(page.locator('#lessonPctText')).to_have_text('100%')
    page.keyboard.press('Escape')
    page.reload()
    expect(page.locator('.topic-card[data-open-topic="4"]')).to_contain_text('100%')
    fit(page, 'Lưu tiến độ đọc chương')
    page.goto('/student-contract-case.html?case=2')
    expect(page.locator('.score-circle strong')).to_have_text('100')
    fit(page, 'Kết quả phân tích hợp đồng')
    page.click('#backToEditBtn')
    expect(page.locator('[data-clause]').first).to_be_disabled()
    fit(page, 'Hợp đồng chỉ đọc')
    page.click('[data-pick-case="1"]')
    page.click('[data-clause="cl-1-3"]')
    page.click('label[for="violatedYes"]')
    page.locator('label.check-pill:has(input[value="Phạt vi phạm 5%"])').click()
    page.click('#saveClauseBtn')
    expect(page.locator('.page-head-actions')).to_contain_text('Đã lưu 3/5')
    fit(page, 'Gắn nhãn điều khoản')
    page.goto('/student-dashboard.html')
    quiz_review(page)
    page.goto('/admin-user.html')
    page.wait_for_url('**/403.html?from=admin-user.html')
    expect(page.locator('h1')).to_contain_text('không có quyền')
    print('OK: Chặn trang sai vai trò')

    # Dùng bài mẫu 2, đặt hạn tương đối trong phiên thử để không phụ thuộc lịch học.
    demo(page, 2)
    page.goto('/teacher-exercise-build.html')
    page.click('[data-edit-ex="2"]')
    future = page.evaluate("CaseLaw.ui.fmtInputDateTime(new Date(Date.now()+86400000).toISOString())")
    page.fill('#dueDate', future)
    page.click('#exSaveBtn')
    expect(page.locator('#exerciseForm')).to_have_count(0)
    demo(page, 3)
    page.goto('/student-exercise.html?exercise=2')
    page.fill('#exContent', 'Bài kiểm thử trên dữ liệu minh họa. ' * 6)
    page.click('#submitBtn')
    page.click('[data-confirm-ok]')
    expect(page.locator('.submission-status-card.submitted')).to_be_visible()
    fit(page, 'Sinh viên nộp bài')
    demo(page, 2)
    page.goto('/teacher-exercise-build.html?tab=grading&submission=2')
    page.fill('#gradeScore', '8.5')
    page.fill('#gradeFeedback', 'Đã đối chiếu được căn cứ pháp lý.')
    page.click('#gradeSaveBtn')
    expect(page.locator('#gradeForm')).to_have_count(0)
    demo(page, 3)
    page.goto('/notifications.html')
    page.locator('.notif-item', has_text='Bài tập đã được chấm điểm').first.locator('[data-notif-link]').click()
    expect(page.locator('.submission-status-card.graded')).to_contain_text('Đã đối chiếu được căn cứ pháp lý.')
    fit(page, 'Giảng viên chấm, sinh viên mở nhận xét từ thông báo')
    demo(page, 1)
    page.goto('/admin-user.html?status=pending')
    page.click('[data-approve-user="9"]')
    expect(page.locator('[data-approve-user="9"]')).to_have_count(0)
    page.select_option('#userStatusFilter', 'active')
    expect(page.locator('[data-lock-user="9"]')).to_have_count(1)
    fit(page, 'Quản trị viên phê duyệt tài khoản')


def student_case(page):
    """Theo cùng hợp đồng giao trễ từ cây quyết định đến đủ 5 điều khoản."""
    def records():
        return page.evaluate('''() => {
            const db = JSON.parse(localStorage.getItem('caselaw.db.v1'));
            return {
                trees: db.treeAttempts.filter(a => a.userId === 3),
                cases: db.caseAnalyses.filter(a => a.studentId === 3 && a.caseId === 1),
                log: db.activityLog.filter(a => ['tree', 'analysis'].includes(a.type))
            };
        }''')

    tree = next(t for t in DB['decisionTrees'] if t['id'] == 'dt-1')
    result = next(n for n in tree['nodes'] if n.get('outcome') == 'success')
    case = next(c for c in DB['cases'] if c['id'] == tree['caseId'])
    page.goto('/student-decision-tree.html?tree=dt-1')
    for answer in [1, 1, 2, 1]:
        page.click(f'[data-tree-opt="{answer}"]')
        expect(page.locator('.tree-feedback.good')).to_be_visible()
        page.click('[data-tree-next]')
    expect(page.locator('#treeSide')).to_contain_text(result['title'])
    saved = records()
    assert len(saved['trees']) == 1 and saved['trees'][0]['resultNodeId'] == result['id']
    page.reload()
    expect(page.locator('.tree-result')).to_contain_text(result['explanation'])
    expect(page.locator('.tree-result .legal-basis-item strong')).to_have_text(
        [rule['article'] for rule in result['legalBasis']])
    assert records() == saved
    fit(page, '05 Kết luận sau khi tải lại')
    page.locator('[data-tree-reset]').click()
    expect(page.locator('.tree-question')).to_be_visible()
    assert 'attempt=' not in page.url
    page.goto(f"/student-decision-tree.html?tree=dt-2&attempt={saved['trees'][0]['id']}")
    expect(page.locator('.tree-question')).to_be_visible()
    expect(page.locator('[data-pick-tree="dt-2"]')).to_have_attribute('aria-pressed', 'true')
    assert 'attempt=' not in page.url
    page.locator('#treeSide a[data-tree-attempt]').first.click()
    expect(page.locator('.tree-result')).to_contain_text(result['title'])
    page.click('#restartTreeBtn')
    expect(page.locator('.tree-question')).to_be_visible()
    assert 'attempt=' not in page.url
    page.reload()
    expect(page.locator('.tree-question')).to_be_visible()
    page.locator('#treeSide a[data-tree-attempt]').first.click()
    expect(page.locator('.tree-result')).to_contain_text(result['title'])
    assert records() == saved
    page.locator('.tree-result-actions a[href="student-contract-case.html?case=1"]').click()
    expect(page.locator('.page-head-actions')).to_contain_text('Đã lưu 2/5')
    for number, liability in [(3, 'Phạt vi phạm 5%'), (4, 'Bồi thường thiệt hại'), (5, None)]:
        expect(page.locator(f'[data-clause="cl-1-{number}"].is-active')).to_be_visible()
        if liability:
            page.locator('label[for="violatedYes"]').click()
            page.locator(f'label.check-pill:has(input[value="{liability}"])').click()
        else:
            page.locator('label[for="violatedNo"]').click()
        page.click('#saveClauseBtn')
        expect(page.locator('.page-head-actions')).to_contain_text(f'Đã lưu {number}/5')
    page.click('#completeBtn')
    expect(page.locator('.score-circle strong')).to_have_text('100')
    completed = records()
    assert completed['trees'] == saved['trees']
    assert len(completed['cases']) == 1 and completed['cases'][0]['score'] == 100
    page.reload()
    expect(page.locator('.score-circle strong')).to_have_text('100')
    expect(page.locator('.case-overview-card')).to_contain_text(case['sampleConclusion'])
    for i, clause in enumerate(case['clauses']):
        expect(page.locator('.review-clause').nth(i)).to_contain_text(clause['suggested']['explanation'])
    assert records() == completed
    fit(page, '06 Đối chiếu năm điều khoản')
    page.click('#backToEditBtn')
    expect(page.locator('[data-clause]').first).to_be_disabled()
    page.click('#viewResultBtn')
    expect(page.locator('.score-circle strong')).to_have_text('100')
    assert records() == completed


def teacher_late_filter(page):
    """TASK-02: Lọc bài nộp đúng hạn / nộp muộn, kết hợp tìm kiếm, chấm bài và phân tích lớp."""
    demo(page, 2)
    fit(page, '09 Tổng quan giảng viên')
    page.goto('/teacher-exercise-build.html')
    page.click('[data-edit-ex="2"]')
    past = page.evaluate("CaseLaw.ui.fmtInputDateTime(new Date(Date.now()-3600000).toISOString())")
    page.check('#allowLate')
    page.fill('#dueDate', past)
    page.click('#exSaveBtn')
    expect(page.locator('#exerciseForm')).to_have_count(0)

    demo(page, 4)
    page.goto('/student-exercise.html?exercise=2')
    page.fill('#exContent', 'Phân tích điều kiện giao dịch vô hiệu theo Điều 127 BLDS 2015 cho dữ liệu mẫu. ' * 4)
    page.click('#submitBtn')
    page.click('[data-confirm-ok]')
    expect(page.locator('.submission-status-card.submitted')).to_contain_text('Nộp muộn')

    demo(page, 2)
    page.goto('/teacher-exercise-build.html?tab=grading')
    expect(page.locator('label[for="subLateFilter"]')).to_have_text('Hạn nộp')
    expect(page.locator('.submission-card')).to_have_count(13)
    page.select_option('#subLateFilter', 'late')
    expect(page.locator('.submission-card')).to_have_count(1)
    expect(page.locator('.submission-card').first).to_contain_text('Lê Đình Tuyển')
    expect(page.locator('.submission-card').first).to_contain_text('Nộp muộn')
    fit(page, '12 Lọc bài nộp muộn')

    page.select_option('#subLateFilter', 'ontime')
    expect(page.locator('.submission-card')).to_have_count(12)
    page.select_option('#subLateFilter', 'late')
    page.select_option('#subExerciseFilter', '2')
    page.select_option('#subStatusFilter', 'submitted')
    page.fill('#subSearch', 'Tuyển')
    expect(page.locator('.submission-card')).to_have_count(1)

    page.select_option('#subStatusFilter', 'graded')
    expect(page.locator('.submission-card')).to_have_count(0)
    expect(page.locator('[data-clear-sub-filter]')).to_be_visible()
    page.click('[data-clear-sub-filter]')
    expect(page.locator('#subLateFilter')).to_have_value('all')
    expect(page.locator('#subStatusFilter')).to_have_value('all')
    expect(page.locator('#subExerciseFilter')).to_have_value('all')
    expect(page.locator('#subSearch')).to_have_value('')
    expect(page.locator('.submission-card')).to_have_count(13)

    page.select_option('#subLateFilter', 'late')
    page.locator('[data-grade-sub]').first.click()
    page.fill('#gradeScore', '8.5')
    page.fill('#gradeFeedback', 'Bài phân tích rõ căn cứ pháp lý và lập luận đầy đủ.')
    page.click('#gradeSaveBtn')
    expect(page.locator('#gradeForm')).to_have_count(0)
    page.select_option('#subStatusFilter', 'graded')
    expect(page.locator('.submission-card')).to_have_count(1)
    expect(page.locator('.submission-card').first).to_contain_text('Nộp muộn')

    page.goto('/teacher-analysis.html')
    page.fill('#studentSearch', 'Tuyển')
    expect(page.locator('#studentTbody tr')).to_have_count(1)
    fit(page, '13 Phân tích lớp học')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--browser', help='Đường dẫn đến tệp thực thi Brave hoặc Chrome')
    parser.add_argument('--width', type=int, default=390)
    opts = parser.parse_args()
    handler = partial(StaticFiles, directory=ROOT)
    with ThreadingHTTPServer(('127.0.0.1', 0), handler) as server, sync_playwright() as pw:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        try:
            browser = pw.chromium.launch(executable_path=opts.browser, headless=True)
            page = browser.new_page(base_url=f'http://127.0.0.1:{server.server_port}',
                                    viewport={'width': opts.width, 'height': 844}, locale='vi-VN')
            page.set_default_timeout(10000)
            errors = []
            page.on('pageerror', lambda err: errors.append(str(err)))
            run(page)
            # Tách dữ liệu khỏi luồng trước: hợp đồng mẫu bắt đầu với 2/5 điều khoản.
            case_page = browser.new_page(base_url=f'http://127.0.0.1:{server.server_port}',
                                         viewport=page.viewport_size, locale='vi-VN')
            case_page.set_default_timeout(10000)
            case_page.on('pageerror', lambda err: errors.append(str(err)))
            demo(case_page, 3)
            student_case(case_page)
            for fn in (teacher_late_filter,):
                extra = browser.new_page(base_url=f'http://127.0.0.1:{server.server_port}',
                                         viewport=page.viewport_size, locale='vi-VN')
                extra.set_default_timeout(10000)
                extra.on('pageerror', lambda err: errors.append(str(err)))
                fn(extra)
                extra.close()
            if errors:
                raise AssertionError(errors)
            print(f'OK: {opts.width}px, không có ngoại lệ JavaScript')
            browser.close()
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
