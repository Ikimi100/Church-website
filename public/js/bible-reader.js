/* Messianic Realities — Bible reader (/bible). Needs js/bible.js (window.MMBible). */
(function () {
    'use strict';

    var HE = {"Esther":"אסתר","Ezra":"עזרא","Ruth":"רות","Psalms":"תהילים","Proverbs":"משלי","2 Chronicles":"דברי הימים ב","Lamentations":"איכה","Ecclesiastes":"קהלת","Song of Songs":"שיר השירים","Nehemiah":"נחמיה","Daniel":"דניאל","Job":"איוב","1 Chronicles":"דברי הימים א","Leviticus":"ויקרא","Exodus":"שמות","Genesis":"בראשית","Deuteronomy":"דברים","Numbers":"במדבר","Hosea":"הושע","Nahum":"נחום","Jeremiah":"ירמיהו","Obadiah":"עובדיה","Habakkuk":"חבקוק","Zechariah":"זכריה","2 Kings":"מלכים ב","1 Samuel":"שמואל א","2 Samuel":"שמואל ב","Jonah":"יונה","Judges":"שופטים","Malachi":"מלאכי","Amos":"עמוס","Zephaniah":"צפניה","Ezekiel":"יחזקאל","Haggai":"חגי","Joel":"יואל","Joshua":"יהושע","1 Kings":"מלכים א","Isaiah":"ישעיהו","Micah":"מיכה"};
    var SECTIONS = [
        ['torah', 'Torah', 'The five books of Moses'],
        ['neviim', 'Prophets', 'Nevi’im'],
        ['ketuvim', 'Writings', 'Ketuvim'],
        ['nt', 'New Covenant', 'B’rit Hadashah']
    ];
    var SECT_NAME = { torah: 'Torah', neviim: 'Prophets', ketuvim: 'Writings', nt: 'New Covenant' };

    function init() {
        var B = window.MMBible;
        if (!B) { document.getElementById('bbText').innerHTML = '<p class="bb-loading">The Bible reader could not start. Please reload the page.</p>'; return; }
        var $ = function (id) { return document.getElementById(id); };
        var order = B.books.map(function (b) { return b[0]; });
        var state = { slug: 'genesis', c: 1, hl: null };
        var panel = $('bbPanel'), panelBody = $('bbPanelBody'), panelTitle = $('bbPanelTitle'), panelBack = $('bbPanelBack');
        var lastFocus = null;

        function store() { try { localStorage.setItem('mmBibleLast', state.slug + ':' + state.c); } catch (e) { } }
        function stored() { try { return (localStorage.getItem('mmBibleLast') || '').split(':'); } catch (e) { return []; } }

        function neighbour(dir) {
            var bk = B.bySlug[state.slug], i = order.indexOf(state.slug);
            if (dir < 0) {
                if (state.c > 1) return { slug: state.slug, c: state.c - 1 };
                if (i > 0) { var p = B.bySlug[order[i - 1]]; return { slug: p.slug, c: p.chapters }; }
                return null;
            }
            if (state.c < bk.chapters) return { slug: state.slug, c: state.c + 1 };
            if (i < order.length - 1) return { slug: order[i + 1], c: 1 };
            return null;
        }
        function nameOf(n) { var b = B.bySlug[n.slug]; return (b.name === 'Psalms' ? 'Psalm' : b.name) + ' ' + n.c; }
        function urlOf(n, hl) { return '/bible?b=' + n.slug + '&c=' + n.c + (hl ? '&v=' + hl[0] + (hl[1] !== hl[0] ? '-' + hl[1] : '') : ''); }

        function verseHtml(html) {
            return html.replace(/<sup class="fn" data-n="([^"]*)">([^<]*)<\/sup>/g, function (_, note, letter) {
                return '<button type="button" class="bb-fn" data-n="' + note + '" aria-expanded="false" aria-label="Translator’s note ' + letter + '">' + letter + '</button>';
            });
        }

        function render(push) {
            var bk = B.bySlug[state.slug];
            var text = $('bbText');
            text.setAttribute('aria-busy', 'true');
            $('bbBook').textContent = bk.name === 'Psalms' ? 'Psalm' : bk.name;
            $('bbChap').textContent = state.c;
            $('bbHe').textContent = HE[bk.name] || '';
            $('bbHe').hidden = !HE[bk.name];
            $('bbSub').textContent = SECT_NAME[bk.sect] + ' · ' + B.translation(bk).name;
            $('bbPickText').textContent = nameOf(state);
            document.title = nameOf(state) + ' — The Bible | Messianic Realities';
            var prev = neighbour(-1), next = neighbour(1);
            $('bbPrev').disabled = !prev; $('bbNext').disabled = !next;
            [['bbPagerPrev', prev], ['bbPagerNext', next]].forEach(function (x) {
                var a = $(x[0]);
                a.hidden = !x[1];
                if (x[1]) { a.href = urlOf(x[1]); a.querySelector('span').textContent = nameOf(x[1]); }
            });
            var url = urlOf(state, state.hl);
            if (push === 'push') history.pushState({ b: state.slug, c: state.c, hl: state.hl }, '', url);
            else history.replaceState({ b: state.slug, c: state.c, hl: state.hl }, '', url);
            store();
            B.load(bk.slug).then(function (data) {
                if (B.bySlug[state.slug] !== bk) return;
                var ch = data.c[state.c - 1] || [];
                var out = '';
                ch.forEach(function (v, i) {
                    var n = i + 1, hl = state.hl && n >= state.hl[0] && n <= state.hl[1];
                    var poem = v.indexOf('<br>') >= 0;
                    out += '<p class="bb-v' + (poem ? ' bb-v--poem' : '') + (hl ? ' is-hl' : '') + '" id="v' + n + '"><a class="bb-vn" href="' + urlOf(state, [n, n]) + '" aria-label="Verse ' + n + '">' + n + '</a>' +
                        '<span class="bb-vt">' + (v ? verseHtml(v) : '<em class="bb-empty">This verse is not in this translation’s source text.</em>') + '</span></p>';
                });
                text.innerHTML = out || '<p class="bb-loading">This chapter has no text.</p>';
                text.setAttribute('aria-busy', 'false');
                var target = state.hl && document.getElementById('v' + state.hl[0]);
                if (target) {
                    var top = target.getBoundingClientRect().top + window.scrollY - (document.querySelector('.bb-bar').offsetHeight + 96);
                    window.scrollTo({ top: Math.max(0, top), behavior: 'auto' });
                } else if (push) {
                    window.scrollTo({ top: 0, behavior: 'auto' });
                }
            }, function () {
                text.innerHTML = '<p class="bb-loading">This chapter didn’t load. Check your connection, then <button type="button" class="bb-retry">try again</button>.</p>';
                text.querySelector('.bb-retry').addEventListener('click', function () { render(); });
            });
        }

        function go(slug, c, hl, push) {
            var bk = B.bySlug[slug]; if (!bk) return;
            state.slug = slug; state.c = Math.max(1, Math.min(bk.chapters, c || 1)); state.hl = hl || null;
            render(push === false ? null : 'push');
        }

        /* reference typed by a reader, or ?ref= in the address: English numbering */
        function goRef(text, push) {
            var msg = $('bbGoMsg');
            msg.textContent = '';
            text = (text || '').trim();
            if (!text) return false;
            var ref = B.parse(text), bookOnly = null;
            if (!ref) {
                var t = text.toLowerCase().replace(/\./g, '').replace(/\s+/g, ' ');
                B.books.forEach(function (b) { if (!bookOnly && (b[1].toLowerCase() === t || b[0] === t.replace(/ /g, '-') || (t === 'psalm' && b[0] === 'psalms'))) bookOnly = b[0]; });
                if (!bookOnly) {
                    // "John 3" style for books the page scanner won't link by chapter alone
                    var m = /^(.*\D)\s*(\d{1,3})$/.exec(text);
                    if (m) { var r2 = B.parse(m[1].trim() + ' ' + m[2] + ':1'); if (r2) { go(r2.book.slug, r2.segs[0].c1, null, push); return true; } }
                    msg.textContent = 'Try a reference like John 3:16, Psalm 23 or Genesis 12:1–3.';
                    return false;
                }
                go(bookOnly, 1, null, push); return true;
            }
            var s = ref.segs[0], code = ref.book.code, conv = ref.book.sect !== 'nt' || code === 'ROM' || code === '3JN' || code === 'REV';
            if (s.v1 == null) {
                var c0 = conv ? B.engToJps(code, s.c1, 1)[0] : s.c1;
                if (code === 'PSA') c0 = s.c1;
                go(ref.book.slug, c0, null, push);
                if (c0 !== s.c1) msg.textContent = 'In the JPS Tanakh, ' + ref.book.name + ' ' + s.c1 + ' begins at ' + ref.book.name + ' ' + B.engToJps(code, s.c1, 1).join(':') + '.';
                return true;
            }
            var a = conv ? B.engToJps(code, s.c1, s.v1) : [s.c1, s.v1];
            var b = conv ? B.engToJps(code, s.c2, s.v2) : [s.c2, s.v2];
            var hlEnd = b[0] === a[0] ? Math.max(a[1], b[1]) : 999;
            go(ref.book.slug, a[0], [a[1], hlEnd], push);
            if (a[0] !== s.c1 || a[1] !== s.v1) {
                msg.textContent = (ref.book.sect === 'nt' ? 'In the World Messianic Bible, ' : 'In the JPS Tanakh, ') + B.label(ref) + ' is numbered ' + ref.book.name + ' ' + a.join(':') + '.';
            }
            return true;
        }

        /* ---------- book & chapter panel ---------- */
        function openPanel(step) {
            lastFocus = document.activeElement;
            panel.hidden = false;
            document.documentElement.classList.add('bb-lock');
            showBooks();
            if (step === 'chapters') showChapters(state.slug);
            setTimeout(function () { var f = panel.querySelector('.bb-chap.is-current, .bb-book.is-current, .bb-chap'); if (f) f.focus(); }, 30);
        }
        function closePanel() {
            panel.hidden = true;
            document.documentElement.classList.remove('bb-lock');
            if (lastFocus) try { lastFocus.focus(); } catch (e) { }
        }
        var GOFORM = '<form class="bb-go bb-go--panel" autocomplete="off"><label class="mm-sr" for="bbGoPanel">Go to a passage</label>' +
            '<input type="text" id="bbGoPanel" placeholder="Go to\u2026 e.g. John 3:16" spellcheck="false"><button type="submit" aria-label="Go"><i class="fas fa-arrow-right" aria-hidden="true"></i></button></form>';
        function showBooks() {
            panelTitle.textContent = 'Choose a book';
            panelBack.hidden = true;
            var html = GOFORM;
            SECTIONS.forEach(function (s) {
                html += '<section class="bb-sect"><h3>' + s[1] + ' <small>' + s[2] + '</small></h3><div class="bb-books">';
                B.books.forEach(function (b) {
                    if (b[3] !== s[0]) return;
                    html += '<button type="button" class="bb-book' + (b[0] === state.slug ? ' is-current' : '') + '" data-slug="' + b[0] + '">' + b[1] + '</button>';
                });
                html += '</div></section>';
            });
            panelBody.innerHTML = html;
        }
        function showChapters(slug) {
            var bk = B.bySlug[slug];
            if (bk.chapters === 1) { closePanel(); go(slug, 1); return; }
            panelTitle.textContent = bk.name;
            panelBack.hidden = false;
            var html = GOFORM + '<div class="bb-chaps">';
            for (var c = 1; c <= bk.chapters; c++) {
                html += '<button type="button" class="bb-chap' + (slug === state.slug && c === state.c ? ' is-current' : '') + '" data-slug="' + slug + '" data-c="' + c + '">' + c + '</button>';
            }
            panelBody.innerHTML = html + '</div>';
            var cur = panelBody.querySelector('.is-current') || panelBody.querySelector('button');
            if (cur) cur.focus();
        }
        panelBody.addEventListener('submit', function (e) {
            e.preventDefault();
            var inp = panelBody.querySelector('#bbGoPanel');
            var val = inp ? inp.value : '';
            closePanel();
            goRef(val);
        });
        panelBody.addEventListener('click', function (e) {
            var b = e.target.closest('button'); if (!b) return;
            if (b.classList.contains('bb-book')) showChapters(b.getAttribute('data-slug'));
            else if (b.classList.contains('bb-chap')) { closePanel(); go(b.getAttribute('data-slug'), +b.getAttribute('data-c')); }
        });
        panelBack.addEventListener('click', function () { showBooks(); var f = panelBody.querySelector('.is-current'); if (f) f.focus(); });
        $('bbPanelX').addEventListener('click', closePanel);
        panel.addEventListener('click', function (e) { if (e.target === panel) closePanel(); });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && !panel.hidden) closePanel();
            if (!panel.hidden && e.key === 'Tab') {   // keep focus inside the panel
                var f = panel.querySelectorAll('button:not([hidden])'); if (!f.length) return;
                var first = f[0], last = f[f.length - 1];
                if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
                else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
            }
        });
        $('bbPick').addEventListener('click', function () { openPanel('chapters'); });

        /* ---------- toolbar ---------- */
        $('bbPrev').addEventListener('click', function () { var n = neighbour(-1); if (n) go(n.slug, n.c); });
        $('bbNext').addEventListener('click', function () { var n = neighbour(1); if (n) go(n.slug, n.c); });
        [['bbPagerPrev', -1], ['bbPagerNext', 1]].forEach(function (x) {
            $(x[0]).addEventListener('click', function (e) { e.preventDefault(); var n = neighbour(x[1]); if (n) go(n.slug, n.c); });
        });
        $('bbGo').addEventListener('submit', function (e) {
            e.preventDefault();
            if (goRef($('bbGoInput').value)) $('bbGoInput').blur();
        });

        /* translator notes and verse links inside the text */
        $('bbText').addEventListener('click', function (e) {
            var fn = e.target.closest('.bb-fn');
            if (fn) {
                var p = fn.closest('.bb-v'), open = fn.getAttribute('aria-expanded') === 'true';
                var box = p.querySelector('.bb-note[data-for="' + fn.textContent + '"]');
                if (open && box) { box.remove(); fn.setAttribute('aria-expanded', 'false'); return; }
                box = document.createElement('span');
                box.className = 'bb-note'; box.setAttribute('data-for', fn.textContent);
                box.textContent = fn.textContent + '  ' + fn.getAttribute('data-n');
                p.appendChild(box);
                fn.setAttribute('aria-expanded', 'true');
                return;
            }
            var vn = e.target.closest('.bb-vn');
            if (vn) {
                e.preventDefault();
                var n = +vn.textContent;
                state.hl = [n, n];
                Array.prototype.forEach.call(document.querySelectorAll('.bb-v.is-hl'), function (x) { x.classList.remove('is-hl'); });
                vn.parentNode.classList.add('is-hl');
                history.replaceState({ b: state.slug, c: state.c, hl: state.hl }, '', urlOf(state, state.hl));
            }
        });

        window.addEventListener('popstate', function (e) {
            var s = e.state;
            if (s && s.b) { state.slug = s.b; state.c = s.c; state.hl = s.hl; render(null); }
            else start();
        });

        function start() {
            var q = new URLSearchParams(location.search);
            if (q.get('ref') && goRef(q.get('ref'), false)) return;
            var slug = q.get('b'), c = +q.get('c') || 1, v = q.get('v'), hl = null;
            if (v) { var r = v.split('-'); hl = [+r[0] || 1, +(r[1] || r[0]) || 1]; }
            if (slug && B.bySlug[slug]) { go(slug, c, hl, false); return; }
            var last = stored();
            if (last[0] && B.bySlug[last[0]]) { go(last[0], +last[1] || 1, null, false); return; }
            go('genesis', 1, null, false);
        }
        start();
    }

    // js/bible.js loads after this file, so wait until every deferred script has run
    if (window.MMBible || document.readyState === 'complete') init(); else document.addEventListener('DOMContentLoaded', init);
})();
