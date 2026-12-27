#!/usr/bin/env python3
"""Builds the Messianic feast pages (public/feast-<slug>.html) and the overview (public/feasts.html)
from tools/content/feasts.py, using the weekly study page (public/weekly-bo.html) as the design.

    pip install pyluach        # Hebrew calendar, used for the dates
    python3 tools/gen_feasts.py
    python3 tools/mm_apply.py  # shared header, footer and SEO tags

Dates are worked out from the Hebrew calendar for the years in YEARS, so to show later years just
extend YEARS and run it again. Scripture quotes are taken word for word from public/bible/b/*.json
(JPS for the Tanakh, World Messianic Bible for the New Testament).
"""
import datetime as dt
import html
import json
import os
import re
import sys

from pyluach import dates as hd, hebrewcal

HERE = os.path.dirname(os.path.abspath(__file__))
PUB = os.path.join(HERE, '..', 'public')
sys.path.insert(0, os.path.join(HERE, 'content'))
from feasts import FEASTS  # noqa: E402

YEARS = range(5787, 5792)          # Hebrew years to compute (5787 = 2026–27)
TODAY = dt.date.today()
VER = '202612272'
SUNDOWN, NIGHTFALL = '18:30', '19:30'
MONTHS = {1: 'Nisan', 2: 'Iyar', 3: 'Sivan', 4: 'Tammuz', 5: 'Av', 6: 'Elul', 7: 'Tishrei', 8: 'Cheshvan',
          9: 'Kislev', 10: 'Tevet', 11: 'Shevat', 12: 'Adar', 13: 'Adar II'}

e = lambda s: html.escape(str(s), quote=True)
_bible = {}


def verses(book, ch, v1, v2=None):
    if book not in _bible:
        _bible[book] = json.load(open(os.path.join(PUB, 'bible', 'b', book + '.json'), encoding='utf-8'))
    out = []
    for n in range(v1, (v2 or v1) + 1):
        t = _bible[book]['c'][ch - 1][n - 1]
        t = re.sub(r'<sup.*?</sup>', '', t)
        t = re.sub(r'([A-Z])<small>([A-Z]+)</small>', lambda m: m.group(1) + m.group(2), t)   # L<small>ORD</small> -> LORD
        t = re.sub(r'<br\s*/?>', ' ', t)
        t = re.sub(r'<[^>]+>', '', t)
        out.append(re.sub(r'\s+', ' ', t).strip())
    text = ' '.join(out)
    text = re.sub(r'^[“"]|[”"]$', '', text) if text.count('“') != text.count('”') else text
    return text


def heb_label(d):
    h = d.to_heb() if hasattr(d, 'to_heb') else hd.GregorianDate(d.year, d.month, d.day).to_heb()
    return h.day, MONTHS[h.month], h.year


def fmt_day(d):
    return d.strftime('%A ') + str(d.day) + d.strftime(' %B %Y')


def occurrences(f):
    c = f['calc']
    out = []
    for hy in YEARS:
        m = c['month']
        if m == 'adar':
            m = 13 if hebrewcal.Year(hy).leap else 12
        start = hd.HebrewDate(hy, m, c['day']).to_pydate()
        last = start + dt.timedelta(days=c['days'] - 1)
        if c.get('evening_event'):          # Passover: the Seder is on the evening of 14 Nisan
            eve, end = start, start + dt.timedelta(days=1)
            label = 'Seder at sundown, ' + fmt_day(eve)
            main = 'Seder night: ' + fmt_day(eve)
            hd1 = heb_label(hd.GregorianDate(start.year, start.month, start.day))
            sub = '%d %s %d · the feast goes on through 15 Nisan' % hd1
        else:
            eve, end = start - dt.timedelta(days=1), last
            label = ('First candle at sundown, ' if c.get('hanukkah') else 'Begins at sundown, ') + fmt_day(eve)
            if c['days'] == 1:
                main = fmt_day(start)
            else:
                main = fmt_day(start) + ' – ' + fmt_day(last)
            a = heb_label(hd.GregorianDate(start.year, start.month, start.day))
            b = heb_label(hd.GregorianDate(last.year, last.month, last.day))
            if c['days'] == 1:
                hebtxt = '%d %s %d' % a
            elif a[1] == b[1]:
                hebtxt = '%d–%d %s %d' % (a[0], b[0], a[1], a[2])
            else:
                hebtxt = '%d %s – %d %s %d' % (a[0], a[1], b[0], b[1], b[2])
            sub = hebtxt + ' · ' + ('first candle' if c.get('hanukkah') else 'begins') + ' at sundown the evening before'
        out.append({'eve': eve, 'end': end, 'label': label, 'main': main, 'sub': sub,
                    'eve_iso': eve.isoformat() + 'T' + SUNDOWN, 'end_iso': end.isoformat() + 'T' + NIGHTFALL})
    out.sort(key=lambda o: o['eve'])
    return [o for o in out if o['end'] >= TODAY]


def days_left(o):
    n = (o['eve'] - TODAY).days
    if o['eve'] <= TODAY <= o['end']:
        return 'Happening now'
    if n <= 0:
        return 'Tonight'
    if n == 1:
        return 'Tomorrow evening'
    return 'In %d days' % n


def occ_attr(occ):
    return e(json.dumps([[o['eve_iso'], o['end_iso'], o['label']] for o in occ[:4]], ensure_ascii=False))


def plain_hebrew(s):
    return re.sub('[\u0591-\u05C7]', '', s)


def blocks_html(blocks):
    out = []
    for b in blocks:
        if b[0] == 'p':
            out.append('                <p>%s</p>' % b[1])
        elif b[0] == 'q':
            _, book, ch, v1, v2, cite = b
            out.append('                <div class="scripture-quote">\n                    “%s”\n                    <cite>%s</cite>\n                </div>'
                       % (e(verses(book, ch, v1, v2)), e(cite)))
        elif b[0] == 'box':
            out.append('                <div class="highlight-box">\n                    <h3>%s</h3>\n                    <p>%s</p>\n                </div>' % (e(b[1]), b[2]))
    return '\n\n'.join(out)


def section(num, title, body):
    return ('        <section class="content-section">\n'
            '            <div class="section-header">\n'
            '                <span class="section-number">%02d</span>\n'
            '                <h2 class="section-title">%s</h2>\n'
            '            </div>\n'
            '            <div class="section-body">\n%s\n            </div>\n'
            '        </section>' % (num, e(title), body))


def hero_img(img):
    if not img:
        return '            <div class="hero-bg hero-bg--plain" aria-hidden="true"></div>'
    base, w, h, has1600, alt = img
    if has1600:
        src, srcset = 'images/opt/%s-1600.webp' % base, 'images/opt/%s-1000.webp 1000w, images/opt/%s-1600.webp %dw' % (base, base, w)
    else:
        src, srcset = 'images/opt/%s-1000.webp' % base, 'images/opt/%s-1000.webp 1000w' % base
    return ('        <div class="hero-bg">\n            <img src="%s" srcset="%s" sizes="100vw" width="%d" height="%d" alt="%s" class="hero-image" decoding="async" fetchpriority="high">\n        </div>'
            % (src, srcset, w, h, e(alt)))


def reading_card(label, icon, ref):
    m = re.match(r'^(.*?)\s(\d[\s\S]*)$', ref)
    book, r = (m.group(1), m.group(2)) if m else (ref, '')
    return ('            <div class="reading-card">\n                <div class="reading-icon"><i class="fas %s" aria-hidden="true"></i></div>\n'
            '                <div class="reading-label">%s</div>\n                <div class="reading-text">%s</div>\n                <div class="reading-ref">%s</div>\n            </div>'
            % (icon, e(label), e(book), e(r)))


def replace_between(src, start, end, new, keep_end=True):
    i = src.index(start)
    j = src.index(end, i + len(start))
    return src[:i] + new + (src[j:] if keep_end else src[j + len(end):])


def finish(t, title, desc, slug):
    t = re.sub(r'<title>[\s\S]*?</title>', '<title>%s</title>' % e(title), t, count=1)
    t = re.sub(r'<meta\s+name="description"\s+content="[^"]*">', '<meta name="description" content="%s">' % e(desc), t, count=1)
    t = re.sub(r'\s*<link[^>]*rel="canonical"[^>]*>', '', t)
    t = re.sub(r'\s*<meta[^>]*property="og:[^"]*"[^>]*>', '', t)
    t = re.sub(r'\s*<meta[^>]*name="twitter:[^"]*"[^>]*>', '', t)
    t = re.sub(r'<body data-page="[^"]*">', '<body data-page="%s">' % slug, t, count=1)
    t = t.replace('</head>', '    <link rel="stylesheet" href="css/feasts.css?v=%s">\n</head>' % VER, 1)
    t = re.sub(r'(<script src="js/mm\.js)', '<script src="js/feasts.js?v=%s" defer></script>\n\\1' % VER, t, count=1)
    return t


def build_feast(f, nxt, tpl):
    occ = occurrences(f)
    o = occ[0]
    t = tpl
    hero = (
        '<section class="study-hero">\n' + hero_img(f['img']) + '\n\n'
        '        <div class="hero-content">\n'
        '            <div class="hero-meta">\n'
        '                <span class="meta-badge"><i class="fas fa-calendar-days" aria-hidden="true"></i> %s feast</span>\n'
        '                <div class="meta-divider"></div>\n'
        '                <span class="meta-date">%s</span>\n'
        '            </div>\n\n'
        '            <div class="hero-hebrew" lang="he" dir="rtl">%s</div>\n'
        '            <h1 class="hero-title">%s</h1>\n'
        '            <p class="hero-subtitle">%s — %s</p>\n'
        '            <p class="feast-when" data-occ="%s"><span class="feast-when-left js-left">%s</span><span class="feast-when-date js-date">%s</span></p>\n'
        '            <p class="feast-greeting">Greeting: <span lang="he" dir="rtl">%s</span> <i>%s</i>, “%s”</p>\n'
        '        </div>\n\n'
        '        <div class="scroll-indicator">\n            <span>Explore</span>\n            <div class="scroll-line"></div>\n        </div>\n'
        '%s'
        '    </section>' % (
            e(f['season']), e(f['hebdate']), e(plain_hebrew(f['heb'])), e(f['name']), e(f['translit']), e(f['subtitle']),
            occ_attr(occ), days_left(o), e(o['label']),
            e(f['greeting'][0]), e(f['greeting'][1]), e(f['greeting'][2]),
            ('        <p class="mm-art-credit">%s</p>\n' % f['credit']) if f['credit'] else ''))
    t = replace_between(t, '<section class="study-hero">', '</section>', hero, keep_end=False)

    readings = ('<div class="readings-bar">\n        <div class="readings-inner">\n'
                + '\n'.join(reading_card(*r) for r in f['readings'])
                + '\n        </div>\n'
                + ('        <p class="readings-also">%s</p>\n' % e(f['also']) if f.get('also') else '')
                + '    </div>\n\n    ')
    t = replace_between(t, '<div class="readings-bar">', '<!-- Main Content -->', readings)

    h = f['home']
    home_body = ('                <p>%s</p>\n' % e(h['intro'])
                 + '                <ul class="feast-prep">\n                    <li class="feast-prep-title" style="padding:0">Before the feast</li>\n'
                 + ''.join('                    <li>%s</li>\n' % e(x) for x in h['prep'])
                 + '                </ul>\n'
                 + '                <ol class="feast-steps">\n'
                 + ''.join('                    <li><h3>%s</h3><p>%s</p></li>\n' % (e(a), e(b)) for a, b in h['steps'])
                 + '                </ol>\n'
                 + '                <div class="highlight-box">\n                    <h3>With children</h3>\n                    <p>%s</p>\n                </div>' % e(h['family']))
    bless_body = ('                <p>These are the traditional blessings, in Hebrew, in English letters, and in English. Say them in whichever language you are comfortable with.</p>\n'
                  + '\n'.join('                <div class="blessing">\n                    <p class="blessing-label">%s</p>\n'
                              '                    <p class="blessing-he" lang="he" dir="rtl">%s</p>\n'
                              '                    <p class="blessing-tr">%s</p>\n'
                              '                    <p class="blessing-en">%s</p>\n                </div>' % tuple(e(x) for x in bl)
                              for bl in f['blessings']))
    dates_body = ('                <ul class="feast-dates">\n'
                  + ''.join('                    <li data-eve="%s" data-end="%s"%s><span class="feast-date-main">%s</span><span class="feast-date-sub">%s</span><span class="feast-date-status">%s</span></li>\n'
                            % (o2['eve_iso'], o2['end_iso'], ' class="is-next"' if i == 0 else (' hidden' if i > 2 else ''),
                               e(o2['main']), e(o2['sub']), ('Next' if i == 0 else ''))
                            for i, o2 in enumerate(occ))
                  + '                </ul>\n'
                  + '                <p class="feast-dates-note">Biblical days begin at sundown, so each feast starts on the evening before the date shown. Dates follow the Jewish calendar used by synagogues outside Israel.</p>')
    main = ('<main class="study-content">\n'
            + section(1, 'The appointed time', blocks_html(f['meaning'])) + '\n\n'
            + section(2, 'Messiah in the feast', blocks_html(f['messiah'])) + '\n\n'
            + section(3, 'Keeping it at home', home_body) + '\n\n'
            + section(4, 'Blessings', bless_body) + '\n\n'
            + section(5, 'Coming dates', dates_body) + '\n\n'
            + '        <p class="study-sources">Tanakh quotations are from <em>The JPS TANAKH</em> translation, © 1985, 1999 The Jewish Publication Society, as printed in <em>The Jewish Study Bible</em> (Oxford University Press). Used under a <a href="https://creativecommons.org/licenses/by-nc/4.0/" target="_blank" rel="noopener">Creative Commons Attribution-NonCommercial 4.0</a> license. New Testament quotations are from the World Messianic Bible (public domain). Dates are calculated from the Hebrew calendar and checked against <a href="https://www.hebcal.com/" target="_blank" rel="noopener">Hebcal</a>.</p>\n'
            + '    </main>')
    t = replace_between(t, '<main class="study-content">', '</main>', main, keep_end=False)

    cta = ('<section class="cta-section">\n        <div class="cta-inner">\n'
           '            <h2 class="cta-title">The next appointed time</h2>\n'
           '            <p class="cta-text">After %s comes %s. %s</p>\n'
           '            <div class="cta-actions">\n'
           '                <a href="feast-%s" class="cta-button"><i class="fas fa-arrow-right" aria-hidden="true"></i> %s</a>\n'
           '                <a href="feasts" class="cta-button cta-button--ghost"><i class="fas fa-calendar-days" aria-hidden="true"></i> All the feasts</a>\n'
           '            </div>\n        </div>\n    </section>' % (e(f['name']), e(nxt['name']), e(nxt['blurb']), nxt['slug'], e(nxt['name'])))
    t = replace_between(t, '<section class="cta-section">', '</section>', cta, keep_end=False)

    title = '%s (%s) — Messianic Feasts | Messianic Realities' % (f['name'], f['translit'].split(' · ')[0])
    return finish(t, title, f['desc'], 'feast-' + f['slug'])


SEASONS = [
    ('Spring', 'Spring feasts', 'In the first month, Nisan, and the weeks that follow. Many believers see them fulfilled in Yeshua’s death, burial, resurrection and the gift of the Spirit.'),
    ('Autumn', 'Autumn feasts', 'In the seventh month, Tishrei. Many believers see in them the hope of Messiah’s return and God dwelling with His people.'),
    ('Winter', 'Winter feasts', 'Not among the feasts of Leviticus 23, but kept by the Jewish people for centuries. Yeshua was in the Temple at Hanukkah.'),
]


def build_hub(tpl):
    t = tpl
    allocc = {f['slug']: occurrences(f) for f in FEASTS}
    soon = sorted(FEASTS, key=lambda f: allocc[f['slug']][0]['eve'])[:3]
    hero = (
        '<section class="study-hero">\n'
        '        <div class="hero-bg">\n            <img src="images/opt/wk-ki-tavo-1600.webp" srcset="images/opt/wk-ki-tavo-1000.webp 1000w, images/opt/wk-ki-tavo-1600.webp 1600w" sizes="100vw" width="1600" height="1042" alt="Jerusalem at sunrise from the Mount of Olives" class="hero-image" decoding="async" fetchpriority="high">\n        </div>\n\n'
        '        <div class="hero-content">\n'
        '            <div class="hero-meta">\n'
        '                <span class="meta-badge"><i class="fas fa-calendar-days" aria-hidden="true"></i> Messianic calendar</span>\n'
        '                <div class="meta-divider"></div>\n'
        '                <span class="meta-date">Leviticus 23</span>\n'
        '            </div>\n\n'
        '            <div class="hero-hebrew" lang="he" dir="rtl">מועדי יי</div>\n'
        '            <h1 class="hero-title">The Appointed Times</h1>\n'
        '            <p class="hero-subtitle">Ten feasts through the biblical year, and how each one points to Yeshua</p>\n'
        '        </div>\n\n'
        '        <div class="scroll-indicator">\n            <span>Explore</span>\n            <div class="scroll-line"></div>\n        </div>\n'
        '        <p class="mm-art-credit">Gustav Bauernfeind, <i>Jerusalem from the Mount of Olives at Sunrise</i></p>\n'
        '    </section>')
    t = replace_between(t, '<section class="study-hero">', '</section>', hero, keep_end=False)

    strip = ('<div class="feast-next" aria-label="Coming up">\n        <div class="feast-next-inner">\n'
             + ''.join('            <a href="feast-%s"><p class="feast-next-label">%s</p><p class="feast-next-name">%s</p><p class="feast-next-when">%s · %s</p></a>\n'
                       % (f['slug'], 'Next appointed time' if i == 0 else 'Then', e(f['name']),
                          days_left(allocc[f['slug']][0]), e(allocc[f['slug']][0]['label'])) for i, f in enumerate(soon))
             + '        </div>\n    </div>\n\n    ')
    t = replace_between(t, '<div class="readings-bar">', '<!-- Main Content -->', strip)

    intro = blocks_html([
        ('p', '<strong>God gave Israel a calendar of holy days.</strong> In Leviticus 23 He calls them His appointed times: set meetings between Him and His people, kept at the same season every year. Each one remembers something God has done, and many of them point ahead to something He will do.'),
        ('q', 'leviticus', 23, 2, None, 'Leviticus 23:2'),
        ('p', 'The biblical calendar follows the moon. Each month begins with the new moon, and the year is kept in step with the harvest seasons. Nisan, in spring, is the first month, and Tishrei, in autumn, is the seventh. A day runs from sundown to sundown, as in the creation story: “there was evening and there was morning.”'),
    ])
    why = blocks_html([
        ('p', '<strong>Yeshua kept the feasts.</strong> His family went up to Jerusalem every Passover. He taught in the Temple at Sukkot, walked in its courts at Hanukkah and ate His last Passover with His disciples. The Spirit was poured out on Shavuot. The feasts are the setting of the Gospel story.'),
        ('p', 'For believers today they are not a burden or a way to earn God’s favour, which comes by grace through faith in Messiah. They are a gift: a yearly rehearsal of God’s story that teaches children, joins us with the Jewish people, and keeps our eyes on what is still to come.'),
        ('q', 'colossians', 2, 16, 17, 'Colossians 2:16–17'),
    ])
    year = []
    for key, title, note in SEASONS:
        cards = []
        for f in [x for x in FEASTS if x['season'] == key]:
            occ = allocc[f['slug']]
            cards.append('                    <a class="feast-card" href="feast-%s" data-occ="%s">\n'
                         '                        <p class="feast-card-he" lang="he" dir="rtl">%s</p>\n'
                         '                        <h4>%s</h4>\n'
                         '                        <p class="feast-card-tr">%s · %s</p>\n'
                         '                        <p class="feast-card-blurb">%s</p>\n'
                         '                        <p class="feast-card-when"><span class="js-left">%s</span><span class="js-date">%s</span></p>\n'
                         '                    </a>' % (f['slug'], occ_attr(occ), e(f['heb']), e(f['name']), e(f['translit']), e(f['hebdate']),
                                                     e(f['blurb']), days_left(occ[0]), e(occ[0]['label'])))
        year.append('                <div class="feast-season">\n                    <h3>%s</h3>\n                    <p>%s</p>\n                </div>\n'
                    '                <div class="feast-grid">\n%s\n                </div>' % (e(title), e(note), '\n'.join(cards)))
    main = ('<main class="study-content">\n'
            + section(1, 'God’s calendar', intro) + '\n\n'
            + section(2, 'Why we keep them', why) + '\n\n'
            + section(3, 'The year at a glance', '\n'.join(year)) + '\n\n'
            + '        <p class="study-sources">Tanakh quotations are from <em>The JPS TANAKH</em> translation, © 1985, 1999 The Jewish Publication Society, as printed in <em>The Jewish Study Bible</em> (Oxford University Press). Used under a <a href="https://creativecommons.org/licenses/by-nc/4.0/" target="_blank" rel="noopener">Creative Commons Attribution-NonCommercial 4.0</a> license. New Testament quotations are from the World Messianic Bible (public domain).</p>\n'
            + '    </main>')
    t = replace_between(t, '<main class="study-content">', '</main>', main, keep_end=False)
    cta = ('<section class="cta-section">\n        <div class="cta-inner">\n'
           '            <h2 class="cta-title">Read along every week</h2>\n'
           '            <p class="cta-text">Between the feasts, the weekly Torah portion carries us through the whole Torah once a year, with readings from the Prophets and the Gospels.</p>\n'
           '            <div class="cta-actions">\n'
           '                <a href="/#torah" class="cta-button"><i class="fas fa-scroll" aria-hidden="true"></i> This week’s portion</a>\n'
           '                <a href="bible" class="cta-button cta-button--ghost"><i class="fas fa-book-open" aria-hidden="true"></i> Open the Bible</a>\n'
           '            </div>\n        </div>\n    </section>')
    t = replace_between(t, '<section class="cta-section">', '</section>', cta, keep_end=False)
    return finish(t, 'The Appointed Times — Messianic Feasts Calendar | Messianic Realities',
                  'The biblical feasts of Leviticus 23 plus Hanukkah and Purim, with dates, countdowns, readings, blessings and how each one points to Yeshua.',
                  'feasts')


def main():
    tpl = open(os.path.join(PUB, 'weekly-bo.html'), encoding='utf-8').read()
    order = sorted(FEASTS, key=lambda f: f['order'])
    for i, f in enumerate(order):
        page = build_feast(f, order[(i + 1) % len(order)], tpl)
        open(os.path.join(PUB, 'feast-%s.html' % f['slug']), 'w', encoding='utf-8').write(page)
        print('feast-%s.html' % f['slug'], '→ next:', occurrences(f)[0]['label'])
    open(os.path.join(PUB, 'feasts.html'), 'w', encoding='utf-8').write(build_hub(tpl))
    print('feasts.html')


if __name__ == '__main__':
    main()
