"""Сводка за один период. python3 scripts/placement-report.py rsya.csv site.csv > report.csv"""
import csv
import json
import sys
from collections import Counter, defaultdict
from decimal import Decimal
from pathlib import Path

TOOLS = json.loads((Path(__file__).resolve().parents[1] / 'lib/analytics/ad-tools.json').read_text())
PAGES = ['Прочее', 'Главная', 'Блог', 'Каталог'] + ['/tools/' + s for s in TOOLS]
ARMS = ['Баннер', 'Floor', 'A', 'B']


def rows(path, fields):
    with open(path, encoding='utf-8-sig', newline='') as f:
        for line in f:
            if all(key in line for key in fields):
                dialect = csv.Sniffer().sniff(line, delimiters=';,\t')
                names = [s.strip() for s in next(csv.reader([line], dialect))]
                if all(key in names for key in fields):
                    yield from csv.DictReader(f, fieldnames=names, dialect=dialect)
                    return
    raise ValueError(f'{path}: нужны колонки {fields}')


def number(s):
    return Decimal(''.join(s.split()).replace('₽', '').replace(',', '.') or '0')


def key(value):
    n = int(''.join(value.split()))
    page, arm = divmod(n - 1000000, 10)
    if not 0 <= page < len(PAGES) or arm >= len(ARMS) or (page < 4 and arm > 1):
        raise ValueError(f'Неизвестный срез {n}. Проверьте период и версию справочника.')
    return page, arm


def report(ads, site):
    data = defaultdict(Counter)
    for row in rows(site, ['slice_id', 'event', 'n']):
        data[key(row['slice_id'])][row['event']] += int(row['n'])
    fields = ['Вознаграждение', 'Запросы', 'Видимые показы', 'Клики']
    for row in rows(ads, ['ID среза', *fields]):
        if any((v or '').strip().lower() in ('итого', 'всего', 'total') for v in row.values()):
            continue
        if row['ID среза'].strip() in ('', '0', '—'):
            print('Без среза, исключено из отчёта, ₽:', row['Вознаграждение'], file=sys.stderr)
            continue
        c = data[key(row['ID среза'])]
        for field in fields:
            c[field] += number(row[field])
        c['reported'] += 1
    if not any(d['reported'] for d in data.values()):
        raise ValueError('В отчёте РСЯ нет срезов PixelTool')
    writer = csv.writer(sys.stdout, delimiter=';')
    writer.writerow(['Страница', 'Вариант', 'Входы', 'Внутренние переходы', 'Минута на странице',
                     'Успехи на размеченных страницах', *fields, '₽ за 1000 запросов', '₽ за 1000 входов'])
    totals = defaultdict(Counter)

    def emit(name, arm, c):
        def rpm(denominator):
            if c['reported'] and c[denominator]:
                return round(1000 * c['Вознаграждение'] / c[denominator], 2)
            return ''
        writer.writerow([name, ARMS[arm], c['start'], c['internal'], c['minute'],
                         c['success'] if name in tracked else '',
                         *[c[k] if c['reported'] else '' for k in fields],
                         rpm('Запросы'), rpm('start') if arm else ''])

    tracked = {'/tools/' + s for s in ['draw-lots', 'image-size-checker', 'invisible-character', 'text-emoticons']}
    for (page, arm), counts in sorted(data.items(), key=lambda p: -p[1]['Вознаграждение']):
        emit(PAGES[page], arm, counts)
        if page >= 4:
            totals[arm].update(counts)
    for arm, counts in sorted(totals.items()):
        emit('Все инструменты', arm, counts)


if __name__ == '__main__':
    report(*sys.argv[1:])
