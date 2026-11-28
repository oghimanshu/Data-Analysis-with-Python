/**
 * Razzle-Dazzle Polish:
 * - Mouse-reactive Data-Node Constellation Canvas behind #hero
 * - Subtle 3D Perspective Tilt on .bento-cell & Magnetic Hover on primary CTAs
 * - Animated KPI Counters & Live Terminal Cursor in #hero-showcase
 * - Confetti Burst on Challenge Pass & Topic Completion
 */
(function () {
    const prefersReduced = () =>
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ||
        document.documentElement.classList.contains('lite-mode');

    // 1. Data-Node Constellation Canvas behind #hero
    function initConstellation() {
        const hero = document.getElementById('hero');
        if (!hero || document.getElementById('hero-constellation')) return;

        const canvas = document.createElement('canvas');
        canvas.id = 'hero-constellation';
        canvas.className = 'hero-constellation-canvas';
        hero.prepend(canvas);

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let width = 0, height = 0;
        let mouse = { x: -9999, y: -9999 };
        const NODE_COUNT = 34;
        const nodes = [];

        function resize() {
            const rect = hero.getBoundingClientRect();
            width = canvas.width = Math.max(300, Math.floor(rect.width));
            height = canvas.height = Math.max(300, Math.floor(rect.height));
        }

        function seed() {
            nodes.length = 0;
            for (let i = 0; i < NODE_COUNT; i++) {
                nodes.push({
                    x: Math.random() * width,
                    y: Math.random() * height,
                    vx: (Math.random() - 0.5) * 0.45,
                    vy: (Math.random() - 0.5) * 0.45,
                    r: 1.5 + Math.random() * 1.8
                });
            }
        }

        resize();
        seed();
        window.addEventListener('resize', resize);

        hero.addEventListener('mousemove', (e) => {
            const rect = canvas.getBoundingClientRect();
            mouse.x = e.clientX - rect.left;
            mouse.y = e.clientY - rect.top;
        });
        hero.addEventListener('mouseleave', () => {
            mouse.x = -9999;
            mouse.y = -9999;
        });

        function tick() {
            const homePanel = document.getElementById('home');
            if (!prefersReduced() && homePanel && !homePanel.classList.contains('hidden')) {
                ctx.clearRect(0, 0, width, height);
                const isDark = document.documentElement.classList.contains('dark');
                const dotColor = isDark ? 'rgba(34, 211, 238, 0.55)' : 'rgba(79, 70, 229, 0.45)';
                const lineBase = isDark ? '99, 102, 241' : '79, 70, 229';

                for (let i = 0; i < nodes.length; i++) {
                    const n = nodes[i];
                    n.x += n.vx;
                    n.y += n.vy;
                    if (n.x < 0 || n.x > width) n.vx *= -1;
                    if (n.y < 0 || n.y > height) n.vy *= -1;

                    ctx.beginPath();
                    ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
                    ctx.fillStyle = dotColor;
                    ctx.fill();

                    for (let j = i + 1; j < nodes.length; j++) {
                        const m = nodes[j];
                        const dist = Math.hypot(n.x - m.x, n.y - m.y);
                        if (dist < 130) {
                            ctx.strokeStyle = `rgba(${lineBase}, ${(1 - dist / 130) * 0.22})`;
                            ctx.lineWidth = 1;
                            ctx.beginPath();
                            ctx.moveTo(n.x, n.y);
                            ctx.lineTo(m.x, m.y);
                            ctx.stroke();
                        }
                    }

                    const mDist = Math.hypot(n.x - mouse.x, n.y - mouse.y);
                    if (mDist < 160) {
                        ctx.strokeStyle = `rgba(34, 211, 238, ${(1 - mDist / 160) * 0.45})`;
                        ctx.lineWidth = 1.2;
                        ctx.beginPath();
                        ctx.moveTo(n.x, n.y);
                        ctx.lineTo(mouse.x, mouse.y);
                        ctx.stroke();
                    }
                }
            } else {
                ctx.clearRect(0, 0, width, height);
            }
            requestAnimationFrame(tick);
        }

        requestAnimationFrame(tick);
    }

    // 2. Animated KPI Counters in Hero Showcase
    function initHeroKPIs() {
        const showcase = document.getElementById('hero-showcase');
        if (!showcase || document.getElementById('hero-kpi-strip')) return;

        const strip = document.createElement('div');
        strip.id = 'hero-kpi-strip';
        strip.className = 'hero-kpi-strip';
        strip.innerHTML = `
            <div class="hero-kpi-item">
                <span class="hero-kpi-val" data-count-to="21">0</span>
                <span class="hero-kpi-lbl">Interactive Modules</span>
            </div>
            <div class="hero-kpi-item">
                <span class="hero-kpi-val" data-count-to="21">0</span>
                <span class="hero-kpi-lbl">Live Python Challenges</span>
            </div>
            <div class="hero-kpi-item">
                <span class="hero-kpi-val" data-count-to="100" data-suffix="%">0%</span>
                <span class="hero-kpi-lbl">In-Browser Execution</span>
            </div>
        `;
        showcase.appendChild(strip);

        strip.querySelectorAll('[data-count-to]').forEach(el => {
            const target = Number(el.dataset.countTo) || 0;
            const suffix = el.dataset.suffix || '';
            const duration = 800;
            const start = performance.now();
            function step(now) {
                const p = Math.min(1, (now - start) / duration);
                const eased = 1 - Math.pow(1 - p, 3);
                el.textContent = `${Math.round(target * eased)}${suffix}`;
                if (p < 1) requestAnimationFrame(step);
            }
            requestAnimationFrame(step);
        });
    }

    // 3. 3D Perspective Tilt on Bento Cards & Magnetic CTAs
    function initTiltAndMagnet() {
        document.addEventListener('mousemove', (e) => {
            if (prefersReduced()) return;

            const cell = e.target.closest('.bento-cell');
            if (cell) {
                const r = cell.getBoundingClientRect();
                const rx = ((e.clientY - r.top) / r.height - 0.5) * -6;
                const ry = ((e.clientX - r.left) / r.width - 0.5) * 6;
                cell.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-2px)`;
            }

            const mag = e.target.closest('.bento-continue-btn, .topic-complete-btn');
            if (mag) {
                const r = mag.getBoundingClientRect();
                const dx = ((e.clientX - r.left) / r.width - 0.5) * 8;
                const dy = ((e.clientY - r.top) / r.height - 0.5) * 8;
                mag.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
            }
        });

        document.addEventListener('mouseout', (e) => {
            const cell = e.target.closest('.bento-cell');
            if (cell && !cell.contains(e.relatedTarget)) {
                cell.style.transform = '';
            }
            const mag = e.target.closest('.bento-continue-btn, .topic-complete-btn');
            if (mag && !mag.contains(e.relatedTarget)) {
                mag.style.transform = '';
            }
        });
    }

    // 4. Lightweight Confetti Burst
    function launchConfettiBurst() {
        if (prefersReduced()) return;
        const colors = ['#10b981', '#22d3ee', '#6366f1', '#f59e0b', '#ec4899'];
        const container = document.createElement('div');
        container.className = 'razzle-confetti-layer';
        document.body.appendChild(container);

        for (let i = 0; i < 36; i++) {
            const p = document.createElement('span');
            p.className = 'razzle-confetti-piece';
            p.style.background = colors[i % colors.length];
            p.style.left = `${45 + (Math.random() - 0.5) * 30}vw`;
            p.style.setProperty('--dx', `${(Math.random() - 0.5) * 260}px`);
            p.style.setProperty('--dy', `${-120 - Math.random() * 200}px`);
            p.style.setProperty('--rot', `${Math.random() * 540}deg`);
            container.appendChild(p);
        }

        setTimeout(() => container.remove(), 1400);
    }

    window.launchConfettiBurst = launchConfettiBurst;

    document.addEventListener('DOMContentLoaded', () => {
        initConstellation();
        initHeroKPIs();
        initTiltAndMagnet();
    });
})();
