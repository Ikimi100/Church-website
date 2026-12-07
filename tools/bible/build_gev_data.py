import json
rows = """1|North Korea|PRK|16.667|16.667|16.667|16.667|16.667|13.889|97|1|98
2|Somalia|SOM|16.667|16.667|16.667|16.667|16.667|11.111|94|2|94
3|Yemen|YEM|16.667|16.667|16.667|16.667|16.667|9.815|93|3|94
4|Sudan|SDN|14.062|14.183|15.451|15.972|16.094|16.667|92|5|90
5|Eritrea|ERI|14.583|14.904|15.465|15.885|15.899|13.333|90|6|89
6|Syria|SYR|14.583|14.583|14.263|15.104|14.909|16.111|90|18|78
7|Nigeria|NGA|13.542|14.103|14.583|14.909|14.792|16.667|89|7|88
8|Pakistan|PAK|13.438|13.862|14.984|15.039|12.969|16.296|87|8|87
9|Libya|LBY|16.042|15.865|15.946|16.211|16.354|6.111|87|4|91
10|Iran|IRN|14.896|14.583|13.462|15.951|16.51|11.111|87|9|86
11|Afghanistan|AFG|15.625|16.506|15.865|16.406|16.667|4.815|86|10|85
12|India|IND|12.396|13.141|13.221|15.104|13.646|16.111|84|11|84
13|Saudi Arabia|SAU|15.208|15.451|14.904|15.82|16.612|4.259|82|12|81
14|Myanmar|MMR|12.708|11.458|13.221|14.258|12.969|16.296|81|13|81
15|Mali|MLI|11.146|10.069|14.663|12.986|15.241|16.667|81|14|80
16|Burkina Faso|BFA|11.667|9.722|13.542|13.802|14.896|16.111|80|20|76
17|China|CHN|13.438|9.549|12.981|15.833|16.118|11.111|79|15|78
18|Iraq|IRQ|14.167|14.423|14.343|14.909|13.906|7.222|79|17|78
19|Maldives|MDV|15.833|15.625|14.343|15.486|16.536|0.741|79|16|78
20|Algeria|DZA|14.688|14.497|12.179|14.931|16.094|4.815|77|19|77
21|Mauritania|MRT|14.688|14.299|13.862|14.306|15.26|3.148|76|23|74
22|Central African Republic|CAF|10.312|8.594|13.889|12.431|14.035|16.111|75|27|72
23|Morocco|MAR|13.229|13.802|11.298|12.917|14.375|9.259|75|21|74
24|Cuba|CUB|13.229|8.654|13.862|13.346|15.052|9.259|73|26|73
25|Uzbekistan|UZB|14.583|12.66|13.622|12.435|15.573|3.704|73|25|73
26|Niger|NER|9.375|9.615|14.479|7.664|14.641|16.296|72|28|72
27|Tajikistan|TJK|14.375|12.821|12.901|13.607|14.635|3.333|72|39|68
28|Laos|LAO|11.979|10.897|13.381|13.997|13.906|7.407|72|22|74
29|DR Congo|COD|8.021|7.86|13.889|11.111|14.525|16.111|72|35|70
30|Mexico|MEX|11.667|8.974|12.5|11.849|11.042|15.37|71|31|71
31|Tunisia|TUN|12.396|13.194|10.096|12.778|14.167|8.704|71|34|70
32|Nicaragua|NIC|12.604|7.692|13.702|13.411|14.167|9.074|71|30|71
33|Bangladesh|BGD|12.604|10.657|12.901|10.742|10.885|12.778|71|24|74
34|Bhutan|BTN|13.229|13.141|12.26|14.128|14.271|3.519|71|36|69
35|Turkmenistan|TKM|14.375|12.5|13.622|13.932|15.365|0.741|71|29|71
36|Ethiopia|ETH|9.896|9.696|12.58|10.417|12.083|15.556|70|33|70
37|Cameroon|CMR|8.75|7.612|12.587|11.849|13.31|16.111|70|43|67
38|Oman|OMN|14.479|14.062|10.897|13.997|14.375|2.222|70|32|70
39|Mozambique|MOZ|9.271|8.507|13.889|8.403|12.5|16.111|69|37|68
40|Kyrgyzstan|KGZ|13.542|10.337|11.939|11.914|12.865|7.593|68|47|66
41|Turkey|TUR|13.021|11.699|11.699|13.281|11.719|6.667|68|45|67
42|Egypt|EGY|12.812|13.702|12.099|12.565|10.938|5.741|68|40|68
43|Comoros|COM|12.708|13.976|11.218|12.431|14.167|3.148|68|42|67
44|Qatar|QAT|14.167|14.236|10.497|13.216|14.375|0.926|67|41|67
45|Kazakhstan|KAZ|13.438|11.699|12.179|12.826|13.802|2.778|67|38|68
46|Nepal|NPL|12.396|11.458|9.615|13.346|12.188|7.593|67|54|63
47|Colombia|COL|11.042|7.692|12.74|11.523|10.521|12.778|66|46|66
48|Chad|TCD|11.042|8.173|10.176|9.896|10.26|16.111|66|49|65
49|Jordan|JOR|12.917|14.263|10.417|12.174|12.76|2.778|65|50|65
50|Brunei|BRN|14.792|15.144|10.737|9.831|14.01|0.741|65|48|66"""
REGION = {}
for r in 'SOM SDN ERI NGA LBY MLI BFA DZA MRT CAF MAR NER COD TUN ETH CMR MOZ EGY COM TCD'.split(): REGION[r] = 'Africa'
for r in 'YEM SYR IRN SAU IRQ OMN TUR QAT JOR'.split(): REGION[r] = 'Middle East'
for r in 'PRK PAK AFG IND MMR CHN MDV UZB TJK LAO BGD BTN TKM KGZ KAZ NPL BRN'.split(): REGION[r] = 'Asia'
for r in 'CUB MEX NIC COL'.split(): REGION[r] = 'Latin America'
RECORD_VIOLENCE = set('SYR NGA SDN MLI PAK MMR NER IND BFA CAF COD CMR MOZ TCD'.split())
NOTES = {
 'PRK': 'First on the list for the 24th time. Open Doors reports that Christians who are discovered, and their families, are sent to labour camps or executed.',
 'YEM': 'Most Christians are converts from Islam and must keep their faith completely secret.',
 'SDN': 'One of three countries with the maximum score for violence against Christians, alongside Nigeria and Mali.',
 'SYR': 'Rose from 18th to 6th after the Assad government fell in December 2024, the largest one-year rise under the current method. A suicide bombing at a Damascus church in June 2025 killed more than 20 worshippers.',
 'NGA': '3,490 of the 4,849 Christians killed for their faith worldwide in the reporting period were in Nigeria, more than everywhere else combined. Maximum score for violence.',
 'LBY': 'Fell from 4th to 9th, mainly because fewer violent incidents could be verified.',
 'MLI': 'One of three countries with the maximum score for violence against Christians.',
 'BFA': 'Rose from 20th to 16th as violence by armed groups continued.',
 'NPL': 'Back on the list after three years away.',
 'TJK': 'Rose from 39th to 27th.',
}
out = []
for line in rows.split('\n'):
    p = line.split('|')
    a3 = p[2]
    sph = [round(float(x), 1) for x in p[3:9]]
    o = {'r': int(p[0]), 'n': p[1], 'a3': a3, 's': int(p[9]), 'r25': int(p[10]), 's25': int(p[11]), 'sp': sph, 'reg': REGION[a3]}
    if a3 in RECORD_VIOLENCE: o['rv'] = 1
    if a3 in NOTES: o['note'] = NOTES[a3]
    out.append(o)
assert len(out) == 50 and all(o['reg'] for o in out)
geo = json.load(open('world50s.geojson'))
want = {o['a3'] for o in out}
alias = {'SDS': None}
countries = []
found = set()
for f in geo['features']:
    pr = f['properties']; a3 = pr['ADM0_A3']
    if a3 == 'SOL': a3t = 'SOM'   # Somaliland is drawn as part of Somalia
    else: a3t = a3
    g = f['geometry']
    if not g: continue
    polys = g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]
    rings = []
    for poly in polys:
        for ring in poly[:1]:  # outer rings only (holes are rare at this scale)
            flat = []
            for lon, lat in ring: flat += [round(lon, 2), round(lat, 2)]
            if len(flat) >= 8: rings.append(flat)
    if not rings: continue
    countries.append({'a3': a3t, 'n': pr['NAME'], 'lx': round(pr['LABEL_X'], 2), 'ly': round(pr['LABEL_Y'], 2), 'g': rings})
    if a3t in want: found.add(a3t)
print('missing', want - found)
data = {'source': 'Open Doors World Watch List 2026 (reporting period 1 Oct 2024 - 30 Sep 2025)', 'wwl': out,
        'borders': 'Natural Earth 1:50m admin-0, public domain', 'countries': countries}
json.dump(data, open('/home/claude/church-website/public/data/godseye-wwl2026.json', 'w'), separators=(',', ':'), ensure_ascii=False)
