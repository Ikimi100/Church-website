#!/usr/bin/env python3
"""
Apply the shared Messianic Realities header, footer, icons and stylesheet to every page.

Run from the repo root:   python3 tools/mm_apply.py
Safe to run again: it recognises pages that already have the shared header/footer and
just refreshes them from the templates below.
"""
import re, glob, os, sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public')
VER = '202612071'
BRAND = 'Messianic Realities'
SKIP = {'admin.html'}
# Change this when the new domain is connected, then run the script again.
SITE_URL = 'https://messianicrealities.org'
import html as _html


def seo_block(name, t):
    title = re.search(r'<title>([\s\S]*?)</title>', t)
    title = _html.unescape(re.sub(r'\s+', ' ', title.group(1)).strip()) if title else BRAND
    d = re.search(r'<meta\s+name="description"\s+content="([^"]*)"', t)
    if d and d.group(1).strip():
        desc = _html.unescape(d.group(1).strip())
    else:
        body = t[t.find('</header>'):] if '</header>' in t else t
        h1 = body.find('<h1')
        ps = re.findall(r'<p[^>]*>([\s\S]*?)</p>', body[h1 if h1 > 0 else 0:])
        desc = ''
        for ptxt in ps:
            txt = _html.unescape(re.sub(r'<[^>]+>', '', ptxt)).strip()
            txt = re.sub(r'\s+', ' ', txt)
            if len(txt) > 60:
                desc = txt; break
        desc = desc or 'Raising men in the power of the Spirit — sermons, prayer, weekly Torah and giving at Messianic Realities, Suleja.'
    if len(desc) > 158:
        desc = desc[:155].rsplit(' ', 1)[0] + '…'
    url = SITE_URL + '/' + ('' if name == 'index.html' else name[:-5])  # clean address, no .html
    e = lambda s: _html.escape(s, quote=True)
    return ('<meta name="description" content="%s">\n'
            '    <link rel="canonical" href="%s">\n'
            '    <meta property="og:type" content="website">\n'
            '    <meta property="og:site_name" content="%s">\n'
            '    <meta property="og:title" content="%s">\n'
            '    <meta property="og:description" content="%s">\n'
            '    <meta property="og:url" content="%s">\n'
            '    <meta property="og:image" content="%s/images/brand/og-image.jpg">\n'
            '    <meta property="og:image:width" content="1200">\n'
            '    <meta property="og:image:height" content="630">\n'
            '    <meta name="twitter:card" content="summary_large_image">\n'
            '    ' % (e(desc), url, BRAND, e(title), e(desc), url, SITE_URL))

HEADER = '''<header class="mmh" id="mmHeader">
    <div class="mmh-bar">
        <a class="mmh-brand" href="/" aria-label="{brand} — home"><img class="mmh-seal" src="images/brand/seal-128.webp" srcset="images/brand/seal-64.webp 64w, images/brand/seal-128.webp 128w, images/brand/seal-256.webp 256w" sizes="(max-width: 767px) 40px, 54px" width="54" height="54" alt=""><span class="mmh-word"><b>{brand}</b><small>Powered by WHARM</small></span></a>
        <nav class="mmh-nav" aria-label="Main">
            <a href="about_church">About</a>
            <a href="/#ministries">Ministries</a>
            <a href="holy_ghost_assembly">Assembly</a>
            <a href="/#torah">Torah</a>
            <a href="bible">Bible</a>
            <a href="/#calendar">Events</a>
            <a href="items">Store</a>
        </nav>
        <div class="mmh-actions">
            <a class="mmh-live" href="watch"><i aria-hidden="true"></i><span data-mm-live-label>Watch</span></a>
            <a class="mmh-give" href="giving">Give</a>
            <button class="mmh-icon mmh-cart is-empty" type="button" aria-label="Cart"><i class="fas fa-bag-shopping" aria-hidden="true"></i><span class="mmh-badge" id="cartCount">0</span></button>
            <button class="mmh-icon mmh-burger" type="button" data-mm-open aria-controls="mmMenu" aria-expanded="false" aria-label="Open menu"><span></span><span></span><span></span></button>
        </div>
    </div>
</header>
<div class="mmm" id="mmMenu" hidden></div>'''.replace('{brand}', BRAND)

FOOTER = '''<footer class="mmf" id="contact">
    <div class="mmf-wrap">
        <div class="mmf-grid">
            <div class="mmf-brand">
                <a class="mmh-brand" href="/" aria-label="{brand} — home"><img class="mmh-seal" src="images/brand/seal-128.webp" width="54" height="54" alt="" loading="lazy"><span class="mmh-word"><b>{brand}</b><small>Powered by WHARM</small></span></a>
                <p>Raising a generation of Spirit-filled believers who will transform nations through the power of the Holy Ghost.</p>
                <div class="mmf-social">
                    <a href="https://youtube.com/@messianicmovement" target="_blank" rel="noopener noreferrer" aria-label="YouTube"><i class="fab fa-youtube"></i></a>
                    <a href="https://facebook.com/messianicmovement" target="_blank" rel="noopener noreferrer" aria-label="Facebook"><i class="fab fa-facebook-f"></i></a>
                    <a href="https://instagram.com/messianicmovement" target="_blank" rel="noopener noreferrer" aria-label="Instagram"><i class="fab fa-instagram"></i></a>
                    <a href="https://twitter.com/messianicmvmt" target="_blank" rel="noopener noreferrer" aria-label="X (Twitter)"><i class="fab fa-twitter"></i></a>
                </div>
            </div>
            <div>
                <h2>Explore</h2>
                <ul>
                    <li><a href="about_church">About the church</a></li>
                    <li><a href="/#ministries">Ministries</a></li>
                    <li><a href="holy_ghost_assembly">Holy Ghost Assembly</a></li>
                    <li><a href="watch">Watch &amp; sermons</a></li>
                    <li><a href="/#torah">Weekly Torah</a></li>
                    <li><a href="bible">The Bible</a></li>
                    <li><a href="/#calendar">Feasts &amp; events</a></li>
                </ul>
            </div>
            <div>
                <h2>Get involved</h2>
                <ul>
                    <li><a href="prayer_request">Prayer request</a></li>
                    <li><a href="giving">Give</a></li>
                    <li><a href="register">Register / Volunteer</a></li>
                    <li><a href="ministry_school">Ministry School</a></li>
                    <li><a href="divine_episodes">Testimonies</a></li>
                    <li><a href="items">Books &amp; store</a></li>
                </ul>
            </div>
            <div class="mmf-contact-col">
                <h2>Visit us</h2>
                <ul class="mmf-contact">
                    <li><i class="fas fa-location-dot" aria-hidden="true"></i><span>Miracle Land, Behind Sunbeth Filling Station, Rafinseyin, Suleja, Niger State</span></li>
                    <li><i class="fas fa-clock" aria-hidden="true"></i><span>Sundays 8:00 AM, 10:30 AM &amp; 5:00 PM WAT</span></li>
                    <!-- TODO: replace with the real church phone number and email -->
                    <li><i class="fas fa-phone" aria-hidden="true"></i><span>+234 (0) 800 123 4567</span></li>
                    <li><i class="fas fa-envelope" aria-hidden="true"></i><span>info@whgrministry.org</span></li>
                </ul>
                <div class="mmf-cta"><a class="mm-btn mm-btn--gold mm-btn--sm" href="register">Join us</a><a class="mm-btn mm-btn--line mm-btn--sm" href="https://www.google.com/maps/search/?api=1&amp;query=Rafinseyin%2C%20Suleja%2C%20Niger%20State%2C%20Nigeria" target="_blank" rel="noopener">Directions</a></div>
            </div>
        </div>
        <div class="mmf-bottom">
            <p>&copy; <span data-mm-year>2026</span> {brand} &middot; Powered by WHARM</p>
            <p><a href="#top" onclick="window.scrollTo({top:0,behavior:'smooth'});return false;">Back to top &uarr;</a></p>
        </div>
    </div>
</footer>'''.replace('{brand}', BRAND)

HEAD_LINKS = (
    '<link rel="icon" type="image/png" sizes="32x32" href="images/brand/favicon-32.png">\n'
    '    <link rel="apple-touch-icon" href="images/brand/apple-touch-icon.png">\n'
    '    <link rel="manifest" href="site.webmanifest">\n'
    '    <meta name="theme-color" content="#060504">\n'
    f'    <link rel="stylesheet" href="css/mm.css?v={VER}">\n'
)
SCRIPT = (f'<script src="js/mm.js?v={VER}" defer></script>\n'
          f'<script src="js/bible.js?v={VER}" defer></script>\n')


def ids_in(block):
    return set(re.findall(r'\bid="([^"]+)"', block))


def apply(path):
    name = os.path.basename(path)
    t = open(path, encoding='utf-8').read()
    orig = t

    # 0. rename the brand everywhere in the page
    t = t.replace('Messianic Mandate', BRAND).replace('MESSIANIC MANDATE', BRAND.upper()).replace('messianic mandate', BRAND.lower())

    # 1. drop the old shared mobile nav files and any previous copies of ours
    t = re.sub(r'\s*<link[^>]*site-mobile\.css[^>]*>', '', t)
    t = re.sub(r'\s*<script[^>]*site-mobile\.js[^>]*></script>', '', t)
    t = re.sub(r'\s*<link[^>]*css/mm\.css[^>]*>', '', t)
    t = re.sub(r'\s*<script[^>]*js/mm\.js[^>]*></script>', '', t)
    t = re.sub(r'\s*<script[^>]*js/bible\.js[^>]*></script>', '', t)

    # 2. icons / manifest / theme colour: one standard set
    t = re.sub(r'\s*<link[^>]*rel="(?:shortcut )?icon"[^>]*>', '', t)
    t = re.sub(r'\s*<link[^>]*rel="apple-touch-icon"[^>]*>', '', t)
    t = re.sub(r'\s*<link[^>]*rel="manifest"[^>]*>', '', t)
    t = re.sub(r'\s*<meta[^>]*name="theme-color"[^>]*>', '', t)
    seo = seo_block(name, t)
    t = re.sub(r'\s*<meta\s+name="description"[^>]*>', '', t)
    t = re.sub(r'\s*<link[^>]*rel="canonical"[^>]*>', '', t)
    t = re.sub(r'\s*<meta[^>]*property="og:[^"]*"[^>]*>', '', t)
    t = re.sub(r'\s*<meta[^>]*name="twitter:[^"]*"[^>]*>', '', t)
    t = t.replace('</head>', '    ' + seo + HEAD_LINKS + '</head>', 1)

    # 3. header: replace whatever navigation the page had
    stub_ids = set()
    m = re.search(r'<header class="mmh"[\s\S]*?</header>\s*<div class="mmm" id="mmMenu"[^>]*></div>', t)
    if m:
        t = t[:m.start()] + HEADER + t[m.end():]
    else:
        m = (re.search(r'<nav[^>]*\bid="navbar"[^>]*>[\s\S]*?</nav>', t)
             or re.search(r'<header[^>]*class="watch-header"[^>]*>[\s\S]*?</header>', t)
             or re.search(r'<div class="topbar">[\s\S]*?</div>\s*(?=<div class="hero">)', t))
        if m:
            stub_ids = ids_in(m.group(0)) - ids_in(HEADER)
            t = t[:m.start()] + HEADER + t[m.end():]
        else:
            t = re.sub(r'(<body[^>]*>)', r'\1\n' + HEADER, t, count=1)
    # keep any ids the page's own scripts may look up, as invisible stubs
    stubs = ''.join(f'<span id="{i}" hidden aria-hidden="true"></span>' for i in sorted(stub_ids) if f'id="{i}"' not in t)
    if stubs:
        t = t.replace('<div class="mmm" id="mmMenu" hidden></div>', '<div class="mmm" id="mmMenu" hidden></div>\n' + stubs, 1)

    # 4. footer: one footer everywhere (replace the last footer on the page)
    feet = list(re.finditer(r'<footer[\s\S]*?</footer>', t))
    if feet:
        f = feet[-1]
        t = t[:f.start()] + FOOTER + t[f.end():]
    else:
        t = t.replace('</body>', FOOTER + '\n</body>', 1)

    # 4b. tag the body with the page name so mm.css can fix single pages
    page = name[:-5]
    t = re.sub(r'<body(?![^>]*data-page=)([^>]*)>', lambda m: f'<body data-page="{page}"{m.group(1)}>', t, count=1)

    # 5. shared script last
    t = t.replace('</body>', SCRIPT + '</body>', 1)

    # 6. on the home page, in-page links should not reload the page
    if name == 'index.html':
        for blk in (HEADER, FOOTER):
            t = t.replace(blk, blk.replace('href="/#', 'href="#'))

    if t != orig:
        open(path, 'w', encoding='utf-8').write(t)
    return stub_ids


if __name__ == '__main__':
    pages = sorted(glob.glob(os.path.join(ROOT, '*.html')))
    for p in pages:
        if os.path.basename(p) in SKIP:
            continue
        s = apply(p)
        if s and len(sys.argv) > 1:
            print(os.path.basename(p), 'stubs:', sorted(s))
    print('done', len(pages) - len(SKIP), 'pages')
