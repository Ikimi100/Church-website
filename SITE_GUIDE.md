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
| `NOTIFY_REPORT_TO` | for email alerts | who receives new persecution reports from the Never Again page (falls back to `NOTIFY_PRAYER_TO`) |
| `CRON_SECRET` | optional | if set, the daily news check accepts only Vercel's scheduler (with this secret) or a signed-in admin |
| `CESIUM_ION_TOKEN` | for the 3D close-up | the Cesium ion token for the globe's street-level 3D view (see Never Again below). Without it the globe works and the 3D button stays hidden |

After you change a setting, redeploy so it takes effect: Vercel → Deployments → ⋯ → Redeploy.
Spam protection: each form has a hidden trap field, and a connection can send only a few entries every 10 minutes.

## Weekly Torah studies

- Each `weekly-*.html` page has three sections (Messianic Insights, Gospel Insights, Thematic Focus) written for Messianic Realities.
- Scripture quote blocks are word for word: the Tanakh from the JPS TANAKH translation as printed in *The Jewish Study Bible* (used under Creative Commons BY-NC 4.0, credited on each page), and the New Testament from the World Messianic Bible (public domain).
- If you edit a quote, copy it exactly from one of those two translations, so the note stays true.

## Feasts (`/feasts` and `/feast-<name>`)
- Ten pages: Passover, Unleavened Bread, Firstfruits, Shavuot, Trumpets, Atonement, Tabernacles, the Eighth Day (Shemini Atzeret · Simchat Torah), Hanukkah and Purim, plus the overview `/feasts` (in the menu as **Feasts**, and in the footer).
- The words live in `tools/content/feasts.py`: readings, "The appointed time", "Messiah in the feast", "Keeping it at home", the blessings and the hero painting. Scripture quotes give a book, chapter and verses; the words are copied from the site Bible when the pages are built, so they always match it.
- Build: `pip install pyluach --break-system-packages`, then `python3 tools/gen_feasts.py`, then `python3 tools/mm_apply.py`. The dates are worked out from the Hebrew calendar for the years in `YEARS` at the top of `tools/gen_feasts.py` (now 5787–5791, which runs to spring 2031). Add a year there and rebuild every year or two.
- In the browser, `js/feasts.js` keeps "In N days" and the next date up to date by itself, hides dates that have passed, and orders the "coming up" strip on `/feasts`. Sundown is taken as 6:30 pm.
- Firstfruits follows the traditional date (16 Nisan); the page says some keep it on the Sunday after Passover instead.
- The home page calendar cards (`calendarEvents` in `script.js`) each have a `page` that links to the feast's page ("About this feast"). When you add next year's dates there, keep the `page`.

## Home hero image

- The painting is *Jerusalem from the Mount of Olives* by Frederic Edwin Church (1870). It's public domain, from Wikimedia Commons (Google Art Project scan).
- Files: `images/opt/hero-art-1000/1600/2400.webp` for wide screens, and `hero-art-m-720/1080.webp` for phones. The phone files are a portrait crop with the city in the upper half.
- The small credit line in the hero is `.mmhero-credit` in index.html.

## Inner page hero paintings

- 15 inner pages show a public-domain painting behind the hero, added by `tools/art_heroes.py`. The list of pages, paintings, credits and focus points is at the top of that script.
- Image files: `images/opt/art-<page>-1000/1600/2400.webp`.
- The styles are in mm.css under "INNER PAGE HEROES · PAINTINGS". The page's old photo layer is hidden, not deleted.
- The 47 weekly Torah pages each show a public-domain painting of their portion: `images/opt/wk-<portion>-1000/1600.webp`. The credit line is `.mm-art-credit` inside `.study-hero`.

## The Bible (`/bible` and clickable references)

- **Translations.** The Tanakh is the JPS TANAKH (1985), CC BY-NC 4.0, from Sefaria's export. The New Testament is the World Messianic Bible (public domain).
- **Files.** One file per book in `bible/b/<book>.json`, e.g. `bible/b/john.json`. They are built by `tools/bible/build_bible.py`.
- **Reader.** `bible.html` with `js/bible-reader.js` and `css/bible.css`. Links look like `/bible?b=john&c=3&v=16-18`, or `/bible?ref=John 3:16`.
- **Clickable references.** `js/bible.js` is on every page and is added by `tools/mm_apply.py`.
  - It turns references such as "John 3:16", "Deut 6:4-5" or "Psalm 23" into buttons that open the verse.
  - Weekly cards, where the book and the verses sit in separate boxes, are handled too.
  - To stop references in one area from becoming buttons, add `data-no-bible` to that area.
- **Verse numbers.** The JPS Tanakh follows the Hebrew numbering, so a few chapters differ from English Bibles. For example, Malachi 4:5 is JPS 3:23, and many psalm titles count as verse 1.
  - References in ordinary pages use English numbering and are converted automatically.
  - Weekly Torah pages already use the JPS numbers.
  - The rules are in `tools/bible/versification.py` and were checked against both texts. A copy sits in `js/bible.js`.

## Never Again page

- **God's Eye View globe** (`js/godseye.js`, `css/godseye.css`, `data/godseye-wwl2026.json`).
  - It loads CesiumJS 1.148.1 from jsDelivr only when someone presses "Open God's Eye View", so visitors on mobile data don't download it by surprise.
  - Imagery: NASA GIBS. Satellites: CelesTrak, positions worked out with satellite.js.
  - The night vision, thermal and CRT looks are the shaders of God's Eye View by Bilawal Sidhu, MIT licence, kept with the licence in `js/godseye-sensors.js`.
- **Data.** Country scores come from the Open Doors World Watch List 2026. Borders are Natural Earth.
  - Each January, update the scores in `tools/bible/build_gev_data.py` and run it.
  - Also update the figures in never_again.html: the figures bar, the briefing and the table.
- **Briefing.** Every figure is listed under Sources at the end of the briefing. Keep it that way when you edit.
- **Report form.**
  - Reports post to `/api/report` and are saved in the `incident_reports` table.
  - They appear in the admin page under "Persecution reports".
  - The form says nothing is published until checked. Keep it that way.
- **Prayer wall.** "I will pray this week" is remembered only in the visitor's browser. There are no public counters.
- **The archive** (`data/archive.json`, the list under the briefing, and the pins on the globe).
  - Add an attack only after checking it against its sources. Each entry lists them in `src`.
  - `prec` says how exact the place is: `town` (the real spot), `lga` or `state` (the centre of the area; the page says so).
  - After editing `archive.json`, run `python3 tools/archive_section.py`. It rebuilds the list on the page so it can be read without JavaScript and found by search engines.
  - The search box filters the list and the pins on the globe together. It matches every word typed against the title, place, state, LGA, country, year, month, who was attacked and the summary.
  - Link to one entry with `never_again#ev-` followed by its `id`.
- **News alerts** (`api/cron/news.js`, admin page → "News alerts").
  - Every morning at about 06:30 Nigerian time (Vercel cron in `vercel.json`), the site asks the free GDELT news index for the last two days of English-language reports. It looks for attacks on Christians and churches, on Jewish people, and for killings and kidnappings in Nigeria.
  - New headlines are saved for review. Nothing is published automatically.
  - In the admin page, open the story and check it against another outlet. Then either dismiss it, or press "Add to archive" and fill in the short form: date, place, map position, toll, summary and sources.
  - Approved entries appear on the Never Again page (list and globe) within about five minutes, through `/api/archive`.
  - "Remove from archive" takes one down again. "Check the news now" runs the search at once.
  - Unread and dismissed alerts are deleted after 45 days. Approved ones are kept.
  - Once a year, copy the approved entries into `data/archive.json` and run `tools/archive_section.py`, so they are in the page itself for search engines.
- **Go to coordinates.** The button opens a box that reads a position typed or pasted in any common form: decimals (`9.0765, 7.3986`), degrees (`9°04′35″N 7°23′55″E`), with N/S/E/W, or a Google Maps link. Visitors can also tap the globe while the box is open. The globe marks the spot and says which country it is in (in Nigeria, the state and LGA), that country's Watch List rank, and the archived attacks within 150 km. With 3D on, it can drop to street level there. It only reads coordinates; it doesn't look up addresses (Google's 3D tiles may only be paired with Google's own address search).
- **Nigeria close-up.** States are shaded by how many archive attacks they hold; LGA lines appear when zoomed in. Boundaries: GRID3 via geoBoundaries (CC BY 4.0), in `data/nigeria-admin.json`.
- **3D close-up** (needs `CESIUM_ION_TOKEN`).
  - The token belongs to the church's free Cesium ion account (ion.cesium.com, user Ikimi100), named "messianicrealities.org globe". It can only read four assets and only works on messianicrealities.org, www.messianicrealities.org and church-website-zeta-nine.vercel.app. If the site moves to another address, add it to the token in ion.
  - It is served to visitors by `api/config.js`. That is safe because of those limits; it can't change the account.
  - Free plan limits each month: 15 GB of streaming, 1,000 Google 3D city loads and 1,000 imagery sessions, and non-commercial use only. To stay inside them the terrain loads only when someone turns 3D on, and the Google city loads only when they go below 30 km, once per visit. Check use at ion.cesium.com → Usage.
  - If the Google city can't load (for example the month's loads are used up), the globe shows Bing aerial photos and OpenStreetMap buildings instead.
