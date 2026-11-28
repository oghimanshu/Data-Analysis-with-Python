// Global Search System
(function () {
    const overlay = document.getElementById('global-search-overlay');
    const input = document.getElementById('global-search-input');
    const resultsContainer = document.getElementById('global-search-results');
    const countDisplay = document.getElementById('global-search-count');
    const closeBtn = document.getElementById('global-search-close');

    let searchIndex = [];
    let selectedIndex = -1;
    let currentResults = [];

    // Build search index from page content
    function buildSearchIndex() {
        searchIndex = [];

        // Index all topic panels
        document.querySelectorAll('.topic-panel').forEach(panel => {
            const id = panel.id;
            const title = panel.querySelector('h2')?.textContent?.trim() || id;

            // Get all text content
            const headings = Array.from(panel.querySelectorAll('h2, h3, h4')).map(h => h.textContent.trim());
            const paragraphs = Array.from(panel.querySelectorAll('p')).map(p => p.textContent.trim()).slice(0, 5);
            const codeBlocks = Array.from(panel.querySelectorAll('pre code')).map(c => c.textContent.trim()).slice(0, 3);
            const listItems = Array.from(panel.querySelectorAll('li')).map(li => li.textContent.trim()).slice(0, 10);

            // Determine category
            let category = 'Topic';
            if (id.includes('topic')) category = 'Module';
            if (id === 'home') category = 'Home';
            if (id === 'glossary' || id === 'references') category = 'Resource';
            if (id.includes('geo') || id.includes('gov')) category = 'Advanced';
            if (id.includes('grammy') || id.includes('kendrick')) category = 'Case Study';

            // Add main topic entry
            searchIndex.push({
                id: id,
                title: title,
                category: category,
                content: [...headings, ...paragraphs].join(' '),
                type: 'topic'
            });

            // Add code blocks as separate entries
            codeBlocks.forEach((code, i) => {
                if (code.length > 20) {
                    searchIndex.push({
                        id: id,
                        title: `Code Example in ${title}`,
                        category: 'Code',
                        content: code.substring(0, 500),
                        type: 'code'
                    });
                }
            });
        });

        // Index navigation links for quick access
        document.querySelectorAll('.nav-link').forEach(link => {
            const topic = link.dataset.topic;
            const text = link.textContent.trim();
            if (topic && !searchIndex.find(s => s.id === topic && s.type === 'nav')) {
                searchIndex.push({
                    id: topic,
                    title: text,
                    category: 'Quick Nav',
                    content: text,
                    type: 'nav'
                });
            }
        });

        console.log(`[Search] Indexed ${searchIndex.length} items`);
    }

    // Search function
    function search(query) {
        if (!query || query.length < 2) {
            return [];
        }

        const terms = query.toLowerCase().split(/\s+/).filter(t => t.length > 1);
        const results = [];

        searchIndex.forEach(item => {
            const searchText = `${item.title} ${item.content}`.toLowerCase();
            let score = 0;
            let matchedTerms = [];

            terms.forEach(term => {
                if (searchText.includes(term)) {
                    score += 1;
                    matchedTerms.push(term);
                    // Boost for title matches
                    if (item.title.toLowerCase().includes(term)) {
                        score += 2;
                    }
                    // Boost for exact word match
                    if (searchText.match(new RegExp(`\\b${term}\\b`))) {
                        score += 1;
                    }
                }
            });

            if (score > 0) {
                results.push({
                    ...item,
                    score,
                    matchedTerms
                });
            }
        });

        // Sort by score (descending) and remove duplicates by id
        const seen = new Set();
        return results
            .sort((a, b) => b.score - a.score)
            .filter(item => {
                const key = `${item.id}-${item.type}`;
                if (seen.has(key)) return false;
                seen.add(key);
                return true;
            })
            .slice(0, 15);
    }

    // Highlight matching terms in text
    function highlightTerms(text, terms) {
        if (!text || !terms.length) return text;
        let highlighted = text;
        terms.forEach(term => {
            const regex = new RegExp(`(${term})`, 'gi');
            highlighted = highlighted.replace(regex, '<mark>$1</mark>');
        });
        return highlighted;
    }

    // Get snippet around matched term
    function getSnippet(content, terms, maxLength = 150) {
        if (!content) return '';
        const lowerContent = content.toLowerCase();

        // Find first matching term position
        let startPos = 0;
        for (const term of terms) {
            const pos = lowerContent.indexOf(term);
            if (pos !== -1) {
                startPos = Math.max(0, pos - 30);
                break;
            }
        }

        let snippet = content.substring(startPos, startPos + maxLength);
        if (startPos > 0) snippet = '...' + snippet;
        if (startPos + maxLength < content.length) snippet += '...';

        return highlightTerms(snippet, terms);
    }

    // Render search results
    function renderResults(results) {
        currentResults = results;
        selectedIndex = results.length > 0 ? 0 : -1;

        if (results.length === 0) {
            const query = input.value.trim();
            if (query.length >= 2) {
                resultsContainer.innerHTML = `
                    <div class="global-search-empty">
                        <svg class="global-search-empty-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M12 2a10 10 0 110 20 10 10 0 010-20z"></path>
                        </svg>
                        <p>No results found for "<strong>${query}</strong>"</p>
                        <p style="font-size: 0.8rem; margin-top: 0.5rem;">Try different keywords or check spelling</p>
                    </div>
                `;
            } else {
                resultsContainer.innerHTML = `
                    <div class="global-search-empty">
                        <svg class="global-search-empty-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                        </svg>
                        <p>Start typing to search across all topics, code examples, and concepts...</p>
                    </div>
                `;
            }
            countDisplay.textContent = '';
            return;
        }

        countDisplay.textContent = `${results.length} result${results.length !== 1 ? 's' : ''}`;

        const icons = {
            topic: '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg>',
            code: '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"></path></svg>',
            nav: '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 9l3 3m0 0l-3 3m3-3H8m13 0a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>'
        };

        resultsContainer.innerHTML = results.map((result, index) => `
            <div class="global-search-result ${index === 0 ? 'selected' : ''}" data-index="${index}" data-topic="${result.id}">
                <div class="global-search-result-icon">
                    ${icons[result.type] || icons.topic}
                </div>
                <div class="global-search-result-content">
                    <div class="global-search-result-title">
                        ${highlightTerms(result.title, result.matchedTerms)}
                        <span class="global-search-result-badge">${result.category}</span>
                    </div>
                    <div class="global-search-result-snippet">
                        ${getSnippet(result.content, result.matchedTerms)}
                    </div>
                </div>
            </div>
        `).join('');

        // Add click handlers
        resultsContainer.querySelectorAll('.global-search-result').forEach(el => {
            el.addEventListener('click', () => selectResult(parseInt(el.dataset.index)));
        });
    }

    // Select and navigate to result
    function selectResult(index) {
        if (index < 0 || index >= currentResults.length) return;

        const result = currentResults[index];
        closeSearch();

        // Navigate to topic
        if (typeof switchTopic === 'function') {
            switchTopic(result.id);
        }
    }

    // Update visual selection
    function updateSelection() {
        resultsContainer.querySelectorAll('.global-search-result').forEach((el, i) => {
            el.classList.toggle('selected', i === selectedIndex);
            if (i === selectedIndex) {
                el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
            }
        });
    }

    // Open search modal
    function openSearch() {
        overlay.classList.add('active');
        input.value = '';
        input.focus();
        document.body.style.overflow = 'hidden';
        renderResults([]);
    }

    // Close search modal
    function closeSearch() {
        overlay.classList.remove('active');
        document.body.style.overflow = '';
        input.value = '';
    }

    // Debounce function
    function debounce(func, wait) {
        let timeout;
        return function (...args) {
            clearTimeout(timeout);
            timeout = setTimeout(() => func.apply(this, args), wait);
        };
    }

    // Event Listeners
    input.addEventListener('input', debounce((e) => {
        const results = search(e.target.value);
        renderResults(results);
    }, 150));

    input.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (selectedIndex < currentResults.length - 1) {
                selectedIndex++;
                updateSelection();
            }
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (selectedIndex > 0) {
                selectedIndex--;
                updateSelection();
            }
        } else if (e.key === 'Enter') {
            e.preventDefault();
            selectResult(selectedIndex);
        } else if (e.key === 'Escape') {
            closeSearch();
        }
    });

    closeBtn.addEventListener('click', closeSearch);

    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closeSearch();
    });

    // Keyboard shortcut: Cmd/Ctrl + K or "/" when not editing text
    document.addEventListener('keydown', (e) => {
        const tag = document.activeElement?.tagName;
        const editing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
        if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
            e.preventDefault();
            if (overlay.classList.contains('active')) {
                closeSearch();
            } else {
                openSearch();
            }
        } else if (e.key === '/' && !editing && !overlay.classList.contains('active')) {
            e.preventDefault();
            openSearch();
        }
        // Also close on Escape
        if (e.key === 'Escape' && overlay.classList.contains('active')) {
            closeSearch();
        }
    });

    // Make sidebar search box open global search
    const sidebarSearch = document.getElementById('topic-search');
    if (sidebarSearch) {
        sidebarSearch.addEventListener('focus', (e) => {
            e.target.blur();
            openSearch();
        });
    }

    // Build index on load
    setTimeout(buildSearchIndex, 500);

    // Expose openSearch globally for buttons
    window.openGlobalSearch = openSearch;

    console.log('[Search] Global search initialized');
})();
