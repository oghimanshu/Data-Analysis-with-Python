document.addEventListener('DOMContentLoaded', () => {
    // --- GLOBAL STATE ---
    let currentTopic = 'home';
    const charts = [];
    const navLinks = document.querySelectorAll('.nav-link');
    const topicPanels = document.querySelectorAll('.topic-panel');
    const sidebar = document.getElementById('sidebar');
    const mainContent = document.getElementById('main-content');
    const sidebarToggleBtns = document.querySelectorAll('.sidebar-toggle-btn');
    const overlay = document.getElementById('overlay');
    const mobileHeader = document.querySelector('.md\\:hidden.fixed.top-0');

    // --- COPY BUTTON SYSTEM (REBUILT FROM SCRATCH) ---
    const COPY_ICON = `<svg fill="none" viewBox="0 0 24 24"><path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"/></svg>`;
    const CHECK_ICON = `<svg fill="none" viewBox="0 0 24 24"><path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7"/></svg>`;
    const SUCCESS_ICON = `<svg fill="none" viewBox="0 0 24 24"><path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>`;

    function initCopyButtons() {
        const codeBlocks = document.querySelectorAll('pre');
        if (!codeBlocks.length) return;

        codeBlocks.forEach(pre => {
            // Skip if already has button
            if (pre.querySelector('.copy-btn')) return;

            // Create button
            const btn = document.createElement('button');
            btn.className = 'copy-btn';
            btn.type = 'button';
            btn.setAttribute('aria-label', 'Copy code');
            btn.innerHTML = `${COPY_ICON}<span>Copy</span>`;

            // Click handler
            btn.addEventListener('click', async (e) => {
                e.preventDefault();
                e.stopPropagation();

                // Get code text
                const codeEl = pre.querySelector('code');
                const text = codeEl ? codeEl.textContent : pre.textContent;

                try {
                    await navigator.clipboard.writeText(text.trim());

                    // Success state
                    btn.innerHTML = `${CHECK_ICON}<span>Copied!</span>`;
                    btn.classList.add('copied');

                    // Show toast
                    showCopyToast('Code copied to clipboard!');

                    // Reset after 2s
                    setTimeout(() => {
                        btn.innerHTML = `${COPY_ICON}<span>Copy</span>`;
                        btn.classList.remove('copied');
                    }, 2000);

                } catch (err) {
                    console.error('[Copy] Failed:', err);
                    btn.innerHTML = `${COPY_ICON}<span>Failed</span>`;
                    setTimeout(() => {
                        btn.innerHTML = `${COPY_ICON}<span>Copy</span>`;
                    }, 2000);
                }
            });

            // Insert button
            pre.insertBefore(btn, pre.firstChild);
        });
    }

    function showCopyToast(message) {
        // Remove existing toast
        document.querySelectorAll('.copy-toast').forEach(t => t.remove());

        // Create toast
        const toast = document.createElement('div');
        toast.className = 'copy-toast';
        toast.innerHTML = `${SUCCESS_ICON}<span>${message}</span>`;
        document.body.appendChild(toast);

        // Animate in
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                toast.classList.add('show');
            });
        });

        // Remove after delay
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 400);
        }, 2500);
    }

    // Initialize on load
    initCopyButtons();
    window.addEventListener('load', initCopyButtons);


    // --- NAVIGATION LOGIC ---
    window.switchTopic = function (topicId) {
        if (!topicId) return;
        if (!document.getElementById(topicId)) {
            console.warn(`[NAV] Unknown topic "${topicId}", falling back to home`);
            topicId = 'home';
        }
        console.log(`[NAV] Switching to topic: ${topicId}`);

        try {
            // 1. Handle Active State (CSS Class Only)
            navLinks.forEach(l => {
                l.classList.remove('active');
                if (l.dataset.topic === topicId) {
                    l.classList.add('active');
                }
            });

            // 2. toggle panels
            topicPanels.forEach(p => p.classList.add('hidden'));
            const targetPanel = document.getElementById(topicId);
            if (targetPanel) {
                targetPanel.classList.remove('hidden');
                // Special Animation for panels
                if (typeof targetPanel.animate === 'function') {
                    targetPanel.animate([
                        { opacity: 0, transform: 'translateY(10px)' },
                        { opacity: 1, transform: 'translateY(0)' }
                    ], { duration: 300, easing: 'ease-out' });
                }
            } else {
                console.warn(`[NAV] Target panel not found: ${topicId}`);
            }

            // 3. Handle Layout (Home vs Content)
            if (topicId === 'home') {
                // On home, hide sidebar on desktop but allow toggle on mobile
                if (sidebar) {
                    // Reset to CSS default (hidden on mobile via transform, visible on desktop)
                    sidebar.style.removeProperty('display');
                    // On desktop, hide it; on mobile, let CSS handle it
                    if (window.innerWidth >= 768) {
                        sidebar.style.display = 'none';
                    }
                }
                if (mobileHeader) mobileHeader.style.display = 'none';
                const mainHdr = document.getElementById('main-header');
                if (mainHdr) mainHdr.classList.add('hidden');
                if (mainContent) {
                    mainContent.classList.remove('md:w-4/5');
                    mainContent.classList.add('w-full');
                    mainContent.style.marginLeft = '0';
                }
            } else {
                if (sidebar) sidebar.style.removeProperty('display'); // Reset to CSS
                if (sidebarToggleBtns) sidebarToggleBtns.forEach(btn => btn.style.display = 'flex');
                if (mobileHeader) {
                    if (window.innerWidth < 768) {
                        mobileHeader.style.removeProperty('display');
                    } else {
                        mobileHeader.style.display = 'none';
                    }
                }
                const mainHdr = document.getElementById('main-header');
                if (mainHdr) mainHdr.classList.remove('hidden');
                if (mainContent) {
                    mainContent.classList.add('md:w-4/5');
                    mainContent.classList.remove('w-full');
                    mainContent.style.marginLeft = ''; // Reset to CSS
                }
            }

            // 4. Update Global State
            currentTopic = topicId;
            // Safely update hash without scrolling if possible, but default behavior is fine
            if (window.location.hash.substring(1) !== topicId) {
                window.history.pushState(null, null, `#${topicId}`);
            }

            // SCROLL FIX: Target the main content container, not the window
            const mainContainer = document.getElementById('main-content');
            if (mainContainer) {
                mainContainer.scrollTo({ top: 0, behavior: 'smooth' });
            } else {
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }

            // 5. Progress Pill Logic
            try {
                updateProgressPill(topicId);
            } catch (err) {
                console.error('[NAV] Progress Pill Error:', err);
            }

            // 6. Mobile Sidebar Close
            // Updated to use V2 logic for consistency
            if (window.innerWidth < 768) {
                const sb = document.getElementById('sidebar');
                if (sb && sb.getAttribute('data-mobile-open') === 'true') {
                    if (typeof window.toggleSidebarV2 === 'function') {
                        window.toggleSidebarV2();
                    }
                }
            }

            // 7. Init Maps if needed
            if (topicId === 'geopandas') setTimeout(initMaps, 100);

        } catch (e) {
            console.error('[NAV] Critical Error in switchTopic:', e);
        }
    };

    // Initial Load
    const hash = window.location.hash.replace('#', '') || 'home';
    console.log('[INIT] Starting with hash:', hash);
    console.log('[INIT] Found navLinks:', navLinks.length);
    console.log('[INIT] Found topicPanels:', topicPanels.length);
    switchTopic(hash);

    // Sync browser Back/Forward navigation
    window.addEventListener('hashchange', () => {
        const nextHash = window.location.hash.replace('#', '') || 'home';
        if (nextHash !== currentTopic) {
            switchTopic(nextHash);
        }
    });

    // Clear stale mobile inline sidebar transforms when resizing to desktop
    window.addEventListener('resize', () => {
        if (window.innerWidth >= 768 && sidebar) {
            sidebar.style.removeProperty('transform');
            sidebar.setAttribute('data-mobile-open', 'false');
            if (overlay) overlay.classList.add('hidden');
            document.body.style.overflow = '';
            if (currentTopic === 'home') {
                sidebar.style.display = 'none';
            } else {
                sidebar.style.removeProperty('display');
            }
        }
    });

    // Event Delegation for Nav
    document.addEventListener('click', (e) => {
        const link = e.target.closest('.nav-link, #home-link, .hero-btn');
        if (link) {
            console.log('[CLICK] Nav link clicked:', link);
            e.preventDefault();
            // Handle Home
            if (link.id === 'home-link') {
                console.log('[CLICK] Home link');
                switchTopic('home');
                return;
            }

            const t = link.dataset.topic;
            console.log('[CLICK] Topic from data-topic:', t);
            if (t) switchTopic(t);
        }
    });

    // --- MOBILE MENU ROBUST TOGGLE ---
    function toggleMenu() {
        const sb = document.getElementById('sidebar');
        const ov = document.getElementById('overlay');
        if (!sb || !ov) return;

        // We'll use a data attribute as the single source of truth for our JS logic
        const currentlyOpen = sb.getAttribute('data-mobile-open') === 'true';

        if (currentlyOpen) {
            // CLOSE
            sb.style.transform = 'translateX(-100%)';
            sb.setAttribute('data-mobile-open', 'false');
            ov.classList.add('hidden');
            document.body.style.overflow = ''; // Restore scrolling
        } else {
            // OPEN - Also clear display:none if set (e.g., on home page)
            sb.style.removeProperty('display');
            sb.style.transform = 'translateX(0)';
            sb.setAttribute('data-mobile-open', 'true');
            ov.classList.remove('hidden');
            document.body.style.overflow = 'hidden'; // Lock scrolling
        }
    }

    // Bind Events
    if (sidebarToggleBtns) sidebarToggleBtns.forEach(btn => {
        btn.onclick = (e) => {
            e.stopPropagation();
            console.log('[SIDEBAR] Toggle clicked');
            toggleMenu();
        };
    });

    if (overlay) {
        overlay.onclick = (e) => {
            e.stopPropagation();
            console.log('[SIDEBAR] Overlay clicked');
            toggleMenu();
        };
    }

    // Expose globally for inline onclicks if any
    window.toggleSidebarV2 = toggleMenu;

    // Ensure close button works
    const closeBtn = document.getElementById('close-menu');
    if (closeBtn) {
        closeBtn.onclick = (e) => {
            e.stopPropagation();
            toggleMenu();
        };
    }

    // Resize Safety: Removed to allow manual toggle on desktop
    // window.addEventListener('resize', ...) - deleted

    // --- THEME TOGGLE (Tri-State: Light -> Dark -> OLED) ---
    function toggleTheme() {
        const html = document.documentElement;
        const body = document.body;

        // Determine current state
        let current = 'light';
        if (html.classList.contains('oled')) current = 'oled';
        else if (html.classList.contains('dark')) current = 'dark';

        // Cycle Next State
        let next = 'light';
        if (current === 'light') next = 'dark';
        else if (current === 'dark') next = 'oled';
        else if (current === 'oled') next = 'light';

        console.log(`[THEME] Switching: ${current} -> ${next}`);

        // Apply State
        html.classList.remove('dark', 'oled');
        body.classList.remove('dark', 'oled');

        if (next === 'dark') {
            html.classList.add('dark');
            body.classList.add('dark');
        } else if (next === 'oled') {
            html.classList.add('oled'); // OLED often implies dark too, but we defined separate variables
            body.classList.add('oled');
            // Optional: Add dark as well if oled inherits, but our CSS is standalone for oled
            // Adding dark might help with Tailwind utilities that rely on 'dark:' prefix
            html.classList.add('dark');
            body.classList.add('dark');
        }

        localStorage.setItem('theme', next);
        updateChartTheme();
        updateThemeIcons(next);
    }

    function updateThemeIcons(theme) {
        // Update button icons to reflect what comes NEXT or what is CURRENT
        // Let's show the ICON of the NEXT state to prompt action, or proper status?
        // Standard convention: Show icon representing CURRENT state or "Switch to X"
        // Let's stick to: Sun (Light) / Moon (Dark) / Circle (OLED)

        document.querySelectorAll('.theme-toggle').forEach(btn => {
            // Logic: You are in X mode, button shows icon for Y mode (next) relies on user knowing cycle?
            // Better: Button changes icon to represent *current* state.

            // Clear existing SVG
            btn.innerHTML = '';

            let svg = '';
            if (theme === 'light') {
                // Show Sun
                svg = `<svg class="w-6 h-6 sun-icon text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>`;
            } else if (theme === 'dark') {
                // Show Moon
                svg = `<svg class="w-6 h-6 moon-icon text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"></path></svg>`;
            } else if (theme === 'oled') {
                // Show OLED/Eclipse/Filled Circle
                svg = `<svg class="w-6 h-6 oled-icon text-white" fill="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><path stroke="currentColor" stroke-width="2" d="M12 2a10 10 0 0 1 0 20"></path></svg>`;
            }
            btn.innerHTML = svg;
        });
    }

    document.querySelectorAll('.theme-toggle').forEach(btn => btn.addEventListener('click', toggleTheme));

    // Restore Theme with V2 Logic (Dark-first Obsidian default)
    const savedTheme = localStorage.getItem('theme') || 'dark';
    const html = document.documentElement;
    const body = document.body;

    if (savedTheme === 'dark') {
        html.classList.add('dark');
        body.classList.add('dark');
    } else if (savedTheme === 'oled') {
        html.classList.add('dark', 'oled');
        body.classList.add('dark', 'oled');
    }
    updateThemeIcons(savedTheme);

    // --- VISITOR COUNT ---
    const vCount = document.getElementById('visitor-count');
    if (vCount) {
        let c = localStorage.getItem('visit_count') || (12450 + Math.floor(Math.random() * 500));
        c = parseInt(c) + 1;
        localStorage.setItem('visit_count', c);
        vCount.textContent = c.toLocaleString();
    }

    // --- CHARTS (Chart.js) ---
    function updateChartTheme() {
        if (typeof Chart === 'undefined') return;
        const isDark = document.documentElement.classList.contains('dark');
        const color = isDark ? '#e2e8f0' : '#1e293b';
        Chart.defaults.color = color;
        Chart.defaults.borderColor = isDark ? '#334155' : '#e2e8f0';
        charts.forEach(c => c.update());
    }

    function createChart(id, type, data, options) {
        const ctx = document.getElementById(id);
        if (!ctx) return;
        try {
            const c = new Chart(ctx, { type, data, options });
            charts.push(c);
        } catch (e) { console.error('Chart Fail', id, e); }
    }

    // 1. WEO Chart
    createChart('weoChart', 'scatter', {
        datasets: [{
            label: 'Economic Data',
            data: [{ x: 2.5, y: 3.2 }, { x: 3.1, y: 2.8 }, { x: 1.8, y: 4.5 }, { x: 4.2, y: 1.5 }],
            backgroundColor: '#3b82f6'
        }]
    }, { responsive: true, maintainAspectRatio: false });

    // 2. Trade Chart
    createChart('tradeChart', 'bar', {
        labels: ['Electronics', 'Pharma', 'Auto', 'Services'],
        datasets: [{ label: 'Export', data: [500, 300, 200, 450], backgroundColor: '#10b981' }]
    }, { responsive: true, maintainAspectRatio: false });

    // 3. Kendrick Chart
    createChart('kendrickChart', 'line', {
        labels: ['Track 1', 'Track 2', 'Track 3', 'Track 4', 'Track 5'],
        datasets: [{
            label: 'Narrative Intensity',
            data: [20, 45, 80, 60, 90],
            borderColor: '#ef4444',
            tension: 0.4
        }]
    }, { responsive: true, maintainAspectRatio: false });

    // 4. Grammy Chart
    createChart('grammyChart', 'bubble', {
        datasets: [{
            label: 'Win Rate',
            data: [{ x: 20, y: 80, r: 15 }, { x: 40, y: 60, r: 10 }, { x: 30, y: 90, r: 20 }],
            backgroundColor: '#8b5cf6'
        }]
    }, { responsive: true, maintainAspectRatio: false });

    updateChartTheme();

    // --- PROGRESS PILL ---
    var pill = document.getElementById('progress-pill');
    var pText = document.getElementById('progress-text');
    var pFill = document.getElementById('progress-fill');
    var pNext = document.getElementById('prog-next');
    var pPrev = document.getElementById('prog-prev');

    // Define topic order
    // Define topic order dynamically from sidebar to ensure consistency
    var topicOrder = Array.from(document.querySelectorAll('#sidebar .nav-link'))
        .map(link => link.dataset.topic)
        .filter(topic => topic);
    console.log('[NAV] Generated topic order:', topicOrder);

    function updateProgressPill(id) {
        if (!pill || !topicOrder) return;
        const idx = topicOrder.indexOf(id);
        if (idx === -1) {
            pill.style.display = 'none';
            return;
        }
        pill.style.display = 'flex';
        pText.textContent = `Topic ${idx + 1} of ${topicOrder.length}`;
        pFill.style.width = `${((idx + 1) / topicOrder.length) * 100}%`;

        // Button Logic
        pPrev.onclick = () => {
            const prev = idx > 0 ? topicOrder[idx - 1] : 'home';
            switchTopic(prev);
        };
        pNext.onclick = () => {
            const next = idx < topicOrder.length - 1 ? topicOrder[idx + 1] : 'home';
            switchTopic(next);
        };
    }

    // Ensure progress pill reflects initial hash load
    updateProgressPill(currentTopic);

    // --- MAPS ---
    function initMaps() {
        if (typeof L === 'undefined') return;
        const mapW = document.getElementById('map-world');
        if (mapW && !mapW._leaflet_id) {
            const m = L.map('map-world').setView([20, 0], 2);
            L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png').addTo(m);
        }
    }


    // --- Easter Egg Manager ---
    const Eggs = {
        active: { snake: false, matrix: false, disco: false, gravity: false, cinema: false },
        triggers: {
            keys: '',
            clicks: { theme: 0, year: 0, logo: 0, pill: 0, title: 0, name: 0 }
        },

        init() {
            this.setupKeyListeners();
            this.setupClickListeners();
            this.Matrix.init();
            this.Snake.init();
            this.Terminal.init();
        },

        // 1. Disco Mode
        toggleDisco() {
            document.body.classList.toggle('disco-mode');
            this.active.disco = document.body.classList.contains('disco-mode');
            this.showToast(this.active.disco ? '🕺 DISCO MODE ACTIVATED 🕺' : 'Disco Mode Deactivated');
        },

        // 2. Snake Game
        Snake: {
            canvas: null, ctx: null, interval: null, gridSize: 20, snake: [], apple: {}, dx: 0, dy: 0, score: 0,
            init() {
                this.canvas = document.getElementById('snakeCanvas');
                this.ctx = this.canvas.getContext('2d');
                document.getElementById('snake-close').addEventListener('click', () => this.stop());
            },
            start() {
                document.getElementById('snake-modal').classList.remove('hidden');
                this.snake = [{ x: 10, y: 10 }];
                this.apple = { x: 15, y: 15 };
                this.dx = 1; this.dy = 0;
                this.score = 0;
                if (this.interval) clearInterval(this.interval);
                this.interval = setInterval(() => this.update(), 100);
                Eggs.active.snake = true;
            },
            stop() {
                document.getElementById('snake-modal').classList.add('hidden');
                clearInterval(this.interval);
                Eggs.active.snake = false;
            },
            update() {
                // Game Logic
                const head = { x: this.snake[0].x + this.dx, y: this.snake[0].y + this.dy };
                if (head.x < 0) head.x = 19; if (head.x > 19) head.x = 0; if (head.y < 0) head.y = 19; if (head.y > 19) head.y = 0;

                // Collision check
                if (this.snake.some(s => s.x === head.x && s.y === head.y)) return this.start(); // Restart on crash

                this.snake.unshift(head);
                if (head.x === this.apple.x && head.y === this.apple.y) {
                    this.score += 10;
                    document.getElementById('snake-score').textContent = `Score: ${this.score}`;
                    this.apple = { x: Math.floor(Math.random() * 20), y: Math.floor(Math.random() * 20) };
                } else {
                    this.snake.pop();
                }
                // Draw
                this.ctx.fillStyle = 'black'; this.ctx.fillRect(0, 0, 400, 400);
                this.ctx.fillStyle = 'lime'; this.snake.forEach(s => this.ctx.fillRect(s.x * 20, s.y * 20, 18, 18));
                this.ctx.fillStyle = 'red'; this.ctx.fillRect(this.apple.x * 20, this.apple.y * 20, 18, 18);
            }
        },

        // 3. Matrix Rain
        Matrix: {
            active: false, canvas: null, ctx: null, interval: null, drops: [],
            init() {
                this.canvas = document.getElementById('matrixCanvas');
                this.ctx = this.canvas.getContext('2d');
                window.addEventListener('resize', () => { if (this.active) this.resize(); });
                this.canvas.addEventListener('click', () => this.stop());
            },
            resize() {
                this.canvas.width = window.innerWidth;
                this.canvas.height = window.innerHeight;
                const cols = this.canvas.width / 16;
                this.drops = Array(Math.floor(cols)).fill(1);
            },
            start() {
                if (this.active) return;
                this.active = true;
                this.canvas.style.display = 'block';
                this.resize();
                const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZmatrix';
                this.interval = setInterval(() => {
                    this.ctx.fillStyle = 'rgba(0,0,0,0.05)';
                    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
                    this.ctx.fillStyle = '#0F0';
                    this.ctx.font = '16px monospace';
                    this.drops.forEach((y, i) => {
                        const text = chars[Math.floor(Math.random() * chars.length)];
                        this.ctx.fillText(text, i * 16, y * 16);
                        if (y * 16 > this.canvas.height && Math.random() > 0.975) this.drops[i] = 0;
                        this.drops[i]++;
                    });
                }, 33);
            },
            stop() {
                this.active = false;
                this.canvas.style.display = 'none';
                clearInterval(this.interval);
            }
        },

        // 4. Gravity Failure (Simple CSS Physics Simulation)
        triggerGravity() {
            if (this.active.gravity) return;
            this.active.gravity = true;
            this.showToast('🌌 GRAVITY FAILURE INITIALIZED');
            const elements = document.querySelectorAll('.topic-panel > *, #sidebar, .nav-link, h1, p');
            elements.forEach(el => {
                el.style.transition = 'transform 2s ease-in, opacity 2s';
                el.style.transform = `translate(${Math.random() * 100 - 50}px, 100vh) rotate(${Math.random() * 360}deg)`;
                el.style.opacity = '0';
            });
            setTimeout(() => location.reload(), 4000); // Auto reset
        },

        // 5. Retro Win95
        toggleWin95() {
            document.body.classList.toggle('win95-mode');
            this.showToast(document.body.classList.contains('win95-mode') ? '💾 Win95 Mode' : 'Modern Mode');
        },

        // 6. Confetti
        triggerConfetti() {
            this.showToast('🎉 PARTY TIME!');
            // Simple CSS Confetti Particles
            for (let i = 0; i < 100; i++) {
                const p = document.createElement('div');
                p.style.cssText = `position:fixed; top:50%; left:50%; width:10px; height:10px; background:hsl(${Math.random() * 360}, 100%, 50%); z-index:9999; pointer-events:none; border-radius:50%;`;
                document.body.appendChild(p);
                const angle = Math.random() * Math.PI * 2;
                const velocity = Math.random() * 200 + 100;
                const tx = Math.cos(angle) * velocity;
                const ty = Math.sin(angle) * velocity;
                p.animate([
                    { transform: 'translate(0,0)', opacity: 1 },
                    { transform: `translate(${tx}px, ${ty}px)`, opacity: 0 }
                ], { duration: 1500, easing: 'ease-out' }).onfinish = () => p.remove();
            }
        },

        // 7. Hidden Terminal
        Terminal: {
            el: null, input: null, output: null, open: false,
            init() {
                this.el = document.getElementById('terminal-modal');
                this.input = document.getElementById('terminal-input');
                this.output = document.getElementById('terminal-output');

                this.input.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter') {
                        this.process(this.input.value);
                        this.input.value = '';
                    }
                });
            },
            toggle() {
                this.open = !this.open;
                this.el.classList.toggle('hidden', !this.open);
                this.el.style.transform = this.open ? 'translateY(0)' : '-translateY(100%)'; // Reset override
                if (this.open) setTimeout(() => this.input.focus(), 100);
            },
            process(cmd) {
                this.log(`$ ${cmd}`);
                switch (cmd.toLowerCase().trim()) {
                    case 'help': this.log('Available commands: help, clear, about, exit, secret'); break;
                    case 'clear': this.output.innerHTML = ''; break;
                    case 'about': this.log('System v2.0 - Created by Himanshu Gaur'); break;
                    case 'exit': this.toggle(); break;
                    case 'secret': this.log('Try typing "matrix" outside the terminal...'); break;
                    default: this.log(`Command not found: ${cmd}`);
                }
                this.output.scrollTop = this.output.scrollHeight;
            },
            log(txt) {
                const d = document.createElement('div');
                d.textContent = txt;
                this.output.appendChild(d);
            }
        },

        // 8. Logo Fly
        flyLogo() {
            const logos = document.querySelectorAll('img[src*="logo"]'); // broader selector
            if (logos.length === 0) return;
            this.showToast('🚁 We have liftoff!');
            logos.forEach(l => {
                l.style.transition = 'transform 3s ease-in';
                l.style.transform = 'translateY(-200vh) rotate(720deg)';
                setTimeout(() => {
                    l.style.transition = 'transform 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
                    l.style.transform = 'translateY(0) rotate(0deg)';
                }, 4000);
            });
        },

        // 9. Dev Commentary
        toggleCommentary() {
            document.body.classList.toggle('show-commentary');
            const active = document.body.classList.contains('show-commentary');
            this.showToast(active ? '🎙️ Dev Commentary: GINA LINETTI MODE 💅' : 'Commentary Off. Boring.');
        },

        // 10. Cinema Mode
        toggleCinema() {
            document.body.classList.toggle('cinema-mode');
            this.showToast(document.body.classList.contains('cinema-mode') ? '🍿 Cinema Mode' : 'Cut!');
        },

        // Utilities
        showToast(msg) {
            const t = document.createElement('div');
            t.textContent = msg;
            t.style.cssText = 'position:fixed; bottom:20px; left:50%; transform:translateX(-50%); background:rgba(0,0,0,0.8); color:white; padding:10px 20px; border-radius:30px; z-index:10000; pointer-events:none; font-weight:bold; animation: fadeUp 0.3s ease-out;';
            document.body.appendChild(t);
            setTimeout(() => t.remove(), 2000);
        },

        setupKeyListeners() {
            document.addEventListener('keydown', (e) => {
                if (this.active.snake) {
                    // Snake controls
                    if (e.key === 'ArrowUp' && this.Snake.dy === 0) { this.Snake.dx = 0; this.Snake.dy = -1; }
                    if (e.key === 'ArrowDown' && this.Snake.dy === 0) { this.Snake.dx = 0; this.Snake.dy = 1; }
                    if (e.key === 'ArrowLeft' && this.Snake.dx === 0) { this.Snake.dx = -1; this.Snake.dy = 0; }
                    if (e.key === 'ArrowRight' && this.Snake.dx === 0) { this.Snake.dx = 1; this.Snake.dy = 0; }
                    if (e.key === 'Escape') this.Snake.stop();
                    return; // Don't process other keys
                }

                if (e.key === 'Escape') {
                    this.Matrix.stop();
                    if (this.Terminal.open) this.Terminal.toggle();
                    if (document.body.classList.contains('cinema-mode')) this.toggleCinema();
                    return;
                }

                // Terminal Trigger (~)
                if (e.key === '`' || e.key === '~') {
                    this.triggers.keys = ''; // reset buffer logic
                    // Using a simplified counter for this special key
                    // Actually it's easier to handle standalone
                }

                // Main Key Buffer
                if (e.key.length === 1) { // ignore modifier keys
                    this.triggers.keys += e.key.toLowerCase();
                    if (this.triggers.keys.length > 20) this.triggers.keys = this.triggers.keys.slice(-20);
                }

                // Check Triggers (Overlap Prevention: "action" vs "matrix")
                if (this.triggers.keys.endsWith('matrix')) {
                    this.Matrix.start();
                    this.triggers.keys = ''; // Clear buffer immediately to prevent overlap
                } else if (this.triggers.keys.endsWith('action')) {
                    this.toggleCinema();
                    this.triggers.keys = ''; // Clear buffer
                } else if (this.triggers.keys.endsWith('~~~')) { // Terminal
                    this.Terminal.toggle();
                    this.triggers.keys = '';
                }
            });
        },

        setupClickListeners() {
            const track = (id, threshold, cb) => {
                this.triggers.clicks[id]++;
                if (this.triggers.timer) clearTimeout(this.triggers.timer);
                this.triggers.timer = setTimeout(() => {
                    // Reset ALL click counters slightly delay
                    Object.keys(this.triggers.clicks).forEach(k => this.triggers.clicks[k] = 0);
                }, 2000);

                if (this.triggers.clicks[id] === threshold) {
                    cb();
                    this.triggers.clicks[id] = 0;
                }
            };

            document.addEventListener('click', (e) => {
                // 1. Disco (Theme Toggle 5x)
                if (e.target.closest('.theme-toggle')) track('theme', 5, () => this.toggleDisco());

                // 2. Snake (Click "Python" in title 10x)
                if (e.target.textContent.includes('Python') && e.target.closest('h1')) track('title', 10, () => this.Snake.start());

                // 3. Win95 Mode (Click year/copyright 3x)
                if (e.target.closest('#copyright-year') || (e.target.textContent && e.target.textContent.includes('2026'))) {
                    track('year', 3, () => this.toggleWin95());
                }

                // 4. Gravity (Get Started + Shift)
                if (e.target.id === 'get-started-btn' && e.shiftKey) {
                    this.triggerGravity();
                }

                // 5. Dev Commentary Trigger (Name 5x)
                if (e.target.closest('#sidebar-name') || e.target.closest('#header-home-link')) {
                    track('name', 5, () => this.toggleCommentary());
                }

                // 6. Confetti (Progress Pill 7x)
                if (e.target.closest('.progress-pill-container')) track('pill', 7, () => this.triggerConfetti());

                // 7. Logo Fly (Click logo 5x)
                if (e.target.tagName === 'IMG' && e.target.src.includes('logo')) {
                    e.preventDefault();
                    track('logo', 5, () => this.flyLogo());
                }
            });
        }
    };

    // Initialize Easter Eggs
    Eggs.init();

    // Verify Script Load
    console.log("✅ Script Loaded Successfully");
});
