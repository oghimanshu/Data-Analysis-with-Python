/**
 * Pyodide In-Browser Python Runner, Syntax Highlighter & DataFrame Table Renderer
 * Lazy-loads Pyodide on first "Run" click; auto-loads numpy/pandas/scipy as needed.
 */
(function () {
    const PYODIDE_CDN = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js';
    let pyodideInstance = null;
    let pyodideLoadingPromise = null;
    const loadedPackages = new Set();

    function loadScript(src) {
        return new Promise((resolve, reject) => {
            if (document.querySelector(`script[src="${src}"]`)) {
                resolve();
                return;
            }
            const s = document.createElement('script');
            s.src = src;
            s.onload = resolve;
            s.onerror = () => reject(new Error(`Failed to load ${src}`));
            document.head.appendChild(s);
        });
    }

    async function getPyodide(onStatus) {
        if (pyodideInstance) return pyodideInstance;
        if (pyodideLoadingPromise) return pyodideLoadingPromise;

        pyodideLoadingPromise = (async () => {
            onStatus?.('Loading Python runtime (first run only)...');
            await loadScript(PYODIDE_CDN);
            onStatus?.('Initializing WebAssembly Python...');
            pyodideInstance = await window.loadPyodide();
            return pyodideInstance;
        })();

        try {
            return await pyodideLoadingPromise;
        } catch (err) {
            pyodideLoadingPromise = null;
            throw err;
        }
    }

    function detectPackages(code) {
        const pkgs = [];
        if (/\bnumpy\b|\bnp\b/.test(code)) pkgs.push('numpy');
        if (/\bpandas\b|\bpd\b/.test(code)) pkgs.push('pandas');
        if (/\bscipy\b/.test(code)) pkgs.push('scipy');
        return pkgs.filter(p => !loadedPackages.has(p));
    }

    async function ensurePackages(pyodide, code, onStatus) {
        const needed = detectPackages(code);
        if (!needed.length) return;
        onStatus?.(`Loading packages: ${needed.join(', ')}...`);
        await pyodide.loadPackage(needed);
        needed.forEach(p => loadedPackages.add(p));
    }

    async function runCode(code, { onStatus } = {}) {
        const pyodide = await getPyodide(onStatus);
        await ensurePackages(pyodide, code, onStatus);
        onStatus?.('Running...');

        pyodide.globals.set('__user_code__', code);
        const wrapper = `
import sys, io, traceback
_out = io.StringIO()
_err = io.StringIO()
_old_out, _old_err = sys.stdout, sys.stderr
sys.stdout, sys.stderr = _out, _err
_exec_error = None
_df_html = None
_ns = {}
try:
    exec(__user_code__, _ns)
    # Render last DataFrame in namespace as HTML table if pandas is loaded
    if 'pandas' in sys.modules:
        import pandas as _pd
        _dfs = [v for k, v in _ns.items() if not k.startswith('_') and isinstance(v, _pd.DataFrame)]
        if _dfs:
            _df_html = _dfs[-1].head(15).to_html(classes='py-df-table', border=0)
except Exception:
    _exec_error = traceback.format_exc()
finally:
    sys.stdout, sys.stderr = _old_out, _old_err
(_out.getvalue(), _err.getvalue(), _exec_error, _df_html)
`;
        const res = await pyodide.runPythonAsync(wrapper);
        const [stdout, stderr, execError, dfHtml] = res.toJs();
        res.destroy?.();
        return {
            stdout: stdout || '',
            stderr: stderr || '',
            error: execError || null,
            dfHtml: dfHtml || null
        };
    }

    async function runWithTests(userCode, testCode, { onStatus } = {}) {
        const combined = `${userCode}\n\n# --- Auto-Check Tests ---\n${testCode}`;
        const pyodide = await getPyodide(onStatus);
        await ensurePackages(pyodide, combined, onStatus);
        onStatus?.('Checking solution...');

        pyodide.globals.set('__user_code__', userCode);
        pyodide.globals.set('__test_code__', testCode);

        const wrapper = `
import sys, io, traceback
_out = io.StringIO()
_err = io.StringIO()
_old_out, _old_err = sys.stdout, sys.stderr
sys.stdout, sys.stderr = _out, _err
_exec_error = None
_test_error = None
_df_html = None
_ns = {}
try:
    exec(__user_code__, _ns)
except Exception:
    _exec_error = traceback.format_exc()

if _exec_error is None:
    try:
        _ns['__stdout__'] = _out.getvalue()
        exec(__test_code__, _ns)
        if 'pandas' in sys.modules:
            import pandas as _pd
            _dfs = [v for k, v in _ns.items() if not k.startswith('_') and isinstance(v, _pd.DataFrame)]
            if _dfs:
                _df_html = _dfs[-1].head(15).to_html(classes='py-df-table', border=0)
    except AssertionError as ae:
        _test_error = str(ae) or "Assertion failed — check your output or variable values."
    except Exception:
        _test_error = traceback.format_exc()

sys.stdout, sys.stderr = _old_out, _old_err
(_out.getvalue(), _err.getvalue(), _exec_error, _test_error, _df_html)
`;
        const res = await pyodide.runPythonAsync(wrapper);
        const [stdout, stderr, execError, testError, dfHtml] = res.toJs();
        res.destroy?.();
        return {
            stdout: stdout || '',
            stderr: stderr || '',
            error: execError || null,
            testError: testError || null,
            dfHtml: dfHtml || null,
            passed: !execError && !testError
        };
    }

    function isRunnablePythonBlock(pre) {
        if (pre.dataset.noRun === 'true') return false;
        if (pre.classList.contains('font-mono') && pre.classList.contains('text-[10px]')) return false;
        if (pre.closest('#home')) return false;

        const codeEl = pre.querySelector('code');
        const text = (codeEl ? codeEl.textContent : pre.textContent).trim();
        if (!text || text.length < 4) return false;
        if (/^(pip |python |npm |git |\$ |\{|\[|<|curl )/.test(text)) return false;
        if (!/[=()\[\]:'"]|import |def |for |print/.test(text)) return false;
        return true;
    }

    function createOutputPanel(pre) {
        let wrapper = pre.parentElement;
        if (!wrapper.classList.contains('py-code-wrapper')) {
            wrapper = document.createElement('div');
            wrapper.className = 'py-code-wrapper';
            const chrome = document.createElement('div');
            chrome.className = 'py-code-chrome';
            chrome.innerHTML = `<div class="py-chrome-dots"><span></span><span></span><span></span></div><span class="py-chrome-lang">Python 3</span>`;
            pre.parentNode.insertBefore(wrapper, pre);
            wrapper.appendChild(chrome);
            wrapper.appendChild(pre);
        }

        let outputEl = wrapper.querySelector('.py-output-panel');
        if (!outputEl) {
            outputEl = document.createElement('div');
            outputEl.className = 'py-output-panel hidden';
            wrapper.appendChild(outputEl);
        }
        return { wrapper, outputEl };
    }

    function escapeHtml(str) {
        return str.replace(/[&<>"']/g, c => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
        }[c]));
    }

    function renderOutput(outputEl, { stdout, stderr, error, dfHtml }, statusText) {
        outputEl.classList.remove('hidden', 'py-output-error');
        if (statusText) {
            outputEl.innerHTML = `<div class="py-output-status"><span class="py-spinner"></span>${escapeHtml(statusText)}</div>`;
            return;
        }
        if (error) {
            outputEl.classList.add('py-output-error');
            outputEl.innerHTML = `<div class="py-output-label">Error</div><pre class="py-output-pre">${escapeHtml(error)}</pre>`;
            return;
        }
        const combined = [stdout, stderr].filter(Boolean).join('\n').trim();
        let html = '';
        if (dfHtml) {
            html += `<div class="py-output-label">DataFrame Preview</div><div class="py-df-scroll">${dfHtml}</div>`;
        }
        if (combined || !dfHtml) {
            html += `<div class="py-output-label">Output</div><pre class="py-output-pre">${escapeHtml(combined || '(Executed successfully — no output)')}</pre>`;
        }
        outputEl.innerHTML = html;
    }

    function attachTabSupport(textarea) {
        textarea.addEventListener('keydown', (e) => {
            if (e.key === 'Tab') {
                e.preventDefault();
                const start = textarea.selectionStart;
                const end = textarea.selectionEnd;
                textarea.value = textarea.value.substring(0, start) + '    ' + textarea.value.substring(end);
                textarea.selectionStart = textarea.selectionEnd = start + 4;
            }
        });
    }

    function applySyntaxHighlighting() {
        if (window.Prism && typeof window.Prism.highlightAll === 'function') {
            window.Prism.highlightAll();
        }
    }

    function initInlineRunners() {
        const preBlocks = document.querySelectorAll('.topic-panel pre');
        preBlocks.forEach(pre => {
            if (pre.dataset.pyEnhanced === 'true' || !isRunnablePythonBlock(pre)) return;
            pre.dataset.pyEnhanced = 'true';

            const codeEl = pre.querySelector('code');
            if (codeEl && !codeEl.className.includes('language-')) {
                codeEl.classList.add('language-python');
            }
            const originalCode = (codeEl ? codeEl.textContent : pre.textContent).trim();
            const { outputEl } = createOutputPanel(pre);

            const toolbar = document.createElement('div');
            toolbar.className = 'py-inline-toolbar';

            const runBtn = document.createElement('button');
            runBtn.type = 'button';
            runBtn.className = 'py-btn py-btn-run';
            runBtn.innerHTML = '▶ Run';

            const editBtn = document.createElement('button');
            editBtn.type = 'button';
            editBtn.className = 'py-btn py-btn-edit';
            editBtn.innerHTML = '✎ Edit';

            const resetBtn = document.createElement('button');
            resetBtn.type = 'button';
            resetBtn.className = 'py-btn py-btn-reset hidden';
            resetBtn.innerHTML = '↺ Reset';

            toolbar.append(runBtn, editBtn, resetBtn);
            pre.appendChild(toolbar);

            let textarea = null;

            function getCurrentCode() {
                return textarea ? textarea.value : originalCode;
            }

            editBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                if (!textarea) {
                    textarea = document.createElement('textarea');
                    textarea.className = 'py-inline-editor';
                    textarea.value = originalCode;
                    textarea.rows = Math.min(18, Math.max(3, originalCode.split('\n').length + 1));
                    textarea.spellcheck = false;
                    attachTabSupport(textarea);
                    textarea.addEventListener('keydown', (ev) => {
                        if ((ev.ctrlKey || ev.metaKey) && ev.key === 'Enter') {
                            ev.preventDefault();
                            runBtn.click();
                        }
                    });
                    if (codeEl) codeEl.classList.add('hidden');
                    pre.appendChild(textarea);
                    editBtn.textContent = 'View';
                    resetBtn.classList.remove('hidden');
                    textarea.focus();
                } else {
                    const isHidden = textarea.classList.toggle('hidden');
                    if (codeEl) codeEl.classList.toggle('hidden', !isHidden);
                    editBtn.textContent = isHidden ? '✎ Edit' : 'View';
                }
            });

            resetBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                if (textarea) textarea.value = originalCode;
                outputEl.classList.add('hidden');
            });

            runBtn.addEventListener('click', async (e) => {
                e.preventDefault();
                e.stopPropagation();
                runBtn.disabled = true;
                const prevText = runBtn.innerHTML;
                runBtn.innerHTML = '⏳ Running';
                try {
                    const result = await runCode(getCurrentCode(), {
                        onStatus: (msg) => renderOutput(outputEl, {}, msg)
                    });
                    renderOutput(outputEl, result);
                } catch (err) {
                    renderOutput(outputEl, { error: err.message || String(err) });
                } finally {
                    runBtn.disabled = false;
                    runBtn.innerHTML = prevText;
                }
            });
        });

        // Highlight after Prism deferred script loads
        setTimeout(applySyntaxHighlighting, 150);
        window.addEventListener('load', applySyntaxHighlighting, { once: true });
    }

    window.PyRunner = {
        runCode,
        runWithTests,
        escapeHtml,
        attachTabSupport,
        renderOutput
    };

    document.addEventListener('DOMContentLoaded', initInlineRunners);
})();
