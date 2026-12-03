# Messianic Realities website: quick guide

Plain HTML/CSS/JS in `public/`. There is no build step.

## One look for every page
- `public/css/mm.css` is the one shared stylesheet. It holds the header, the logo sizes, the menu, the phone tab bar, the footer and the home hero.
- `public/js/mm.js` is the one shared script. It holds the menu tiles, the phone tab bar, the service times, the YouTube channel and the cart badge.
- Each page also keeps its own page styles. `mm.css` loads last, so it wins wherever they clash.

## Common edits
| To change… | Edit |
|---|---|
| Menu tiles / phone tab bar | `MENU` and `TABS` at the top of `js/mm.js` |
| Service times ("Next service" label) | `SERVICES` in `js/mm.js` (times are West Africa Time) |
| YouTube live stream | `MM_YOUTUBE` in `js/mm.js`. Add the channel ID that starts with `UC…` and the live stream shows on the site |
| Header links, footer, phone/email | the templates in `tools/mm_apply.py`, then run it (see below) |
| Domain for link previews | `SITE_URL` in `tools/mm_apply.py`, then run it. Also update `public/sitemap.xml` and `public/robots.txt` |
| Torah schedule / feast calendar | `torahPortions` and `calendarEvents` in `public/script.js` |

## Phone layout (screens up to 767px wide)
All phone rules sit in `max-width: 767px` blocks at the end of `css/mm.css`, so the desktop look is never affected.
- **Side margin:** 20px on every page (`--mm-g`).
- **Headings and page heroes:** left aligned on phones; end-of-page call-to-action blocks stay centred.
- **Buttons** in heroes and call-to-action blocks share one shape (pill, 50px tall, sentence case).
- **Long lists of big cards** scroll sideways on phones with a small gold progress bar. The list of rails is `PHONE_RAILS` in `js/mm.js`; add a selector there to rail another list.
- **Short icon cards** (values, ministries, steps, curriculum and similar) become one tidy list. The selectors are in the "Short icon cards" rule in `mm.css`.
- **People** (leaders, faculty) and **store products** show two per row.
- To show different words on phone and desktop, wrap them in `<span class="mm-dsk">…</span><span class="mm-mob">…</span>`.

## After editing a template, or adding a page
```
python3 tools/mm_apply.py      # puts the shared header, footer, icons and share tags on every page
python3 tools/mm_images.py     # compresses any new photos and lazy-loads images
```
Both are safe to run again. When you change `mm.css` or `mm.js`, bump `VER` in `tools/mm_apply.py` and re-run it, so phones fetch the new version.

## Images
Compressed copies live in `public/images/opt/` and the logo files in `public/images/brand/`. The original photos are untouched.

## Forms and the backend (Neon + Vercel)
The prayer request, newsletter (home page and store) and Register forms send to small functions in `api/`. Each function saves the entry in the Neon database. They run on Vercel, so they only work on the live site, not when you open the files directly.

| File | What it does |
|---|---|
| `api/prayer.js` | saves prayer requests and emails the prayer team |
| `api/subscribe.js` | saves newsletter sign-ups (a repeat email is ignored) |
| `api/register.js`, `api/options.js` | Register / Volunteer page |
| `api/admin/…` | sign-in and data for `admin.html` |

The tables are created automatically the first time someone sends a form. There is no setup step.

**Settings** (Vercel → church-website → Settings → Environment Variables):
| Name | Needed? | What |
|---|---|---|
| `DATABASE_URL` | yes | added automatically when you connect Neon under **Storage** |
| `ADMIN_PASSWORD` | yes | the password for `yoursite/admin.html` (choose a long one) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | for email alerts | e.g. Gmail: `smtp.gmail.com`, `465`, the address, and a Google app password |
| `NOTIFY_PRAYER_TO` | for email alerts | who receives new prayer requests (comma-separated) |
| `NOTIFY_REGISTER_TO` | for email alerts | who receives new registrations |

After you change a setting, redeploy so it takes effect: Vercel → Deployments → ⋯ → Redeploy.
Spam protection: each form has a hidden trap field, and a connection can send only a few entries every 10 minutes.

## Weekly Torah studies

- Each `weekly-*.html` page has three sections (Messianic Insights, Gospel Insights, Thematic Focus) written for Messianic Realities.
- Scripture quote blocks are word for word: the Tanakh from the JPS TANAKH translation as printed in *The Jewish Study Bible* (used under Creative Commons BY-NC 4.0, credited on each page), and the New Testament from the World Messianic Bible (public domain).
- If you edit a quote, copy it exactly from one of those two translations, so the note stays true.

## Home hero image

- The painting is *Jerusalem from the Mount of Olives* by Frederic Edwin Church (1870). It's public domain, from Wikimedia Commons (Google Art Project scan).
- Files: `images/opt/hero-art-1000/1600/2400.webp` for wide screens, and `hero-art-m-720/1080.webp` for phones. The phone files are a portrait crop with the city in the upper half.
- The small credit line in the hero is `.mmhero-credit` in index.html.

## Inner page hero paintings

- 15 inner pages show a public-domain painting behind the hero, added by `tools/art_heroes.py`. The list of pages, paintings, credits and focus points is at the top of that script.
- Image files: `images/opt/art-<page>-1000/1600/2400.webp`.
- The styles are in mm.css under "INNER PAGE HEROES · PAINTINGS". The page's old photo layer is hidden, not deleted.
- The 47 weekly Torah pages each show a public-domain painting of their portion: `images/opt/wk-<portion>-1000/1600.webp`. The credit line is `.mm-art-credit` inside `.study-hero`.
