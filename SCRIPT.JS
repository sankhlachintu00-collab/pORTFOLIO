/* =========================================================
   Chintu Portfolio — script.js
   ========================================================= */

(() => {
    "use strict";

    const $ = (sel, root = document) => root.querySelector(sel);
    const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* ---------- Settings you can edit ---------- */
    const ROLES = ["Excel Data Analysis", "SQL Queries", "Dashboards & Presentations", "AI-Assisted Analysis"];

    // The contact form posts to the backend (server.js) on the same address.
    const FORM_ENDPOINT = "/api/contact";

    /* ---------- Year in footer ---------- */
    const yearEl = $("#year");
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    /* ---------- Theme toggle ---------- */
    const root = document.documentElement;
    const themeBtn = $("#themeToggle");
    const metaTheme = $('meta[name="theme-color"]');

    // Each theme: name, button icon, browser bar colour, particle colour (RGB)
    const THEMES = [
        { name: "dark", icon: "🌌", bar: "#080b16", rgb: "150, 130, 255" },
        { name: "ocean", icon: "🌊", bar: "#04141c", rgb: "61, 245, 192" },
        { name: "sunset", icon: "🌅", bar: "#140a12", rgb: "255, 150, 90" },
        { name: "forest", icon: "🌿", bar: "#07130d", rgb: "184, 243, 74" },
        { name: "paper", icon: "📄", bar: "#fbf7f1", rgb: "91, 61, 245" },
    ];

    const findTheme = (name) => THEMES.find((t) => t.name === name) || THEMES[0];

    function applyTheme(name) {
        const theme = findTheme(name);
        const next = THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length];

        root.setAttribute("data-theme", theme.name);
        if (themeBtn) {
            themeBtn.textContent = theme.icon;
            themeBtn.setAttribute("aria-label", "Current theme: " + theme.name + ". Switch to " + next.name);
            themeBtn.title = "Theme: " + theme.name + " (click for " + next.name + ")";
        }
        if (metaTheme) metaTheme.setAttribute("content", theme.bar);
        particleRGB = theme.rgb;
        try { localStorage.setItem("theme", theme.name); } catch (e) { /* storage unavailable */ }
    }

    let savedTheme = "dark";
    try { savedTheme = localStorage.getItem("theme") || "dark"; } catch (e) { /* ignore */ }

    if (themeBtn) {
        themeBtn.addEventListener("click", () => {
            const current = findTheme(root.getAttribute("data-theme"));
            applyTheme(THEMES[(THEMES.indexOf(current) + 1) % THEMES.length].name);
        });
    }

    /* ---------- Mobile menu ---------- */
    const menuToggle = $("#menuToggle");
    const mainMenu = $("#mainMenu");

    function setMenu(open) {
        if (!menuToggle || !mainMenu) return;
        menuToggle.classList.toggle("open", open);
        mainMenu.classList.toggle("open", open);
        menuToggle.setAttribute("aria-expanded", String(open));
        menuToggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
    }

    if (menuToggle && mainMenu) {
        menuToggle.addEventListener("click", () => setMenu(!mainMenu.classList.contains("open")));
        $$("a", mainMenu).forEach((a) => a.addEventListener("click", () => setMenu(false)));
        document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
    }

    /* ---------- Navbar shadow on scroll ---------- */
    const nav = $(".nav");
    const onScroll = () => nav && nav.classList.toggle("scrolled", window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    /* ---------- Active nav link while scrolling ---------- */
    const navLinks = $$("#mainMenu a");
    const sections = navLinks
        .map((a) => $(a.getAttribute("href")))
        .filter(Boolean);

    if ("IntersectionObserver" in window && sections.length) {
        const spy = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    navLinks.forEach((a) =>
                        a.classList.toggle("active", a.getAttribute("href") === "#" + entry.target.id)
                    );
                });
            },
            { rootMargin: "-45% 0px -50% 0px" }
        );
        sections.forEach((s) => spy.observe(s));
    }

    /* ---------- Typing effect ---------- */
    const typeEl = $("#type");

    if (typeEl) {
        if (reduceMotion) {
            typeEl.textContent = ROLES[0];
        } else {
            let role = 0, char = 0, deleting = false;

            const tick = () => {
                const word = ROLES[role];
                char += deleting ? -1 : 1;
                typeEl.textContent = word.slice(0, char);

                let delay = deleting ? 45 : 90;

                if (!deleting && char === word.length) { delay = 1600; deleting = true; }
                else if (deleting && char === 0) { deleting = false; role = (role + 1) % ROLES.length; delay = 400; }

                setTimeout(tick, delay);
            };
            tick();
        }
    }

    /* ---------- Animated counters ---------- */
    const counters = $$("[data-n]");

    function countUp(el) {
        const target = Number(el.dataset.n) || 0;
        if (reduceMotion) { el.textContent = target; return; }

        const duration = 1400;
        const start = performance.now();

        const step = (now) => {
            const p = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - p, 3);
            el.textContent = Math.round(target * eased);
            if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    }

    if ("IntersectionObserver" in window) {
        const counterObs = new IntersectionObserver(
            (entries, obs) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) { countUp(entry.target); obs.unobserve(entry.target); }
                });
            },
            { threshold: 0.6 }
        );
        counters.forEach((c) => counterObs.observe(c));
    } else {
        counters.forEach(countUp);
    }

    /* ---------- Cursor glow ---------- */
    const glow = $("#glow");
    const finePointer = window.matchMedia("(pointer: fine)").matches;

    if (glow && finePointer && !reduceMotion) {
        let x = window.innerWidth / 2, y = window.innerHeight / 2;
        let gx = x, gy = y;

        window.addEventListener("mousemove", (e) => { x = e.clientX; y = e.clientY; }, { passive: true });

        const follow = () => {
            gx += (x - gx) * 0.12;
            gy += (y - gy) * 0.12;
            glow.style.left = gx + "px";
            glow.style.top = gy + "px";
            requestAnimationFrame(follow);
        };
        follow();
    } else if (glow) {
        glow.style.display = "none";
    }

    /* ---------- Particle network background ---------- */
    const canvas = $("#bg");
    const ctx = canvas ? canvas.getContext("2d") : null;
    let particles = [];
    let particleRGB = "124, 92, 255";
    const mouse = { x: null, y: null };

    function sizeCanvas() {
        if (!canvas) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = window.innerWidth * dpr;
        canvas.height = window.innerHeight * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const count = Math.min(90, Math.floor((window.innerWidth * window.innerHeight) / 17000));
        particles = Array.from({ length: count }, () => ({
            x: Math.random() * window.innerWidth,
            y: Math.random() * window.innerHeight,
            vx: (Math.random() - 0.5) * 0.45,
            vy: (Math.random() - 0.5) * 0.45,
            r: Math.random() * 1.8 + 0.6,
        }));
    }

    function drawParticles() {
        const w = window.innerWidth, h = window.innerHeight;
        ctx.clearRect(0, 0, w, h);

        for (let i = 0; i < particles.length; i++) {
            const p = particles[i];
            p.x += p.vx;
            p.y += p.vy;
            if (p.x < 0 || p.x > w) p.vx *= -1;
            if (p.y < 0 || p.y > h) p.vy *= -1;

            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${particleRGB}, 0.8)`;
            ctx.fill();

            for (let j = i + 1; j < particles.length; j++) {
                const q = particles[j];
                const d = Math.hypot(p.x - q.x, p.y - q.y);
                if (d < 120) {
                    ctx.strokeStyle = `rgba(${particleRGB}, ${0.18 * (1 - d / 120)})`;
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.moveTo(p.x, p.y);
                    ctx.lineTo(q.x, q.y);
                    ctx.stroke();
                }
            }

            if (mouse.x !== null) {
                const md = Math.hypot(p.x - mouse.x, p.y - mouse.y);
                if (md < 150) {
                    ctx.strokeStyle = `rgba(25, 211, 218, ${0.35 * (1 - md / 150)})`;
                    ctx.beginPath();
                    ctx.moveTo(p.x, p.y);
                    ctx.lineTo(mouse.x, mouse.y);
                    ctx.stroke();
                    p.x += (p.x - mouse.x) * 0.002;
                    p.y += (p.y - mouse.y) * 0.002;
                }
            }
        }
        requestAnimationFrame(drawParticles);
    }

    if (canvas && ctx) {
        sizeCanvas();
        if (!reduceMotion) {
            window.addEventListener("mousemove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
            window.addEventListener("mouseleave", () => { mouse.x = mouse.y = null; });
            drawParticles();
        }
        let resizeTimer;
        window.addEventListener("resize", () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(sizeCanvas, 150);
        });
    }

    // Apply the saved theme only after particle code exists
    applyTheme(savedTheme);

    /* ---------- Card tilt on hover (desktop only) ---------- */
    if (finePointer && !reduceMotion) {
        $$(".proj, .skill-card").forEach((card) => {
            card.addEventListener("mousemove", (e) => {
                const r = card.getBoundingClientRect();
                const px = (e.clientX - r.left) / r.width - 0.5;
                const py = (e.clientY - r.top) / r.height - 0.5;
                card.style.transform = `perspective(800px) rotateX(${(-py * 6).toFixed(2)}deg) rotateY(${(px * 6).toFixed(2)}deg) translateY(-8px)`;
            });
            card.addEventListener("mouseleave", () => { card.style.transform = ""; });
        });
    }

    /* ---------- Contact form ---------- */
    const form = $("#contactForm");
    const msg = $("#msg");

    function showMsg(text, isError = false) {
        if (!msg) return;
        msg.textContent = text;
        msg.classList.toggle("error", isError);
    }

    if (form) {
        form.addEventListener("submit", async (e) => {
            e.preventDefault();

            const data = Object.fromEntries(new FormData(form));
            const name = (data.name || "").trim();
            const email = (data.email || "").trim();
            const subject = (data.subject || "").trim();
            const message = (data.message || "").trim();

            if (!name || !subject || !message) {
                showMsg("Please fill in all the fields.", true);
                return;
            }
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                showMsg("Please enter a valid email address.", true);
                return;
            }

            const btn = $("button[type='submit']", form);
            if (btn) btn.disabled = true;

            try {
                showMsg("Sending...");
                const res = await fetch(FORM_ENDPOINT, {
                    method: "POST",
                    headers: { "Content-Type": "application/json", Accept: "application/json" },
                    body: JSON.stringify({ name, email, subject, message, website: data.website || "" }),
                });

                let result = {};
                try { result = await res.json(); } catch (e) { /* non-JSON response */ }

                if (!res.ok || result.ok === false) {
                    throw new Error(result.error || "Request failed");
                }

                form.reset();
                showMsg("Thank you! Your message has been sent. I will reply soon.");
            } catch (err) {
                const offline = !navigator.onLine;
                showMsg(
                    offline
                        ? "You appear to be offline. Please check your connection and try again."
                        : (err && err.message && err.message !== "Request failed" && !/fetch|network|json/i.test(err.message)
                            ? err.message
                            : "Could not send your message. Please try again, or email me directly."),
                    true
                );
            } finally {
                if (btn) btn.disabled = false;
            }
        });
    }
})();