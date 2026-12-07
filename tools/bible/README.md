# Bible and World Watch List data builders

- `build_bible.py` writes `public/bible/b/*.json`. It reads:
  - the JPS TANAKH files from Sefaria's export, `json/Tanakh/**/English/Tanakh The Holy Scriptures, published by JPS.json` (git history of github.com/Sefaria/Sefaria-Export-Archive);
  - `wmb.tsv`, the World Messianic Bible lined up by verse (BibleNLP ebible corpus, `eng-engwmb.txt` with `vref.txt`).
- `versification.py` holds the English-to-JPS verse-number rules. Run it on its own to check them against the WEB English numbering.
- `build_gev_data.py` writes `public/data/godseye-wwl2026.json` from the World Watch List table and Natural Earth borders, simplified with mapshaper.

The input paths at the top of each script point to the build machine. Change them before you run a script.
