#!/usr/bin/env python3
"""
Image clean-up for the Messianic Realities site.

1. Points references to photos that don't exist at a real photo that does.
2. Makes a compressed WebP copy of every photo the pages use (images/opt/*.webp)
   and points the pages at it. The original files are left untouched.
3. Shrinks hot-linked Unsplash photos (smaller width, WebP via auto=format).
4. Adds loading="lazy" to images below the top of the page.

Run from the repo root:  python3 tools/mm_images.py
"""
import os, re, glob
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public')
IMG = os.path.join(ROOT, 'images')
OPT = os.path.join(IMG, 'opt')
os.makedirs(OPT, exist_ok=True)

# photos the pages ask for that were never uploaded -> nearest real photo
MISSING = {
    'featured-sermon.jpg': 'live-service.jpg',
    'teaching-1.jpg': 'sermons.jpg', 'teaching-2.jpg': 'bible-school.jpg', 'teaching-3.jpg': 'faith-dimension.jpg',
    'teaching-4.jpg': 'prayer-room.jpg', 'teaching-5.jpg': 'holy-ghost-assembly.jpg',
    'sermon-1.jpg': 'zion-worship.jpg', 'sermon-2.jpg': 'live-service.jpg', 'sermon-3.jpg': 'testimonies.jpg',
    'sermon-4.jpg': 'holy-ghost-assembly.jpg', 'sermon-5.jpg': 'never-again.jpg',
    'conference-1.jpg': 'holyland.jpg', 'conference-2.jpg': 'live-service.jpg', 'conference-3.jpg': 'global-response.jpg',
    'conference-4.jpg': 'zion-worship.jpg',
    'cat-worship.jpg': 'zion-worship.jpg', 'cat-testimonies.jpg': 'testimonies.jpg', 'cat-prophecy.jpg': 'faith-dimension.jpg',
    'cat-healing.jpg': 'prayer-room.jpg', 'cat-deliverance.jpg': 'never-again.jpg', 'cat-bible.jpg': 'bible-school.jpg',
    'prayer-hands.jpg': 'prayer-room.jpg',
    'compassion-hero.jpg': 'compassion.jpg', 'operation-refugee.jpg': 'global-response.jpg',
    'operation-disaster.jpg': 'compassion.jpg', 'operation-africa.jpg': 'gospel-revolution.jpg',
}
# named people with no real photo: show the church seal instead of a stranger's face
SEAL_FOR = {'missionary-peter.jpg', 'missionary-sarah.jpg', 'missionary-carlos.jpg'}

MAXW = 1600
REF = re.compile(r'images/([A-Za-z0-9_%\-./ ]+?\.(?:jpe?g|png|JPE?G|PNG))')


def webp_for(rel):
    """rel is a path under images/. Returns the images/opt/... path of its WebP copy."""
    src = os.path.join(IMG, rel)
    stem = os.path.splitext(rel.replace('/', '__'))[0]
    dst_rel = f'opt/{stem}.webp'
    dst = os.path.join(IMG, dst_rel)
    if not os.path.exists(dst) or os.path.getmtime(dst) < os.path.getmtime(src):
        im = Image.open(src)
        has_alpha = im.mode in ('RGBA', 'LA', 'P')
        im = im.convert('RGBA' if has_alpha else 'RGB')
        if im.width > MAXW:
            im = im.resize((MAXW, round(im.height * MAXW / im.width)), Image.LANCZOS)
        im.save(dst, 'WEBP', quality=72, method=6)
    return 'images/' + dst_rel


def fix_text(t, is_html):
    # keep link-preview tags (WhatsApp/Facebook want JPG/PNG): protect them
    protected = []
    if is_html:
        def keep(m):
            protected.append(m.group(0)); return f'\x00{len(protected) - 1}\x00'
        t = re.sub(r'<meta[^>]+(?:og:image|twitter:image)[^>]*>', keep, t)

    def swap(m):
        rel = m.group(1)
        name = os.path.basename(rel)
        if name in SEAL_FOR:
            return 'images/brand/seal-256.webp'
        if not os.path.exists(os.path.join(IMG, rel)) and name in MISSING:
            rel = MISSING[name]
        if not os.path.exists(os.path.join(IMG, rel)) or rel.startswith(('opt/', 'brand/')):
            return m.group(0)
        return webp_for(rel)
    t = REF.sub(swap, t)

    # hot-linked Unsplash photos: smaller and WebP
    def unsplash(m):
        url = m.group(0)
        w = re.search(r'[?&]w=(\d+)', url)
        width = int(w.group(1)) if w else 1600
        width = 1280 if width > 1000 else min(width, 640)
        base = url.split('?')[0]
        return f'{base}?auto=format&fit=crop&w={width}&q=70'
    t = re.sub(r'https://images\.unsplash\.com/photo-[A-Za-z0-9\-]+(?:\?[^"\')\s]*)?', unsplash, t)

    if is_html:
        # lazy-load every <img> except the header logo and hero images
        def lazy(m):
            tag = m.group(0)
            if 'loading=' in tag or 'fetchpriority' in tag or 'mmh-seal' in tag or re.search(r'class="[^"]*hero', tag):
                return tag
            return tag[:-1].rstrip('/').rstrip() + ' loading="lazy" decoding="async">'
        t = re.sub(r'<img\b[^>]*>', lazy, t)
        t = re.sub(r'\x00(\d+)\x00', lambda m: protected[int(m.group(1))], t)
    return t


if __name__ == '__main__':
    files = glob.glob(os.path.join(ROOT, '*.html')) + [os.path.join(ROOT, 'style.css'), os.path.join(ROOT, 'script.js')]
    changed = 0
    for f in files:
        t = open(f, encoding='utf-8').read()
        n = fix_text(t, f.endswith('.html'))
        if n != t:
            open(f, 'w', encoding='utf-8').write(n); changed += 1
    tot = sum(os.path.getsize(os.path.join(OPT, x)) for x in os.listdir(OPT))
    print(f'updated {changed} files; images/opt now {len(os.listdir(OPT))} files, {tot / 1048576:.1f} MB')
