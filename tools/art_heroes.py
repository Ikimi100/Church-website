#!/usr/bin/env python3
"""Put a public-domain painting behind the hero of each inner page.

Images: public/images/opt/art-<page>-<w>.webp (1000/1600/2400 wide).
Run after the images exist. Safe to run again: it replaces its own markup.
"""
import os, re, sys
from PIL import Image

PUB = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public')

# page: (hero class, credit html, desktop focus, phone focus, layout)
ART = {
    'about_church': ('about-hero', 'Henry Ossawa Tanner, <i>Nicodemus Visiting Jesus</i>, 1899', '50% 40%', '62% 50%', 'center'),
    'holy_ghost_assembly': ('page-hero', 'Jean Restout II, <i>Pentecost</i>, 1732', '50% 42%', '50% 45%', 'center'),
    'faith_dimension': ('hero', 'Vincent van Gogh, <i>Still Life with Bible</i>, 1885', '50% 50%', '40% 50%', 'center'),
    'gospel_revolution': ('hero', 'Raphael, <i>St Paul Preaching in Athens</i>, c. 1515–16', '50% 40%', '30% 50%', 'left'),
    'giving': ('give-hero', 'Jean-François Millet, <i>The Gleaners</i>, 1857', '50% 60%', '45% 60%', 'center'),
    'global_response': ('gr-hero', 'Luc-Olivier Merson, <i>Rest on the Flight into Egypt</i>, c. 1880', '50% 50%', '62% 50%', 'center'),
    'compassion_works': ('compassion-hero', 'Rembrandt, <i>Landscape with the Good Samaritan</i>, 1638', '50% 50%', '40% 50%', 'center'),
    'zion_music': ('music-hero', 'Rembrandt, <i>Saul and David</i>, c. 1651–58', '50% 35%', '70% 40%', 'bottom'),
    'prayer_request': ('prayer-hero', 'Jean-François Millet, <i>The Angelus</i>, 1857–59', '50% 55%', '50% 55%', 'center'),
    'items': ('page-hero', 'Jan Davidsz. de Heem, <i>Still Life with Books and a Violin</i>, 1628', '50% 50%', '45% 50%', 'center'),
    'watch': ('hero-banner', 'Carl Bloch, <i>The Sermon on the Mount</i>, 1877', '50% 30%', '35% 30%', 'bottom'),
    'never_again': ('hero', 'Briton Rivière, <i>Daniel’s Answer to the King</i>, 1890', '50% 45%', '40% 50%', 'center'),
    'ministry_school': ('school-hero', 'Raphael, <i>Christ’s Charge to Peter</i>, c. 1515–16', '50% 40%', '35% 45%', 'center'),
    'holy_land_adventure': ('hla-hero', 'David Roberts, <i>Sea of Galilee at Genezareth, Looking Towards Bashan</i>, 1839', '50% 50%', '50% 50%', 'center'),
    'divine_episodes': ('classroom-hero', 'Maurycy Gottlieb, <i>Christ Preaching at Capernaum</i>, 1878–79', '50% 42%', '50% 40%', 'center'),
}


def main():
    for page, (cls, credit, pos, pos_m, layout) in ART.items():
        path = os.path.join(PUB, page + '.html')
        s = open(path, encoding='utf-8').read()
        big = os.path.join(PUB, 'images/opt/art-%s-1600.webp' % page)
        w, h = Image.open(big).size
        has_2400 = os.path.exists(os.path.join(PUB, 'images/opt/art-%s-2400.webp' % page))
        # drop markup from an earlier run
        s = re.sub(r'\s*<div class="mm-art"[^>]*>.*?</div><!-- /mm-art -->', '', s, flags=re.S)
        s = re.sub(r'\s*<p class="mm-art-credit">.*?</p>', '', s, flags=re.S)
        # the hero opening tag (first section with this exact class after the site header)
        start = s.find('</header>')
        m = re.compile(r'<section([^>]*?)class="%s((?: mm-art-host[^"]*)?)"([^>]*)>' % re.escape(cls)).search(s, start)
        assert m, (page, cls)
        attrs_before, _, attrs_after = m.group(1), m.group(2), m.group(3)
        attrs_after = re.sub(r'\s*style="--art-pos[^"]*"', '', attrs_after)
        opening = '<section%sclass="%s mm-art-host mm-art--%s"%s style="--art-pos: %s; --art-pos-m: %s">' % (
            attrs_before, cls, layout, attrs_after, pos, pos_m)
        o = 'images/opt/art-%s-' % page
        wide = '%s1000.webp 1000w, %s1600.webp 1600w' % (o, o) + (', %s2400.webp 2400w' % o if has_2400 else '')
        layer = ('\n        <div class="mm-art" aria-hidden="true"><picture>'
                 '<source media="(max-width: 767px)" srcset="%s1000.webp 1000w, %s1600.webp 1600w" sizes="150vw">'
                 '<img src="%s1600.webp" srcset="%s" sizes="100vw" width="%d" height="%d" alt="" decoding="async" fetchpriority="high">'
                 '</picture></div><!-- /mm-art -->' % (o, o, o, wide, w, h))
        s = s[:m.start()] + opening + layer + s[m.end():]
        # credit just before this hero's closing tag
        hero_start = m.start()
        close = s.find('</section>', hero_start)
        s = s[:close] + '    <p class="mm-art-credit">%s</p>\n    ' % credit + s[close:]
        open(path, 'w', encoding='utf-8').write(s)
        print('ok', page, w, h, '2400' if has_2400 else '')


if __name__ == '__main__':
    main()
