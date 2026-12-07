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

    // a link like never_again#ev-ng-2025-06-13-yelwata opens that entry
    if (/^#ev-/.test(location.hash)) {
        var li = document.getElementById(location.hash.slice(1));
        if (li) li.classList.add('is-target');
    }
})();
