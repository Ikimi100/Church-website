/* The archive on the Never Again page: search, filter by who was attacked, and
 * "Show on the globe". The search also filters the pins on the globe when it is open,
 * so it doubles as a simple way to ask the globe ("Plateau", "2025", "Jewish").
 * The list itself is plain HTML built by tools/archive_section.py. */
(function () {
    'use strict';
    var sec = document.getElementById('archive');
    if (!sec) return;
    var tools = sec.querySelector('[data-arch-tools]');
    var q = document.getElementById('archQ');
    var count = sec.querySelector('.na-arch-count');
    var none = sec.querySelector('.na-arch-none');
    var items = Array.prototype.slice.call(sec.querySelectorAll('.na-ev'));
    var chips = Array.prototype.slice.call(sec.querySelectorAll('.na-arch-chips [data-grp]'));
    var STOP = /^(a|an|the|in|on|at|of|and|or|to|from|for|by|with|show|me|all|any|attack|attacks|attacked|killed|killing|killings|where|what|which|were|was|is|are|happened|did|since|during|near)$/;
    var grp = '';

    if (!items.length || !tools) return;
    tools.hidden = false;
    Array.prototype.forEach.call(sec.querySelectorAll('.na-ev-map'), function (b) { b.hidden = false; });

    function words(text) {
        return text.toLowerCase().replace(/[^\p{L}\p{N}\s'-]/gu, ' ').split(/\s+/).filter(function (w) { return w && !STOP.test(w); })
            .map(function (w) { return w.length > 4 && /s$/.test(w) && !/ss$/.test(w) ? w.slice(0, -1) : w; });
    }

    function apply() {
        var ws = words(q.value), shown = [], text = q.value.trim();
        items.forEach(function (li) {
            var hay = li.getAttribute('data-text');
            var ok = (!grp || li.getAttribute('data-grp') === grp) && ws.every(function (w) { return hay.indexOf(w) >= 0; });
            li.hidden = !ok;
            if (ok) shown.push(li.getAttribute('data-ev'));
        });
        Array.prototype.forEach.call(sec.querySelectorAll('.na-arch-ol'), function (ol) {
            var any = ol.querySelector('.na-ev:not([hidden])');
            ol.hidden = !any;
            var h = sec.querySelector('.na-arch-year[data-year="' + ol.getAttribute('data-year') + '"]');
            if (h) h.hidden = !any;
        });
        none.hidden = shown.length > 0;
        var filtered = shown.length < items.length;
        var globeOpen = window.GEV && window.GEV.state && window.GEV.state.viewer;
        count.textContent = filtered
            ? 'Showing ' + shown.length + ' of ' + items.length + ' attacks.' + (globeOpen && shown.length ? ' The globe above shows the same ones.' : '')
            : '';
        if (window.GEV && window.GEV.filter) {
            var label = [text, grp ? chips.filter(function (c) { return c.getAttribute('data-grp') === grp; })[0].textContent : ''].filter(Boolean).join(' · ');
            window.GEV.filter(filtered ? shown : null, label);
        }
    }

    var t = 0;
    q.addEventListener('input', function () { clearTimeout(t); t = setTimeout(apply, 120); });
    q.addEventListener('search', apply);
    chips.forEach(function (c) {
        c.addEventListener('click', function () {
            grp = c.getAttribute('data-grp');
            chips.forEach(function (o) { o.setAttribute('aria-pressed', String(o === c)); });
            apply();
        });
    });
    // the globe's "clear filter" button resets this too
    document.addEventListener('gev:clearfilter', function () {
        q.value = ''; grp = '';
        chips.forEach(function (o) { o.setAttribute('aria-pressed', String(o.getAttribute('data-grp') === '')); });
        apply();
    });

    sec.addEventListener('click', function (e) {
        var b = e.target.closest && e.target.closest('.na-ev-map');
        if (!b || !window.GEV) return;
        var stage = document.getElementById('gevStage');
        if (stage) stage.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
        window.GEV.show('ev:' + b.getAttribute('data-ev'));
    });

    /* entries the team added from the admin page come from /api/archive; the list above is
       built from the checked file, so add any that are missing */
    var GROUP = { christians: 'Christians', jews: 'Jewish people', muslims: 'Muslims', communities: 'Whole communities' };
    var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    var MONTH = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
    function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
    function safe(u) { return /^https?:\/\//i.test(String(u || '')) ? u : '#'; }
    function addEntry(e) {
        var y = e.d.slice(0, 4), m = +e.d.slice(5, 7), day = +e.d.slice(8, 10);
        var list = sec.querySelector('.na-arch-list');
        var ol = sec.querySelector('.na-arch-ol[data-year="' + y + '"]');
        if (!ol) {
            var h = document.createElement('h3'); h.className = 'na-arch-year'; h.setAttribute('data-year', y); h.textContent = y;
            ol = document.createElement('ol'); ol.className = 'na-arch-ol'; ol.setAttribute('data-year', y);
            var later = Array.prototype.filter.call(sec.querySelectorAll('.na-arch-year'), function (x) { return x.getAttribute('data-year') < y; })[0];
            var before = later || none;
            list.insertBefore(h, before); list.insertBefore(ol, before);
        }
        var place = e.place + (e.cn && e.place.toLowerCase().indexOf(e.cn.toLowerCase()) < 0 ? ', ' + e.cn : '');
        var toll = [e.kn, e.an].filter(Boolean).join(' · ');
        var where = e.prec === 'lga' ? ' The globe marks it at the centre of ' + esc(e.lga || 'the area') + ', not the exact spot.' : e.prec === 'state' ? ' The globe marks it at the centre of ' + esc(e.st || 'the') + ' State, not the exact spot.' : '';
        var li = document.createElement('li');
        li.className = 'na-ev'; li.id = 'ev-' + e.id;
        li.setAttribute('data-ev', e.id); li.setAttribute('data-grp', e.grp);
        li.setAttribute('data-text', [e.t, e.place, e.st, e.lga, e.cn, GROUP[e.grp], e.grp, e.by, e.s, e.kn, e.an, y, MONTH[m - 1]].filter(Boolean).join(' ').toLowerCase());
        li.innerHTML = '<time class="na-ev-when" datetime="' + esc(e.d) + '">' + day + ' ' + MON[m - 1] + ' ' + y + '</time>' +
            '<div class="na-ev-body"><h4 class="na-ev-title">' + esc(e.t) + '</h4>' +
            '<p class="na-ev-place"><i class="na-ev-dot na-ev-dot--' + esc(e.grp) + '" aria-hidden="true"></i>' + esc(place) + '</p>' +
            (toll ? '<p class="na-ev-toll">' + esc(toll) + '</p>' : '') +
            '<p class="na-ev-sum">' + esc(e.s) + '</p>' +
            '<p class="na-ev-meta">Victims: ' + esc(GROUP[e.grp] || 'Whole communities') + '. Attackers: ' + esc(e.by || 'not known') + '.' + where + '</p>' +
            '<p class="na-ev-src">Sources: ' + (e.src || []).map(function (x) { return '<a href="' + esc(safe(x[1])) + '" target="_blank" rel="noopener">' + esc(x[0]) + '</a>'; }).join(', ') + '</p>' +
            '<button type="button" class="na-ev-map" data-ev="' + esc(e.id) + '">Show on the globe</button></div>';
        var after = Array.prototype.filter.call(ol.querySelectorAll('.na-ev'), function (x) { var t = x.querySelector('time'); return t && t.getAttribute('datetime') < e.d; })[0];
        ol.insertBefore(li, after || null);
        items.push(li);
    }
    function fmtDay(iso) { var p = iso.split('-'); return +p[2] + ' ' + ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][+p[1] - 1] + ' ' + p[0]; }
    var feed = window.GEV && window.GEV.archive ? window.GEV.archive() : fetch('/api/archive').then(function (r) { if (!r.ok) throw new Error('api'); return r.json(); });
    feed.then(function (d) {
        var extra = (d.events || []).filter(function (e) { return !document.getElementById('ev-' + e.id); });
        if (!extra.length) return;
        extra.forEach(addEntry);
        var all = d.events, k = 0, a = 0;
        all.forEach(function (e) { k += e.k || 0; a += e.a || 0; });
        var b = sec.querySelectorAll('.na-arch-sum b');
        if (b[0]) b[0].textContent = all.length;
        if (b[1]) b[1].textContent = k.toLocaleString('en') + '+';
        if (b[2] && a) b[2].textContent = a.toLocaleString('en');
        var up = sec.querySelector('.na-arch-sum span:last-child');
        if (up && d.updated) up.textContent = 'Updated ' + fmtDay(d.updated);
        apply();
    }).catch(function () { });

    // a link like never_again#ev-ng-2025-06-13-yelwata opens that entry
    if (/^#ev-/.test(location.hash)) {
        var li = document.getElementById(location.hash.slice(1));
        if (li) li.classList.add('is-target');
    }
})();
