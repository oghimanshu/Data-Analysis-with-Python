/**
 * Editorial Bento + Clean Glass UI Enhancements:
 * - Collapsible sidebar module groups
 * - Sticky topic sub-nav ("Theory / Code / Challenge") + Split-Pane Desktop/TV toggle
 * - Bento Progress Dashboard on #home
 * - Header Readability Switcher (A- / A+, Lite/Contrast mode, Ctrl+K Search trigger)
 */
(function () {
    const PREFS_KEY = 'pyds_ui_prefs_v1';
    const CURRICULUM_TOPICS = [
        { id: 'topicA', label: 'Topic A: Why Python?' },
        { id: 'topicB', label: 'Topic B: Numeric & Boolean' },
        { id: 'topicC', label: 'Topic C: Strings' },
        { id: 'topicD', label: 'Topic D: Lists & Tuples' },
        { id: 'topicE', label: 'Topic E: Sets & Dicts' },
        { id: 'topicF', label: 'Topic F: Binary Types' },
        { id: 'topicG', label: 'Topic G: Control Flow' },
        { id: 'topicH', label: 'Topic H: Functions' },
        { id: 'topicI', label: 'Topic I: Libraries' },
        { id: 'topic1', label: 'Topic 1: Data Ingestion' },
        { id: 'topic2', label: 'Topic 2: NumPy Ops' },
        { id: 'topic3', label: 'Topic 3: Advanced Slicing' },
        { id: 'topic3b', label: 'Topic 3B: Statistical Analysis' },
        { id: 'topic4', label: 'Topic 4: Array Metadata' },
        { id: 'topic5', label: 'Topic 5: DataFrames' },
        { id: 'topic6', label: 'Topic 6: Basic GroupBy' },
        { id: 'topic7', label: 'Topic 7: Multi-Aggregation' },
        { id: 'merging', label: 'Topic 7b: Merging Data' },
        { id: 'topic8', label: 'Topic 8: Data Integrity' },
        { id: 'topic9', label: 'Topic 9: WEO Case Study' },
        { id: 'topic10', label: 'Topic 10: Trade Case Study' }
    ];

    function loadPrefs() {
        try {
            return JSON.parse(localStorage.getItem(PREFS_KEY) || '{}');
        } catch {
            return {};
        }
    }

    function savePrefs(p) {
        try {
            localStorage.setItem(PREFS_KEY, JSON.stringify(p));
        } catch { }
    }

    let prefs = loadPrefs();

    // 1. Collapsible Sidebar Module Groups
    function initCollapsibleSidebar() {
        const groups = document.querySelectorAll('#sidebar .space-y-6 > div');
        const collapsed = prefs.collapsedGroups || {};

        groups.forEach((group, idx) => {
            const heading = group.querySelector('h3');
            const list = group.querySelector('ul');
            if (!heading || !list) return;

            const key = heading.textContent.trim();
            heading.classList.add('sidebar-group-toggle');
            heading.setAttribute('tabindex', '0');
            heading.setAttribute('role', 'button');

            const chev = document.createElement('span');
            chev.className = 'sidebar-chev';
            chev.textContent = '▾';
            heading.appendChild(chev);

            const isCollapsed = !!collapsed[key];
            if (isCollapsed) {
                list.classList.add('hidden');
                heading.classList.add('is-collapsed');
            }

            const toggle = () => {
                const nowHidden = list.classList.toggle('hidden');
                heading.classList.toggle('is-collapsed', nowHidden);
                prefs.collapsedGroups = { ...(prefs.collapsedGroups || {}), [key]: nowHidden };
                savePrefs(prefs);
            };

            heading.addEventListener('click', toggle);
            heading.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    toggle();
                }
            });
        });
    }

    // 2. Sticky Topic Sub-Nav + Split-Pane Mode
    function initTopicSubNav() {
        CURRICULUM_TOPICS.forEach(({ id }) => {
            const panel = document.getElementById(id);
            if (!panel || panel.querySelector('.topic-subnav')) return;

            const nav = document.createElement('div');
            nav.className = 'topic-subnav';

            const left = document.createElement('div');
            left.className = 'topic-subnav-links';

            const btnTheory = document.createElement('button');
            btnTheory.type = 'button';
            btnTheory.className = 'subnav-pill';
            btnTheory.textContent = '📖 Theory';
            btnTheory.addEventListener('click', () => {
                panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
            });

            const firstCode = panel.querySelector('.py-code-wrapper, pre');
            if (firstCode) {
                const btnCode = document.createElement('button');
                btnCode.type = 'button';
                btnCode.className = 'subnav-pill';
                btnCode.textContent = '💻 Code';
                btnCode.addEventListener('click', () => {
                    firstCode.scrollIntoView({ behavior: 'smooth', block: 'center' });
                });
                left.append(btnTheory, btnCode);
            } else {
                left.append(btnTheory);
            }

            const challenge = panel.querySelector('.practice-box, .challenge-box');
            if (challenge) {
                const btnChallenge = document.createElement('button');
                btnChallenge.type = 'button';
                btnChallenge.className = 'subnav-pill';
                btnChallenge.textContent = '🚀 Challenge';
                btnChallenge.addEventListener('click', () => {
                    challenge.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    challenge.querySelector('textarea')?.focus({ preventScroll: true });
                });
                left.append(btnChallenge);

                // Split-pane toggle (visible on 1280px+ screens via CSS)
                const splitBtn = document.createElement('button');
                splitBtn.type = 'button';
                splitBtn.className = 'subnav-pill subnav-split-btn';
                splitBtn.textContent = '◫ Split View';
                splitBtn.title = 'Pin Challenge beside lesson on wide screens';
                splitBtn.addEventListener('click', () => {
                    const active = panel.classList.toggle('split-view-active');
                    splitBtn.classList.toggle('is-active', active);
                    if (active) {
                        // Wrap non-subnav/non-challenge children into .split-lesson-col if not wrapped yet
                        if (!panel.querySelector('.split-grid')) {
                            const grid = document.createElement('div');
                            grid.className = 'split-grid';
                            const lessonCol = document.createElement('div');
                            lessonCol.className = 'split-lesson-col';
                            const challengeCol = document.createElement('div');
                            challengeCol.className = 'split-challenge-col';

                            const children = Array.from(panel.children).filter(c => c !== nav);
                            children.forEach(c => {
                                if (c === challenge || c.contains(challenge)) {
                                    challengeCol.appendChild(c);
                                } else {
                                    lessonCol.appendChild(c);
                                }
                            });
                            grid.append(lessonCol, challengeCol);
                            panel.appendChild(grid);
                        }
                    }
                });
                nav.append(left, splitBtn);
            } else {
                nav.append(left);
            }

            const h2 = panel.querySelector('h2');
            if (h2 && h2.parentNode === panel) {
                h2.after(nav);
            } else {
                panel.prepend(nav);
            }
        });
    }

    // 3. Bento Progress Dashboard on #home
    function renderBentoDashboard() {
        const hero = document.getElementById('hero');
        if (!hero) return;

        let card = document.getElementById('bento-progress-dashboard');
        if (!card) {
            card = document.createElement('div');
            card.id = 'bento-progress-dashboard';
            card.className = 'bento-dashboard';
            const container = hero.querySelector('.max-w-7xl, .container') || hero;
            container.appendChild(card);
        }

        const completedCount = CURRICULUM_TOPICS.filter(t => window.ProgressTracker?.isTopicCompleted(t.id)).length;
        const total = CURRICULUM_TOPICS.length;
        const pct = Math.round((completedCount / total) * 100);
        const streak = window.ProgressTracker?.getStreak?.() || 0;
        const nextTopic = CURRICULUM_TOPICS.find(t => !window.ProgressTracker?.isTopicCompleted(t.id)) || CURRICULUM_TOPICS[0];

        const circumference = 2 * Math.PI * 26;
        const offset = circumference - (pct / 100) * circumference;

        card.innerHTML = `
            <div class="bento-grid">
                <div class="bento-cell bento-progress-cell">
                    <svg class="bento-ring" width="64" height="64" viewBox="0 0 64 64">
                        <circle class="bento-ring-bg" cx="32" cy="32" r="26" stroke-width="6" fill="none"/>
                        <circle class="bento-ring-fg" cx="32" cy="32" r="26" stroke-width="6" fill="none"
                            stroke-dasharray="${circumference}" stroke-dashoffset="${offset}" stroke-linecap="round"/>
                        <text x="32" y="36" text-anchor="middle" class="bento-ring-text">${pct}%</text>
                    </svg>
                    <div>
                        <div class="bento-kicker">Your Progress</div>
                        <div class="bento-metric">${completedCount} of ${total} Modules</div>
                        <div class="bento-sub">🔥 ${streak} Challenge Streak</div>
                    </div>
                </div>
                <div class="bento-cell bento-continue-cell">
                    <div class="bento-kicker">Up Next</div>
                    <div class="bento-next-title">${nextTopic.label}</div>
                    <button type="button" class="bento-continue-btn" data-continue-topic="${nextTopic.id}">
                        ${completedCount === 0 ? 'Start Curriculum →' : 'Continue Learning →'}
                    </button>
                </div>
                <div class="bento-cell bento-quick-cell">
                    <div class="bento-kicker">Quick Jump</div>
                    <div class="bento-pills">
                        <button type="button" class="bento-pill" data-continue-topic="topicA">Foundations</button>
                        <button type="button" class="bento-pill" data-continue-topic="topic1">NumPy</button>
                        <button type="button" class="bento-pill" data-continue-topic="topic5">Pandas</button>
                        <button type="button" class="bento-pill" data-continue-topic="grammy">Grammy Capstone</button>
                    </div>
                </div>
            </div>
        `;

        card.querySelectorAll('[data-continue-topic]').forEach(btn => {
            btn.addEventListener('click', () => {
                window.switchTopic?.(btn.dataset.continueTopic);
            });
        });
    }

    // 4. Header Readability & Search Quick Controls
    function initHeaderControls() {
        const header = document.getElementById('main-header');
        if (!header || header.querySelector('.readability-controls')) return;

        const rightGroup = header.lastElementChild;
        if (!rightGroup) return;

        const controls = document.createElement('div');
        controls.className = 'readability-controls';

        const searchBtn = document.createElement('button');
        searchBtn.type = 'button';
        searchBtn.className = 'hdr-chip-btn';
        searchBtn.innerHTML = '🔍 <span class="hidden sm:inline">Search</span> <kbd class="hidden md:inline">/</kbd>';
        searchBtn.title = 'Open Command Palette (Ctrl+K or /)';
        searchBtn.addEventListener('click', () => {
            window.openGlobalSearch?.();
        });

        const fontMinus = document.createElement('button');
        fontMinus.type = 'button';
        fontMinus.className = 'hdr-chip-btn';
        fontMinus.textContent = 'A-';
        fontMinus.title = 'Decrease text size';

        const fontPlus = document.createElement('button');
        fontPlus.type = 'button';
        fontPlus.className = 'hdr-chip-btn';
        fontPlus.textContent = 'A+';
        fontPlus.title = 'Increase text size';

        const liteBtn = document.createElement('button');
        liteBtn.type = 'button';
        liteBtn.className = 'hdr-chip-btn';
        liteBtn.textContent = '⚡ Lite';
        liteBtn.title = 'Toggle Low-Power / High-Contrast Mode (great for TVs & arcade screens)';

        let scale = Number(prefs.fontScale) || 1;
        function applyScale() {
            document.documentElement.style.setProperty('--ui-font-scale', String(scale));
            document.documentElement.style.fontSize = `${Math.round(16 * scale)}px`;
        }
        applyScale();

        fontMinus.addEventListener('click', () => {
            scale = Math.max(0.85, +(scale - 0.1).toFixed(2));
            prefs.fontScale = scale;
            savePrefs(prefs);
            applyScale();
        });

        fontPlus.addEventListener('click', () => {
            scale = Math.min(1.4, +(scale + 0.1).toFixed(2));
            prefs.fontScale = scale;
            savePrefs(prefs);
            applyScale();
        });

        if (prefs.liteMode) {
            document.documentElement.classList.add('lite-mode');
            liteBtn.classList.add('is-active');
        }

        liteBtn.addEventListener('click', () => {
            const on = document.documentElement.classList.toggle('lite-mode');
            liteBtn.classList.toggle('is-active', on);
            prefs.liteMode = on;
            savePrefs(prefs);
        });

        controls.append(searchBtn, fontMinus, fontPlus, liteBtn);
        rightGroup.prepend(controls);
    }

    window.UIRedesign = {
        renderBentoDashboard
    };

    // 5. Color-Coded Module Accents & Monospace Micro-Badges
    function initModuleBadgesAndAccents() {
        const moduleMap = {
            topicA: ['foundations', '00 / FOUNDATIONS'],
            topicB: ['foundations', '00 / FOUNDATIONS'],
            topicC: ['foundations', '00 / FOUNDATIONS'],
            topicD: ['foundations', '00 / FOUNDATIONS'],
            topicE: ['foundations', '00 / FOUNDATIONS'],
            topicF: ['foundations', '00 / FOUNDATIONS'],
            topicG: ['foundations', '00 / FOUNDATIONS'],
            topicH: ['foundations', '00 / FOUNDATIONS'],
            topicI: ['foundations', '00 / FOUNDATIONS'],
            topic1: ['numpy', '01 / PRINCIPLES'],
            topic2: ['numpy', '01 / NUMPY OPS'],
            topic3: ['numpy', '01 / SLICING'],
            topic3b: ['numpy', '01 / STATISTICS'],
            topic4: ['numpy', '01 / MEMORY'],
            topic5: ['pandas', '02 / DATAFRAMES'],
            topic6: ['pandas', '02 / GROUPBY'],
            topic7: ['pandas', '02 / AGGREGATION'],
            merging: ['pandas', '02 / MERGING'],
            topic8: ['analysis', '03 / DATA INTEGRITY'],
            topic9: ['analysis', '03 / WEO CASE STUDY'],
            topic10: ['analysis', '03 / TRADE MATRIX'],
            viz: ['capstone', '04 / VISUALISATION'],
            kendrick: ['capstone', '04 / NARRATIVE STUDY'],
            grammy: ['capstone', '04 / GRAMMY ANALYTICS'],
            govdata: ['capstone', '04 / PIPELINES'],
            geopandas: ['capstone', '04 / GEOSPATIAL']
        };

        Object.entries(moduleMap).forEach(([id, [mod, label]]) => {
            const panel = document.getElementById(id);
            if (!panel) return;
            panel.dataset.module = mod;
            const h2 = panel.querySelector('h2');
            if (h2 && !panel.querySelector('.topic-micro-badge')) {
                const badge = document.createElement('div');
                badge.className = 'topic-micro-badge';
                badge.textContent = label;
                h2.parentNode.insertBefore(badge, h2);
            }
        });
    }

    // 6. Interactive Hero Showcase Card
    function initHeroShowcase() {
        const hero = document.getElementById('hero');
        const bento = document.getElementById('bento-progress-dashboard');
        if (!hero || document.getElementById('hero-showcase')) return;

        const presets = [
            {
                name: 'Pandas GroupBy',
                code: `df.groupby("Genre")["Streams"]\n  .agg(["mean", "sum"])\n  .sort_values("sum", ascending=False)`,
                bars: [38, 62, 85, 52, 94, 71],
                metric: '94.2M avg'
            },
            {
                name: 'NumPy Vectorize',
                code: `z_scores = (x - np.mean(x)) / np.std(x)\noutliers = x[np.abs(z_scores) > 2.0]\nprint(f"Found {len(outliers)} anomalies")`,
                bars: [24, 48, 76, 92, 41, 64],
                metric: '100x faster'
            }
        ];

        let idx = 0;
        const wrap = document.createElement('div');
        wrap.id = 'hero-showcase';
        wrap.className = 'hero-showcase';

        function render() {
            const p = presets[idx];
            wrap.innerHTML = `
                <div class="hero-showcase-card">
                    <div>
                        <div class="flex items-center justify-between mb-2">
                            <span class="bento-kicker">Live In-Browser Python</span>
                            <button type="button" class="subnav-pill" id="hero-preset-toggle">Switch: ${p.name} ↻</button>
                        </div>
                        <pre class="hero-showcase-code"><code>${p.code}</code></pre>
                    </div>
                    <div class="hero-showcase-viz">
                        <div class="flex items-center justify-between">
                            <span class="bento-kicker">Instant Output Preview</span>
                            <span class="text-xs font-bold text-emerald-400">${p.metric}</span>
                        </div>
                        <div class="hero-bars">
                            ${p.bars.map(h => `<div class="hero-bar" style="height:${h}%"></div>`).join('')}
                        </div>
                    </div>
                </div>
            `;
            wrap.querySelector('#hero-preset-toggle')?.addEventListener('click', () => {
                idx = (idx + 1) % presets.length;
                render();
            });
        }

        render();
        if (bento && bento.parentNode) {
            bento.parentNode.insertBefore(wrap, bento);
        } else {
            hero.appendChild(wrap);
        }
    }

    // 7. Cursor-tracking Spotlight Glow
    function initSpotlightHover() {
        document.addEventListener('mousemove', (e) => {
            const card = e.target.closest('.bento-cell, .practice-box');
            if (!card) return;
            const rect = card.getBoundingClientRect();
            card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
            card.style.setProperty('--my', `${e.clientY - rect.top}px`);
        });
    }

    document.addEventListener('DOMContentLoaded', () => {
        initCollapsibleSidebar();
        initModuleBadgesAndAccents();
        initTopicSubNav();
        initHeaderControls();
        renderBentoDashboard();
        initHeroShowcase();
        initSpotlightHover();
    });
})();
