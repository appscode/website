/* AppsCode homepage interactions. Also loaded on every other page for the shared
   header and cookie notice; each feature checks its elements exist first. */
(function () {
    "use strict";

    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    window.__hpReady = true;

    function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

    function whenVisible(el, cb, threshold) {
        if (!el) return;
        if (!("IntersectionObserver" in window)) { cb(); return; }
        var obs = new IntersectionObserver(function (entries) {
            if (entries[0].isIntersecting) { obs.disconnect(); cb(); }
        }, { threshold: threshold || 0.25 });
        obs.observe(el);
    }

    /* ---------- Header: scrolled state ---------- */
    var header = document.getElementById("hpHeader");
    // The shared back-to-top button (base layout). Other pages load main.js, which
    // already drives it, so home.js only takes it over on the homepage.
    var toTop = document.documentElement.classList.contains("hp-page") ? document.getElementById("goTop") : null;
    var ticking = false;
    function onScroll() {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(function () {
            if (header) header.classList.toggle("is-scrolled", window.scrollY > 8);
            if (toTop) toTop.classList.toggle("is-visible", window.scrollY > 600);
            ticking = false;
        });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    if (toTop) toTop.addEventListener("click", function () {
        var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    });

    /* ---------- Mega menu ---------- */
    var megaBtn = document.querySelector("[data-hp-mega]");
    var mega = document.getElementById("hpMega");
    var hoverTimer;
    function setMega(open) {
        if (!megaBtn || !mega) return;
        megaBtn.setAttribute("aria-expanded", open ? "true" : "false");
        mega.hidden = !open;
    }
    if (megaBtn && mega) {
        var item = megaBtn.parentElement;
        megaBtn.addEventListener("click", function () {
            setMega(megaBtn.getAttribute("aria-expanded") !== "true");
        });
        if (finePointer) {
            // Hover intent: a short delay before opening so a passing cursor doesn't pop the menu,
            // and a slightly longer one before closing so diagonal moves into the panel work.
            item.addEventListener("mouseenter", function () {
                clearTimeout(hoverTimer);
                hoverTimer = setTimeout(function () { setMega(true); }, megaBtn.getAttribute("aria-expanded") === "true" ? 0 : 110);
            });
            item.addEventListener("mouseleave", function () { clearTimeout(hoverTimer); hoverTimer = setTimeout(function () { setMega(false); }, 220); });
        }
        // Keyboard: ArrowDown on the button opens the menu and moves into the product list.
        megaBtn.addEventListener("keydown", function (e) {
            if (e.key !== "ArrowDown") return;
            e.preventDefault(); setMega(true);
            var first = mega.querySelector("[data-hp-mega-item]"); if (first) first.focus();
        });
        document.addEventListener("click", function (e) { if (!item.contains(e.target)) setMega(false); });
        item.addEventListener("focusout", function (e) { if (!item.contains(e.relatedTarget)) setMega(false); });
    }

    /* Mega menu preview: hovering or focusing a product shows its panel */
    var megaItems = $all("[data-hp-mega-item]");
    var megaPanels = $all("[data-hp-mega-panel]");
    function showProduct(idx) {
        megaItems.forEach(function (el) { el.classList.toggle("is-active", el.getAttribute("data-hp-mega-item") === idx); });
        megaPanels.forEach(function (el) { el.hidden = el.getAttribute("data-hp-mega-panel") !== idx; });
    }
    megaItems.forEach(function (el, i) {
        var idx = el.getAttribute("data-hp-mega-item");
        el.addEventListener("mouseenter", function () { showProduct(idx); });
        el.addEventListener("focus", function () { showProduct(idx); });
        // Arrow keys move through the product list
        el.addEventListener("keydown", function (e) {
            var to = e.key === "ArrowDown" ? i + 1 : e.key === "ArrowUp" ? i - 1 : null;
            if (to === null) return;
            e.preventDefault();
            if (to < 0) { megaBtn.focus(); return; }
            if (megaItems[to]) megaItems[to].focus();
        });
    });

    /* ---------- Nav: highlight the in-page section link while that section is on screen ---------- */
    var spyLinks = $all('.hp-nav__links a[href^="#"]');
    if (spyLinks.length && "IntersectionObserver" in window) {
        var spyObs = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
                var link = document.querySelector('.hp-nav__links a[href="#' + en.target.id + '"]');
                if (link) link.classList.toggle("is-here", en.isIntersecting);
            });
        }, { rootMargin: "-45% 0px -50% 0px" });
        spyLinks.forEach(function (l) { var t = document.getElementById(l.getAttribute("href").slice(1)); if (t) spyObs.observe(t); });
    }

    /* ---------- Mobile sheet ---------- */
    var sheetBtn = document.querySelector("[data-hp-sheet]");
    var sheet = document.getElementById("hpSheet");
    function setSheet(open) {
        if (!sheetBtn || !sheet) return;
        sheetBtn.setAttribute("aria-expanded", open ? "true" : "false");
        sheetBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
        sheet.hidden = !open;
        if (header) header.classList.toggle("is-open", open);
        document.body.style.overflow = open ? "hidden" : "";
    }
    if (sheetBtn && sheet) {
        sheetBtn.addEventListener("click", function () { setSheet(sheetBtn.getAttribute("aria-expanded") !== "true"); });
        sheet.addEventListener("click", function (e) { if (e.target.closest("a")) setSheet(false); });
        window.addEventListener("resize", function () { if (window.innerWidth >= 1100) setSheet(false); });
    }

    document.addEventListener("keydown", function (e) {
        if (e.key !== "Escape") return;
        if (megaBtn && megaBtn.getAttribute("aria-expanded") === "true") { setMega(false); megaBtn.focus(); }
        if (sheetBtn && sheetBtn.getAttribute("aria-expanded") === "true") { setSheet(false); sheetBtn.focus(); }
    });

    /* ---------- Reveal on scroll ---------- */
    var reveals = $all(".hp-reveal");
    if (!("IntersectionObserver" in window) || reduceMotion) {
        reveals.forEach(function (el) { el.classList.add("is-in"); });
    } else {
        var revealObs = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                var el = entry.target;
                var siblings = Array.prototype.filter.call(el.parentElement.children, function (c) {
                    return c.classList.contains("hp-reveal");
                });
                var idx = Math.min(siblings.indexOf(el), 5);
                el.style.transitionDelay = (idx * 70) + "ms";
                el.classList.add("is-in");
                // Clear the stagger once visible so hover transitions stay instant.
                setTimeout(function () { el.style.transitionDelay = ""; }, 800 + idx * 70);
                revealObs.unobserve(el);
            });
        }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
        reveals.forEach(function (el) { revealObs.observe(el); });
    }

    /* ---------- Hero: terminal applies a manifest, the console picks it up ----------
       Phases (data-phase on [data-hp-demo]):
         t  typing   — the new database does not exist yet
         a  applied  — "kubectl apply" ran; the new row shows Provisioning
         r  ready    — the row turns Ready and the totals settle
       Any element with data-hp-swap takes its text from data-t / data-a / data-r.
       Without JS (or with reduced motion) the markup already shows the ready state. */
    var demo = document.querySelector("[data-hp-demo]");
    var term = demo && demo.querySelector("[data-hp-type]");
    if (demo && term && !reduceMotion) {
        var lines = $all(".ln", term);
        var swaps = $all("[data-hp-swap]", demo);
        var setPhase = function (p) {
            demo.setAttribute("data-phase", p);
            swaps.forEach(function (el) {
                var v = el.getAttribute("data-" + p);
                if (v !== null) el.textContent = v;
            });
        };
        demo.setAttribute("data-state", "typing");
        term.classList.add("is-typing");
        setPhase("t");

        whenVisible(demo, function () {
            var i = 0;
            function next() {
                if (i > 0) lines[i - 1].classList.remove("is-current");
                if (i >= lines.length) { finish(); return; }
                var ln = lines[i];
                ln.classList.add("is-typed", "is-current");
                var isCmd = !!ln.querySelector(".t-p");
                var delay = isCmd ? 240 + ln.textContent.length * 16 : 140;
                var phase = ln.getAttribute("data-phase");
                if (phase) { setPhase(phase); delay = 600; }
                if (ln.hasAttribute("data-wait")) delay = parseInt(ln.getAttribute("data-wait"), 10);
                i++;
                setTimeout(next, delay);
            }
            function finish() {
                setPhase("r");
                demo.setAttribute("data-state", "ready");
            }
            setTimeout(next, 600);
        }, 0.15);
    }
    /* ---------- Bento: failover loop ---------- */
    var ha = document.querySelector(".hp-viz-ha");
    if (ha) {
        var a = ha.querySelector(".hp-viz-ha__node--a");
        var b = ha.querySelector(".hp-viz-ha__node--b");
        var log = ha.querySelector(".hp-viz-ha__log code");
        var base = "hp-viz-ha__node ";
        var states = [
            function () { a.className = base + "hp-viz-ha__node--a is-primary"; b.className = base + "hp-viz-ha__node--b"; a.querySelector("b").textContent = "primary"; b.querySelector("b").textContent = "standby"; log.textContent = "cluster healthy · 3/3 ready"; },
            function () { a.className = base + "hp-viz-ha__node--a is-down"; a.querySelector("b").textContent = "unreachable"; log.textContent = "primary lost · electing leader…"; },
            function () { b.className = base + "hp-viz-ha__node--b is-primary"; b.querySelector("b").textContent = "primary"; log.textContent = "leader elected: pod-1 · 6.1s"; },
            function () { a.className = base + "hp-viz-ha__node--a"; a.querySelector("b").textContent = "standby"; log.textContent = "pod-0 rejoined as standby"; }
        ];
        states[0]();
        if (!reduceMotion) {
            whenVisible(ha, function () {
                var s = 0;
                setInterval(function () { s = (s + 1) % states.length; states[s](); }, 2200);
            });
        }
    }

    /* ---------- Metrics: count up once visible ---------- */
    $all("[data-hp-count]").forEach(function (el) {
        if (reduceMotion) return;
        var target = parseFloat(el.getAttribute("data-hp-count"));
        var suffix = el.getAttribute("data-suffix") || "";
        var decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
        var finalText = el.textContent;
        el.textContent = (0).toFixed(decimals) + suffix;
        whenVisible(el, function () {
            var start = null, dur = 1400;
            function step(t) {
                if (start === null) start = t;
                var p = Math.min((t - start) / dur, 1);
                var eased = 1 - Math.pow(1 - p, 4);
                el.textContent = (target * eased).toFixed(decimals) + suffix;
                if (p < 1) requestAnimationFrame(step); else el.textContent = finalText;
            }
            requestAnimationFrame(step);
        }, 0.6);
    });

    /* ---------- Copy buttons ---------- */
    function copyText(text, btn) {
        function done() {
            btn.classList.add("is-copied");
            setTimeout(function () { btn.classList.remove("is-copied"); }, 1600);
        }
        if (navigator.clipboard && window.isSecureContext) {
            navigator.clipboard.writeText(text).then(done, function () {});
        } else {
            var ta = document.createElement("textarea");
            ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
            document.body.appendChild(ta); ta.select();
            try { document.execCommand("copy"); done(); } catch (err) { /* ignore */ }
            document.body.removeChild(ta);
        }
    }
    // Copies the first block of the visible panel: comments dropped, "$ " prompts stripped.
    $all("[data-hp-copy]").forEach(function (btn) {
        btn.addEventListener("click", function () {
            var wrap = btn.closest(".hp-how__panelwrap");
            var panel = wrap && wrap.querySelector(".hp-how__panel:not([hidden]) code");
            if (!panel) return;
            var block = panel.textContent.split(/\n\s*\n/)[0];
            var text = block.split("\n").filter(function (l) { return !/^\s*#/.test(l); })
                .map(function (l) { return l.replace(/^\$ /, ""); }).join("\n").trim();
            copyText(text, btn);
        });
    });
    $all("[data-hp-copy-text]").forEach(function (btn) {
        btn.addEventListener("click", function () { copyText(btn.getAttribute("data-hp-copy-text"), btn); });
    });

    /* ---------- Cookie notice ---------- */
    var cookie = document.getElementById("hpCookie");
    if (cookie && document.cookie.indexOf("CookieBy=AppsCode") === -1) {
        cookie.hidden = false;
        cookie.addEventListener("click", function (e) {
            var btn = e.target.closest("[data-hp-cookie]");
            if (!btn) return;
            if (btn.getAttribute("data-hp-cookie") === "accept") {
                document.cookie = "CookieBy=AppsCode; path=/; max-age=" + (60 * 60 * 24 * 365);
            }
            cookie.hidden = true;
        });
    }

    /* ---------- How it works: accessible tabs ---------- */
    $all("[data-hp-tabs]").forEach(function (root) {
        var tabs = $all('[role="tab"]', root);
        var fileLabel = root.querySelector("[data-hp-file]");
        function select(idx, focus) {
            tabs.forEach(function (t, i) {
                var on = i === idx;
                t.setAttribute("aria-selected", on ? "true" : "false");
                t.tabIndex = on ? 0 : -1;
                var panel = document.getElementById(t.getAttribute("aria-controls"));
                if (panel) {
                    panel.hidden = !on;
                    if (on && fileLabel) fileLabel.textContent = panel.getAttribute("data-file");
                }
            });
            if (focus) tabs[idx].focus();
        }
        tabs.forEach(function (t, i) {
            t.addEventListener("click", function () { select(i, false); });
            t.addEventListener("keydown", function (e) {
                var k = e.key, n = tabs.length, to = null;
                if (k === "ArrowDown" || k === "ArrowRight") to = (i + 1) % n;
                if (k === "ArrowUp" || k === "ArrowLeft") to = (i - 1 + n) % n;
                if (k === "Home") to = 0;
                if (k === "End") to = n - 1;
                if (to !== null) { e.preventDefault(); select(to, true); }
            });
        });
    });
})();
