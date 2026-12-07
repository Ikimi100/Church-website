#!/usr/bin/env python3
"""Build the site Bible data: JPS TANAKH (1985) for the Hebrew Bible, World Messianic Bible for the NT.

Writes public/bible/b/<slug>.json, one file per book:
  {"n": "Genesis", "v": "jps", "c": [["verse 1", "verse 2", ...], ...]}
Verse text is light HTML: <br> for poetry lines, <small> for the small-caps LORD,
<i> for italics, and <sup class="fn" data-n="note">a</sup> for translator notes.
Also prints the BOOKS table that js/bible.js embeds.
"""
import json, glob, os, re, sys, html

SEF = '/home/claude/sefaria/archive/json/Tanakh'
WMB = '/home/claude/bible/wmb.tsv'
OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/church-website/public/bible/b'

# slug, display name, Sefaria title, USFM code, section
TANAKH = [
    ('genesis', 'Genesis', 'Genesis', 'GEN', 'torah'),
    ('exodus', 'Exodus', 'Exodus', 'EXO', 'torah'),
    ('leviticus', 'Leviticus', 'Leviticus', 'LEV', 'torah'),
    ('numbers', 'Numbers', 'Numbers', 'NUM', 'torah'),
    ('deuteronomy', 'Deuteronomy', 'Deuteronomy', 'DEU', 'torah'),
    ('joshua', 'Joshua', 'Joshua', 'JOS', 'neviim'),
    ('judges', 'Judges', 'Judges', 'JDG', 'neviim'),
    ('1-samuel', '1 Samuel', 'I Samuel', '1SA', 'neviim'),
    ('2-samuel', '2 Samuel', 'II Samuel', '2SA', 'neviim'),
    ('1-kings', '1 Kings', 'I Kings', '1KI', 'neviim'),
    ('2-kings', '2 Kings', 'II Kings', '2KI', 'neviim'),
    ('isaiah', 'Isaiah', 'Isaiah', 'ISA', 'neviim'),
    ('jeremiah', 'Jeremiah', 'Jeremiah', 'JER', 'neviim'),
    ('ezekiel', 'Ezekiel', 'Ezekiel', 'EZK', 'neviim'),
    ('hosea', 'Hosea', 'Hosea', 'HOS', 'neviim'),
    ('joel', 'Joel', 'Joel', 'JOL', 'neviim'),
    ('amos', 'Amos', 'Amos', 'AMO', 'neviim'),
    ('obadiah', 'Obadiah', 'Obadiah', 'OBA', 'neviim'),
    ('jonah', 'Jonah', 'Jonah', 'JON', 'neviim'),
    ('micah', 'Micah', 'Micah', 'MIC', 'neviim'),
    ('nahum', 'Nahum', 'Nahum', 'NAM', 'neviim'),
    ('habakkuk', 'Habakkuk', 'Habakkuk', 'HAB', 'neviim'),
    ('zephaniah', 'Zephaniah', 'Zephaniah', 'ZEP', 'neviim'),
    ('haggai', 'Haggai', 'Haggai', 'HAG', 'neviim'),
    ('zechariah', 'Zechariah', 'Zechariah', 'ZEC', 'neviim'),
    ('malachi', 'Malachi', 'Malachi', 'MAL', 'neviim'),
    ('psalms', 'Psalms', 'Psalms', 'PSA', 'ketuvim'),
    ('proverbs', 'Proverbs', 'Proverbs', 'PRO', 'ketuvim'),
    ('job', 'Job', 'Job', 'JOB', 'ketuvim'),
    ('song-of-songs', 'Song of Songs', 'Song of Songs', 'SNG', 'ketuvim'),
    ('ruth', 'Ruth', 'Ruth', 'RUT', 'ketuvim'),
    ('lamentations', 'Lamentations', 'Lamentations', 'LAM', 'ketuvim'),
    ('ecclesiastes', 'Ecclesiastes', 'Ecclesiastes', 'ECC', 'ketuvim'),
    ('esther', 'Esther', 'Esther', 'EST', 'ketuvim'),
    ('daniel', 'Daniel', 'Daniel', 'DAN', 'ketuvim'),
    ('ezra', 'Ezra', 'Ezra', 'EZR', 'ketuvim'),
    ('nehemiah', 'Nehemiah', 'Nehemiah', 'NEH', 'ketuvim'),
    ('1-chronicles', '1 Chronicles', 'I Chronicles', '1CH', 'ketuvim'),
    ('2-chronicles', '2 Chronicles', 'II Chronicles', '2CH', 'ketuvim'),
]
NT = [
    ('matthew', 'Matthew', 'MAT'), ('mark', 'Mark', 'MRK'), ('luke', 'Luke', 'LUK'), ('john', 'John', 'JHN'),
    ('acts', 'Acts', 'ACT'), ('romans', 'Romans', 'ROM'), ('1-corinthians', '1 Corinthians', '1CO'),
    ('2-corinthians', '2 Corinthians', '2CO'), ('galatians', 'Galatians', 'GAL'), ('ephesians', 'Ephesians', 'EPH'),
    ('philippians', 'Philippians', 'PHP'), ('colossians', 'Colossians', 'COL'),
    ('1-thessalonians', '1 Thessalonians', '1TH'), ('2-thessalonians', '2 Thessalonians', '2TH'),
    ('1-timothy', '1 Timothy', '1TI'), ('2-timothy', '2 Timothy', '2TI'), ('titus', 'Titus', 'TIT'),
    ('philemon', 'Philemon', 'PHM'), ('hebrews', 'Hebrews', 'HEB'), ('james', 'James', 'JAS'),
    ('1-peter', '1 Peter', '1PE'), ('2-peter', '2 Peter', '2PE'), ('1-john', '1 John', '1JN'),
    ('2-john', '2 John', '2JN'), ('3-john', '3 John', '3JN'), ('jude', 'Jude', 'JUD'), ('revelation', 'Revelation', 'REV'),
]


def clean_jps(v):
    s = v
    s = re.sub(r'<big><strong>(.*?)</strong></big>', r'\1', s)
    # translator notes: <sup class="footnote-marker">a</sup><i class="footnote">note (may hold <i>)</i>
    out, i = [], 0
    pat = re.compile(r'<sup class="footnote-marker">([^<]*)</sup><i class="footnote">')
    while True:
        m = pat.search(s, i)
        if not m:
            out.append(s[i:]); break
        out.append(s[i:m.start()])
        j, depth = m.end(), 1
        while depth:
            o = s.find('<i', j); c = s.find('</i>', j)
            if c < 0:
                raise ValueError('unclosed note: ' + s)
            if 0 <= o < c and s[o:o + 3] in ('<i>', '<i '):
                depth += 1; j = o + 2
            else:
                depth -= 1; j = c + 4
        note = s[m.end():j - 4]
        note_txt = html.unescape(re.sub(r'<[^>]+>', '', note)).strip()
        out.append('<sup class="fn" data-n="%s">%s</sup>' % (html.escape(note_txt, quote=True), m.group(1)))
        i = j
    s = ''.join(out)
    s = re.sub(r'<sup class="endFootnote">[^<]*</sup>', '', s)
    s = re.sub(r'<sup>[^<]*</sup>', '', s)
    s = re.sub(r'(<br>\s*)+$', '', s)          # trailing line breaks
    s = re.sub(r'^(\s*<br>)+', '', s)
    s = re.sub(r'(<br>){3,}', '<br><br>', s)
    s = re.sub(r'\s+', ' ', s).strip()
    bad = set(re.findall(r'</?(\w+)', s)) - {'br', 'small', 'i', 'b', 'sup'}
    if bad:
        raise ValueError('unexpected tags %s in %s' % (bad, s))
    return s


def main():
    os.makedirs(OUT, exist_ok=True)
    table = []
    total = 0
    for slug, name, sef, code, sect in TANAKH:
        f = glob.glob(os.path.join(SEF, '*', sef, 'English', 'Tanakh The Holy Scriptures, published by JPS.json'))
        assert len(f) == 1, (sef, f)
        d = json.load(open(f[0], encoding='utf8'))
        assert d['license'] == 'CC-BY-NC' and d['versionTitle'].startswith('Tanakh: The Holy Scriptures')
        chapters = [[clean_jps(v) for v in ch] for ch in d['text']]
        # drop trailing empty verses within a chapter (none expected beyond Josh 21:36-37)
        json.dump({'n': name, 'v': 'jps', 'c': chapters}, open(os.path.join(OUT, slug + '.json'), 'w', encoding='utf8'),
                  ensure_ascii=False, separators=(',', ':'))
        table.append([slug, name, code, sect, len(chapters)])
        total += sum(len(c) for c in chapters)
    nt = {}
    for line in open(WMB, encoding='utf8'):
        ref, _, t = line.rstrip('\n').partition('\t')
        b, cv = ref.split(' ')
        c, v = map(int, cv.split(':'))
        nt.setdefault(b, {}).setdefault(c, {})[v] = t.strip()
    # The doxology sits at Romans 14:24-26 in the WMB; the aligned corpus has no slot for it.
    # Text copied from https://ebible.org/engwmb/ROM14.htm (public domain).
    nt['ROM'][14].update({
        24: 'Now to him who is able to establish you according to my Good News and the proclaiming of Yeshua the Messiah, according to the revelation of the mystery which has been kept secret through long ages,',
        25: 'but now is revealed, and by the Scriptures of the prophets, according to the commandment of the eternal God, is made known for obedience of faith to all the nations;',
        26: 'to the only wise God, through Yeshua the Messiah, to whom be the glory forever! Amen.'})
    for slug, name, code in NT:
        chs = nt[code]
        chapters = []
        for c in range(1, max(chs) + 1):
            vs = chs.get(c, {})
            n = max(vs) if vs else 0
            row = [html.escape(vs.get(v, ''), quote=False) for v in range(1, n + 1)]
            while row and not row[-1]:
                row.pop()
            chapters.append(row)
        json.dump({'n': name, 'v': 'wmb', 'c': chapters}, open(os.path.join(OUT, slug + '.json'), 'w', encoding='utf8'),
                  ensure_ascii=False, separators=(',', ':'))
        table.append([slug, name, code, 'nt', len(chapters)])
        total += sum(len(c) for c in chapters)
    print(json.dumps(table, separators=(',', ':')))
    print('verses', total, file=sys.stderr)


if __name__ == '__main__':
    main()
