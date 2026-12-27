"""Đồng bộ hoặc kiểm tra bản dự phòng dùng khi mở trực tiếp tệp HTML."""
import argparse
import json
from pathlib import Path

repo = Path(__file__).resolve().parents[1]
args = argparse.ArgumentParser(description=__doc__)
args.add_argument('--check', action='store_true', help='Kiểm tra, không ghi tệp')
opts = args.parse_args()
data = json.loads((repo / 'db.json').read_text(encoding='utf-8'))
output = repo / 'js' / 'seed-fallback.js'
encoded = json.dumps(data, ensure_ascii=False, separators=(',', ':'), allow_nan=False)
source = ('/* Tạo từ db.json bằng tools/sync_seed.py. */\n'
          'window.CASELAW_SEED = ' + encoded + ';\n')
if opts.check:
    if not output.exists() or output.read_text(encoding='utf-8') != source:
        raise SystemExit('Bản dự phòng khác db.json. Chạy python tools/sync_seed.py')
    print('OK: db.json = js/seed-fallback.js')
else:
    output.write_text(source, encoding='utf-8')
    print('Đã tạo js/seed-fallback.js')
