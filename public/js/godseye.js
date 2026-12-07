/* God's Eye View — persecution watch on the Never Again page.
 * A CesiumJS globe showing the 50 countries of the Open Doors World Watch List 2026, with
 * night lights, live satellites and the sensor looks (night vision, thermal, CRT) of
 * God's Eye View by Bilawal Sidhu (MIT, see js/godseye-sensors.js).
 * Loads only when the visitor presses "Open God's Eye View".
 */
(function () {
    'use strict';
    var stage = document.getElementById('gevStage');
    if (!stage) return;

    var CESIUM = 'https://cdn.jsdelivr.net/npm/cesium@1.148.1/Build/Cesium/';
    var SATJS = 'https://cdn.jsdelivr.net/npm/satellite.js@7.2.0/+esm';
    var SATS = 'https://celestrak.org/NORAD/elements/gp.php?GROUP=visual&FORMAT=json';
    var GIBS = 'https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/';
    var DATA = '/data/godseye-wwl2026.json';
    var ARCHIVE = '/data/archive.json';
    var NIGERIA = '/data/nigeria-admin.json';
    var GROUPS = {
        christians: { name: 'Christians', col: '255, 84, 84' },
        jews: { name: 'Jewish people', col: '120, 185, 255' },
        muslims: { name: 'Muslims', col: '110, 220, 160' },
        communities: { name: 'Whole communities', col: '245, 170, 60' }
    };
    var V = '202612071';
    var SPHERES = ['Private life', 'Family life', 'Community life', 'National life', 'Church life', 'Violence'];
    var HOME = { lon: 18, lat: 14, h: 17500000 };

    var $ = function (id) { return document.getElementById(id); };
    var els = {
        globe: $('gevGlobe'), overlay: $('gevOverlay'), boot: $('gevBoot'), launch: $('gevLaunch'), status: $('gevStatus'),
        card: $('gevCard'), cardIn: $('gevCardIn'), controls: $('gevControls'), clock: $('gevClock'), cam: $('gevCam'),
        mode: $('gevMode'), satInfo: $('gevSatInfo'), tour: $('gevTour'), reset: $('gevReset'), full: $('gevFull'), credits: $('gevCredits')
    };
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var coarse = window.matchMedia('(pointer: coarse)').matches;
    var S = {
        started: false, viewer: null, C: null, data: null, byA3: {}, shapes: {}, prisms: null, prismIds: {},
        sel: null, hover: null, mode: 'eo', sensors: {}, layers: {}, sats: null, satTimer: null, topLines: {},
        events: [], timeTo: Infinity, ng: null, ngOn: false, borders: null, tops: null, ion: false,
        tour: null, lastInput: Date.now(), visible: true, t0: performance.now()
    };

    function status(t) { if (els.status) els.status.textContent = t; }

    /* the archive: /api/archive adds entries the team approved in the admin page; the static file is the fallback */
    var archivePromise = null;
    function getArchive() {
        if (!archivePromise) archivePromise = fetch('/api/archive').then(function (r) { if (!r.ok) throw new Error('api'); return r.json(); })
            .catch(function () { return fetch(ARCHIVE).then(function (r) { if (!r.ok) throw new Error('archive'); return r.json(); }); })
            .catch(function (e) { archivePromise = null; throw e; });
        return archivePromise;
    }

    var dataPromise = null;
    function getData() {
        if (!dataPromise) dataPromise = fetch(DATA).then(function (r) { if (!r.ok) throw new Error('data'); return r.json(); })
            .catch(function (e) { dataPromise = null; throw e; });
        return dataPromise;
    }

    function loadScript(src) {
        return new Promise(function (ok, fail) {
            var s = document.createElement('script');
            s.src = src; s.async = true; s.onload = ok; s.onerror = function () { fail(new Error('load ' + src)); };
            document.head.appendChild(s);
        });
    }
    function loadCss(href) {
        var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; document.head.appendChild(l);
    }

    /* ------------------------------------------------------------------ boot */
    function start() {
        if (S.started) return;
        S.started = true;
        els.launch.disabled = true;
        els.launch.textContent = 'Opening\u2026';
        els.boot.classList.add('is-loading');
        status('Loading the globe engine… On a slow connection this can take a minute.');
        window.CESIUM_BASE_URL = CESIUM;
        loadCss(CESIUM + 'Widgets/widgets.css');
        var engine = window.Cesium ? Promise.resolve() : loadScript(CESIUM + 'Cesium.js');
        var sensors = window.GEV_SENSORS ? Promise.resolve() : loadScript('/js/godseye-sensors.js?v=' + V).catch(function () { });
        var data = getData();
        var archive = getArchive().catch(function () { return { events: [] }; });
        Promise.all([engine, data, sensors, archive]).then(function (res) {
            status('Reading the World Watch List…');
            S.data = res[1];
            S.events = (res[3].events || []).slice().sort(function (a, b) { return a.d < b.d ? -1 : 1; });
            S.events.forEach(function (e) { e.t0 = Date.parse(e.d); });
            build();
        }).catch(function (e) {
            console.error(e);
            S.started = false;
            els.launch.innerHTML = launchLabel;
            els.launch.disabled = false;
            els.boot.classList.remove('is-loading');
            status('The globe didn’t load. Check your connection and try again. The full list below has the same figures.');
        });
    }

    function gibs(layer, ext, level, time) {
        var C = S.C;
        return new C.UrlTemplateImageryProvider({
            url: GIBS + layer + '/default/' + (time ? time + '/' : '') + 'GoogleMapsCompatible_Level' + level + '/{z}/{y}/{x}.' + ext,
            tilingScheme: new C.WebMercatorTilingScheme(), maximumLevel: level,
            credit: new C.Credit('Imagery: NASA GIBS')
        });
    }

    function build() {
        var C = S.C = window.Cesium;
        var viewer;
        try {
            var base = window.GEV_TEST
                ? C.ImageryLayer.fromProviderAsync(C.TileMapServiceImageryProvider.fromUrl(C.buildModuleUrl('Assets/Textures/NaturalEarthII')))
                : new C.ImageryLayer(gibs('BlueMarble_ShadedRelief_Bathymetry', 'jpeg', 8));
            viewer = S.viewer = new C.Viewer(els.globe, {
                baseLayer: base, terrainProvider: new C.EllipsoidTerrainProvider(),
                animation: false, timeline: false, baseLayerPicker: false, geocoder: false, homeButton: false,
                sceneModePicker: false, navigationHelpButton: false, fullscreenButton: false, infoBox: false,
                selectionIndicator: false, vrButton: false, scene3DOnly: true, shouldAnimate: true,
                creditContainer: els.credits, msaaSamples: coarse ? 1 : 4, requestRenderMode: false
            });
        } catch (e) {
            console.error(e);
            status('This device can’t draw the 3D globe. The full list below has the same figures.');
            els.boot.classList.remove('is-loading');
            return;
        }
        var scene = viewer.scene, globe = scene.globe;
        viewer.cesiumWidget.creditContainer.style.display = '';
        scene.backgroundColor = C.Color.BLACK;
        globe.baseColor = C.Color.fromCssColorString('#05070a');
        globe.enableLighting = true;
        globe.dynamicAtmosphereLighting = true;
        globe.showGroundAtmosphere = true;
        scene.fog.enabled = true;
        if (scene.sun) scene.sun.show = true;
        if (scene.moon) scene.moon.show = false;
        var ctl = scene.screenSpaceCameraController;
        ctl.minimumZoomDistance = 250000;
        ctl.maximumZoomDistance = 40000000;

        if (!window.GEV_TEST) {
            var night = viewer.imageryLayers.addImageryProvider(gibs('VIIRS_Black_Marble', 'png', 8, '2016-01-01'));
            night.dayAlpha = 0.0; night.nightAlpha = 1.0; night.brightness = 1.6;
            S.layers.night = night;
        }
        homeView(0);
        buildCountries();
        buildSensors();
        bindInput();
        scene.preRender.addEventListener(tick);
        scene.postRender.addEventListener(drawOverlay);
        setInterval(hud, 250);
        watchVisibility();
        initIon();

        els.boot.classList.add('is-done');
        setTimeout(function () { els.boot.hidden = true; lite.stop(); }, 700);
        if (lite.pending) { var p = lite.pending; lite.pending = null; setTimeout(function () { select(p); }, 400); }
        els.controls.hidden = false;
        stage.classList.add('is-live');
        filterPill();
        resizeOverlay();
        if (window.ResizeObserver) new ResizeObserver(resizeOverlay).observe(stage);
        else window.addEventListener('resize', resizeOverlay);
    }

    /* ------------------------------------------------------------- countries */
    function colorFor(score, alpha) {
        var C = S.C, t = Math.max(0, Math.min(1, (score - 65) / 32));
        var a = [212, 165, 55], b = [255, 122, 47], c = [255, 45, 60], from, to, k;
        if (t < 0.5) { from = a; to = b; k = t * 2; } else { from = b; to = c; k = (t - 0.5) * 2; }
        return new C.Color((from[0] + (to[0] - from[0]) * k) / 255, (from[1] + (to[1] - from[1]) * k) / 255, (from[2] + (to[2] - from[2]) * k) / 255, alpha);
    }
    function extrude(score) { return 25000 + (score - 60) * 6000; }

    function buildCountries() {
        var C = S.C, scene = S.viewer.scene, d = S.data;
        d.wwl.forEach(function (w) { S.byA3[w.a3] = w; });
        d.countries.forEach(function (c) {
            var s = S.shapes[c.a3] || (S.shapes[c.a3] = { a3: c.a3, n: c.n, lx: c.lx, ly: c.ly, g: [] });
            Array.prototype.push.apply(s.g, c.g);
        });
        // country borders, faint, everywhere
        var borders = S.borders = scene.primitives.add(new C.PolylineCollection());
        var edgeMat = C.Material.fromType('Color', { color: C.Color.fromCssColorString('rgba(240, 210, 122, 0.28)') });
        Object.keys(S.shapes).forEach(function (k) {
            S.shapes[k].g.forEach(function (ring) {
                var pts = [];
                for (var i = 0; i < ring.length; i += 2) pts.push(ring[i], ring[i + 1], 6000);
                pts.push(ring[0], ring[1], 6000);
                borders.add({ positions: C.Cartesian3.fromDegreesArrayHeights(pts), width: 1, material: edgeMat });
            });
        });
        // the 50 countries, raised by their score
        var instances = [], tops = S.tops = scene.primitives.add(new C.PolylineCollection());
        d.wwl.forEach(function (w) {
            var s = S.shapes[w.a3]; if (!s) return;
            var h = extrude(w.s), topMat = C.Material.fromType('Color', { color: colorFor(w.s, 0.95) });
            S.prismIds[w.a3] = [];
            var pos = [];
            s.g.forEach(function (ring, i) {
                var id = 'wwl:' + w.a3 + ':' + i;
                var flat = C.Cartesian3.fromDegreesArray(ring);
                instances.push(new C.GeometryInstance({
                    id: id,
                    geometry: new C.PolygonGeometry({
                        polygonHierarchy: new C.PolygonHierarchy(flat), height: 0, extrudedHeight: h,
                        vertexFormat: C.PerInstanceColorAppearance.VERTEX_FORMAT
                    }),
                    attributes: { color: C.ColorGeometryInstanceAttribute.fromColor(colorFor(w.s, 0.42)) }
                }));
                S.prismIds[w.a3].push(id);
                var pts = [];
                for (var j = 0; j < ring.length; j += 2) pts.push(ring[j], ring[j + 1], h + 500);
                pts.push(ring[0], ring[1], h + 500);
                var line = tops.add({ positions: C.Cartesian3.fromDegreesArrayHeights(pts), width: 1.5, material: topMat });
                (S.topLines[w.a3] = S.topLines[w.a3] || []).push(line);
                for (var q = 0; q < ring.length; q += 2) pos.push(C.Cartesian3.fromDegrees(ring[q], ring[q + 1], h));
            });
            w.sphere = C.BoundingSphere.fromPoints(pos);
            w.anchor = C.Cartesian3.fromDegrees(s.lx, s.ly, h + 20000);
            w.lx = s.lx; w.ly = s.ly;
        });
        S.prisms = scene.primitives.add(new C.Primitive({
            geometryInstances: instances,
            appearance: new C.PerInstanceColorAppearance({ translucent: true, closed: true }),
            releaseGeometryInstances: false, asynchronous: true
        }));
    }

    /* a country's resting colour: flat while the Nigeria map or a marked position is shown inside it */
    function rest(a3) { return (S.ngOn && a3 === 'NGA') || (G.lowered && G.lowered === a3) ? 0 : 0.42; }

    function paint(a3, alpha) {
        var C = S.C, w = S.byA3[a3]; if (!w || !S.prisms || !S.prisms.ready) return;
        (S.prismIds[a3] || []).forEach(function (id) {
            try {
                var at = S.prisms.getGeometryInstanceAttributes(id);
                if (at) at.color = C.ColorGeometryInstanceAttribute.toValue(colorFor(w.s, alpha));
            } catch (e) { }
        });
    }

    /* --------------------------------------------------------------- camera */
    function homeView(duration) {
        var C = S.C;
        S.viewer.camera.flyTo({
            destination: C.Cartesian3.fromDegrees(HOME.lon, HOME.lat, HOME.h),
            orientation: { heading: 0, pitch: -C.Math.PI_OVER_TWO, roll: 0 },
            duration: reduceMotion ? 0 : (duration == null ? 2 : duration)
        });
    }

    function flyToCountry(w) {
        var C = S.C, r = Math.max(w.sphere.radius, 250000), range = r * 4 + 1400000;
        // aim a little beside the country so the details card does not cover it:
        // below it on phones (card at the bottom), to its east on larger screens (card on the right)
        var phone = stage.clientWidth < 768;
        var c = C.Cartographic.fromCartesian(w.sphere.center);
        var lat = C.Math.toDegrees(c.latitude), lon = C.Math.toDegrees(c.longitude), deg = range / 111000;
        if (phone) lat -= deg * 0.3; else lon += deg * 0.24 / Math.max(0.3, Math.cos(c.latitude));
        var target = new C.BoundingSphere(C.Cartesian3.fromDegrees(lon, lat, c.height), r);
        S.viewer.camera.flyToBoundingSphere(target, {
            offset: new C.HeadingPitchRange(0, C.Math.toRadians(-62), range),
            duration: reduceMotion ? 0 : 2.2
        });
    }

    /* ------------------------------------------------------------- selection */
    function select(a3, opts) {
        opts = opts || {};
        if (a3 && a3.indexOf('ev:') === 0) { if (S.sel && S.sel.indexOf(':') < 0) paint(S.sel, rest(S.sel)); S.sel = a3; renderEvent(a3.slice(3), opts); return; }
        if (a3 && a3.indexOf('st:') === 0) { if (S.sel && S.sel.indexOf(':') < 0) paint(S.sel, rest(S.sel)); S.sel = a3; renderState(a3.slice(3)); return; }
        if (a3 === 'pt:here' && G.pt) { if (S.sel && S.sel.indexOf(':') < 0) paint(S.sel, rest(S.sel)); S.sel = a3; renderPoint(); return; }
        var w = S.byA3[a3];
        if (S.sel && S.sel !== a3 && S.sel.indexOf(':') < 0) paint(S.sel, rest(S.sel));
        if (!w) { S.sel = null; els.card.hidden = true; stage.classList.remove('has-card'); return; }
        S.sel = a3;
        paint(a3, 0.85);
        renderCard(w);
        if (opts.fly !== false) flyToCountry(w);
    }

    function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

    function renderCard(w) {
        var level = w.s >= 81 ? 'Extreme persecution' : 'Very high persecution';
        var diff = w.s - w.s25, move = w.r25 - w.r;
        var change = (diff > 0 ? '+' + diff : diff < 0 ? '−' + Math.abs(diff) : 'no change') + ' since 2025';
        var rankMove = move > 0 ? 'up ' + move + ' place' + (move > 1 ? 's' : '') : move < 0 ? 'down ' + -move + ' place' + (move < -1 ? 's' : '') : 'same rank';
        if (w.r25 > 50) rankMove = 'new to the top 50';
        var bars = w.sp.map(function (v, i) {
            var pct = Math.round(v / 16.667 * 100);
            return '<div class="gev-sp"><dt>' + SPHERES[i] + '</dt><dd><span class="gev-sp-bar"><i style="width:' + pct + '%"></i></span><b>' + v.toFixed(1) + '</b></dd></div>';
        }).join('');
        els.cardIn.innerHTML =
            '<p class="gev-card-rank">No. ' + w.r + ' of 50 · ' + esc(w.reg) + '</p>' +
            '<h3 class="gev-card-name" id="gevCardName">' + esc(w.n) + '</h3>' +
            '<p class="gev-card-level' + (w.s >= 81 ? ' is-extreme' : '') + '">' + level + '</p>' +
            '<div class="gev-card-score"><b>' + w.s + '</b><span>/100</span><small>' + change + ', ' + rankMove + '</small></div>' +
            '<details class="gev-spd"' + (stage.clientWidth >= 768 ? ' open' : '') + '><summary>Score by area of life</summary><dl class="gev-sps" aria-label="Score by area of life, each out of 16.7">' + bars + '</dl></details>' +
            (w.rv ? '<p class="gev-card-flag">Violence against Christians here is at its highest since the list began in 1993.</p>' : '') +
            (w.note ? '<p class="gev-card-note">' + esc(w.note) + '</p>' : '') +
            '<p class="gev-card-acts"><a href="#pray">Pray for ' + esc(w.n) + '</a><a href="https://www.opendoors.org/persecution/countries" target="_blank" rel="noopener">Open Doors country profiles</a></p>';
        els.card.hidden = false;
        stage.classList.add('has-card');
    }

    /* --------------------------------------------------------------- overlay */
    var octx = null, ow = 0, oh = 0, odpr = 1, lastDraw = 0, anchors = [];
    function resizeOverlay() {
        var r = stage.getBoundingClientRect();
        odpr = Math.min(window.devicePixelRatio || 1, 2);
        ow = r.width; oh = r.height;
        els.overlay.width = Math.round(ow * odpr); els.overlay.height = Math.round(oh * odpr);
        els.overlay.style.width = ow + 'px'; els.overlay.style.height = oh + 'px';
        octx = els.overlay.getContext('2d');
    }

    function drawOverlay() {
        var now = performance.now();
        if (!octx || now - lastDraw < 33) return;
        lastDraw = now;
        var C = S.C, scene = S.viewer.scene, cam = S.viewer.camera;
        var height = cam.positionCartographic.height;
        var occ = new C.EllipsoidalOccluder(C.Ellipsoid.WGS84, cam.positionWC);
        var canvasRect = scene.canvas.getBoundingClientRect(), stageRect = stage.getBoundingClientRect();
        var dx = canvasRect.left - stageRect.left, dy = canvasRect.top - stageRect.top;
        octx.setTransform(odpr, 0, 0, odpr, 0, 0);
        octx.clearRect(0, 0, ow, oh);
        anchors = [];
        var showNames = height < 9000000, boxes = [], ground = D3.on && height < D3_RAISED;
        var order = S.data.wwl.slice().sort(function (a, b) {
            var pa = a.a3 === S.sel ? -2 : a.a3 === S.hover ? -1 : a.r, pb = b.a3 === S.sel ? -2 : b.a3 === S.hover ? -1 : b.r;
            return pa - pb;
        });
        if (!ground) order.forEach(function (w) {
            if (!w.anchor || (S.ngOn && w.a3 === 'NGA')) return;
            if (!occ.isPointVisible(w.anchor)) return;
            var p = C.SceneTransforms.worldToWindowCoordinates(scene, w.anchor);
            if (!p) return;
            var x = p.x + dx, y = p.y + dy;
            if (x < -40 || y < -40 || x > ow + 40 || y > oh + 40) return;
            anchors.push({ a3: w.a3, x: x, y: y });
            var sel = S.sel === w.a3, hov = S.hover === w.a3, ext = w.s >= 81;
            var col = ext ? 'rgba(255, 92, 92, ' : 'rgba(240, 210, 122, ';
            var size = sel ? 15 : hov ? 11 : (ext ? 8 : 6);
            octx.strokeStyle = col + (sel || hov ? '1)' : '0.85)');
            octx.lineWidth = sel ? 1.6 : 1.1;
            bracket(x, y, size);
            if (sel) {
                var pulse = (now / 1000) % 1.6 / 1.6;
                octx.strokeStyle = col + (0.6 * (1 - pulse)) + ')';
                octx.beginPath(); octx.arc(x, y, size + 6 + pulse * 26, 0, Math.PI * 2); octx.stroke();
            }
            if (showNames || sel || hov || w.r <= 10) {
                octx.font = (sel ? '600 13px ' : '500 11px ') + "'Space Grotesk', system-ui, sans-serif";
                octx.textBaseline = 'middle';
                var label = (w.r < 10 ? '0' : '') + w.r + '  ' + w.n.toUpperCase();
                var tx = x + size + 6;
                var tw = octx.measureText(label + '  ' + w.s).width;
                var box = [tx - 3, y - 9, tx + tw + 5, y + 9];
                if (!sel && !hov && boxes.some(function (o) { return box[0] < o[2] && box[2] > o[0] && box[1] < o[3] && box[3] > o[1]; })) return;
                boxes.push(box);
                octx.fillStyle = 'rgba(0,0,0,0.55)';
                octx.fillRect(tx - 3, y - 8, tw + 8, 16);
                octx.fillStyle = col + '1)';
                octx.fillText(label, tx, y);
                octx.fillStyle = 'rgba(246, 241, 231, 0.85)';
                octx.fillText(String(w.s), tx + octx.measureText(label + '  ').width, y);
            }
        });
        drawNigeriaLabels(occ, dx, dy, height);
        drawEvents(occ, dx, dy, now, ground);
        drawPoint(occ, dx, dy, now, ground);
        if (S.satPts && S.satPts.show && S.satLabels) S.satLabels.forEach(function (sl) {
            if (!sl.pos || !occ.isPointVisible(sl.pos)) return;
            var p = C.SceneTransforms.worldToWindowCoordinates(scene, sl.pos); if (!p) return;
            octx.font = "500 10px 'Space Grotesk', system-ui, sans-serif";
            octx.fillStyle = 'rgba(150, 230, 255, 0.95)';
            octx.fillText(sl.name, p.x + dx + 7, p.y + dy);
        });
    }

    function bracket(x, y, s) {
        var l = Math.max(3, s * 0.55);
        octx.beginPath();
        octx.moveTo(x - s, y - s + l); octx.lineTo(x - s, y - s); octx.lineTo(x - s + l, y - s);
        octx.moveTo(x + s - l, y - s); octx.lineTo(x + s, y - s); octx.lineTo(x + s, y - s + l);
        octx.moveTo(x + s, y + s - l); octx.lineTo(x + s, y + s); octx.lineTo(x + s - l, y + s);
        octx.moveTo(x - s + l, y + s); octx.lineTo(x - s, y + s); octx.lineTo(x - s, y + s - l);
        octx.stroke();
    }

    function nearestAnchor(x, y, max) {
        var best = null, bd = max * max;
        anchors.forEach(function (a) {
            var d = (a.x - x) * (a.x - x) + (a.y - y) * (a.y - y);
            if (a.a3.indexOf('ev:') === 0) d *= 0.45;   // pins win over the country brackets under them
            if (d < bd) { bd = d; best = a.a3; }
        });
        return best;
    }

    /* ----------------------------------------------------------------- input */
    function pickAt(pos) {
        var r = stage.getBoundingClientRect(), cr = S.viewer.scene.canvas.getBoundingClientRect();
        var a3 = nearestAnchor(pos.x + cr.left - r.left, pos.y + cr.top - r.top, coarse ? 30 : 20);
        if (a3) return a3;
        var picked = S.viewer.scene.pick(pos);
        if (picked && typeof picked.id === 'string' && picked.id.indexOf('wwl:') === 0) return picked.id.split(':')[1];
        if (picked && typeof picked.id === 'string' && picked.id.indexOf('st:') === 0) return picked.id;
        return null;
    }

    function bindInput() {
        var C = S.C, h = new C.ScreenSpaceEventHandler(S.viewer.scene.canvas);
        h.setInputAction(function (e) {
            stopTour();
            if (G.open) { pickSpot(e.position); return; }
            var a3 = pickAt(e.position);
            if (a3) select(a3); else if (S.sel) select(null);
        }, C.ScreenSpaceEventType.LEFT_CLICK);
        if (!coarse) h.setInputAction(function (e) {
            var a3 = pickAt(e.endPosition);
            if (a3 !== S.hover) {
                if (S.hover && S.hover !== S.sel && S.hover.indexOf(':') < 0) paint(S.hover, rest(S.hover));
                S.hover = a3;
                if (a3 && a3 !== S.sel && a3.indexOf(':') < 0 && rest(a3) !== 0) paint(a3, 0.7);
                S.viewer.scene.canvas.style.cursor = a3 ? 'pointer' : '';
            }
        }, C.ScreenSpaceEventType.MOUSE_MOVE);
        ['pointerdown', 'wheel', 'touchstart'].forEach(function (ev) {
            els.globe.addEventListener(ev, function () { S.lastInput = Date.now(); if (ev !== 'wheel') stopTour(); }, { passive: true });
        });

        els.card.querySelector('.gev-card-x').addEventListener('click', function () { select(null); });
        Array.prototype.forEach.call(els.controls.querySelectorAll('[data-mode]'), function (b) {
            b.addEventListener('click', function () { setMode(b.getAttribute('data-mode')); });
        });
        Array.prototype.forEach.call(els.controls.querySelectorAll('[data-layer]'), function (b) {
            b.addEventListener('click', function () { toggleLayer(b.getAttribute('data-layer'), b); });
        });
        els.tour.addEventListener('click', function () { if (S.tour) stopTour(); else startTour(); });
        els.reset.addEventListener('click', function () { stopTour(); select(null); clearPoint(); if (S.ngOn) nigeria(false); if (D3.on) set3D(false, true); homeView(); });
        buildTimeline();
        var ngBtn = document.getElementById('gevNigeria');
        if (ngBtn) ngBtn.addEventListener('click', function () { stopTour(); nigeria(!S.ngOn); });
        var goBtn = document.getElementById('gevGoto');
        if (goBtn) goBtn.addEventListener('click', function () { stopTour(); gotoPanel(!G.open); });
        els.full.addEventListener('click', toggleFull);
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && G.open) { gotoPanel(false); return; }
            if (e.key === 'Escape' && stage.classList.contains('is-max')) setMax(false);
        });
    }


    /* ---------------------------------------------------------------- archive */
    var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    function fmtDate(iso) { var p = iso.split('-'); return +p[2] + ' ' + MONTHS[+p[1] - 1] + ' ' + p[0]; }
    function eventSize(e) { var n = Math.max(e.k || 0, (e.a || 0) * 0.6); return Math.min(16, 4 + Math.sqrt(n) * 0.75); }

    function drawEvents(occ, dx, dy, now, ground) {
        if (!S.events.length || stage.getAttribute('data-archive') === 'off') return;
        var C = S.C, scene = S.viewer.scene;
        S.events.forEach(function (e) {
            if (e.t0 > S.timeTo) return;
            if (S.filter && !S.filter[e.id]) return;
            if (!e.pos) e.pos = C.Cartesian3.fromDegrees(e.ll[0], e.ll[1], 30000);
            if (ground && !e.gpos) e.gpos = C.Cartesian3.fromDegrees(e.ll[0], e.ll[1], (e.gh || 0) + 30);
            var at = ground ? e.gpos : e.pos;
            if (!occ.isPointVisible(at)) return;
            var p = C.SceneTransforms.worldToWindowCoordinates(scene, at); if (!p) return;
            var x = p.x + dx, y = p.y + dy, key = 'ev:' + e.id, r = eventSize(e), col = GROUPS[e.grp] ? GROUPS[e.grp].col : '245, 170, 60';
            anchors.push({ a3: key, x: x, y: y });
            var fresh = S.playing && S.timeTo - e.t0 < 75 * 86400000;
            if (S.sel === key || fresh) {
                var t = (now / 1000) % 1.4 / 1.4;
                octx.strokeStyle = 'rgba(' + col + ', ' + (0.8 * (1 - t)) + ')'; octx.lineWidth = 1.5;
                octx.beginPath(); octx.arc(x, y, r + 4 + t * 22, 0, Math.PI * 2); octx.stroke();
            }
            octx.fillStyle = 'rgba(' + col + ', 0.85)';
            octx.beginPath(); octx.arc(x, y, r, 0, Math.PI * 2); octx.fill();
            octx.strokeStyle = S.sel === key || S.hover === key ? '#fff' : 'rgba(255,255,255,0.75)'; octx.lineWidth = S.sel === key ? 2 : 1;
            octx.stroke();
        });
    }

    function renderEvent(id, opts) {
        var e = S.events.filter(function (x) { return x.id === id; })[0]; if (!e) return;
        var g = GROUPS[e.grp] || GROUPS.communities;
        var toll = [e.kn, e.an].filter(Boolean).join(' · ');
        var where = e.prec === 'town' ? '' : (e.prec === 'lga' ? 'Marked at the centre of ' + esc(e.lga || '') + ' LGA.' : 'Marked at the centre of ' + esc(e.st || 'the state') + ' State.');
        els.cardIn.innerHTML =
            '<p class="gev-card-rank">' + fmtDate(e.d) + '</p>' +
            '<h3 class="gev-card-name gev-card-name--ev" id="gevCardName">' + esc(e.t) + '</h3>' +
            '<p class="gev-card-level" style="color: rgb(' + g.col + ')">' + esc(e.place) + '</p>' +
            (toll ? '<p class="gev-ev-toll">' + esc(toll) + '</p>' : '') +
            '<dl class="gev-ev-facts"><div><dt>Victims</dt><dd>' + g.name + '</dd></div><div><dt>Attackers</dt><dd>' + esc(e.by || 'Not known') + '</dd></div></dl>' +
            '<p class="gev-card-note">' + esc(e.s) + '</p>' +
            (where ? '<p class="gev-ev-where">' + where + '</p>' : '') +
            '<p class="gev-ev-src">Sources: ' + e.src.map(function (x) { return '<a href="' + esc(x[1]) + '" target="_blank" rel="noopener">' + esc(x[0]) + '</a>'; }).join(', ') + '</p>' +
            '<p class="gev-card-acts"><a href="#pray">Pray for the families</a>' + (S.ion && e.prec === 'town' ? '<button type="button" class="gev-ev-3d">See the place in 3D</button>' : '') + '<a href="#archive">See the whole archive</a></p>';
        var b3 = els.cardIn.querySelector('.gev-ev-3d');
        if (b3) b3.addEventListener('click', function () { if (!D3.on) set3D(true); flyLow(e.ll[0], e.ll[1]); });
        els.card.hidden = false;
        stage.classList.add('has-card');
        if (opts && opts.fly === false) return;
        if (D3.on && e.prec === 'town' && S.viewer.camera.positionCartographic.height < D3_RAISED) { flyLow(e.ll[0], e.ll[1]); return; }
        var C = S.C, close = e.c === 'NGA' && S.ngOn;
        S.viewer.camera.flyTo({
            destination: C.Cartesian3.fromDegrees(e.ll[0] + (stage.clientWidth < 768 ? 0 : (close ? 1.1 : 6)), e.ll[1] - (stage.clientWidth < 768 ? (close ? 1.4 : 7) : 0) - (close ? 2.2 : 9), close ? 520000 : 2600000),
            orientation: { heading: 0, pitch: C.Math.toRadians(-58), roll: 0 },
            duration: reduceMotion ? 0 : 2
        });
    }

    /* timeline: show the archive up to a month, or play it through */
    var tl = {};
    function monthIndex(t) { var d = new Date(t); return d.getUTCFullYear() * 12 + d.getUTCMonth(); }
    function buildTimeline() {
        if (!S.events.length) return;
        var first = monthIndex(Date.parse('2019-01-01')), last = monthIndex(Date.now());
        var wrap = document.createElement('div');
        wrap.className = 'gev-time';
        wrap.innerHTML = '<button type="button" class="gev-time-play" aria-label="Play the archive from 2019">▶</button>' +
            '<label class="mm-sr" for="gevTimeRange">Show attacks up to</label>' +
            '<input type="range" id="gevTimeRange" min="' + first + '" max="' + last + '" value="' + last + '" step="1">' +
            '<span class="gev-time-read" aria-live="off"></span>' +
            '<button type="button" class="gev-time-toggle" aria-pressed="true">Archive</button>';
        stage.appendChild(wrap);
        tl = { wrap: wrap, range: wrap.querySelector('input'), play: wrap.querySelector('.gev-time-play'), read: wrap.querySelector('.gev-time-read'), first: first, last: last };
        tl.range.addEventListener('input', function () { stopPlay(); setMonth(+tl.range.value); });
        tl.play.addEventListener('click', function () { if (S.playing) stopPlay(); else play(); });
        wrap.querySelector('.gev-time-toggle').addEventListener('click', function () {
            var on = this.getAttribute('aria-pressed') !== 'true';
            this.setAttribute('aria-pressed', String(on));
            stage.setAttribute('data-archive', on ? 'on' : 'off');
            tl.range.disabled = tl.play.disabled = !on;
        });
        setMonth(last);
    }
    function setMonth(m) {
        tl.range.value = m;
        var y = Math.floor(m / 12), mo = m % 12;
        S.timeTo = m >= tl.last ? Infinity : Date.UTC(y, mo + 1, 0, 23, 59);
        var shown = S.events.filter(function (e) { return e.t0 <= S.timeTo; });
        var k = shown.reduce(function (a, e) { return a + (e.k || 0); }, 0), a = shown.reduce(function (a, e) { return a + (e.a || 0); }, 0);
        tl.read.textContent = 'To ' + MONTHS[mo] + ' ' + y + ': ' + shown.length + ' attacks · ' + k.toLocaleString('en') + '+ killed · ' + a.toLocaleString('en') + ' abducted';
        tl.range.setAttribute('aria-valuetext', MONTHS[mo] + ' ' + y);
    }
    function play() {
        S.playing = true;
        tl.play.textContent = '❚❚'; tl.play.setAttribute('aria-label', 'Pause');
        var m = +tl.range.value >= tl.last ? tl.first : +tl.range.value;
        (function step() {
            if (!S.playing) return;
            setMonth(m);
            if (m >= tl.last) { stopPlay(); return; }
            m++;
            S.playTimer = setTimeout(step, reduceMotion ? 120 : 220);
        })();
    }
    function stopPlay() {
        if (!S.playing) return;
        S.playing = false; clearTimeout(S.playTimer);
        tl.play.textContent = '▶'; tl.play.setAttribute('aria-label', 'Play the archive from 2019');
    }

    /* ------------------------------------------------------- Nigeria close-up */
    function nigeria(on, noFly) {
        var btn = document.getElementById('gevNigeria'), C = S.C;
        S.ngOn = on;
        if (btn) { btn.setAttribute('aria-pressed', String(on)); }
        stage.classList.toggle('is-nigeria', on);
        (S.topLines.NGA || []).forEach(function (l) { l.show = !on; });
        paint('NGA', on ? 0 : 0.42);   // the state map replaces Nigeria's raised column
        if (!on) {
            if (S.ng) { S.ng.fill.show = S.ng.states.show = S.ng.lgas.show = false; }
            if (S.sel && S.sel.indexOf('st:') === 0) select(null);
            return;
        }
        var go = function () {
            S.ng.fill.show = S.ng.states.show = true;
            if (noFly) return;
            S.viewer.camera.flyTo({
                destination: C.Cartesian3.fromDegrees(8.6, stage.clientWidth < 768 ? -1.2 : 1.2, stage.clientWidth < 768 ? 1900000 : 1350000),
                orientation: { heading: 0, pitch: C.Math.toRadians(-55), roll: 0 },
                duration: reduceMotion ? 0 : 2.4
            });
        };
        if (S.ng) { go(); return; }
        if (btn) btn.textContent = 'Loading Nigeria…';
        getNigeria().then(function (d) {
            buildNigeria(d);
            if (btn) btn.textContent = 'Nigeria close-up';
            if (S.ngOn) go();
        }).catch(function () { if (btn) btn.textContent = 'Nigeria close-up'; S.ngOn = false; });
    }

    /* "Plateau State", "FCT", "Abuja" and "Nassarawa" all find the right state */
    function stateKey(n) {
        var k = String(n || '').toLowerCase().replace(/\bstate\b/g, '').replace(/[^a-z]+/g, ' ').trim();
        if (/^(fct|abuja|federal capital territory|abuja federal capital territory|abuja fct)$/.test(k)) return 'fct';
        if (k === 'nassarawa') return 'nasarawa';
        return k;
    }

    var ngPromise = null;
    function getNigeria() {
        if (!ngPromise) ngPromise = fetch(NIGERIA).then(function (r) { if (!r.ok) throw new Error('ng'); return r.json(); })
            .catch(function (e) { ngPromise = null; throw e; });
        return ngPromise;
    }

    function buildNigeria(d) {
        var C = S.C, scene = S.viewer.scene, counts = {};
        S.events.forEach(function (e) { if (e.c === 'NGA' && e.st) { var k = stateKey(e.st); counts[k] = (counts[k] || 0) + 1; } });
        var inst = [];
        d.states.forEach(function (st) {
            var n = counts[stateKey(st.n)] || 0;
            var col = n === 0 ? new C.Color(0.94, 0.82, 0.48, 0.08) : n === 1 ? new C.Color(0.96, 0.62, 0.2, 0.38) : n === 2 ? new C.Color(0.98, 0.4, 0.2, 0.5) : new C.Color(1, 0.22, 0.24, 0.62);
            st.g.forEach(function (ring, i) {
                inst.push(new C.GeometryInstance({
                    id: 'st:' + st.n,
                    geometry: new C.PolygonGeometry({ polygonHierarchy: new C.PolygonHierarchy(C.Cartesian3.fromDegreesArray(ring)), height: 8000, vertexFormat: C.PerInstanceColorAppearance.VERTEX_FORMAT }),
                    attributes: { color: C.ColorGeometryInstanceAttribute.fromColor(col) }
                }));
            });
            st.count = n;
            st.pos = C.Cartesian3.fromDegrees(st.c[0], st.c[1], 12000);
        });
        var fill = scene.primitives.add(new C.Primitive({ geometryInstances: inst, appearance: new C.PerInstanceColorAppearance({ translucent: true, flat: true }), asynchronous: true }));
        var states = scene.primitives.add(new C.PolylineCollection()), lgas = scene.primitives.add(new C.PolylineCollection());
        var sm = C.Material.fromType('Color', { color: C.Color.fromCssColorString('rgba(255, 228, 160, 0.9)') });
        var lm = C.Material.fromType('Color', { color: C.Color.fromCssColorString('rgba(255, 228, 160, 0.28)') });
        function lines(coll, ring, h, w, m) {
            var pts = []; for (var i = 0; i < ring.length; i += 2) pts.push(ring[i], ring[i + 1], h);
            pts.push(ring[0], ring[1], h);
            coll.add({ positions: C.Cartesian3.fromDegreesArrayHeights(pts), width: w, material: m });
        }
        d.states.forEach(function (st) { st.g.forEach(function (r) { lines(states, r, 9000, 1.6, sm); }); });
        d.lgas.forEach(function (l) { l.g.forEach(function (r) { lines(lgas, r, 8500, 1, lm); }); });
        fill.show = states.show = lgas.show = false;
        S.ng = { fill: fill, states: states, lgas: lgas, data: d };
    }

    function drawNigeriaLabels(occ, dx, dy, height) {
        if (!S.ngOn || !S.ng) return;
        var C = S.C, scene = S.viewer.scene, flat = D3.on && height < D3_FLAT;
        S.ng.lgas.show = height < 1600000 && !flat;
        if (flat) return;
        if (height > 4500000) return;
        octx.font = "600 10.5px 'Space Grotesk', system-ui, sans-serif"; octx.textAlign = 'center'; octx.textBaseline = 'middle';
        S.ng.data.states.forEach(function (st) {
            if (!occ.isPointVisible(st.pos)) return;
            var p = C.SceneTransforms.worldToWindowCoordinates(scene, st.pos); if (!p) return;
            var x = p.x + dx, y = p.y + dy, name = st.n.replace('Abuja Federal Capital Territory', 'FCT').toUpperCase();
            octx.fillStyle = 'rgba(0,0,0,0.5)';
            var w = octx.measureText(name).width;
            octx.fillRect(x - w / 2 - 4, y - 8, w + 8, st.count ? 28 : 16);
            octx.fillStyle = S.sel === 'st:' + st.n ? '#fff' : 'rgba(255, 236, 190, 0.95)';
            octx.fillText(name, x, y);
            if (st.count) { octx.fillStyle = '#ff8a7a'; octx.fillText(st.count + (st.count === 1 ? ' attack' : ' attacks'), x, y + 12); }
            anchors.push({ a3: 'st:' + st.n, x: x, y: y });
        });
        octx.textAlign = 'left';
    }

    function renderState(name) {
        var list = S.events.filter(function (e) { return e.c === 'NGA' && e.st && stateKey(e.st) === stateKey(name); });
        var k = list.reduce(function (a, e) { return a + (e.k || 0); }, 0), ab = list.reduce(function (a, e) { return a + (e.a || 0); }, 0);
        els.cardIn.innerHTML =
            '<p class="gev-card-rank">Nigeria · state</p>' +
            '<h3 class="gev-card-name" id="gevCardName">' + esc(name.replace('Abuja Federal Capital Territory', 'Federal Capital Territory')) + '</h3>' +
            (list.length
                ? '<p class="gev-ev-toll">' + list.length + (list.length === 1 ? ' attack' : ' attacks') + ' in the archive · ' + k.toLocaleString('en') + '+ killed' + (ab ? ' · ' + ab + ' abducted' : '') + '</p>' +
                  '<ul class="gev-ev-list">' + list.map(function (e) { return '<li><button type="button" data-ev="' + esc(e.id) + '"><b>' + fmtDate(e.d) + '</b> ' + esc(e.t) + '</button></li>'; }).join('') + '</ul>'
                : '<p class="gev-card-note">No attacks from this state are in the archive yet. Entries are added only after they are checked against sources.</p>') +
            '<p class="gev-card-acts"><a href="#report">Report an incident here</a></p>';
        Array.prototype.forEach.call(els.cardIn.querySelectorAll('[data-ev]'), function (b) {
            b.addEventListener('click', function () { select('ev:' + b.getAttribute('data-ev')); });
        });
        els.card.hidden = false;
        stage.classList.add('has-card');
    }

    /* ------------------------------------------------------------ 3D close-up
       With a Cesium ion token (Vercel setting CESIUM_ION_TOKEN, served by /api/config) the
       globe can go down to street level: Cesium World Terrain below 420 km, and Google
       Photorealistic 3D Tiles below 30 km. The free ion plan allows 1,000 Google loads a
       month, so the city tiles are fetched only when someone actually goes that low, and
       at most once per visit. If Google's tiles are not available (for example the month's
       loads are used up), it falls back to Bing aerial photos and OpenStreetMap buildings. */
    var D3_RAISED = 420000, D3_FLAT = 70000, D3_CITY = 30000;
    var D3 = { on: false, dirty: false, terrain: null, tp: null, city: null, cityTried: false, fallback: false, osm: null, bing: null, sun: null, hintEl: null, hintT: 0 };

    function initIon() {
        if (window.GEV_TEST && !window.GEV_ION_TEST) return;
        fetch('/api/config').then(function (r) { return r.ok ? r.json() : {}; }).then(function (c) {
            if (!c || !c.cesiumToken) return;
            S.C.Ion.defaultAccessToken = c.cesiumToken;
            S.ion = true;
            var b = $('gev3d');
            if (b) { b.hidden = false; b.addEventListener('click', function () { stopTour(); set3D(!D3.on); }); }
            if (S.sel && S.sel.indexOf('ev:') === 0) renderEvent(S.sel.slice(3), { fly: false });
        }).catch(function () { });
    }

    function hint(t, ms) {
        if (!D3.hintEl) {
            D3.hintEl = document.createElement('p');
            D3.hintEl.className = 'gev-hint'; D3.hintEl.setAttribute('role', 'status');
            stage.appendChild(D3.hintEl);
        }
        clearTimeout(D3.hintT);
        D3.hintEl.textContent = t || '';
        D3.hintEl.hidden = !t;
        if (t && ms) D3.hintT = setTimeout(function () { D3.hintEl.hidden = true; }, ms);
    }

    function set3D(on, noFly) {
        var C = S.C, v = S.viewer, scene = v.scene, ctl = scene.screenSpaceCameraController, b = $('gev3d');
        D3.on = on; D3.dirty = true;
        if (b) b.setAttribute('aria-pressed', String(on));
        stage.classList.toggle('is-3d', on);
        if (!D3.sun) D3.sun = scene.light;
        if (on) {
            ctl.minimumZoomDistance = 60;
            if (!D3.terrain) {
                D3.terrain = C.CesiumTerrainProvider.fromIonAssetId(1, { requestVertexNormals: true }).then(function (tp) {
                    D3.tp = tp;
                    if (D3.on) scene.terrainProvider = tp;
                    // lift the archive pins onto the ground
                    C.sampleTerrainMostDetailed(tp, S.events.map(function (e) { return C.Cartographic.fromDegrees(e.ll[0], e.ll[1]); })).then(function (res) {
                        res.forEach(function (c, i) { S.events[i].gh = c.height || 0; S.events[i].gpos = null; });
                    }).catch(function () { });
                    return tp;
                }).catch(function (e) { console.warn(e); D3.terrain = null; return null; });
            } else if (D3.tp) scene.terrainProvider = D3.tp;
            if (!noFly) hint('3D close-up is on. Zoom in on a place, or open an attack and press “See the place in 3D”.', 6000);
        } else {
            ctl.minimumZoomDistance = 250000;
            scene.terrainProvider = new C.EllipsoidTerrainProvider();
            S.events.forEach(function (e) { e.gpos = null; });
            hint('');
            var c = v.camera.positionCartographic;
            if (!noFly && c.height < 300000) {
                v.camera.flyTo({
                    destination: C.Cartesian3.fromDegrees(C.Math.toDegrees(c.longitude), C.Math.toDegrees(c.latitude), 1500000),
                    orientation: { heading: 0, pitch: -C.Math.PI_OVER_TWO, roll: 0 }, duration: reduceMotion ? 0 : 2
                });
            }
        }
        d3Apply();
    }

    /* what to show at the camera's height; runs every frame while 3D is on */
    function d3Apply() {
        var C = S.C, scene = S.viewer.scene, cam = S.viewer.camera, h = cam.positionCartographic.height;
        var raised = D3.on && h < D3_RAISED, flat = D3.on && h < D3_FLAT, low = D3.on && h < D3_CITY;
        if (low && !D3.cityTried) loadCity();
        var city = low && D3.city && !D3.fallback;
        if (D3.city) D3.city.show = !!city;
        scene.globe.show = !city;
        if (D3.osm) D3.osm.show = low;
        if (D3.bing) D3.bing.show = flat;
        if (S.prisms) S.prisms.show = !raised;
        if (S.tops) S.tops.show = !raised;
        if (S.borders) S.borders.show = !flat;
        if (S.ng && S.ngOn) S.ng.fill.show = S.ng.states.show = !flat;
        // near the ground, light the view from the camera so a place is visible even at night
        if (flat) {
            if (!D3.head) D3.head = new C.DirectionalLight({ direction: cam.directionWC });
            D3.head.direction = C.Cartesian3.clone(cam.directionWC, D3.head.direction);
            scene.light = D3.head;
            scene.globe.enableLighting = false;
        } else if (D3.sun) {
            scene.light = D3.sun;
            scene.globe.enableLighting = true;
        }
        if (!D3.on) D3.dirty = false;
    }

    function loadCity() {
        var C = S.C, scene = S.viewer.scene;
        D3.cityTried = true;
        hint('Loading the 3D city…');
        C.createGooglePhotorealistic3DTileset({ onlyUsingWithGoogleGeocoder: true }, {
            cacheBytes: (coarse ? 192 : 384) * 1024 * 1024, maximumCacheOverflowBytes: 128 * 1024 * 1024,
            maximumScreenSpaceError: coarse ? 24 : 16
        }).then(function (ts) {
            D3.city = scene.primitives.add(ts);
            D3.city.show = false;
            hint('3D city from Google. Drag to turn, scroll or pinch to move closer.', 5000);
        }).catch(function (e) {
            console.warn(e);
            cityFallback();
        });
    }

    function cityFallback() {
        var C = S.C, scene = S.viewer.scene;
        D3.fallback = true;
        hint('The Google 3D city isn’t available right now, so this shows aerial photos and building shapes instead.', 7000);
        C.createOsmBuildingsAsync().then(function (ts) { D3.osm = scene.primitives.add(ts); D3.osm.show = false; }).catch(function (e) { console.warn(e); });
        C.IonImageryProvider.fromAssetId(2).then(function (p) {
            D3.bing = S.viewer.imageryLayers.addImageryProvider(p, 1);
            D3.bing.show = false;
        }).catch(function (e) { console.warn(e); });
    }

    /* fly down to a place, looking north at it from a little south */
    function flyLow(lon, lat) {
        var C = S.C, phone = stage.clientWidth < 768;
        if (phone) { els.card.hidden = true; stage.classList.remove('has-card'); }
        hint('Flying in…');
        var ground = (D3.terrain || Promise.resolve(null)).then(function (tp) {
            if (!tp) return 0;
            return C.sampleTerrainMostDetailed(tp, [C.Cartographic.fromDegrees(lon, lat)]).then(function (r) { return r[0].height || 0; });
        }).catch(function () { return 0; });
        ground.then(function (gh) {
            S.viewer.camera.flyTo({
                destination: C.Cartesian3.fromDegrees(lon, lat - (phone ? 0.022 : 0.0118), gh + 950),
                orientation: { heading: 0, pitch: C.Math.toRadians(-36), roll: 0 },
                duration: reduceMotion ? 0 : 4.5,
                complete: function () { if (!D3.city || D3.fallback) return; hint('', 0); }
            });
        });
    }

    /* ------------------------------------------------------ go to coordinates
       Type or paste a position (decimal, degrees-minutes-seconds, or a Google Maps link), or
       tap the globe while the box is open. The globe flies there, marks it, and says which
       country (and in Nigeria which state and LGA) it is in and which archived attacks are near. */
    var G = { open: false, el: null, pt: null };

    function fmtLat(v) { return Math.abs(v).toFixed(4) + '° ' + (v >= 0 ? 'N' : 'S'); }
    function fmtLon(v) { return Math.abs(v).toFixed(4) + '° ' + (v >= 0 ? 'E' : 'W'); }

    function parseCoords(raw) {
        var t = String(raw || '').trim();
        if (!t) return { error: 'Type a latitude and a longitude, for example 9.0765, 7.3986.' };
        var m = /@(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/.exec(t) ||
            /[?&](?:q|query|ll|center)=(-?\d+(?:\.\d+)?)(?:,|%2C)\s*(-?\d+(?:\.\d+)?)/i.exec(t) ||
            /!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/.exec(t);
        if (m) return check(+m[1], +m[2], false);
        var u = t.toUpperCase().replace(/NORTH/g, 'N').replace(/SOUTH/g, 'S').replace(/EAST/g, 'E').replace(/WEST/g, 'W')
            .replace(/[A-Z]{2,}/g, ' ').replace(/(\d),(\d)/g, function (x, a, b) { return a + ', ' + b; });
        var toks = [], re = /(-?\d+(?:\.\d+)?)|([NSEW])(?![A-Z])/g, k;
        while ((k = re.exec(u))) toks.push(k[1] != null ? { n: parseFloat(k[1]) } : { h: k[2] });
        var nums = toks.filter(function (x) { return 'n' in x; }), hs = toks.filter(function (x) { return x.h; });
        var groups = [], hems = [];
        if (hs.length === 2) {
            var after = 'n' in toks[0];   // "9 4 35 N 7 23 55 E" or "N 9 4 35 E 7 23 55"
            var cur = [];
            toks.forEach(function (x) {
                if (x.h) {
                    if (after) { groups.push(cur); hems.push(x.h); cur = []; }
                    else { if (cur.length || groups.length) groups.push(cur); hems.push(x.h); cur = []; }
                } else cur.push(x.n);
            });
            if (!after) groups.push(cur);
            groups = groups.filter(function (g) { return g.length; });
        } else if (!hs.length) {
            var half = nums.length / 2;
            if ([1, 2, 3].indexOf(half) < 0) return { error: 'I couldn’t read that. Try latitude, then longitude: 9.0765, 7.3986.' };
            groups = [nums.slice(0, half).map(function (x) { return x.n; }), nums.slice(half).map(function (x) { return x.n; })];
        } else return { error: 'I couldn’t read that. Give both letters (9.08 N, 7.40 E) or neither (9.08, 7.40).' };
        if (groups.length !== 2 || groups.some(function (g) { return g.length < 1 || g.length > 3; })) return { error: 'I couldn’t read that. Try latitude, then longitude: 9.0765, 7.3986.' };
        var val = groups.map(function (g) {
            var d = g[0], sign = d < 0 || Object.is(d, -0) ? -1 : 1;
            if (g.slice(1).some(function (x) { return x < 0 || x >= 60; })) return NaN;
            return sign * (Math.abs(d) + (g[1] || 0) / 60 + (g[2] || 0) / 3600);
        });
        if (val.some(isNaN)) return { error: 'Minutes and seconds must be under 60.' };
        if (hems.length === 2) {
            var latI = /[NS]/.test(hems[0]) ? 0 : 1, lonI = 1 - latI;
            if (/[NS]/.test(hems[latI]) === false || /[EW]/.test(hems[lonI]) === false) return { error: 'Use one of N or S, and one of E or W.' };
            var la = Math.abs(val[latI]) * (hems[latI] === 'S' ? -1 : 1), lo = Math.abs(val[lonI]) * (hems[lonI] === 'W' ? -1 : 1);
            return check(la, lo, false);
        }
        return check(val[0], val[1], true);
    }
    function check(lat, lon, mayswap) {
        var swapped = false;
        if (mayswap && Math.abs(lat) > 90 && Math.abs(lon) <= 90) { var t = lat; lat = lon; lon = t; swapped = true; }
        if (!(Math.abs(lat) <= 90)) return { error: 'Latitude must be between −90 and 90.' };
        if (!(Math.abs(lon) <= 180)) return { error: 'Longitude must be between −180 and 180.' };
        return { lat: lat, lon: lon, swapped: swapped };
    }

    function gotoPanel(on) {
        var btn = document.getElementById('gevGoto');
        if (!G.el) {
            G.el = document.createElement('form');
            G.el.className = 'gev-goto'; G.el.hidden = true; G.el.setAttribute('novalidate', '');
            G.el.innerHTML = '<label for="gevGotoIn">Go to a position</label>' +
                '<div class="gev-goto-row"><input id="gevGotoIn" type="text" autocomplete="off" spellcheck="false" autocapitalize="off" placeholder="e.g. 9.0765, 7.3986">' +
                '<button type="submit">Go</button><button type="button" class="gev-goto-x" aria-label="Close">×</button></div>' +
                '<p class="gev-goto-help">Latitude, then longitude. Decimals, degrees (9°04′35″N 7°23′55″E) or a Google Maps link all work. Or tap the globe to pick a spot.</p>' +
                '<p class="gev-goto-err" role="alert"></p>';
            stage.appendChild(G.el);
            G.el.addEventListener('submit', function (ev) {
                ev.preventDefault();
                var r = parseCoords(G.el.querySelector('input').value), err = G.el.querySelector('.gev-goto-err');
                if (r.error) { err.textContent = r.error; return; }
                err.textContent = '';
                setPoint(r.lat, r.lon, { swapped: r.swapped });
                gotoPanel(false);
            });
            G.el.querySelector('.gev-goto-x').addEventListener('click', function () { gotoPanel(false); });
        }
        G.open = on;
        G.el.hidden = !on;
        stage.classList.toggle('has-goto', on);
        if (btn) btn.setAttribute('aria-pressed', String(on));
        if (on) {
            var inp = G.el.querySelector('input');
            if (G.pt && !inp.value) inp.value = G.pt.lat.toFixed(5) + ', ' + G.pt.lon.toFixed(5);
            if (!coarse) setTimeout(function () { inp.focus(); inp.select(); }, 30);
        }
    }

    /* tap the globe (or a 3D city) while the box is open */
    function pickSpot(pos) {
        var C = S.C, scene = S.viewer.scene, cart = null;
        if (!scene.globe.show && scene.pickPositionSupported) { try { cart = scene.pickPosition(pos); } catch (e) { } }
        if (!cart && scene.globe.show) cart = scene.globe.pick(S.viewer.camera.getPickRay(pos), scene);
        if (!cart) cart = S.viewer.camera.pickEllipsoid(pos, C.Ellipsoid.WGS84);
        if (!cart) return;
        var c = C.Cartographic.fromCartesian(cart), lat = C.Math.toDegrees(c.latitude), lon = C.Math.toDegrees(c.longitude);
        G.el.querySelector('input').value = lat.toFixed(5) + ', ' + lon.toFixed(5);
        G.el.querySelector('.gev-goto-err').textContent = '';
        setPoint(lat, lon, { fly: false });
    }

    function setPoint(lat, lon, opts) {
        var C = S.C;
        opts = opts || {};
        G.pt = { lat: lat, lon: lon, swapped: !!opts.swapped, pos: C.Cartesian3.fromDegrees(lon, lat, 0), gh: null, gpos: null, where: null };
        G.pt.where = whereIs(lat, lon);
        lowerFor(G.pt.where.a3);
        if (D3.terrain) D3.terrain.then(function (tp) {
            if (!tp || !G.pt || G.pt.lat !== lat) return null;
            return C.sampleTerrainMostDetailed(tp, [C.Cartographic.fromDegrees(lon, lat)]).then(function (r) { if (G.pt && G.pt.lat === lat) { G.pt.gh = r[0].height || 0; G.pt.gpos = null; } });
        }).catch(function () { });
        select('pt:here');
        if (opts.fly === false) return;
        if (D3.on) { flyLow(lon, lat); return; }
        var phone = stage.clientWidth < 768;
        S.viewer.camera.flyTo({
            destination: C.Cartesian3.fromDegrees(lon + (phone ? 0 : 1.6), lat - (phone ? 3.6 : 2.9), 520000),
            orientation: { heading: 0, pitch: C.Math.toRadians(-58), roll: 0 },
            duration: reduceMotion ? 0 : 2.4
        });
    }

    /* flatten the raised block of the country the position is in, so the view isn't inside it;
       in Nigeria, show the state and LGA map instead */
    function lowerFor(a3) {
        var prev = G.lowered;
        G.lowered = a3 && a3 !== 'NGA' && S.byA3[a3] ? a3 : null;
        if (prev && prev !== G.lowered) { (S.topLines[prev] || []).forEach(function (l) { l.show = true; }); paint(prev, S.sel === prev ? 0.85 : rest(prev)); }
        if (G.lowered) { (S.topLines[G.lowered] || []).forEach(function (l) { l.show = false; }); paint(G.lowered, 0); }
        if (a3 === 'NGA' && !S.ngOn) nigeria(true, true);
    }

    function clearPoint() {
        G.pt = null;
        lowerFor(null);
        if (S.sel === 'pt:here') select(null);
        if (G.el) G.el.querySelector('input').value = '';
    }

    function inRing(lon, lat, r) {
        var inside = false;
        for (var i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
            var xi = r[i], yi = r[i + 1], xj = r[j], yj = r[j + 1];
            if ((yi > lat) !== (yj > lat) && lon < (xj - xi) * (lat - yi) / (yj - yi) + xi) inside = !inside;
        }
        return inside;
    }
    function inShape(lon, lat, rings) { var n = 0; rings.forEach(function (r) { if (inRing(lon, lat, r)) n++; }); return n % 2 === 1; }

    function whereIs(lat, lon) {
        var country = null;
        Object.keys(S.shapes).some(function (k) { if (inShape(lon, lat, S.shapes[k].g)) { country = S.shapes[k]; return true; } return false; });
        var out = { a3: country ? country.a3 : null, name: country ? country.n : null, state: null, lga: null };
        if (out.a3 === 'NGA') getNigeria().then(function (d) {
            if (!G.pt || G.pt.where !== out) return;
            d.lgas.some(function (l) { if (inShape(lon, lat, l.g)) { out.lga = l.n; out.state = l.s; return true; } return false; });
            if (!out.state) d.states.some(function (st) { if (inShape(lon, lat, st.g)) { out.state = st.n; return true; } return false; });
            if (S.sel === 'pt:here') renderPoint();
        }).catch(function () { });
        return out;
    }

    function kmBetween(a, b, c, d) {
        var R = 6371, r = Math.PI / 180, dl = (c - a) * r, dn = (d - b) * r;
        var h = Math.sin(dl / 2) * Math.sin(dl / 2) + Math.cos(a * r) * Math.cos(c * r) * Math.sin(dn / 2) * Math.sin(dn / 2);
        return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
    }

    function renderPoint() {
        var p = G.pt; if (!p) return;
        var w = p.where || {}, wl = w.a3 && S.byA3[w.a3];
        var place = w.name ? esc(w.name) + (w.state ? ' · ' + esc(w.state.replace('Abuja Federal Capital Territory', 'FCT')) + (w.lga ? ' · ' + esc(w.lga) + ' LGA' : '') : '') : 'Open sea, or outside any country’s borders';
        var near = S.events.map(function (e) { return { e: e, km: kmBetween(p.lat, p.lon, e.ll[1], e.ll[0]) }; })
            .filter(function (x) { return x.km <= 150; }).sort(function (a, b) { return a.km - b.km; }).slice(0, 5);
        els.cardIn.innerHTML =
            '<p class="gev-card-rank">Marked position</p>' +
            '<h3 class="gev-card-name gev-card-name--ev" id="gevCardName">' + fmtLat(p.lat) + ', ' + fmtLon(p.lon) + '</h3>' +
            '<p class="gev-card-level">' + place + '</p>' +
            (p.swapped ? '<p class="gev-card-note">The first number was over 90, so I read it as longitude, then latitude.</p>' : '') +
            (wl ? '<p class="gev-card-note">' + esc(wl.n) + ' is No. ' + wl.r + ' of 50 on the World Watch List 2026, with a score of ' + wl.s + '. <button type="button" class="gev-pt-country">See ' + esc(wl.n) + '</button></p>' : '') +
            (near.length
                ? '<p class="gev-ev-toll">Archived attacks within 150 km</p><ul class="gev-ev-list">' + near.map(function (x) {
                    return '<li><button type="button" data-ev="' + esc(x.e.id) + '"><b>' + (x.km < 10 ? x.km.toFixed(1) : Math.round(x.km)) + ' km · ' + fmtDate(x.e.d) + '</b> ' + esc(x.e.t) + '</button></li>';
                }).join('') + '</ul>'
                : '<p class="gev-card-note">No attacks in the archive within 150 km of here.</p>') +
            '<p class="gev-card-acts">' + (S.ion ? '<button type="button" class="gev-pt-3d">See it in 3D</button>' : '') +
            '<button type="button" class="gev-pt-copy">Copy position</button>' +
            '<a href="https://www.google.com/maps/search/?api=1&amp;query=' + p.lat.toFixed(6) + '%2C' + p.lon.toFixed(6) + '" target="_blank" rel="noopener">Open in Google Maps</a></p>';
        Array.prototype.forEach.call(els.cardIn.querySelectorAll('[data-ev]'), function (b) {
            b.addEventListener('click', function () { select('ev:' + b.getAttribute('data-ev')); });
        });
        var cb = els.cardIn.querySelector('.gev-pt-country');
        if (cb) cb.addEventListener('click', function () { select(w.a3); });
        var b3 = els.cardIn.querySelector('.gev-pt-3d');
        if (b3) b3.addEventListener('click', function () { if (!D3.on) set3D(true, true); flyLow(p.lon, p.lat); });
        var cp = els.cardIn.querySelector('.gev-pt-copy');
        cp.addEventListener('click', function () {
            var txt = p.lat.toFixed(6) + ', ' + p.lon.toFixed(6);
            var done = function () { cp.textContent = 'Copied'; setTimeout(function () { cp.textContent = 'Copy position'; }, 1800); };
            if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, function () { window.prompt('Copy this position:', txt); });
            else window.prompt('Copy this position:', txt);
        });
        els.card.hidden = false;
        stage.classList.add('has-card');
    }

    function drawPoint(occ, dx, dy, now, ground) {
        var p = G.pt; if (!p) return;
        var C = S.C, scene = S.viewer.scene;
        if (ground && !p.gpos) p.gpos = C.Cartesian3.fromDegrees(p.lon, p.lat, (p.gh || 0) + 2);
        var at = ground ? p.gpos : p.pos;
        if (!occ.isPointVisible(at)) return;
        var q = C.SceneTransforms.worldToWindowCoordinates(scene, at); if (!q) return;
        var x = q.x + dx, y = q.y + dy, sel = S.sel === 'pt:here';
        anchors.push({ a3: 'pt:here', x: x, y: y });
        var t = (now / 1000) % 1.8 / 1.8;
        octx.strokeStyle = 'rgba(150, 235, 255, ' + (0.7 * (1 - t)) + ')'; octx.lineWidth = 1.5;
        octx.beginPath(); octx.arc(x, y, 9 + t * 24, 0, Math.PI * 2); octx.stroke();
        octx.strokeStyle = '#bff3ff'; octx.lineWidth = sel ? 2 : 1.5;
        octx.beginPath(); octx.arc(x, y, 8, 0, Math.PI * 2); octx.stroke();
        octx.beginPath();
        octx.moveTo(x - 16, y); octx.lineTo(x - 4, y); octx.moveTo(x + 4, y); octx.lineTo(x + 16, y);
        octx.moveTo(x, y - 16); octx.lineTo(x, y - 4); octx.moveTo(x, y + 4); octx.lineTo(x, y + 16);
        octx.stroke();
        octx.fillStyle = '#bff3ff'; octx.beginPath(); octx.arc(x, y, 1.8, 0, Math.PI * 2); octx.fill();
        octx.font = "600 10.5px 'Space Grotesk', system-ui, sans-serif"; octx.textBaseline = 'middle'; octx.textAlign = 'left';
        var label = fmtLat(p.lat) + '  ' + fmtLon(p.lon), tw = octx.measureText(label).width;
        octx.fillStyle = 'rgba(0, 0, 0, 0.6)'; octx.fillRect(x + 20, y - 8, tw + 10, 16);
        octx.fillStyle = '#bff3ff'; octx.fillText(label, x + 25, y);
    }

    /* --------------------------------------------------------------- sensors */
    function buildSensors() {
        var C = S.C, defs = window.GEV_SENSORS;
        if (!defs) { Array.prototype.forEach.call(els.controls.querySelectorAll('[data-mode]:not([data-mode="eo"])'), function (b) { b.hidden = true; }); return; }
        var stages = S.viewer.scene.postProcessStages;
        Object.keys(defs).forEach(function (key) {
            var d = defs[key], vals = { intensity: 1, time: 0 };
            Object.keys(d.u).forEach(function (k) { vals[k] = d.u[k]; });
            var uniforms = {};
            Object.keys(vals).forEach(function (k) { uniforms[k] = function () { return vals[k]; }; });
            var stage;
            try {
                if (d.passes.length) {
                    var passes = d.passes.map(function (p) {
                        var name = 'gev_' + key + '_' + p.name, pu = {};
                        p.u.forEach(function (k) { pu[k] = function () { return vals[k]; }; });
                        uniforms[p.tex] = name;
                        return new C.PostProcessStage({ name: name, fragmentShader: p.fs, uniforms: pu });
                    });
                    var main = new C.PostProcessStage({ name: 'gev_' + key + '_main', fragmentShader: d.fs, uniforms: uniforms });
                    stage = new C.PostProcessStageComposite({ name: 'gev_' + key, stages: passes.concat([main]), inputPreviousStageTexture: false });
                } else {
                    stage = new C.PostProcessStage({ name: 'gev_' + key, fragmentShader: d.fs, uniforms: uniforms });
                }
                stage.enabled = false;
                stages.add(stage);
                S.sensors[key] = { stage: stage, vals: vals };
            } catch (e) { console.warn('sensor', key, e); }
        });
    }

    var MODE_NAME = { eo: 'Daylight', nvg: 'Night vision', flir: 'Thermal', crt: 'CRT' };
    function setMode(mode) {
        S.mode = mode;
        Object.keys(S.sensors).forEach(function (k) { S.sensors[k].stage.enabled = k === mode; });
        Array.prototype.forEach.call(els.controls.querySelectorAll('[data-mode]'), function (b) {
            b.setAttribute('aria-pressed', String(b.getAttribute('data-mode') === mode));
        });
        stage.setAttribute('data-sensor', mode);
        if (els.mode) els.mode.textContent = 'Sensor: ' + MODE_NAME[mode];
    }

    /* ---------------------------------------------------------------- layers */
    function yesterday() {
        var d = new Date(Date.now() - 36 * 3600 * 1000);
        return d.toISOString().slice(0, 10);
    }
    function toggleLayer(name, btn) {
        var on = btn.getAttribute('aria-pressed') !== 'true';
        btn.setAttribute('aria-pressed', String(on));
        if (name === 'night' && S.layers.night) S.layers.night.show = on;
        if (name === 'live') {
            if (on && !S.layers.live && !window.GEV_TEST) {
                var day = yesterday();
                S.layers.live = S.viewer.imageryLayers.addImageryProvider(gibs('VIIRS_NOAA20_CorrectedReflectance_TrueColor', 'jpg', 9, day), 1);
                btn.title = 'NASA VIIRS (NOAA-20) true colour, ' + day;
            }
            if (S.layers.live) S.layers.live.show = on;
        }
        if (name === 'sats') {
            if (on) startSats(btn); else stopSats();
        }
    }

    /* ------------------------------------------------------------ satellites */
    function startSats(btn) {
        var C = S.C;
        if (S.satPts) { S.satPts.show = true; S.satTimer = setInterval(updateSats, 1000); updateSats(); return; }
        if (els.satInfo) els.satInfo.textContent = 'Satellites: loading…';
        var cached = null;
        try { cached = JSON.parse(localStorage.getItem('gevSats') || 'null'); } catch (e) { }
        var fresh = cached && Date.now() - cached.t < 6 * 3600 * 1000;
        var list = fresh ? Promise.resolve(cached.d) : fetch(SATS).then(function (r) { if (!r.ok) throw new Error('sats'); return r.json(); }).then(function (d) {
            try { localStorage.setItem('gevSats', JSON.stringify({ t: Date.now(), d: d })); } catch (e) { }
            return d;
        });
        Promise.all([import(SATJS), list]).then(function (res) {
            var sat = res[0], d = res[1];
            S.satLib = sat;
            S.satPts = S.viewer.scene.primitives.add(new C.PointPrimitiveCollection());
            S.satList = [];
            S.satLabels = [];
            d.slice(0, 400).forEach(function (o) {
                var rec; try { rec = sat.json2satrec(o); } catch (e) { return; }
                var iss = /ISS \(ZARYA\)|TIANGONG|CSS \(TIANHE\)/.test(o.OBJECT_NAME);
                var pt = S.satPts.add({ position: C.Cartesian3.ZERO, pixelSize: iss ? 6 : 3, color: C.Color.fromCssColorString(iss ? '#ffffff' : '#8fe3ff').withAlpha(0.9), outlineColor: C.Color.BLACK, outlineWidth: iss ? 1 : 0 });
                var item = { rec: rec, pt: pt, name: o.OBJECT_NAME };
                S.satList.push(item);
                if (iss) S.satLabels.push(item);
            });
            S.satLabels.forEach(function (it) { it.name = /ISS/.test(it.name) ? 'ISS' : 'TIANGONG'; });
            updateSats();
            S.satTimer = setInterval(updateSats, 1000);
        }).catch(function (e) {
            console.warn(e);
            if (els.satInfo) els.satInfo.textContent = 'Satellites unavailable right now';
            btn.setAttribute('aria-pressed', 'false');
        });
    }
    function updateSats() {
        var C = S.C, sat = S.satLib; if (!sat) return;
        var now = new Date(), gmst = sat.gstime(now), n = 0;
        S.satList.forEach(function (it) {
            var pv; try { pv = sat.propagate(it.rec, now); } catch (e) { pv = null; }
            if (!pv || !pv.position || typeof pv.position !== 'object') { it.pt.show = false; return; }
            var f = sat.eciToEcf(pv.position, gmst);
            it.pos = new C.Cartesian3(f.x * 1000, f.y * 1000, f.z * 1000);
            it.pt.position = it.pos; it.pt.show = true; n++;
        });
        if (els.satInfo) els.satInfo.textContent = 'Satellites tracked: ' + n;
    }
    function stopSats() {
        clearInterval(S.satTimer); S.satTimer = null;
        if (S.satPts) S.satPts.show = false;
        if (els.satInfo) els.satInfo.textContent = '';
    }

    /* ------------------------------------------------------------------ tour */
    function startTour() {
        var list = S.data.wwl.slice(0, 10).map(function (w) { return w.a3; });
        var i = 0;
        els.tour.setAttribute('aria-pressed', 'true');
        els.tour.textContent = 'Stop tour';
        function step() {
            if (!S.tour) return;
            if (i >= list.length) { stopTour(); select(null); homeView(); return; }
            select(list[i++]);
            S.tour = setTimeout(step, reduceMotion ? 6000 : 7000);
        }
        S.tour = 1;
        step();
    }
    function stopTour() {
        if (!S.tour) return;
        clearTimeout(S.tour); S.tour = null;
        els.tour.setAttribute('aria-pressed', 'false');
        els.tour.textContent = 'Watch tour';
    }

    /* ----------------------------------------------------------- frame + HUD */
    var lastT = performance.now();
    function tick() {
        var now = performance.now(), dt = Math.min(0.1, (now - lastT) / 1000); lastT = now;
        var C = S.C;
        Object.keys(S.sensors).forEach(function (k) { if (S.sensors[k].stage.enabled) S.sensors[k].vals.time = (now - S.t0) / 1000; });
        if (D3.on || D3.dirty) d3Apply();
        if (!reduceMotion && !S.sel && !S.tour && Date.now() - S.lastInput > 6000) {
            var cam = S.viewer.camera;
            if (cam.positionCartographic.height > 6000000) cam.rotate(C.Cartesian3.UNIT_Z, -0.035 * dt);
        }
    }

    function pad(n) { return (n < 10 ? '0' : '') + n; }
    function hud() {
        if (!S.viewer || !S.visible) return;
        var d = new Date();
        if (els.clock) els.clock.textContent = pad(d.getUTCHours()) + ':' + pad(d.getUTCMinutes()) + ':' + pad(d.getUTCSeconds()) + ' UTC';
        var c = S.viewer.camera.positionCartographic, C = S.C;
        if (els.cam && c) {
            var lat = C.Math.toDegrees(c.latitude), lon = C.Math.toDegrees(c.longitude);
            els.cam.textContent = Math.abs(lat).toFixed(2) + '°' + (lat >= 0 ? 'N' : 'S') + '  ' + Math.abs(lon).toFixed(2) + '°' + (lon >= 0 ? 'E' : 'W') +
                '  ALT ' + (c.height < 10000 ? Math.round(c.height).toLocaleString('en') + ' m' : Math.round(c.height / 1000).toLocaleString('en') + ' km');
        }
    }

    /* pause drawing while the globe is off screen */
    function watchVisibility() {
        if (!('IntersectionObserver' in window)) return;
        new IntersectionObserver(function (en) {
            S.visible = en[en.length - 1].isIntersecting || stage.classList.contains('is-max');   // the last entry is the current one
            if (S.viewer) S.viewer.useDefaultRenderLoop = S.visible;
        }, { threshold: 0.02 }).observe(stage);
    }

    function setMax(on) {
        stage.classList.toggle('is-max', on);
        document.documentElement.classList.toggle('gev-lock', on);
        els.full.textContent = on ? 'Exit full screen' : 'Full screen';
        S.visible = true;
        if (S.viewer) S.viewer.useDefaultRenderLoop = true;
        setTimeout(resizeOverlay, 120);
    }
    function toggleFull() {
        if (document.fullscreenElement) { document.exitFullscreen(); return; }
        if (stage.classList.contains('is-max')) { setMax(false); return; }
        if (stage.requestFullscreen && !coarse) stage.requestFullscreen().catch(function () { setMax(true); });
        else setMax(true);
    }
    document.addEventListener('fullscreenchange', function () {
        var on = document.fullscreenElement === stage;
        stage.classList.toggle('is-full', on);
        els.full.textContent = on ? 'Exit full screen' : 'Full screen';
        setTimeout(resizeOverlay, 120);
    });


    /* ------------------------------------------------------------ light globe
       A small 2D globe drawn from the same data (about 100 KB with the library), shown
       before the full 3D globe is opened, so the section is alive without the big download. */
    var launchLabel = els.launch.innerHTML;
    var lite = { on: false, raf: 0, stop: function () { lite.running = false; cancelAnimationFrame(lite.raf); }, pending: null };
    function initLite() {
        if (lite.on || S.started) return;
        lite.on = true;
        var lib = (window.d3 && window.d3.geoOrthographic) ? Promise.resolve() : loadScript('/js/vendor/d3-geo.min.js?v=' + V);
        Promise.all([lib, getData()]).then(function (res) { if (!(S.viewer)) drawLite(res[1]); }).catch(function () { lite.on = false; });
    }

    function drawLite(data) {
        var d3 = window.d3;
        var canvas = document.createElement('canvas');
        canvas.className = 'gev-lite';
        canvas.setAttribute('aria-hidden', 'true');
        els.boot.insertBefore(canvas, els.boot.firstChild);
        var tip = document.createElement('div');
        tip.className = 'gev-lite-tip'; tip.hidden = true;
        els.boot.appendChild(tip);
        stage.classList.add('has-lite');
        var ctx = canvas.getContext('2d'), W = 0, H = 0, dpr = 1;
        var wwl = {}; data.wwl.forEach(function (w) { wwl[w.a3] = w; });
        var groups = {};
        data.countries.forEach(function (c) {
            var g = groups[c.a3] || (groups[c.a3] = { a3: c.a3, n: c.n, lx: c.lx, ly: c.ly, polys: [] });
            c.g.forEach(function (flat) {
                var ring = [];
                for (var i = 0; i < flat.length; i += 2) ring.push([flat[i], flat[i + 1]]);
                ring.push(ring[0]);
                if (d3.geoArea({ type: 'Polygon', coordinates: [ring] }) > 2 * Math.PI) ring.reverse();
                g.polys.push([ring]);
            });
        });
        var land = [], hot = [];
        Object.keys(groups).forEach(function (k) {
            var g = groups[k], f = { type: 'Feature', properties: g, geometry: { type: 'MultiPolygon', coordinates: g.polys } };
            if (wwl[k]) { f.w = wwl[k]; hot.push(f); } else land.push(f);
        });
        var landAll = { type: 'MultiPolygon', coordinates: [].concat.apply([], land.map(function (f) { return f.geometry.coordinates; })) };
        hot.sort(function (a, b) { return a.w.s - b.w.s; });
        var proj = d3.geoOrthographic().clipAngle(90).precision(0.7).rotate([-18, -12, 0]);
        var path = d3.geoPath(proj, ctx), grat = d3.geoGraticule10();
        var hover = null, last = 0, dragging = null, moved = false;

        function size() {
            var r = stage.getBoundingClientRect();
            dpr = Math.min(window.devicePixelRatio || 1, 2); W = r.width; H = r.height;
            canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
            canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
            var phone = W < 768;
            proj.scale(Math.min(W * (phone ? 0.43 : 0.36), H * 0.36)).translate([W / 2, H * (phone ? 0.42 : 0.43)]);
        }
        function colour(score, a) {
            var t = Math.max(0, Math.min(1, (score - 65) / 32)), A = [212, 165, 55], B = [255, 122, 47], C2 = [255, 45, 60], f, to, k;
            if (t < 0.5) { f = A; to = B; k = t * 2; } else { f = B; to = C2; k = (t - 0.5) * 2; }
            return 'rgba(' + Math.round(f[0] + (to[0] - f[0]) * k) + ',' + Math.round(f[1] + (to[1] - f[1]) * k) + ',' + Math.round(f[2] + (to[2] - f[2]) * k) + ',' + a + ')';
        }
        function render() {
            var r = proj.scale(), c = proj.translate();
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, W, H);
            var glow = ctx.createRadialGradient(c[0], c[1], r * 0.96, c[0], c[1], r * 1.22);
            glow.addColorStop(0, 'rgba(110, 170, 235, 0.32)'); glow.addColorStop(1, 'rgba(110, 170, 235, 0)');
            ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(c[0], c[1], r * 1.22, 0, 2 * Math.PI); ctx.fill();
            var sea = ctx.createRadialGradient(c[0] - r * 0.35, c[1] - r * 0.4, r * 0.1, c[0], c[1], r);
            sea.addColorStop(0, '#16324f'); sea.addColorStop(1, '#050b14');
            ctx.beginPath(); path({ type: 'Sphere' }); ctx.fillStyle = sea; ctx.fill();
            ctx.beginPath(); path(grat); ctx.strokeStyle = 'rgba(240, 210, 122, 0.07)'; ctx.lineWidth = 0.6; ctx.stroke();
            ctx.beginPath(); path(landAll); ctx.fillStyle = '#25231e'; ctx.fill();
            ctx.strokeStyle = 'rgba(240, 210, 122, 0.2)'; ctx.lineWidth = 0.5; ctx.stroke();
            hot.forEach(function (f) {
                ctx.beginPath(); path(f);
                ctx.fillStyle = colour(f.w.s, f === hover ? 1 : 0.82); ctx.fill();
                ctx.strokeStyle = f === hover ? 'rgba(255, 245, 220, 0.95)' : 'rgba(255, 225, 170, 0.45)';
                ctx.lineWidth = f === hover ? 1.4 : 0.6; ctx.stroke();
            });
            var shade = ctx.createRadialGradient(c[0] - r * 0.3, c[1] - r * 0.35, r * 0.2, c[0], c[1], r);
            shade.addColorStop(0, 'rgba(255,255,255,0.06)'); shade.addColorStop(0.7, 'rgba(0,0,0,0)'); shade.addColorStop(1, 'rgba(0,0,0,0.45)');
            ctx.beginPath(); path({ type: 'Sphere' }); ctx.fillStyle = shade; ctx.fill();
            ctx.strokeStyle = 'rgba(240, 210, 122, 0.35)'; ctx.lineWidth = 1; ctx.stroke();
            // the ten worst countries, marked like targets
            var centre = proj.invert(c);
            ctx.font = "500 10.5px 'Space Grotesk', system-ui, sans-serif"; ctx.textBaseline = 'middle';
            var boxes = [];
            hot.slice().sort(function (a, b) { return (a === hover ? -1 : a.w.r) - (b === hover ? -1 : b.w.r); }).forEach(function (f) {
                var w = f.w; if (w.r > 10 && f !== hover) return;
                var p = [f.properties.lx, f.properties.ly];
                if (d3.geoDistance(p, centre) > Math.PI / 2 - 0.08) return;
                var xy = proj(p), s = f === hover ? 9 : 6;
                ctx.strokeStyle = w.s >= 81 ? 'rgba(255, 110, 110, 0.95)' : 'rgba(240, 210, 122, 0.95)'; ctx.lineWidth = 1;
                ctx.beginPath();
                var l = s * 0.55, x = xy[0], y = xy[1];
                ctx.moveTo(x - s, y - s + l); ctx.lineTo(x - s, y - s); ctx.lineTo(x - s + l, y - s);
                ctx.moveTo(x + s - l, y - s); ctx.lineTo(x + s, y - s); ctx.lineTo(x + s, y - s + l);
                ctx.moveTo(x + s, y + s - l); ctx.lineTo(x + s, y + s); ctx.lineTo(x + s - l, y + s);
                ctx.moveTo(x - s + l, y + s); ctx.lineTo(x - s, y + s); ctx.lineTo(x - s, y + s - l);
                ctx.stroke();
                var label = (w.r < 10 ? '0' : '') + w.r + ' ' + w.n.toUpperCase();
                var tw = ctx.measureText(label).width, bx = [x + s + 4, y - 7, x + s + 10 + tw, y + 7];
                if (boxes.some(function (o) { return bx[0] < o[2] && bx[2] > o[0] && bx[1] < o[3] && bx[3] > o[1]; })) return;
                boxes.push(bx);
                ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(x + s + 4, y - 7, tw + 6, 14);
                ctx.fillStyle = w.s >= 81 ? '#ff8a8a' : '#f0d27a'; ctx.fillText(label, x + s + 7, y);
            });
        }
        function frame(t) {
            if (!lite.running) return;
            lite.raf = requestAnimationFrame(frame);
            if (t - last < 33) return;
            var dt = last ? Math.min(0.1, (t - last) / 1000) : 0; last = t;
            if (!dragging && !reduceMotion) { var rr = proj.rotate(); proj.rotate([rr[0] + 5 * dt, rr[1], 0]); }
            render();
        }
        function countryAt(e) {
            var b = canvas.getBoundingClientRect(), ll = proj.invert([e.clientX - b.left, e.clientY - b.top]);
            if (!ll || d3.geoDistance(ll, proj.invert(proj.translate())) > Math.PI / 2) return null;
            for (var i = hot.length - 1; i >= 0; i--) if (d3.geoContains(hot[i], ll)) return hot[i];
            return null;
        }
        function showTip(f, e) {
            if (!f) { tip.hidden = true; return; }
            var b = stage.getBoundingClientRect(), w = f.w;
            tip.innerHTML = '<b>' + esc(w.n) + '</b> No. ' + w.r + ' · ' + w.s + '/100<small>' + (coarse ? 'Tap again' : 'Click') + ' to open it in the full 3D view</small>';
            tip.hidden = false;
            var x = Math.min(b.width - tip.offsetWidth - 8, Math.max(8, e.clientX - b.left + 14));
            var y = Math.min(b.height - tip.offsetHeight - 8, Math.max(8, e.clientY - b.top + 14));
            tip.style.left = x + 'px'; tip.style.top = y + 'px';
        }
        canvas.addEventListener('pointerdown', function (e) {
            dragging = { x: e.clientX, y: e.clientY, r: proj.rotate() }; moved = false;
            try { canvas.setPointerCapture(e.pointerId); } catch (err) { }
        });
        canvas.addEventListener('pointermove', function (e) {
            if (dragging) {
                var dx = e.clientX - dragging.x, dy = e.clientY - dragging.y;
                if (Math.abs(dx) + Math.abs(dy) > 4) moved = true;
                var k = 0.35 * 250 / proj.scale();
                proj.rotate([dragging.r[0] + dx * k, Math.max(-70, Math.min(70, dragging.r[1] - dy * k)), 0]);
                if (reduceMotion) render();
                return;
            }
            if (e.pointerType === 'mouse') {
                var f = countryAt(e);
                if (f !== hover) { hover = f; canvas.style.cursor = f ? 'pointer' : 'grab'; if (reduceMotion) render(); }
                showTip(f, e);
            }
        });
        function up(e) {
            if (!dragging) return;
            var wasDrag = moved; dragging = null;
            if (wasDrag) return;
            var f = countryAt(e);
            if (!f) { hover = null; showTip(null); return; }
            if (e.pointerType !== 'mouse' && hover !== f) { hover = f; showTip(f, e); if (reduceMotion) render(); return; }
            lite.pending = f.properties.a3;
            showTip(null);
            start();
        }
        canvas.addEventListener('pointerup', up);
        canvas.addEventListener('pointercancel', function () { dragging = null; });
        canvas.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse' && !dragging) { hover = null; showTip(null); } });
        size(); render();
        if (window.ResizeObserver) new ResizeObserver(function () { size(); render(); }).observe(stage);
        lite.running = true;
        lite.raf = requestAnimationFrame(frame);
        if ('IntersectionObserver' in window) new IntersectionObserver(function (en) {
            if (S.viewer) return;
            if (en[en.length - 1].isIntersecting) { if (!lite.running) { lite.running = true; last = 0; lite.raf = requestAnimationFrame(frame); } }
            else lite.stop();
        }).observe(stage);
    }

    /* ---------------------------------------------------------------- launch */
    els.launch.addEventListener('click', start);
    // the light globe loads when the section comes near
    if ('IntersectionObserver' in window) {
        var near = new IntersectionObserver(function (en) { if (en[en.length - 1].isIntersecting) { near.disconnect(); initLite(); } }, { rootMargin: '600px 0px' });
        near.observe(stage);
    } else initLite();
    // The globe only downloads when someone asks for it: data is expensive for many of our visitors.
    /* the archive search below the globe filters the pins too */
    function filterPill() {
        var el = stage.querySelector('.gev-filter');
        if (!S.filter) { if (el) el.hidden = true; stage.classList.remove('has-filter'); return; }
        if (!el) {
            el = document.createElement('div');
            el.className = 'gev-filter';
            el.innerHTML = '<span></span><button type="button">Show all</button>';
            el.querySelector('button').addEventListener('click', function () {
                S.filter = null; filterPill();
                document.dispatchEvent(new CustomEvent('gev:clearfilter'));
            });
            stage.appendChild(el);
        }
        var n = Object.keys(S.filter).length;
        el.querySelector('span').textContent = (n ? 'Showing ' + n + (n === 1 ? ' attack' : ' attacks') : 'No attacks') + (S.filterLabel ? ' for \u201c' + S.filterLabel + '\u201d' : '');
        el.hidden = !S.viewer;
        stage.classList.toggle('has-filter', !!S.viewer);
    }
    window.GEV = {
        start: start, state: S, archive: getArchive, parseCoords: parseCoords,
        goto: function (lat, lon) { if (S.viewer) setPoint(lat, lon); },
        select: function (a3) { select(a3); },
        show: function (key) {
            if (S.viewer) { select(key); return; }
            lite.pending = key;
            start();
        },
        filter: function (ids, label) {
            if (ids) { S.filter = {}; ids.forEach(function (id) { S.filter[id] = 1; }); } else S.filter = null;
            S.filterLabel = label || '';
            filterPill();
        }
    };
})();
