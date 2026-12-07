#!/usr/bin/env python3
"""Builds the archive list on the Never Again page from public/data/archive.json.

The list is plain HTML so it reads without JavaScript and search engines can index it;
js/na-archive.js adds the search box and the "Show on the globe" buttons.

Run after editing archive.json:   python3 tools/archive_section.py
It rewrites everything between <!-- ARCHIVE:START --> and <!-- ARCHIVE:END --> in
public/never_again.html (the markers are added before the report form the first time).
"""
import html, json, os, re, datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, 'public', 'data', 'archive.json')
PAGE = os.path.join(ROOT, 'public', 'never_again.html')

COUNTRY = {'NGA': 'Nigeria', 'AUS': 'Australia', 'COD': 'DR Congo', 'DEU': 'Germany', 'GBR': 'United Kingdom',
           'ISR': 'Israel', 'LKA': 'Sri Lanka', 'SYR': 'Syria', 'PAK': 'Pakistan', 'IND': 'India', 'BFA': 'Burkina Faso',
           'MLI': 'Mali', 'NER': 'Niger', 'CMR': 'Cameroon', 'MOZ': 'Mozambique', 'USA': 'United States', 'FRA': 'France'}
ALIASES = {'GBR': 'uk britain england', 'COD': 'congo drc', 'USA': 'usa america', 'ISR': 'israeli'}
GROUP = {
    'christians': ('Christians', 'christian christians church churches believers worshippers'),
    'jews': ('Jewish people', 'jewish jew jews synagogue antisemitic antisemitism'),
    'muslims': ('Muslims', 'muslim muslims mosque'),
    'communities': ('Whole communities', 'community communities village villages'),
}
MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']


def e(t):
    return html.escape(str(t), quote=True)


def nice_date(iso, short=False):
    y, m, d = (int(x) for x in iso.split('-'))
    return f'{d} {MONTHS[m - 1][:3] if short else MONTHS[m - 1]} {y}'


def place_line(ev):
    country = COUNTRY.get(ev['c'], ev['c'])
    p = ev['place']
    return p if country.lower() in p.lower() else f'{p}, {country}'


def build(d):
    evs = sorted(d['events'], key=lambda x: x['d'], reverse=True)
    killed = sum(x.get('k') or 0 for x in evs)
    taken = sum(x.get('a') or 0 for x in evs)
    out = []
    out.append('<!-- ARCHIVE:START (built by tools/archive_section.py from public/data/archive.json; edit the data, then run the script) -->')
    out.append('    <section class="na-arch" id="archive" aria-labelledby="archTitle">')
    out.append('        <div class="na-arch-head">')
    out.append('            <h2 id="archTitle">The archive</h2>')
    out.append('            <p>Attacks on Christians, on Jewish people and on whole communities, in Nigeria and around the world, since 2019. Every entry is checked against the sources listed with it before it goes up. Where reports differ, the range is shown.</p>')
    out.append(f'            <p class="na-arch-sum"><span><b>{len(evs)}</b> attacks</span><span><b>{killed:,}+</b> killed</span>' +
               (f'<span><b>{taken:,}</b> abducted</span>' if taken else '') +
               f'<span>Updated {nice_date(d["updated"])}</span></p>')
    out.append('        </div>')
    out.append('        <div class="na-arch-tools" data-arch-tools hidden>')
    out.append('            <label class="na-arch-label" for="archQ">Search the archive</label>')
    out.append('            <input class="na-arch-q" id="archQ" type="search" placeholder="Try Plateau, 2025, church or Jewish" autocomplete="off" spellcheck="false">')
    out.append('            <div class="na-arch-chips" role="group" aria-label="Who was attacked">')
    out.append('                <button type="button" data-grp="" aria-pressed="true">Everyone</button>')
    for k, (label, _) in GROUP.items():
        if any(x['grp'] == k for x in evs):
            out.append(f'                <button type="button" data-grp="{k}" aria-pressed="false"><i class="na-ev-dot na-ev-dot--{k}" aria-hidden="true"></i>{label}</button>')
    out.append('            </div>')
    out.append('            <p class="na-arch-count" aria-live="polite"></p>')
    out.append('        </div>')
    out.append('        <div class="na-arch-list">')
    year = None
    for ev in evs:
        y = ev['d'][:4]
        if y != year:
            if year is not None:
                out.append('            </ol>')
            year = y
            out.append(f'            <h3 class="na-arch-year" data-year="{y}">{y}</h3>')
            out.append(f'            <ol class="na-arch-ol" data-year="{y}">')
        label, words = GROUP.get(ev['grp'], GROUP['communities'])
        country = COUNTRY.get(ev['c'], ev['c'])
        month = MONTHS[int(ev['d'][5:7]) - 1]
        text = ' '.join([ev['t'], ev['place'], ev.get('st') or '', ev.get('lga') or '', country, ALIASES.get(ev['c'], ''),
                         label, words, ev.get('by') or '', ev['s'], ev.get('kn') or '', ev.get('an') or '', y, month])
        text = re.sub(r'\s+', ' ', text.lower()).strip()
        toll = ' · '.join(x for x in [ev.get('kn'), ev.get('an')] if x)
        where = ''
        if ev.get('prec') == 'lga':
            where = f' The globe marks it at the centre of {e(ev.get("lga") or "the area")}, not the exact spot.'
        elif ev.get('prec') == 'state':
            where = f' The globe marks it at the centre of {e(ev.get("st") or "the state")} State, not the exact spot.'
        out.append(f'                <li class="na-ev" id="ev-{e(ev["id"])}" data-ev="{e(ev["id"])}" data-grp="{e(ev["grp"])}" data-text="{e(text)}">')
        out.append(f'                    <time class="na-ev-when" datetime="{ev["d"]}">{nice_date(ev["d"], True)}</time>')
        out.append('                    <div class="na-ev-body">')
        out.append(f'                        <h4 class="na-ev-title">{e(ev["t"])}</h4>')
        out.append(f'                        <p class="na-ev-place"><i class="na-ev-dot na-ev-dot--{e(ev["grp"])}" aria-hidden="true"></i>{e(place_line(ev))}</p>')
        if toll:
            out.append(f'                        <p class="na-ev-toll">{e(toll)}</p>')
        out.append(f'                        <p class="na-ev-sum">{e(ev["s"])}</p>')
        out.append(f'                        <p class="na-ev-meta">Victims: {e(label)}. Attackers: {e(ev.get("by") or "not known")}.{where}</p>')
        links = ', '.join(f'<a href="{e(u)}" target="_blank" rel="noopener">{e(t)}</a>' for t, u in ev['src'])
        out.append(f'                        <p class="na-ev-src">Sources: {links}</p>')
        out.append(f'                        <button type="button" class="na-ev-map" data-ev="{e(ev["id"])}" hidden>Show on the globe</button>')
        out.append('                    </div>')
        out.append('                </li>')
    if year is not None:
        out.append('            </ol>')
    out.append('            <p class="na-arch-none" hidden>No attacks in the archive match that. Try a place, a year or a word like church.</p>')
    out.append('        </div>')
    out.append('        <p class="na-arch-foot">Know of an attack that should be here? <a href="#report">Report it</a> and our team will check it against other sources before it is added.</p>')
    out.append('    </section>')
    out.append('    <!-- ARCHIVE:END -->')
    return '\n'.join(out)


def main():
    d = json.load(open(DATA, encoding='utf-8'))
    page = open(PAGE, encoding='utf-8').read()
    block = build(d)
    if '<!-- ARCHIVE:START' in page:
        page = re.sub(r'<!-- ARCHIVE:START.*?<!-- ARCHIVE:END -->', lambda m: block, page, count=1, flags=re.S)
    else:
        mark = '    <!-- Report Form Section -->'
        assert mark in page, 'report section marker not found'
        page = page.replace(mark, '    ' + block + '\n\n' + mark, 1)
    open(PAGE, 'w', encoding='utf-8').write(page)
    print('archive section:', len(d['events']), 'entries')


if __name__ == '__main__':
    main()
