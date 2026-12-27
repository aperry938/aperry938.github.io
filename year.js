/* The year ring. The words, the guide circles and the labels stand in the page; this draws the days, once, when the ring is reached. */
(function () {
    /* each day from 21 January: human and agentic hours, in tenths */
    var D = "0 0,82 0,119 0,10 1,60 0,41 0,21 0,35 0,32 0,62 0,67 0,24 0,7 0,71 0,103 1,110 0,138 2,134 1,110 1,129 0,140 1,123 0,133 1,0 0,24 0,88 0,97 4,158 0,104 0,126 0,29 0,8 0,94 9,127 5,137 0,128 6,135 0,123 34,91 69,108 11,0 3,47 1,89 0,1 0,11 0,85 23,126 6,121 0,63 0,4 1,41 0,74 0,146 0,121 0,86 0,166 0,49 1,65 1,111 1,60 0,32 0,95 1,51 1,149 12,72 1,117 0,83 0,99 0,120 10,143 0,63 0,63 0,109 0,95 0,67 0,107 0,86 0,41 0,18 0,29 0,29 0,40 0,2 0,37 0,30 0,30 0,30 0,0 0,25 0,15 0,24 0,12 1,51 1,8 0,2 0,9 0,0 0,4 0,22 0,68 0,32 0,19 0,28 0,0 0,0 0,14 0,21 0,14 0,52 13,82 40,75 3,62 2,19 0,7 0,22 0,136 20,142 6,170 0,125 0,6 0,99 1,22 0,145 1,141 0,152 0,14 0,148 15,51 1,171 0,164 23,168 39,59 9,89 7,177 23,137 17,13 0,166 3,96 4,93 0,56 0,134 10,85 0,15 1,113 0,111 9,92 32,25 0,1 0,16 0,27 0,85 44,34 17,25 1,17 1,0 0,29 0,37 0,67 0,50 25,0 0,71 9,2 0,93 1,72 22,124 65,172 0,4 0,17 1,0 0,16 0,69 11,152 48,25 13,0 0,37 9,86 69,129 86,164 76,97 75,62 141,106 36,118 38,172 30,92 38,63 0,124 10,99 63,93 31,112 20,97 45,19 0,38 0,83 25,109 28,36 1,54 59,105 28,94 60,90 21,128 49,119 0,121 0,161 17,138 5,114 0,80 0,95 1,92 0,62 0,60 115,83 26,18 0,21 0,10 1,46 0,3 0,42 164,107 29,39 0,32 1,5 0,54 0,7 0,164 11,100 55,63 40,0 0,89 20,27 15,2 0,55 21,87 2,14 0,0 0,0 0,6 0,18 0,46 22,67 22,66 0,23 1,35 0,29 20,38 0,85 115,101 16,109 16,127 38,66 18,10 1,0 0,109 95,58 62,0 0,0 0,0 0,0 0,1 0,129 50,82 51,8 0,2 0,6 0,0 0,0 0,2 0,0 0,102 23,88 124,55 45,0 0,0 0,66 92,72 87,26 0,0 0,0 0,2 0,0 0,97 66,56 64,0 0,0 0,0 0,25 0,17 0,122 73,116 58,125 61,92 2,15 0,3 1,32 0,158 50,137 81,101 115,1 6,0 0,0 0,0 0,120 24,86 51,98 50,41 55,96 63,111 58,130 38,97 85,40 0,0 0,5 20,96 109,113 28,7 0,93 114,68 87,50 18,14 10,86 144,43 18,1 0,113 93,100 111,60 35,16 0,46 151,39 72,36 14,0 0,1 0,0 0,1 1,63 104,2 0,0 0,74 68,95 145,133 87,101 6,151 64,63 12".split(",").map(function (d) { return d.split(" ").map(Number); });
    var R = 350, r0 = 204, K = 0.475, FIRST = 20, GROW = 240;
    [].forEach.call(document.querySelectorAll(".year-ring"), function (box) {
        var c = box.querySelector("canvas"), x = c.getContext("2d"), n = box.querySelector(".year-days"), all = n.textContent, css = getComputedStyle(box);
        var me = css.getPropertyValue("--me").trim(), ag = css.getPropertyValue("--ag").trim(), T = matchMedia("(max-width: 700px)").matches ? 2200 : 2600, start = 0, now = -1;
        function side(col, w, g, len) {
            x.beginPath(); x.strokeStyle = col; x.lineWidth = w;
            D.forEach(function (d, i) {
                var v = len(d), u = Math.min(1, (now - i / (D.length - 1) * T) / GROW); if (!v || u <= 0) return;
                var a = (FIRST + i + .5) / 365 * 2 * Math.PI, s = Math.sin(a), o = -Math.cos(a), r = r0 + g * Math.max(2.5, Math.max(v * K, 3.5) * (1 - Math.pow(1 - u, 3)));
                x.moveTo(R + s * (r0 + g * 2.5), R + o * (r0 + g * 2.5)); x.lineTo(R + s * r, R + o * r);
            });
            x.stroke();
        }
        function draw() {
            var w = Math.round(box.clientWidth * Math.min(3, window.devicePixelRatio || 1)); if (c.width !== w) c.width = c.height = w;
            x.setTransform(w / 700, 0, 0, w / 700, 0, 0); x.clearRect(0, 0, 700, 700);
            side(ag, 2.2, 1, function (d) { return d[0] + d[1]; }); side(me, 1.75, -1, function (d) { return d[0]; });
        }
        function end() { now = Infinity; n.textContent = all; draw(); }
        function step(t) {
            if (!start) start = t; now = t - start; if (now >= T + GROW) return end();
            n.textContent = D.slice(0, Math.min(D.length, Math.floor(now / T * (D.length - 1)) + 1)).filter(function (d) { return d[0] + d[1] > 0; }).length;
            draw(); requestAnimationFrame(step);
        }
        function again() { if (now >= 0) draw(); }
        if (window.ResizeObserver) new ResizeObserver(again).observe(box); else addEventListener("resize", again);
        if (matchMedia("(prefers-reduced-motion: reduce)").matches || !window.IntersectionObserver) return end();
        n.textContent = "0";
        var see = new IntersectionObserver(function (e) { if (e[e.length - 1].isIntersecting) { see.disconnect(); requestAnimationFrame(step); } }, { threshold: .4 });
        see.observe(box);
    });
})();
