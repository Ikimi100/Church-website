/* Feast pages and the Feasts overview: keeps "in N days" and the list of dates up to date.
 * The dates are written into the page by tools/gen_feasts.py:
 *   [data-occ]  a JSON list of [evening, end, label] for each coming year; the first that has
 *               not ended fills .js-left (how long until it begins) and .js-date (when).
 *   .feast-dates li[data-eve][data-end]  one row per year; past rows are hidden and the next is marked.
 * Times are the visitor's local time, with sundown taken as 6:30 pm. */
(function () {
    'use strict';
    var DAY = 86400000;
    function at(iso) { return new Date(iso); }
    function midnight(d) { var x = new Date(d); x.setHours(0, 0, 0, 0); return x; }

    function left(eve, end, now) {
        if (now >= eve && now < end) return 'Happening now';
        var days = Math.round((midnight(eve) - midnight(now)) / DAY);
        if (days <= 0) return 'Tonight';
        if (days === 1) return 'Tomorrow evening';
        return 'In ' + days + ' days';
    }

    function run() {
        var now = new Date();
        Array.prototype.forEach.call(document.querySelectorAll('[data-occ]'), function (el) {
            var list;
            try { list = JSON.parse(el.getAttribute('data-occ')); } catch (e) { return; }
            var next = list.filter(function (o) { return at(o[1]) > now; })[0];
            if (!next) return;
            var l = el.querySelector('.js-left'), d = el.querySelector('.js-date');
            if (l) l.textContent = left(at(next[0]), at(next[1]), now);
            if (d) d.textContent = next[2];
        });

        Array.prototype.forEach.call(document.querySelectorAll('.feast-dates'), function (ul) {
            var shown = 0;
            Array.prototype.forEach.call(ul.querySelectorAll('li[data-eve]'), function (li) {
                var eve = at(li.getAttribute('data-eve')), end = at(li.getAttribute('data-end'));
                var status = li.querySelector('.feast-date-status');
                li.classList.remove('is-next');
                if (end <= now || shown >= 3) { li.hidden = true; return; }
                li.hidden = false;
                if (shown === 0) {
                    li.classList.add('is-next');
                    if (status) status.textContent = now >= eve ? 'Now' : 'Next';
                } else if (status) status.textContent = '';
                shown++;
            });
        });

        /* overview page: order the "coming up" strip by what is soonest */
        var strip = document.querySelector('.feast-next-inner');
        if (strip) {
            var cards = Array.prototype.slice.call(document.querySelectorAll('.feast-card[data-occ]')).map(function (c) {
                var list = JSON.parse(c.getAttribute('data-occ'));
                var n = list.filter(function (o) { return at(o[1]) > now; })[0];
                return n ? { c: c, eve: at(n[0]), end: at(n[1]), label: n[2] } : null;
            }).filter(Boolean).sort(function (a, b) { return a.eve - b.eve; }).slice(0, 3);
            var links = strip.querySelectorAll('a');
            cards.forEach(function (x, i) {
                var a = links[i]; if (!a) return;
                a.href = x.c.getAttribute('href');
                a.querySelector('.feast-next-label').textContent = i === 0 ? (now >= x.eve ? 'Happening now' : 'Next appointed time') : 'Then';
                a.querySelector('.feast-next-name').textContent = x.c.querySelector('h4').textContent;
                a.querySelector('.feast-next-when').textContent = left(x.eve, x.end, now) + ' · ' + x.label;
            });
        }
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
