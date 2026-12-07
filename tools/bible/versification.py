#!/usr/bin/env python3
"""English (Christian) -> Hebrew (JPS) verse numbering rules, with a self-check against the data.

RULES: book -> list of [engChapter, engFrom, engTo, hebChapter, hebFrom(, 1 = all to one verse)]
PSALM_SHIFT: psalm -> added verses (superscription counted as verse 1, or 1-2, in the Hebrew text)
"""
import json, sys

RULES = {
    'PSA': [[13, 5, 6, 13, 6, 1]],
    'GEN': [[31, 55, 55, 32, 1], [32, 1, 32, 32, 2]],
    'EXO': [[20, 13, 16, 20, 13, 1], [20, 17, 26, 20, 14], [8, 1, 4, 7, 26], [8, 5, 32, 8, 1], [22, 1, 1, 21, 37], [22, 2, 31, 22, 1]],
    'LEV': [[6, 1, 7, 5, 20], [6, 8, 30, 6, 1]],
    'NUM': [[16, 36, 50, 17, 1], [17, 1, 13, 17, 16], [29, 40, 40, 30, 1], [30, 1, 16, 30, 2]],
    'DEU': [[5, 17, 20, 5, 17, 1], [5, 21, 33, 5, 18], [12, 32, 32, 13, 1], [13, 1, 18, 13, 2], [22, 30, 30, 23, 1], [23, 1, 25, 23, 2], [29, 1, 1, 28, 69], [29, 2, 29, 29, 1]],
    '1SA': [[21, 1, 15, 21, 2], [23, 29, 29, 24, 1], [24, 1, 22, 24, 2]],
    '2SA': [[18, 33, 33, 19, 1], [19, 1, 43, 19, 2]],
    '1KI': [[4, 21, 34, 5, 1], [5, 1, 18, 5, 15], [22, 44, 53, 22, 45]],
    '2KI': [[11, 21, 21, 12, 1], [12, 1, 21, 12, 2]],
    '1CH': [[12, 5, 40, 12, 6], [6, 1, 15, 5, 27], [6, 16, 81, 6, 1]],
    '2CH': [[2, 1, 1, 1, 18], [2, 2, 18, 2, 1], [14, 1, 1, 13, 23], [14, 2, 15, 14, 1]],
    'NEH': [[7, 73, 73, 7, 72], [4, 1, 6, 3, 33], [4, 7, 23, 4, 1], [9, 38, 38, 10, 1], [10, 1, 39, 10, 2]],
    'JOB': [[41, 1, 8, 40, 25], [41, 9, 34, 41, 1]],
    'ECC': [[5, 1, 1, 4, 17], [5, 2, 20, 5, 1]],
    'SNG': [[6, 13, 13, 7, 1], [7, 1, 13, 7, 2]],
    'ISA': [[9, 1, 1, 8, 23], [9, 2, 21, 9, 1], [64, 1, 1, 63, 19], [64, 2, 12, 64, 1]],
    'JER': [[9, 1, 1, 8, 23], [9, 2, 26, 9, 1]],
    'EZK': [[20, 45, 49, 21, 1], [21, 1, 32, 21, 6]],
    'DAN': [[4, 1, 3, 3, 31], [4, 4, 37, 4, 1], [5, 31, 31, 6, 1], [6, 1, 28, 6, 2]],
    'HOS': [[1, 10, 11, 2, 1], [2, 1, 23, 2, 3], [11, 12, 12, 12, 1], [12, 1, 14, 12, 2], [13, 16, 16, 14, 1], [14, 1, 9, 14, 2]],
    'JOL': [[2, 28, 32, 3, 1], [3, 1, 21, 4, 1]],
    'JON': [[1, 17, 17, 2, 1], [2, 1, 10, 2, 2]],
    'MIC': [[5, 1, 1, 4, 14], [5, 2, 15, 5, 1]],
    'NAM': [[1, 15, 15, 2, 1], [2, 1, 13, 2, 2]],
    'ZEC': [[1, 18, 21, 2, 1], [2, 1, 13, 2, 5]],
    'MAL': [[4, 1, 6, 3, 19]],
}
PS1 = [3, 4, 5, 6, 7, 8, 9, 12, 13, 18, 19, 20, 21, 22, 30, 31, 34, 36, 38, 39, 40, 41, 42, 44, 45, 46, 47, 48, 49, 53,
       55, 56, 57, 58, 59, 61, 62, 63, 64, 65, 67, 68, 69, 70, 75, 76, 77, 80, 81, 83, 84, 85, 88, 89, 92, 102, 108, 140, 142]
PS2 = [51, 52, 54, 60]
PSALM_SHIFT = {**{p: 1 for p in PS1}, **{p: 2 for p in PS2}}


def to_heb(code, c, v):
    # a sixth item of 1 means the whole English range falls inside one Hebrew verse
    for r in RULES.get(code, []):
        ec, a, b, hc, hv = r[:5]
        if c == ec and a <= v <= b:
            return hc, hv if len(r) > 5 else hv + (v - a)
    if code == 'PSA' and c in PSALM_SHIFT:
        return c, v + PSALM_SHIFT[c]
    return c, v


if __name__ == '__main__':
    sys.path.insert(0, '/home/claude/bible')
    table = json.load(open('/tmp/books_table.json'))
    eng = {}
    for line in open('/home/claude/bible/wmb.tsv', encoding='utf8'):
        ref, _, t = line.rstrip('\n').partition('\t')
        b, cv = ref.split(' ')
        c, v = map(int, cv.split(':'))
        if t.strip():
            eng.setdefault(b, set()).add((c, v))
    problems = 0
    for slug, name, code, sect, n in table:
        if sect == 'nt':
            continue
        heb = json.load(open('/home/claude/church-website/public/bible/b/%s.json' % slug, encoding='utf8'))['c']
        hset = {(ci + 1, vi + 1) for ci, ch in enumerate(heb) for vi, t in enumerate(ch) if t}
        mapped = {}
        for (c, v) in eng.get(code, ()):
            mapped.setdefault(to_heb(code, c, v), []).append((c, v))
        missing = sorted(k for k in mapped if k not in hset)     # English verse maps to nothing
        dup = sorted(k for k, lst in mapped.items() if len(lst) > 1)
        unhit = sorted(k for k in hset if k not in mapped)        # Hebrew verse no English verse lands on
        if missing or dup or len(unhit) > 0:
            # Psalms superscriptions legitimately leave Hebrew v1 (and v2) unhit
            if code == 'PSA':
                unhit = [k for k in unhit if not (k[0] in PSALM_SHIFT and k[1] <= PSALM_SHIFT[k[0]])]
            if missing or dup or unhit:
                problems += 1
                print(name, 'missing', missing[:12], 'dup', dup[:8], 'unhit', unhit[:12])
    print('books with problems:', problems)
