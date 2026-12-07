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
        sel: null, hover: null, mode: 'eo', sensors: {}, layers: {}, sats: null, satTimer: null,
        tour: null, lastInput: Date.now(), visible: true, t0: performance.now()
    };

    function status(t) { if (els.status) els.status.textContent = t; }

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
        Promise.all([engine, data, sensors]).then(function (res) {
            status('Reading the World Watch List…');
            S.data = res[1];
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

        els.boot.classList.add('is-done');
        setTimeout(function () { els.boot.hidden = true; lite.stop(); }, 700);
        if (lite.pending) { var p = lite.pending; lite.pending = null; setTimeout(function () { select(p); }, 400); }
        els.controls.hidden = false;
        stage.classList.add('is-live');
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
        var borders = scene.primitives.add(new C.PolylineCollection());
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
        var instances = [], tops = scene.primitives.add(new C.PolylineCollection());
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
                tops.add({ positions: C.Cartesian3.fromDegreesArrayHeights(pts), width: 1.5, material: topMat });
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
        var w = S.byA3[a3];
        if (S.sel && S.sel !== a3) paint(S.sel, 0.42);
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
        var showNames = height < 9000000, boxes = [];
        var order = S.data.wwl.slice().sort(function (a, b) {
            var pa = a.a3 === S.sel ? -2 : a.a3 === S.hover ? -1 : a.r, pb = b.a3 === S.sel ? -2 : b.a3 === S.hover ? -1 : b.r;
            return pa - pb;
        });
        order.forEach(function (w) {
            if (!w.anchor) return;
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
        anchors.forEach(function (a) { var d = (a.x - x) * (a.x - x) + (a.y - y) * (a.y - y); if (d < bd) { bd = d; best = a.a3; } });
        return best;
    }

    /* ----------------------------------------------------------------- input */
    function pickAt(pos) {
        var r = stage.getBoundingClientRect(), cr = S.viewer.scene.canvas.getBoundingClientRect();
        var a3 = nearestAnchor(pos.x + cr.left - r.left, pos.y + cr.top - r.top, coarse ? 30 : 20);
        if (a3) return a3;
        var picked = S.viewer.scene.pick(pos);
        if (picked && typeof picked.id === 'string' && picked.id.indexOf('wwl:') === 0) return picked.id.split(':')[1];
        return null;
    }

    function bindInput() {
        var C = S.C, h = new C.ScreenSpaceEventHandler(S.viewer.scene.canvas);
        h.setInputAction(function (e) {
            stopTour();
            var a3 = pickAt(e.position);
            if (a3) select(a3); else if (S.sel) select(null);
        }, C.ScreenSpaceEventType.LEFT_CLICK);
        if (!coarse) h.setInputAction(function (e) {
            var a3 = pickAt(e.endPosition);
            if (a3 !== S.hover) {
                if (S.hover && S.hover !== S.sel) paint(S.hover, 0.42);
                S.hover = a3;
                if (a3 && a3 !== S.sel) paint(a3, 0.7);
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
        els.reset.addEventListener('click', function () { stopTour(); select(null); homeView(); });
        els.full.addEventListener('click', toggleFull);
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && stage.classList.contains('is-max')) setMax(false);
        });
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
                '  ALT ' + Math.round(c.height / 1000).toLocaleString('en') + ' km';
        }
    }

    /* pause drawing while the globe is off screen */
    function watchVisibility() {
        if (!('IntersectionObserver' in window)) return;
        new IntersectionObserver(function (en) {
            S.visible = en[0].isIntersecting || stage.classList.contains('is-max');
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
            if (en[0].isIntersecting) { if (!lite.running) { lite.running = true; last = 0; lite.raf = requestAnimationFrame(frame); } }
            else lite.stop();
        }).observe(stage);
    }

    /* ---------------------------------------------------------------- launch */
    els.launch.addEventListener('click', start);
    // the light globe loads when the section comes near
    if ('IntersectionObserver' in window) {
        var near = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { near.disconnect(); initLite(); } }, { rootMargin: '600px 0px' });
        near.observe(stage);
    } else initLite();
    // The globe only downloads when someone asks for it: data is expensive for many of our visitors.
    window.GEV = { start: start, select: function (a3) { select(a3); }, state: S };
})();
