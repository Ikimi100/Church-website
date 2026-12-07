/* Messianic Realities — site Bible
 * Finds scripture references on the page ("John 3:16", "Deut 6:4-5", "Psalm 23") and turns them
 * into buttons that open the passage. Hebrew Bible: JPS TANAKH (1985). New Testament: World
 * Messianic Bible. Text files live in /bible/b/<book>.json. The full reader is /bible.
 * Weekly Torah pages quote with the JPS (Hebrew) verse numbers; every other page uses the usual
 * English numbering, which is converted before looking a verse up (e.g. Malachi 4:5 = JPS 3:23).
 */
(function () {
    'use strict';
    if (window.MMBible) return;

    var BOOKS = [["genesis","Genesis","GEN","torah",50],["exodus","Exodus","EXO","torah",40],["leviticus","Leviticus","LEV","torah",27],["numbers","Numbers","NUM","torah",36],["deuteronomy","Deuteronomy","DEU","torah",34],["joshua","Joshua","JOS","neviim",24],["judges","Judges","JDG","neviim",21],["1-samuel","1 Samuel","1SA","neviim",31],["2-samuel","2 Samuel","2SA","neviim",24],["1-kings","1 Kings","1KI","neviim",22],["2-kings","2 Kings","2KI","neviim",25],["isaiah","Isaiah","ISA","neviim",66],["jeremiah","Jeremiah","JER","neviim",52],["ezekiel","Ezekiel","EZK","neviim",48],["hosea","Hosea","HOS","neviim",14],["joel","Joel","JOL","neviim",4],["amos","Amos","AMO","neviim",9],["obadiah","Obadiah","OBA","neviim",1],["jonah","Jonah","JON","neviim",4],["micah","Micah","MIC","neviim",7],["nahum","Nahum","NAM","neviim",3],["habakkuk","Habakkuk","HAB","neviim",3],["zephaniah","Zephaniah","ZEP","neviim",3],["haggai","Haggai","HAG","neviim",2],["zechariah","Zechariah","ZEC","neviim",14],["malachi","Malachi","MAL","neviim",3],["psalms","Psalms","PSA","ketuvim",150],["proverbs","Proverbs","PRO","ketuvim",31],["job","Job","JOB","ketuvim",42],["song-of-songs","Song of Songs","SNG","ketuvim",8],["ruth","Ruth","RUT","ketuvim",4],["lamentations","Lamentations","LAM","ketuvim",5],["ecclesiastes","Ecclesiastes","ECC","ketuvim",12],["esther","Esther","EST","ketuvim",10],["daniel","Daniel","DAN","ketuvim",12],["ezra","Ezra","EZR","ketuvim",10],["nehemiah","Nehemiah","NEH","ketuvim",13],["1-chronicles","1 Chronicles","1CH","ketuvim",29],["2-chronicles","2 Chronicles","2CH","ketuvim",36],["matthew","Matthew","MAT","nt",28],["mark","Mark","MRK","nt",16],["luke","Luke","LUK","nt",24],["john","John","JHN","nt",21],["acts","Acts","ACT","nt",28],["romans","Romans","ROM","nt",16],["1-corinthians","1 Corinthians","1CO","nt",16],["2-corinthians","2 Corinthians","2CO","nt",13],["galatians","Galatians","GAL","nt",6],["ephesians","Ephesians","EPH","nt",6],["philippians","Philippians","PHP","nt",4],["colossians","Colossians","COL","nt",4],["1-thessalonians","1 Thessalonians","1TH","nt",5],["2-thessalonians","2 Thessalonians","2TH","nt",3],["1-timothy","1 Timothy","1TI","nt",6],["2-timothy","2 Timothy","2TI","nt",4],["titus","Titus","TIT","nt",3],["philemon","Philemon","PHM","nt",1],["hebrews","Hebrews","HEB","nt",13],["james","James","JAS","nt",5],["1-peter","1 Peter","1PE","nt",5],["2-peter","2 Peter","2PE","nt",3],["1-john","1 John","1JN","nt",5],["2-john","2 John","2JN","nt",1],["3-john","3 John","3JN","nt",1],["jude","Jude","JUD","nt",1],["revelation","Revelation","REV","nt",22]];

    /* English -> JPS numbering. [engChapter, engFrom, engTo, jpsChapter, jpsFrom, (1 = all into one verse)] */
    var RULES = {"PSA":[[13,5,6,13,6,1]],"GEN":[[31,55,55,32,1],[32,1,32,32,2]],"EXO":[[20,13,16,20,13,1],[20,17,26,20,14],[8,1,4,7,26],[8,5,32,8,1],[22,1,1,21,37],[22,2,31,22,1]],"LEV":[[6,1,7,5,20],[6,8,30,6,1]],"NUM":[[16,36,50,17,1],[17,1,13,17,16],[29,40,40,30,1],[30,1,16,30,2]],"DEU":[[5,17,20,5,17,1],[5,21,33,5,18],[12,32,32,13,1],[13,1,18,13,2],[22,30,30,23,1],[23,1,25,23,2],[29,1,1,28,69],[29,2,29,29,1]],"1SA":[[21,1,15,21,2],[23,29,29,24,1],[24,1,22,24,2]],"2SA":[[18,33,33,19,1],[19,1,43,19,2]],"1KI":[[4,21,34,5,1],[5,1,18,5,15],[22,44,53,22,45]],"2KI":[[11,21,21,12,1],[12,1,21,12,2]],"1CH":[[12,5,40,12,6],[6,1,15,5,27],[6,16,81,6,1]],"2CH":[[2,1,1,1,18],[2,2,18,2,1],[14,1,1,13,23],[14,2,15,14,1]],"NEH":[[7,73,73,7,72],[4,1,6,3,33],[4,7,23,4,1],[9,38,38,10,1],[10,1,39,10,2]],"JOB":[[41,1,8,40,25],[41,9,34,41,1]],"ECC":[[5,1,1,4,17],[5,2,20,5,1]],"SNG":[[6,13,13,7,1],[7,1,13,7,2]],"ISA":[[9,1,1,8,23],[9,2,21,9,1],[64,1,1,63,19],[64,2,12,64,1]],"JER":[[9,1,1,8,23],[9,2,26,9,1]],"EZK":[[20,45,49,21,1],[21,1,32,21,6]],"DAN":[[4,1,3,3,31],[4,4,37,4,1],[5,31,31,6,1],[6,1,28,6,2]],"HOS":[[1,10,11,2,1],[2,1,23,2,3],[11,12,12,12,1],[12,1,14,12,2],[13,16,16,14,1],[14,1,9,14,2]],"JOL":[[2,28,32,3,1],[3,1,21,4,1]],"JON":[[1,17,17,2,1],[2,1,10,2,2]],"MIC":[[5,1,1,4,14],[5,2,15,5,1]],"NAM":[[1,15,15,2,1],[2,1,13,2,2]],"ZEC":[[1,18,21,2,1],[2,1,13,2,5]],"MAL":[[4,1,6,3,19]],
        /* the World Messianic Bible places these verses differently */
        "ROM":[[16,25,27,14,24]],"3JN":[[1,15,15,1,14]],"REV":[[12,18,18,13,1]]};
    var PSHIFT = {"3":1,"4":1,"5":1,"6":1,"7":1,"8":1,"9":1,"12":1,"13":1,"18":1,"19":1,"20":1,"21":1,"22":1,"30":1,"31":1,"34":1,"36":1,"38":1,"39":1,"40":1,"41":1,"42":1,"44":1,"45":1,"46":1,"47":1,"48":1,"49":1,"53":1,"55":1,"56":1,"57":1,"58":1,"59":1,"61":1,"62":1,"63":1,"64":1,"65":1,"67":1,"68":1,"69":1,"70":1,"75":1,"76":1,"77":1,"80":1,"81":1,"83":1,"84":1,"85":1,"88":1,"89":1,"92":1,"102":1,"108":1,"140":1,"142":1,"51":2,"52":2,"54":2,"60":2};
    /* English chapter counts where they differ from the JPS ones */
    var ENG_CHAPTERS = { MAL: 4, JOL: 3 };

    var ALIASES = {
        GEN: 'Genesis Gen Gn', EXO: 'Exodus Exod Ex', LEV: 'Leviticus Lev Lv', NUM: 'Numbers Num Nm',
        DEU: 'Deuteronomy Deut Dt', JOS: 'Joshua Josh', JDG: 'Judges Judg Jdg', RUT: 'Ruth', EZR: 'Ezra',
        NEH: 'Nehemiah Neh', EST: 'Esther Esth', JOB: 'Job', PSA: 'Psalms Psalm Pss Psa Ps',
        PRO: 'Proverbs Prov Prv', ECC: 'Ecclesiastes Eccles Eccl Ecc Qoheleth Kohelet',
        SNG: 'Song_of_Songs Song_of_Solomon Song', ISA: 'Isaiah Isa', JER: 'Jeremiah Jer', LAM: 'Lamentations Lam',
        EZK: 'Ezekiel Ezek', DAN: 'Daniel Dan', HOS: 'Hosea Hos', JOL: 'Joel', AMO: 'Amos', OBA: 'Obadiah Obad',
        JON: 'Jonah', MIC: 'Micah Mic', NAM: 'Nahum Nah', HAB: 'Habakkuk Hab', ZEP: 'Zephaniah Zeph',
        HAG: 'Haggai Hag', ZEC: 'Zechariah Zech', MAL: 'Malachi Mal', MAT: 'Matthew Matt Mt', MRK: 'Mark Mk',
        LUK: 'Luke Lk', JHN: 'John Jn', ACT: 'Acts', ROM: 'Romans Rom', GAL: 'Galatians Gal', EPH: 'Ephesians Eph',
        PHP: 'Philippians Phil Php', COL: 'Colossians Col', TIT: 'Titus', PHM: 'Philemon Philem Phlm',
        HEB: 'Hebrews Heb', JAS: 'James Jas', JUD: 'Jude', REV: 'Revelation Revelations Rev'
    };
    var NUMBERED = {
        'Samuel Sam': ['1SA', '2SA'], 'Kings Kgs': ['1KI', '2KI'], 'Chronicles Chron Chr': ['1CH', '2CH'],
        'Corinthians Cor': ['1CO', '2CO'], 'Thessalonians Thess': ['1TH', '2TH'], 'Timothy Tim': ['1TI', '2TI'],
        'Peter Pet': ['1PE', '2PE'], 'John Jn': ['1JN', '2JN', '3JN']
    };
    /* books that may be linked by chapter alone ("Psalm 23"), and only by their full name */
    var CHAPTER_OK = 'GEN EXO LEV DEU JDG 1SA 2SA 1KI 2KI 1CH 2CH NEH PSA PRO ECC ISA JER LAM EZK HOS NAM HAB ZEP HAG ZEC MAL MAT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI HEB 1PE 2PE REV'.split(' ');

    var byCode = {}, bySlug = {};
    BOOKS.forEach(function (b) { var o = { slug: b[0], name: b[1], code: b[2], sect: b[3], chapters: b[4] }; byCode[o.code] = o; bySlug[o.slug] = o; });

    var single = {}, numbered = {}, words = [];
    Object.keys(ALIASES).forEach(function (code) {
        ALIASES[code].split(' ').forEach(function (a, i) { a = a.replace(/_/g, ' '); single[a] = { code: code, full: i === 0 || a === 'Psalm' }; words.push(a); });
    });
    Object.keys(NUMBERED).forEach(function (k) {
        k.split(' ').forEach(function (a, i) { numbered[a] = { codes: NUMBERED[k], full: i === 0 }; if (words.indexOf(a) < 0) words.push(a); });
    });
    words.sort(function (a, b) { return b.length - a.length; });
    var NAME_RE = words.map(function (w) { return w.replace(/ /g, '\\s'); }).join('|');
    var DASH = '\\s?[-\u2010-\u2015]\\s?';
    var TAIL = '(\\d{1,3})(?::(\\d{1,3})(?:' + DASH + '(\\d{1,3})(?::(\\d{1,3}))?)?((?:,\\s?\\d{1,3}(?:' + DASH + '\\d{1,3})?)*)|' + DASH + '(\\d{1,3})(?!:))?' +
        '((?:;\\s?\\d{1,3}:\\d{1,3}(?:' + DASH + '\\d{1,3}(?::\\d{1,3})?)?(?:,\\s?\\d{1,3}(?:' + DASH + '\\d{1,3})?)*)*)';
    var PREFIX = '(?:(First|Second|Third|1st|2nd|3rd|III|II|I|[123])\\s?)?';
    var REF_RE = new RegExp('(^|[^A-Za-z0-9])' + PREFIX + '(' + NAME_RE + ')\\.?\\s(?:' + TAIL + ')(?![\\d:]|\\s?[-\u2010-\u2015]\\s?\\d)', 'g');

    function prefixNum(p) {
        if (!p) return 0;
        return ({ First: 1, '1st': 1, I: 1, '1': 1, Second: 2, '2nd': 2, II: 2, '2': 2, Third: 3, '3rd': 3, III: 3, '3': 3 })[p] || 0;
    }

    /* Parse one regex match into {book, segs:[{c1,v1,c2,v2}], chapterOnly} or null */
    function fromMatch(m) {
        var num = prefixNum(m[2]), name = m[3].replace(/\s+/g, ' '), code = null, full = false, usedPrefix = false;
        if (num && numbered[name]) { code = numbered[name].codes[num - 1] || null; full = numbered[name].full; usedPrefix = !!code; }
        if (!code && single[name]) { code = single[name].code; full = single[name].full; }
        if (!code && numbered[name] && !num) return null;
        if (!code) return null;
        var book = byCode[code], segs = [];
        var c = +m[4], v = m[5] ? +m[5] : null;
        if (v == null) {
            if (!full || CHAPTER_OK.indexOf(code) < 0) return null;
            var cEnd = m[9] ? +m[9] : c;
            var maxC = ENG_CHAPTERS[code] || book.chapters;
            if (c < 1 || c > maxC || cEnd < c || cEnd > maxC) return null;
            segs.push({ c1: c, v1: null, c2: cEnd, v2: null });
        } else {
            var c2 = c, v2 = v;
            if (m[6]) { if (m[7]) { c2 = +m[6]; v2 = +m[7]; } else { v2 = +m[6]; } }
            if (c > (ENG_CHAPTERS[code] || book.chapters) + 1 || v < 1 || (c2 === c && v2 < v) || c2 < c) return null;
            segs.push({ c1: c, v1: v, c2: c2, v2: v2 });
            (m[8] || '').split(',').forEach(function (part) {
                part = part.trim(); if (!part) return;
                var r = part.split(/\s?[-\u2010-\u2015]\s?/);
                segs.push({ c1: c2, v1: +r[0], c2: c2, v2: +(r[1] || r[0]) });
            });
        }
        (m[10] || '').split(';').forEach(function (part) {
            part = part.trim(); if (!part) return;
            var mm = /^(\d+):(\d+)(?:\s?[-\u2010-\u2015]\s?(\d+)(?::(\d+))?)?((?:,\s?\d+(?:\s?[-\u2010-\u2015]\s?\d+)?)*)$/.exec(part);
            if (!mm) return;
            var a = +mm[1], b = +mm[2], c2 = a, v2 = b;
            if (mm[3]) { if (mm[4]) { c2 = +mm[3]; v2 = +mm[4]; } else { v2 = +mm[3]; } }
            segs.push({ c1: a, v1: b, c2: c2, v2: v2 });
            (mm[5] || '').split(',').forEach(function (p2) {
                p2 = p2.trim(); if (!p2) return;
                var r = p2.split(/\s?[-\u2010-\u2015]\s?/);
                segs.push({ c1: c2, v1: +r[0], c2: c2, v2: +(r[1] || r[0]) });
            });
        });
        var lead = (m[1] || '').length;
        var startAdj = 0;
        if (m[2] && !usedPrefix) startAdj = m[0].indexOf(m[3]) - lead; // a stray number before the book name
        return { book: book, segs: segs, chapterOnly: v == null, index: m.index + lead + startAdj, text: m[0].slice(lead + startAdj) };
    }

    function parse(text) {
        REF_RE.lastIndex = 0;
        var m = REF_RE.exec(text);
        return m ? fromMatch(m) : null;
    }

    function engToJps(code, c, v) {
        var rules = RULES[code] || [];
        for (var i = 0; i < rules.length; i++) {
            var r = rules[i];
            if (c === r[0] && v >= r[1] && v <= r[2]) return [r[3], r[5] ? r[4] : r[4] + (v - r[1])];
        }
        if (code === 'PSA' && PSHIFT[c]) return [c, v + PSHIFT[c]];
        return [c, v];
    }

    var cache = {};
    function load(slug) {
        if (!cache[slug]) {
            cache[slug] = fetch('/bible/b/' + slug + '.json').then(function (r) {
                if (!r.ok) throw new Error('HTTP ' + r.status);
                return r.json();
            }).catch(function (e) { delete cache[slug]; throw e; });
        }
        return cache[slug];
    }

    /* Resolve a parsed ref to verses: [{c, v, html}], using English numbering unless numbering === 'jps' */
    function resolve(ref, data, numbering) {
        var out = [], seen = {}, code = ref.book.code, conv = numbering !== 'jps' && (ref.book.sect !== 'nt' || RULES[code]);
        function add(c, v) {
            var k = c + ':' + v; if (seen[k]) return; seen[k] = 1;
            var ch = data.c[c - 1]; if (!ch || v < 1 || v > ch.length) return;
            out.push({ c: c, v: v, html: ch[v - 1] });
        }
        ref.segs.forEach(function (s) {
            if (s.v1 == null && (!conv || code === 'PSA')) {
                for (var cc = s.c1; cc <= s.c2; cc++) {
                    var whole = data.c[cc - 1] || [];
                    for (var vv = 1; vv <= whole.length; vv++) add(cc, vv);
                }
                return;
            }
            if (s.v1 == null) {
                for (var c = s.c1; c <= s.c2; c++) {
                    var maxV = 200;
                    for (var v = 1; v <= maxV; v++) {
                        var p = conv ? engToJps(code, c, v) : [c, v];
                        var ch = data.c[p[0] - 1];
                        if (!ch || p[1] > ch.length) { if (!conv || v > 180) break; else continue; }
                        add(p[0], p[1]);
                    }
                }
                return;
            }
            var a = conv ? engToJps(code, s.c1, s.v1) : [s.c1, s.v1];
            var b = conv ? engToJps(code, s.c2, s.v2) : [s.c2, s.v2];
            if (b[0] < a[0] || (b[0] === a[0] && b[1] < a[1])) b = a;
            for (var c2 = a[0]; c2 <= b[0]; c2++) {
                var chap = data.c[c2 - 1]; if (!chap) continue;
                var from = c2 === a[0] ? a[1] : 1, to = c2 === b[0] ? b[1] : chap.length;
                for (var v2 = from; v2 <= to; v2++) add(c2, v2);
            }
        });
        return out;
    }

    function label(ref) {
        return ref.book.name.replace(/^Psalms$/, ref.segs.length === 1 && ref.segs[0].c1 === ref.segs[0].c2 ? 'Psalm' : 'Psalms') + ' ' + ref.segs.map(function (s, i) {
            if (s.v1 == null) return s.c1 + (s.c2 !== s.c1 ? '\u2013' + s.c2 : '');
            var prev = ref.segs[i - 1];
            var head = (prev && prev.c2 === s.c1 && prev.v1 != null) ? '' : s.c1 + ':';
            var r = head + s.v1;
            if (s.c2 !== s.c1) r += '\u2013' + s.c2 + ':' + s.v2; else if (s.v2 !== s.v1) r += '\u2013' + s.v2;
            return r;
        }).join(', ').replace(/, (\d+:)/g, '; $1');
    }

    function jpsNote(ref, verses, numbering) {
        if (numbering === 'jps' || !verses.length) return '';
        var s = ref.segs[0], f = verses[0], l = verses[verses.length - 1];
        if (s.v1 == null) {
            if (ref.book.code === 'PSA' || f.c === s.c1) return '';
        } else {
            var p = engToJps(ref.book.code, s.c1, s.v1);
            if (p[0] === s.c1 && p[1] === s.v1) return '';
        }
        var t = f.c + ':' + f.v;
        if (l.c !== f.c) t += '\u2013' + l.c + ':' + l.v; else if (l.v !== f.v) t += '\u2013' + l.v;
        return (ref.book.sect === 'nt' ? 'WMB ' : 'JPS ') + t;
    }

    function translation(book) {
        return book.sect === 'nt'
            ? { name: 'World Messianic Bible', note: 'Public domain' }
            : { name: 'JPS TANAKH (1985)', note: '\u00a9 The Jewish Publication Society, CC BY-NC 4.0' };
    }

    function readerUrl(ref, verses) {
        var f = verses[0], l = verses[verses.length - 1];
        var u = '/bible?b=' + ref.book.slug + '&c=' + (f ? f.c : ref.segs[0].c1);
        if (f && !ref.chapterOnly) u += '&v=' + f.v + (l && l.c === f.c && l.v !== f.v ? '-' + l.v : '');
        return u;
    }

    function plain(html) {
        var d = document.createElement('div');
        d.innerHTML = html.replace(/<sup class="fn"[^>]*>[^<]*<\/sup>/g, '').replace(/<br>/g, ' / ');
        return (d.textContent || '').replace(/\s+/g, ' ').replace(/ \/ \/ /g, ' / ').trim();
    }

    /* ---------------- popup ---------------- */
    var pop, popBody, popTitle, popNote, popFoot, lastTrigger, MAXV = 40;

    function ensurePop() {
        if (pop) return;
        pop = document.createElement('div');
        pop.className = 'mmb-pop';
        pop.setAttribute('role', 'dialog');
        pop.setAttribute('aria-modal', 'false');
        pop.setAttribute('aria-labelledby', 'mmbPopTitle');
        pop.hidden = true;
        pop.innerHTML =
            '<div class="mmb-pop-head"><div><h2 class="mmb-pop-title" id="mmbPopTitle"></h2><span class="mmb-pop-note"></span></div>' +
            '<button type="button" class="mmb-x" aria-label="Close">&times;</button></div>' +
            '<div class="mmb-pop-body" tabindex="-1"></div>' +
            '<div class="mmb-pop-foot"></div>';
        document.body.appendChild(pop);
        popTitle = pop.querySelector('.mmb-pop-title');
        popNote = pop.querySelector('.mmb-pop-note');
        popBody = pop.querySelector('.mmb-pop-body');
        popFoot = pop.querySelector('.mmb-pop-foot');
        pop.querySelector('.mmb-x').addEventListener('click', close);
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !pop.hidden) close(); });
        document.addEventListener('mousedown', outside, true);
        document.addEventListener('touchstart', outside, { capture: true, passive: true });
        window.addEventListener('resize', function () { if (!pop.hidden && lastTrigger) place(lastTrigger); });
    }

    function outside(e) {
        if (!pop || pop.hidden) return;
        if (pop.contains(e.target) || (lastTrigger && lastTrigger.contains(e.target))) return;
        close();
    }

    function close() {
        if (!pop || pop.hidden) return;
        pop.hidden = true;
        pop.classList.remove('is-sheet');
        document.documentElement.classList.remove('mmb-sheet-open');
        if (lastTrigger) { lastTrigger.setAttribute('aria-expanded', 'false'); try { lastTrigger.focus({ preventScroll: true }); } catch (e) { } }
    }

    function place(trigger) {
        var sheet = window.matchMedia('(max-width: 640px)').matches;
        pop.classList.toggle('is-sheet', sheet);
        document.documentElement.classList.toggle('mmb-sheet-open', sheet);
        if (sheet) { pop.style.left = pop.style.top = ''; return; }
        var r = trigger.getBoundingClientRect(), w = Math.min(440, window.innerWidth - 24);
        pop.style.width = w + 'px';
        var left = Math.max(12, Math.min(r.left + window.scrollX, window.scrollX + window.innerWidth - w - 12));
        var h = pop.offsetHeight, below = window.innerHeight - r.bottom, top;
        if (below >= h + 16 || below >= r.top) top = r.bottom + window.scrollY + 10;
        else top = r.top + window.scrollY - h - 10;
        pop.style.left = left + 'px';
        pop.style.top = Math.max(window.scrollY + 8, top) + 'px';
    }

    function open(trigger, ref, numbering) {
        ensurePop();
        if (lastTrigger && lastTrigger !== trigger) lastTrigger.setAttribute('aria-expanded', 'false');
        lastTrigger = trigger;
        trigger.setAttribute('aria-expanded', 'true');
        popTitle.textContent = label(ref);
        popNote.textContent = '';
        popBody.innerHTML = '<p class="mmb-loading">Loading the passage\u2026</p>';
        popFoot.innerHTML = '';
        pop.hidden = false;
        place(trigger);
        load(ref.book.slug).then(function (data) {
            if (lastTrigger !== trigger || pop.hidden) return;
            var verses = resolve(ref, data, numbering);
            if (!verses.length) {
                popBody.innerHTML = '<p class="mmb-loading">This verse isn\u2019t in the ' + translation(ref.book).name + '. Some verses found in older translations are left out of the oldest manuscripts this edition follows.</p>';
                place(trigger); return;
            }
            var t = translation(ref.book), shown = verses.slice(0, MAXV), lastC = null, html = '';
            shown.forEach(function (x) {
                var head = (lastC !== null && x.c !== lastC) || (lastC === null && verses.length > 1 && verses[verses.length - 1].c !== x.c) ? '<b class="mmb-ch">' + x.c + '</b>' : '';
                lastC = x.c;
                html += '<p class="mmb-v">' + head + '<sup class="mmb-n">' + x.v + '</sup>' + (x.html || '<em class="mmb-empty">Not in this translation\u2019s text</em>') + '</p>';
            });
            if (verses.length > MAXV) html += '<p class="mmb-more">Showing the first ' + MAXV + ' of ' + verses.length + ' verses.</p>';
            popBody.innerHTML = html;
            popNote.textContent = jpsNote(ref, verses, numbering);
            popFoot.innerHTML = '<span class="mmb-tr"><b>' + t.name + '</b> \u00b7 ' + t.note + '</span>' +
                '<span class="mmb-actions"><button type="button" class="mmb-copy">Copy</button><a class="mmb-read" href="' + readerUrl(ref, verses) + '">Read in context</a></span>';
            popFoot.querySelector('.mmb-copy').addEventListener('click', function () {
                var txt = label(ref) + (popNote.textContent ? ' (' + popNote.textContent + ')' : '') + '\n' +
                    verses.slice(0, MAXV).map(function (x) { return x.v + ' ' + plain(x.html); }).join('\n') + '\n\u2014 ' + t.name;
                var btn = this;
                (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () {
                    btn.textContent = 'Copied';
                }, function () { btn.textContent = 'Copy failed'; });
                setTimeout(function () { btn.textContent = 'Copy'; }, 1800);
            });
            place(trigger);
            try { popBody.focus({ preventScroll: true }); } catch (e) { }
        }, function () {
            if (lastTrigger !== trigger) return;
            popBody.innerHTML = '<p class="mmb-loading">The passage didn\u2019t load. Check your connection, then tap the reference again.</p>';
            place(trigger);
        });
    }

    /* ---------------- scanning ---------------- */
    var SKIP = /^(A|BUTTON|SCRIPT|STYLE|TEXTAREA|INPUT|SELECT|OPTION|CODE|PRE|NOSCRIPT|SVG|CANVAS|LABEL|TITLE)$/;
    var SKIP_SEL = '[data-no-bible],.mmh,.mmm,.mmt,.mmb-pop,.mm-ref,[contenteditable="true"]';

    function numberingFor(node) {
        var el = node.nodeType === 1 ? node : node.parentElement;
        var host = el && el.closest('[data-bible-numbering]');
        if (host) return host.getAttribute('data-bible-numbering');
        var page = document.body.getAttribute('data-page') || '';
        return page.indexOf('weekly-') === 0 ? 'jps' : 'eng';
    }

    function makeButton(text, refText) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'mm-ref';
        b.setAttribute('aria-haspopup', 'dialog');
        b.setAttribute('aria-expanded', 'false');
        b.setAttribute('data-ref', refText);
        b.textContent = text;
        return b;
    }

    function scanText(node) {
        var text = node.nodeValue;
        if (!text || text.length < 5 || !/\d/.test(text)) return;
        REF_RE.lastIndex = 0;
        var m, pieces = [], last = 0;
        while ((m = REF_RE.exec(text))) {
            var ref = fromMatch(m);
            if (!ref) { REF_RE.lastIndex = m.index + 1; continue; }
            var t = ref.text.replace(/[\s,;]+$/, '');
            pieces.push([ref.index, ref.index + t.length, t]);
            last = ref.index + t.length;
            REF_RE.lastIndex = last;
        }
        if (!pieces.length) return;
        var frag = document.createDocumentFragment(), pos = 0;
        pieces.forEach(function (p) {
            var a = p[0], b = p[1];
            var before = /[(\[\u201c\u2018"']+$/.exec(text.slice(pos, a)), after = /^[)\].,;:!?\u201d\u2019"']+/.exec(text.slice(b));
            if (before) a -= before[0].length;
            if (after) b += after[0].length;
            if (a > pos) frag.appendChild(document.createTextNode(text.slice(pos, a)));
            var wrap = document.createElement('span');
            wrap.className = 'mm-ref-nw';
            if (before) wrap.appendChild(document.createTextNode(before[0]));
            wrap.appendChild(makeButton(p[2], p[2]));
            if (after) wrap.appendChild(document.createTextNode(after[0]));
            frag.appendChild(wrap);
            pos = b;
        });
        if (pos < text.length) frag.appendChild(document.createTextNode(text.slice(pos)));
        node.parentNode.replaceChild(frag, node);
    }

    function scan(root) {
        root = root || document.body;
        if (!root) return;
        // weekly reading cards: the book and the verses sit in separate boxes
        Array.prototype.forEach.call(root.querySelectorAll ? root.querySelectorAll('.reading-card') : [], function (card) {
            var bt = card.querySelector('.reading-text'), rf = card.querySelector('.reading-ref');
            if (!bt || !rf || rf.querySelector('.mm-ref')) return;
            var full = bt.textContent.trim() + ' ' + rf.textContent.trim();
            if (!parse(full)) return;
            var btn = makeButton(rf.textContent.trim(), full);
            btn.setAttribute('aria-label', full);
            rf.textContent = '';
            rf.appendChild(btn);
        });
        var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
            acceptNode: function (n) {
                var p = n.parentElement;
                if (!p || SKIP.test(p.tagName) || p.closest(SKIP_SEL) || p.closest('a,button,script,style,textarea,svg,code,pre')) return NodeFilter.FILTER_REJECT;
                return /\d/.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
            }
        });
        var list = [], n;
        while ((n = walker.nextNode())) list.push(n);
        list.forEach(scanText);
    }

    document.addEventListener('click', function (e) {
        var b = e.target.closest && e.target.closest('.mm-ref');
        if (!b) return;
        e.preventDefault();
        if (lastTrigger === b && pop && !pop.hidden) { close(); return; }
        var ref = parse(b.getAttribute('data-ref'));
        if (ref) open(b, ref, numberingFor(b));
    });

    window.MMBible = {
        books: BOOKS, byCode: byCode, bySlug: bySlug, parse: parse, load: load, resolve: resolve,
        engToJps: engToJps, label: label, translation: translation, scan: scan, plain: plain
    };

    function start() {
        if (document.body.hasAttribute('data-no-bible-scan')) return;
        scan(document.body);
        // pages that fill in content after loading
        var timer = null;
        if ('MutationObserver' in window) {
            new MutationObserver(function (muts) {
                var hit = muts.some(function (m) {
                    var t = m.target.nodeType === 1 ? m.target : m.target.parentElement;
                    if (!t || t.closest('.mmb-pop,.mm-ref')) return false;
                    return Array.prototype.some.call(m.addedNodes, function (n) {
                        return n.nodeType === 1 ? !n.classList.contains('mm-ref') && /\d/.test(n.textContent || '') : /\d/.test(n.nodeValue || '');
                    });
                });
                if (!hit) return;
                clearTimeout(timer);
                timer = setTimeout(function () { scan(document.body); }, 400);
            }).observe(document.body, { childList: true, subtree: true });
        }
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
