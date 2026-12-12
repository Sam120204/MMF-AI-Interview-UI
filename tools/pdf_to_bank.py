"""Convert the MMF interview question bank PDF into JSON for Superday.

Usage:
    python tools/pdf_to_bank.py "path/to/MMF 27' Interview Question Bank.pdf"

Writes:
    assets/data/question-bank.json   the bank as plain JSON
    assets/js/bank.js                the same data as window.MMF_BANK, loaded by the site

The PDF's structure is read from font sizes:
    18pt bold  section ("Mock Questions" / "Real Interview Questions")
    16pt bold  category (mock section) or firm (real section)
    13pt bold  role
    11pt bold  round
    12pt italic interviewer line  -> deliberately dropped, so no interviewer is identified
    "N. ..."   a question; indented lines continue the previous question

Needs PyMuPDF (pip install pymupdf).
"""
import json
import re
import sys
from pathlib import Path

import fitz  # PyMuPDF

ROOT = Path(__file__).resolve().parent.parent

CATEGORIES = [
    {'id': 'behavioral', 'name': 'Behavioural'},
    {'id': 'markets', 'name': 'Markets'},
    {'id': 'finance', 'name': 'Finance'},
    {'id': 'investments', 'name': 'Investments & Portfolio'},
    {'id': 'quant', 'name': 'Quant'},
    {'id': 'coding', 'name': 'Coding'},
]
CATEGORY_BY_HEADING = {
    'behavioral': 'behavioral', 'markets': 'markets', 'finance': 'finance',
    'investments & portfolio management': 'investments', 'quant': 'quant', 'coding': 'coding',
}

# Real interview questions have no category in the PDF, so we tag them by keywords.
# First match wins, so the more specific groups come first.
KEYWORDS = [
    ('coding', ['python', 'sql', 'c++', 'pandas', 'github', 'git ', 'code', 'coding', 'multithread', 'multiprocess',
                'data structure', 'algorithm', 'linked list', 'array', 'dictionary', 'class ', 'object', 'vba', 'excel',
                'database', 'api', 'r programming', 'leetcode', 'complexity', 'function']),
    ('behavioral', ['tell me about', 'describe a time', 'why are you', 'why do you', 'why this', 'why our', 'resume',
                    'yourself', 'strength', 'weakness', 'conflict', 'handle the situation', 'how do you handle',
                    'team', 'feedback', 'challenge you', 'proud', 'where do you see', 'career', 'behavioral',
                    'behavioural', 'what motivates', 'walk me through your', 'experience with', 'have you used',
                    'do you have any experience', 'do you know']),
    ('quant', ['probability', 'monte carlo', 'expected', 'regression', 'machine learning', 'neural', 'stochastic',
               'brownian', 'ito', 'pca', 'dice', 'die ', 'coin', 'matrix', 'statistic', 'variance', 'random',
               'black-scholes', 'black scholes', 'model', 'simulation', 'distribution', 'correlation', 'overfit',
               'backtest', 'markov', 'eigen', 'ai ', 'llm', 'greeks', 'gamma', 'delta', 'vega', 'implied vol']),
    ('finance', ['option', ' put ', ' call ', 'bond', 'duration', 'convexity', 'swap', 'futures', 'forward', 'yield',
                 'credit', 'var ', 'hedge', 'npv', 'irr', 'valuation', 'dcf', 'risk']),
    ('investments', ['portfolio', 'fund', 'manager', 'pension', 'allocation', 'diversif', 'pitch', 'asset class',
                     'private', 'strategy', 'esg', 'alpha']),
    ('markets', ['fed', 'bank of canada', 'rate cut', 'inflation', 'yield curve', 'market', 'recession', 'tariff',
                 'economy', 'economic', 'news']),
]


def categorise(text):
    t = ' ' + text.lower() + ' '
    for cat, words in KEYWORDS:
        if any(w in t for w in words):
            return cat
    return 'finance'


def slug(s):
    return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')


def read_lines(pdf):
    for page in fitz.open(pdf):
        for block in page.get_text('dict')['blocks']:
            for line in block.get('lines', []):
                spans = [s for s in line['spans'] if s['text'].strip()]
                if not spans:
                    continue
                text = re.sub(r'\s+', ' ', ''.join(s['text'] for s in line['spans'])).strip()
                yield {
                    'size': round(spans[0]['size']),
                    'bold': bool(spans[0]['flags'] & 16),
                    'italic': bool(spans[0]['flags'] & 2),
                    'x': round(line['bbox'][0]),
                    'text': text,
                }


def main(pdf):
    mock, interviews, warnings = [], [], []
    section = category = firm = role = rnd = None
    current = None  # the question being built

    def finish():
        nonlocal current
        if current:
            current['text'] = current['text'].strip()
            (mock if section == 'mock' else interviews).append(current)
        current = None

    for ln in read_lines(pdf):
        t = ln['text']
        if ln['size'] >= 20 or (re.fullmatch(r'\d+', t) and ln['x'] > 200):
            continue  # document title, page numbers
        if ln['size'] == 18 and ln['bold']:
            finish()
            section = 'mock' if t.lower().startswith('mock') else 'real'
            continue
        if ln['size'] == 16 and ln['bold']:
            finish()
            if section == 'mock':
                category = CATEGORY_BY_HEADING.get(t.lower())
                if not category:
                    warnings.append(f'Unknown category heading: {t}')
            else:
                firm, role, rnd = t, None, None
            continue
        if ln['size'] == 13 and ln['bold']:
            finish()
            role, rnd = t, None
            continue
        if ln['size'] == 11 and ln['bold']:
            finish()
            rnd = re.sub(r'\s*·\s*', ' · ', t)
            continue
        if ln['italic'] and t.lower().startswith('interviewer'):
            finish()
            continue  # interviewer names are intentionally not kept

        m = re.match(r'^(\d+)\.\s*(.*)$', t)
        # A numbered line that starts lower-case right after an unfinished sentence is a broken
        # line in the PDF (e.g. "17. ... What is" / "18. delta hedging ..."), not a new question.
        broken = bool(m and current and m.group(2)[:1].islower() and not re.search(r'[?.!)]$', current['text'].strip()))
        if m and not broken:
            finish()
            current = {'text': m.group(2)}
            if section == 'mock':
                current['category'] = category
            else:
                current.update({'firm': firm, 'role': role, 'round': rnd})
        elif m and current:
            current['text'] += ' ' + m.group(2)
        elif current:
            current['text'] += ' ' + t
        else:
            warnings.append(f'Skipped line: {t}')
    finish()

    for i, q in enumerate(mock, 1):
        q['id'] = f"mq-{q['category']}-{i:03d}"
    for i, q in enumerate(interviews, 1):
        q['id'] = f"iq-{slug(q['firm'])}-{i:03d}"
        q['category'] = categorise(q['text'])

    order = ['id', 'category', 'firm', 'role', 'round', 'text']
    bank = {
        'source': "MMF 27' Interview Question Bank",
        'categories': CATEGORIES,
        'mock': [{k: q[k] for k in order if k in q} for q in mock],
        'interviews': [{k: q[k] for k in order if k in q} for q in interviews],
    }
    js = json.dumps(bank, ensure_ascii=False, indent=2)
    (ROOT / 'assets/data').mkdir(parents=True, exist_ok=True)
    (ROOT / 'assets/data/question-bank.json').write_text(js + '\n', encoding='utf-8')
    (ROOT / 'assets/js/bank.js').write_text(
        '// Generated by tools/pdf_to_bank.py from the MMF interview question bank. Do not edit by hand.\n'
        f'window.MMF_BANK = {js};\n', encoding='utf-8')

    firms = sorted({q['firm'] for q in interviews})
    print(f"{len(mock)} mock questions, {len(interviews)} real interview questions from {len(firms)} firms")
    print('Firms:', '; '.join(firms))
    for w in warnings:
        print('WARNING:', w)


if __name__ == '__main__':
    main(sys.argv[1])
