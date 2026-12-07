/* =====================================================================
   MESSIANIC MANDATE — Shared site script (loaded on EVERY page)
   Header state · menu · phone tab bar · cart badge · service status
   Edit the MENU / TABS / SERVICES lists below to change them site-wide.
   ===================================================================== */
(function () {
    'use strict';
    if (window.__mmShared) return;
    window.__mmShared = true;

    /* ---------- Site-wide lists (edit here) ---------- */
    var MENU = [
        { label: 'Explore', items: [
            ['Home', 'fa-house', '/'],
            ['About', 'fa-church', 'about_church'],
            ['Watch', 'fa-circle-play', 'watch'],
            ['Weekly Torah', 'fa-scroll', '/#torah'],
            ['Events', 'fa-calendar-days', '/#calendar'],
            ['Prayer', 'fa-hands-praying', 'prayer_request'],
            ['Give', 'fa-hand-holding-heart', 'giving'],
            ['Store', 'fa-bag-shopping', 'items'],
            ['Join / Serve', 'fa-user-plus', 'register']
        ]},
        { label: 'Ministries', items: [
            ['Holy Ghost Assembly', 'fa-fire', 'holy_ghost_assembly'],
            ['Faith Dimension', 'fa-book-bible', 'faith_dimension'],
            ['Zion Worship', 'fa-music', 'zion_music'],
            ['Gospel Revolution', 'fa-bullhorn', 'gospel_revolution'],
            ['Never Again', 'fa-shield-halved', 'never_again'],
            ['Global Response', 'fa-earth-africa', 'global_response']
        ]},
        { label: 'Grow', items: [
            ['The Bible', 'fa-book-open', 'bible'],
            ['Ministry School', 'fa-graduation-cap', 'ministry_school'],
            ['Divine Episodes', 'fa-film', 'divine_episodes'],
            ['Holy Land Trip', 'fa-plane-departure', 'holy_land_adventure'],
            ['Compassion Works', 'fa-hands-holding-child', 'compassion_works']
        ]}
    ];
    var TABS = [
        ['Home', 'fa-house', '/'],
        ['Watch', 'fa-circle-play', 'watch', 'live'],
        ['Give', 'fa-hand-holding-heart', 'giving', 'give'],
        ['Pray', 'fa-hands-praying', 'prayer_request'],
        ['Menu', 'fa-grip', null, 'menu']
    ];
    // Weekly services, West Africa Time (UTC+1). [day 0=Sun, hour, minute, minutes it runs, name]
    var SERVICES = [
        [0, 8, 0, 150, 'First Service'],
        [0, 10, 30, 150, 'Second Service'],
        [0, 17, 0, 120, 'Evening Service']
    ];
    // YouTube: put the real channel link here. Add the channel ID (starts with "UC…", found in
    // YouTube Studio → Settings → Channel → Advanced) to show the live stream right on the site.
    var MM_YOUTUBE = window.MM_YOUTUBE = {
        channelUrl: 'https://youtube.com/@messianicmovement',   // TODO: confirm the real channel
        channelId: ''                                            // TODO: e.g. 'UCabc123…'
    };
    var ADDRESS = 'Miracle Land, Behind Sunbeth Filling Station, Rafinseyin, Suleja, Niger State';
    var MAPS = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Rafinseyin, Suleja, Niger State, Nigeria');

    var doc = document.documentElement;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- Sending forms to the site's backend (/api/...) ---------- */
    // Returns { ok, data, error }. The error text is always safe to show to visitors.
    window.mmPost = function (path, payload) {
        var ctrl = 'AbortController' in window ? new AbortController() : null;
        var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 20000) : null;
        return fetch(path, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload || {}),
            signal: ctrl ? ctrl.signal : undefined
        }).then(function (res) {
            return res.json().catch(function () { return {}; }).then(function (data) {
                if (timer) clearTimeout(timer);
                if (res.ok) return { ok: true, data: data };
                var msg = data && data.error ? String(data.error) :
                    (res.status === 404 || res.status === 503 ? 'This form is not connected yet. Please try again later.' : 'Something went wrong. Please try again.');
                return { ok: false, error: msg, status: res.status };
            });
        }).catch(function () {
            if (timer) clearTimeout(timer);
            return { ok: false, error: 'We could not reach the server. Check your connection and try again.' };
        });
    };

    function ready(fn) {
        if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
        else fn();
    }
    function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

    /* Page key from an address: '/about_church', '/about_church.html' and 'about_church' all give 'about_church'; home is '/' */
    function pageKey(p) {
        p = String(p || '').toLowerCase().split('#')[0].split('?')[0].split('/').pop().replace(/\.html$/, '');
        return (p === '' || p === 'index') ? '/' : p;
    }
    var here = pageKey(location.pathname);
    function isHere(href) {
        if (!href) return false;
        var parts = href.toLowerCase().split('#');
        return pageKey(parts[0]) === here && !parts[1];
    }

    /* ---------- Service status (next service / on now) ---------- */
    function serviceStatus() {
        var now = new Date();
        var wat = new Date(now.getTime() + (now.getTimezoneOffset() + 60) * 60000); // clock time in WAT
        var day = wat.getDay(), mins = wat.getHours() * 60 + wat.getMinutes();
        var best = null;
        for (var w = 0; w < 2 && !best; w++) {
            for (var i = 0; i < SERVICES.length; i++) {
                var s = SERVICES[i];
                var start = ((s[0] - day + 7) % 7 + w * 7) * 1440 + s[1] * 60 + s[2] - mins;
                if (start <= 0 && start + s[3] > 0 && w === 0) return { live: true, name: s[4], s: s };
                if (start > 0 && (!best || start < best.start)) best = { start: start, s: s };
            }
        }
        var s2 = best.s;
        var h = s2[1] % 12 || 12, ampm = s2[1] < 12 ? 'AM' : 'PM';
        var time = h + ':' + (s2[2] < 10 ? '0' : '') + s2[2] + ' ' + ampm;
        var days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        var when = best.start < 1440 - mins ? 'Today' : (best.start < 2880 - mins ? 'Tomorrow' : days[s2[0]]);
        return { live: false, name: s2[4], when: when, time: time };
    }
    function applyStatus() {
        var st = serviceStatus();
        doc.classList.toggle('is-live', st.live);
        var head = st.live ? 'Service on now' : 'Next service';
        var main = st.live ? st.name + ' — join us live' : st.when + ' · ' + st.time + ' WAT';
        document.querySelectorAll('[data-mm-status-k]').forEach(function (el) { el.textContent = head; });
        document.querySelectorAll('[data-mm-status-v]').forEach(function (el) { el.textContent = main; });
        document.querySelectorAll('[data-mm-live-label]').forEach(function (el) { el.textContent = st.live ? 'Live now' : 'Watch'; });
    }

    ready(function () {
        var header = document.querySelector('.mmh');
        var body = document.body;

        /* ---------- Header: solid once you scroll ---------- */
        var ticking = false;
        function onScroll() {
            if (ticking) return; ticking = true;
            requestAnimationFrame(function () {
                if (header) header.classList.toggle('is-solid', window.scrollY > 24 || body.hasAttribute('data-mm-solid'));
                ticking = false;
            });
        }
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();

        /* ---------- Current page in the desktop links ---------- */
        document.querySelectorAll('.mmh-nav a').forEach(function (a) {
            if (isHere(a.getAttribute('href'))) a.setAttribute('aria-current', 'page');
        });

        /* ---------- Menu ---------- */
        var menu = document.getElementById('mmMenu');
        if (!menu) {
            menu = document.createElement('div');
            menu.id = 'mmMenu';
            menu.className = 'mmm';
            menu.hidden = true;
            body.appendChild(menu);
        }
        menu.setAttribute('role', 'dialog');
        menu.setAttribute('aria-modal', 'true');
        menu.setAttribute('aria-label', 'Site menu');
        var brand = document.querySelector('.mmh-brand');
        var groups = MENU.map(function (g) {
            return '<div class="mmm-group"><span class="mmm-label">' + esc(g.label) + '</span><ul class="mmm-tiles">' +
                g.items.map(function (it) {
                    return '<li><a class="mmm-tile" href="' + esc(it[2]) + '"' + (isHere(it[2]) ? ' aria-current="page"' : '') +
                        '><i class="fas ' + esc(it[1]) + '" aria-hidden="true"></i><span>' + esc(it[0]) + '</span></a></li>';
                }).join('') + '</ul></div>';
        }).join('');
        menu.innerHTML =
            '<div class="mmm-top">' + (brand ? brand.outerHTML.replace('mmh-brand', 'mmh-brand mmm-brand') : '') +
            '<button class="mmh-icon" type="button" data-mm-close aria-label="Close menu"><i class="fas fa-xmark" aria-hidden="true"></i></button></div>' +
            '<div class="mmm-inner">' +
            '<div class="mmm-status"><div><p class="k"><span class="mm-dot"></span><span data-mm-status-k>Next service</span></p>' +
            '<p class="v" data-mm-status-v>Sunday · 8:00 AM WAT</p><p class="s">Sundays 8:00 AM, 10:30 AM &amp; 5:00 PM · Suleja</p></div>' +
            '<div class="mmm-status-ctas"><a class="mm-btn mm-btn--gold mm-btn--sm" href="watch"><i class="fas fa-play" aria-hidden="true"></i> Watch</a>' +
            '<a class="mm-btn mm-btn--line mm-btn--sm" href="' + MAPS + '" target="_blank" rel="noopener"><i class="fas fa-location-dot" aria-hidden="true"></i> Directions</a></div></div>' +
            groups +
            '<div class="mmm-visit"><div class="mmm-card"><h3>Visit us</h3><p>' + esc(ADDRESS) + '</p></div>' +
            '<div class="mmm-card"><h3>Stay connected</h3><p>Sermons, prayer and updates every week.</p><div class="mmm-social">' +
            '<a href="https://youtube.com/@messianicmovement" target="_blank" rel="noopener" aria-label="YouTube"><i class="fab fa-youtube"></i></a>' +
            '<a href="https://facebook.com/messianicmovement" target="_blank" rel="noopener" aria-label="Facebook"><i class="fab fa-facebook-f"></i></a>' +
            '<a href="https://instagram.com/messianicmovement" target="_blank" rel="noopener" aria-label="Instagram"><i class="fab fa-instagram"></i></a>' +
            '<a href="https://twitter.com/messianicmvmt" target="_blank" rel="noopener" aria-label="X (Twitter)"><i class="fab fa-twitter"></i></a>' +
            '</div></div></div></div>';

        var openers = document.querySelectorAll('[data-mm-open]');
        var lastFocus = null;
        function openMenu() {
            lastFocus = document.activeElement;
            menu.hidden = false;
            requestAnimationFrame(function () { menu.classList.add('is-open'); doc.classList.add('mm-lock'); });
            openers.forEach(function (b) { b.setAttribute('aria-expanded', 'true'); });
            setTimeout(function () { var c = menu.querySelector('[data-mm-close]'); if (c) c.focus(); }, 50);
        }
        function closeMenu() {
            if (menu.hidden) return;
            menu.classList.remove('is-open');
            doc.classList.remove('mm-lock');
            openers.forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
            setTimeout(function () { if (!menu.classList.contains('is-open')) menu.hidden = true; }, reduce ? 0 : 300);
            if (lastFocus && lastFocus.focus) lastFocus.focus();
        }
        window.mmOpenMenu = openMenu;
        window.mmCloseMenu = closeMenu;
        menu.addEventListener('click', function (e) {
            if (e.target.closest('[data-mm-close]') || e.target.closest('a')) closeMenu();
        });
        menu.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') { e.preventDefault(); closeMenu(); return; }
            if (e.key !== 'Tab') return;
            var f = menu.querySelectorAll('a[href], button');
            if (!f.length) return;
            if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
            else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
        });

        /* ---------- Phone tab bar ---------- */
        var noTabs = body.hasAttribute('data-mm-notabs') || document.querySelector('.spfy');
        if (!noTabs) {
            var bar = document.createElement('div');
            bar.className = 'mmt';
            bar.setAttribute('role', 'navigation');
            bar.setAttribute('aria-label', 'Quick navigation');
            bar.innerHTML = TABS.map(function (t) {
                var cur = t[2] && isHere(t[2]) ? ' aria-current="page"' : '';
                var cls = t[3] === 'give' ? ' class="mmt-give"' : '';
                var dot = t[3] === 'live' ? '<span class="mm-live-dot"></span>' : '';
                if (t[3] === 'menu') return '<button type="button" data-mm-open aria-controls="mmMenu" aria-expanded="false"><i class="fas ' + t[1] + '" aria-hidden="true"></i><span>' + t[0] + '</span></button>';
                return '<a href="' + t[2] + '"' + cls + cur + '><i class="fas ' + t[1] + '" aria-hidden="true"></i>' + dot + '<span>' + t[0] + '</span></a>';
            }).join('');
            body.appendChild(bar);
            body.classList.add('mm-has-tabs');
            // hide while typing so the keyboard has room
            document.addEventListener('focusin', function (e) {
                if (e.target.matches && e.target.matches('input, textarea, select')) bar.classList.add('is-hidden');
            });
            document.addEventListener('focusout', function () {
                setTimeout(function () {
                    var a = document.activeElement;
                    if (!a || !a.matches || !a.matches('input, textarea, select')) bar.classList.remove('is-hidden');
                }, 80);
            });
        }
        openers = document.querySelectorAll('[data-mm-open]');
        openers.forEach(function (b) { b.addEventListener('click', openMenu); });

        /* ---------- Cart badge ---------- */
        var cartBtn = document.querySelector('.mmh-cart');
        var badge = document.getElementById('cartCount');
        function cartCount() {
            try { return (JSON.parse(localStorage.getItem('whgrm_cart')) || []).reduce(function (s, i) { return s + (Number(i.qty) || 0); }, 0); }
            catch (e) { return 0; }
        }
        function syncCart() {
            var n = cartCount();
            if (badge) badge.textContent = String(n);
            if (cartBtn) {
                cartBtn.classList.toggle('is-empty', n === 0);
                cartBtn.setAttribute('aria-label', 'Cart, ' + n + (n === 1 ? ' item' : ' items'));
            }
        }
        syncCart();
        setInterval(syncCart, 1500); // pages update the cart in different ways; keep the badge honest
        window.addEventListener('storage', syncCart);
        if (cartBtn) {
            cartBtn.addEventListener('click', function () {
                if (typeof window.toggleCart === 'function' && document.getElementById('cartSidebar')) window.toggleCart();
                else location.href = cartCount() ? 'checkout' : 'items';
            });
        }

        /* ---------- Live card → real embed once the channel ID is set ---------- */
        document.querySelectorAll('[data-mm-live-embed]').forEach(function (card) {
            card.href = MM_YOUTUBE.channelUrl;
            if (!MM_YOUTUBE.channelId) return;
            var box = document.createElement('div');
            box.className = 'mm-live-embed';
            box.innerHTML = '<iframe src="https://www.youtube.com/embed/live_stream?channel=' + encodeURIComponent(MM_YOUTUBE.channelId) +
                '&rel=0&modestbranding=1" title="Live service" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>';
            card.replaceWith(box);
        });
        document.querySelectorAll('a[href*="youtube.com/@messianicmovement"]').forEach(function (a) { a.href = MM_YOUTUBE.channelUrl; });

        /* ---------- Swipe rails (ministries on phones, store shelf) ---------- */
        document.querySelectorAll('[data-mm-rail]').forEach(function (rail) {
            var ctrl = rail.nextElementSibling;
            if (!ctrl || !ctrl.hasAttribute('data-mm-rail-ctrl')) return;
            var prev = ctrl.querySelector('[data-mm-prev]'), next = ctrl.querySelector('[data-mm-next]');
            var dotsBox = ctrl.querySelector('[data-mm-dots]');
            var items = Array.prototype.slice.call(rail.children);
            function step() {
                var c = items[0]; if (!c) return rail.clientWidth;
                return c.getBoundingClientRect().width + (parseFloat(getComputedStyle(rail).columnGap) || 0);
            }
            function scrollable() { return rail.scrollWidth - rail.clientWidth > 4; }
            function perView() { return Math.max(1, Math.round(rail.clientWidth / step())); }
            function positions() { return Math.max(1, items.length - perView() + 1); }
            var dots = [];
            function buildDots() {
                if (!dotsBox) return;
                dotsBox.innerHTML = '';
                dots = [];
                var n = scrollable() ? positions() : 0;
                for (var i = 0; i < n; i++) {
                    var b = document.createElement('button');
                    b.type = 'button';
                    b.setAttribute('aria-label', 'Go to item ' + (i + 1));
                    (function (k) { b.addEventListener('click', function () { rail.scrollTo({ left: k * step(), behavior: reduce ? 'auto' : 'smooth' }); }); })(i);
                    dotsBox.appendChild(b);
                    dots.push(b);
                }
            }
            function update() {
                var i = Math.round(rail.scrollLeft / step());
                dots.forEach(function (d, k) { d.setAttribute('aria-current', k === Math.min(i, dots.length - 1) ? 'true' : 'false'); });
                if (prev) prev.disabled = rail.scrollLeft <= 4;
                if (next) next.disabled = rail.scrollLeft >= rail.scrollWidth - rail.clientWidth - 4;
            }
            function go(dir) { var pv = perView(); rail.scrollBy({ left: dir * step() * (pv >= 3 ? pv - 1 : 1), behavior: reduce ? 'auto' : 'smooth' }); }
            if (prev) prev.addEventListener('click', function () { go(-1); });
            if (next) next.addEventListener('click', function () { go(1); });
            rail.addEventListener('keydown', function (e) {
                if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
                if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
            });
            var raf = 0;
            rail.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; update(); }); }, { passive: true });
            var rt = 0;
            window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { buildDots(); update(); }, 150); });
            buildDots();
            update();
        });

        /* ---------- Home: Weekly Readings / Sacred Times switch (phones) ----------
           On phones the two sections share one heading and a two-way switch,
           so only one compact list shows at a time. Desktop shows both. */
        var ttBox = document.querySelector('.mm-tt');
        if (ttBox) {
            var ttBtns = ttBox.querySelectorAll('[data-mm-tt]');
            var ttPhone = window.matchMedia('(max-width: 767px)');
            var setTT = function (which) {
                document.documentElement.classList.toggle('mm-tt-cal', which === 'calendar');
                Array.prototype.forEach.call(ttBtns, function (b) { b.setAttribute('aria-selected', b.getAttribute('data-mm-tt') === which ? 'true' : 'false'); });
            };
            Array.prototype.forEach.call(ttBtns, function (b) {
                b.addEventListener('click', function () { setTT(b.getAttribute('data-mm-tt')); });
            });
            document.addEventListener('click', function (e) {
                var a = e.target.closest && e.target.closest('a[href$="#calendar"], a[href$="#torah"]');
                if (!a || !ttPhone.matches) return;
                var url = new URL(a.href, location.href);
                if (pageKey(url.pathname) !== here) return;
                e.preventDefault();
                setTT(url.hash === '#calendar' ? 'calendar' : 'torah');
                ttBox.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
                if (history.replaceState) history.replaceState(null, '', url.hash);
            });
            if (location.hash === '#calendar') setTT('calendar');
        }

        /* ---------- Phone swipe rails for long card lists ----------
           On phones these lists scroll sideways instead of stacking into
           very long pages. Desktop is untouched (the CSS lives in a
           max-width: 767px block). Add a selector here to rail a list. */
        /* ---------- Phone feature grids (same layout as Quick Access) ----------
           On phones each list below becomes a grid: the first card wide,
           the rest as two-up tiles, and the last card wide when it would
           otherwise sit alone. Works with filters that hide cards. */
        var PHONE_GRIDS = [
            '.events-grid', '.ministry-cards', '.ministry-prayers-grid', '.programs-grid', '.tuition-grid',
            '.category-grid', '.stories-grid', '#coursesGrid', '.materials-grid',
            '.campaigns-grid', '.testimonies-grid', '#impact .impact-grid', '#conflictList', '.feed-grid', '.prayer-grid',
            '.work-grid', '.crises-grid', '.respond-grid', '.services-grid', '.operations-grid', '.publications-grid',
            '.testimonials-grid', '#toursGrid', '.sites-grid', '.experience-grid',
            '.pathways-grid', '.teachings-grid', '.resource-grid', '.values-grid', '.team-grid', '.faculty-grid',
            '#downloads > div:not(.section-header)', '#booksContainer', '.collections-grid', '.categories-grid', '#worldMap'
        ];
        Array.prototype.forEach.call(document.querySelectorAll(PHONE_GRIDS.join(',')), function (grid) {
            grid.classList.add('mm-bento');
            var raf = 0;
            function layout() {
                raf = 0;
                if (!grid.classList.contains('mm-bento')) grid.classList.add('mm-bento'); /* some lists reset their class when they re-render */
                var kids = Array.prototype.filter.call(grid.children, function (k) { return getComputedStyle(k).display !== 'none'; });
                kids.forEach(function (k, i) {
                    var wide = i === 0 || (i === kids.length - 1 && kids.length % 2 === 0);
                    if (k.classList.contains('mm-b-wide') !== wide) k.classList.toggle('mm-b-wide', wide);
                    if (k.classList.contains('mm-b-tile') === wide) k.classList.toggle('mm-b-tile', !wide);
                });
            }
            function soon() { if (!raf) raf = requestAnimationFrame(layout); }
            if (window.MutationObserver) new MutationObserver(soon).observe(grid, { childList: true, subtree: true, attributes: true, attributeFilter: ['style'] });
            layout();
        });

        /* Swipe rails (none in use now; add a selector to make a list scroll sideways on phones) */
        var PHONE_RAILS = [];
        var NARROW_RAILS = [];
        var railList = PHONE_RAILS.length ? document.querySelectorAll(PHONE_RAILS.join(',')) : [];
        Array.prototype.forEach.call(railList, function (rail) {
            if (rail.classList.contains('mm-xrail')) return;
            rail.classList.add('mm-xrail');
            if (NARROW_RAILS.some(function (s) { return rail.matches(s); })) rail.classList.add('mm-xrail--narrow');
            var bar = document.createElement('div');
            bar.className = 'mm-xbar';
            bar.setAttribute('aria-hidden', 'true');
            bar.innerHTML = '<i></i>';
            rail.parentNode.insertBefore(bar, rail.nextSibling);
            var thumb = bar.firstChild, raf = 0;
            function paint() {
                raf = 0;
                var max = rail.scrollWidth - rail.clientWidth;
                if (max < 6) { bar.hidden = true; return; }
                bar.hidden = false;
                var share = rail.clientWidth / rail.scrollWidth;
                thumb.style.width = Math.max(14, share * 100) + '%';
                thumb.style.transform = 'translateX(' + ((rail.scrollLeft / max) * (1 / share - 1) * 100) + '%)';
            }
            function soon() { if (!raf) raf = requestAnimationFrame(paint); }
            rail.addEventListener('scroll', soon, { passive: true });
            window.addEventListener('resize', soon);
            if (window.MutationObserver) new MutationObserver(function () { rail.scrollLeft = 0; soon(); }).observe(rail, { childList: true });
            soon();
            setTimeout(soon, 600);
        });

        /* ---------- Footer year ---------- */
        document.querySelectorAll('[data-mm-year]').forEach(function (el) { el.textContent = String(new Date().getFullYear()); });

        applyStatus();
        setInterval(applyStatus, 60000);
    });
})();
