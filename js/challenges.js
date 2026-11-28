/**
 * Interactive Auto-Checked Challenges for Topics A-I and Topics 1-10
 * Attaches an editable Python workspace + "Check Solution" + "Hint" to each .challenge-box.
 */
(function () {
    const CHALLENGES = {
        topicA: {
            starter: `# Print "Python is awesome!" using print()\n`,
            hint: `Use print("Python is awesome!")`,
            test: `assert "Python is awesome!" in __stdout__, 'Expected "Python is awesome!" in output.'`
        },
        topicB: {
            starter: `c = 5 + 7j\n# Print the imaginary part of c\n`,
            hint: `Complex numbers have a .imag attribute: print(c.imag)`,
            test: `assert 'c' in dir() and c == 5 + 7j, "Keep c = 5 + 7j."\nassert "7.0" in __stdout__ or "7" in __stdout__, "Expected imaginary part 7.0 in output."`
        },
        topicC: {
            starter: `word = "Analysis"\n# Print the last 3 characters using negative indexing\n`,
            hint: `Use slicing with a negative start index: print(word[-3:])`,
            test: `assert "sis" in __stdout__, 'Expected "sis" (last 3 characters of "Analysis") in output.'`
        },
        topicD: {
            starter: `nums = (10, 20, 30)\n# Try changing nums[0] inside a try/except block and print the error\ntry:\n    pass  # replace with nums[0] = 99\nexcept TypeError as e:\n    print("Caught:", e)\n`,
            hint: `Replace pass with nums[0] = 99 to observe the TypeError on tuple mutation.`,
            test: `assert "Caught:" in __stdout__ and "does not support item assignment" in __stdout__, "Try assigning nums[0] = 99 inside the try block to catch the TypeError."`
        },
        topicE: {
            starter: `items = [1, 2, 2, 3, 3, 3]\n# Create a set from items and print it\nunique_items = None\nprint(unique_items)\n`,
            hint: `Use set(items) to remove duplicates.`,
            test: `assert isinstance(unique_items, set) and unique_items == {1, 2, 3}, "unique_items should be {1, 2, 3}."`
        },
        topicF: {
            starter: `# Create a bytearray of size 5 filled with zeros and print it\nba = None\nprint(ba)\n`,
            hint: `Use bytearray(5)`,
            test: `assert isinstance(ba, bytearray) and len(ba) == 5 and all(b == 0 for b in ba), "ba should be a bytearray of 5 zeros."`
        },
        topicG: {
            starter: `# Write a loop that prints "Hello" 3 times\n`,
            hint: `Use: for _ in range(3): print("Hello")`,
            test: `count = __stdout__.count("Hello")\nassert count == 3, f'Expected "Hello" printed 3 times, got {count}.'`
        },
        topicH: {
            starter: `# Write a function add(a, b) that returns a + b\ndef add(a, b):\n    pass\n\nprint(add(3, 4))\n`,
            hint: `Inside add(a, b), write: return a + b`,
            test: `assert callable(add), "Define a function named add."\nassert add(2, 5) == 7 and add(-1, 1) == 0, "add(a, b) should return a + b."`
        },
        topic1: {
            starter: `import pandas as pd\n\n# Create a CSV string/file my_data.csv and read it back into df\ncsv_content = "Date,Price\\n2023-01-01,500\\n"\nwith open("my_data.csv", "w") as f:\n    f.write(csv_content)\n\ndf = pd.read_csv("my_data.csv")\nprint(df)\n`,
            hint: `Run the starter or customize the CSV rows, keeping columns Date and Price.`,
            test: `assert list(df.columns) == ["Date", "Price"], "Columns should be Date and Price."\nassert len(df) >= 1, "DataFrame should have at least 1 row."`
        },
        topic2: {
            starter: `import numpy as np\n\na = np.array([10, 20, 30])\nb = np.array([1, 2, 3])\n# Compute element-wise sum and product\ntotal = None\nproduct = None\nprint(total, product)\n`,
            hint: `Use a + b and a * b.`,
            test: `assert np.array_equal(total, np.array([11, 22, 33])), "total should be [11, 22, 33]."\nassert np.array_equal(product, np.array([10, 40, 90])), "product should be [10, 40, 90]."`
        },
        topic3: {
            starter: `import numpy as np\n\narr = np.array([10, 20, 30, 40, 50, 60])\n# Slice elements from index 1 to 4 (20, 30, 40)\nsub = None\nprint(sub)\n`,
            hint: `Use arr[1:4]`,
            test: `assert np.array_equal(sub, np.array([20, 30, 40])), "sub should be [20, 30, 40]."`
        },
        topic3b: {
            starter: `import numpy as np\n\ndata = np.array([10, 12, 11, 13, 12, 100])\n# Detect outliers where value > mean + 2 * std\nmean = np.mean(data)\nstd = np.std(data)\noutliers = None\nprint("Outliers:", outliers)\n`,
            hint: `Use boolean indexing: data[data > mean + 2 * std]`,
            test: `assert np.array_equal(outliers, np.array([100])), "outliers should contain [100]."`
        },
        topic4: {
            starter: `import numpy as np\n\narr = np.zeros((3, 4), dtype=np.float64)\n# Print shape and nbytes\nprint(arr.shape, arr.nbytes)\n`,
            hint: `arr.shape is (3, 4) and arr.nbytes is 96.`,
            test: `assert arr.shape == (3, 4) and arr.nbytes == 96, "Expected shape (3, 4) and 96 bytes."`
        },
        topic5: {
            starter: `import pandas as pd\n\ndf = pd.DataFrame({\n    "Company": ["Alpha", "Beta", "Gamma"],\n    "Valuation_B": [10, 25, 5]\n})\n# Add Valuation_INR = Valuation_B * 83\ndf["Valuation_INR"] = None\nprint(df.head())\n`,
            hint: `Set df["Valuation_INR"] = df["Valuation_B"] * 83`,
            test: `assert "Valuation_INR" in df.columns, "Add column Valuation_INR."\nassert list(df["Valuation_INR"]) == [830, 2075, 415], "Valuation_INR should be Valuation_B * 83."`
        },
        topic6: {
            starter: `import pandas as pd\n\ndf = pd.DataFrame({\n    "State": ["Punjab", "Punjab", "Maharashtra", "Maharashtra"],\n    "Crop": ["Wheat", "Rice", "Sugarcane", "Wheat"],\n    "Yield": [40, 35, 80, 25]\n})\n# Group by State and sum Yield\nstate_yield = None\nprint(state_yield)\n`,
            hint: `Use df.groupby("State")["Yield"].sum()`,
            test: `assert state_yield["Punjab"] == 75 and state_yield["Maharashtra"] == 105, "Expected Punjab=75, Maharashtra=105."`
        },
        topic7: {
            starter: `import pandas as pd\n\ndf = pd.DataFrame({\n    "District": ["North", "North", "South", "South"],\n    "Income": [30000, 50000, 40000, 80000]\n})\n# Aggregate Income using 'mean' and 'std'\nstats = None\nprint(stats)\n`,
            hint: `Use df.groupby("District")["Income"].agg(["mean", "std"])`,
            test: `assert "std" in stats.columns and "mean" in stats.columns, "stats should have mean and std columns."`
        },
        merging: {
            starter: `import pandas as pd\n\nleft = pd.DataFrame({"Country": ["IN", "US"], "GDP": [3.7, 27.3]})\nright = pd.DataFrame({"Country": ["IN", "JP"], "Pop": [1428, 123]})\n# Perform an outer merge on "Country"\nmerged = None\nprint(merged)\n`,
            hint: `Use pd.merge(left, right, on="Country", how="outer")`,
            test: `assert len(merged) == 3, "Outer merge should produce 3 rows (IN, US, JP)."`
        },
        topic8: {
            starter: `import pandas as pd\n\ndf = pd.DataFrame({"City": ["A", "B", "C"], "AQI": [120, -15, 85]})\n# Filter out rows where AQI < 0\nclean_df = None\nprint(clean_df)\n`,
            hint: `Use df[df["AQI"] >= 0]`,
            test: `assert len(clean_df) == 2 and (clean_df["AQI"] >= 0).all(), "clean_df should only contain non-negative AQI rows."`
        },
        topic9: {
            starter: `import pandas as pd\n\ns = pd.Series([10, 20, 30, 40, 50])\n# Compute 2-period rolling mean\nrolling_avg = None\nprint(rolling_avg)\n`,
            hint: `Use s.rolling(window=2).mean()`,
            test: `assert round(float(rolling_avg.iloc[-1]), 2) == 45.0, "Last 2-period rolling mean of [40, 50] should be 45.0."`
        },
        topic10: {
            starter: `import pandas as pd\n\ndf = pd.DataFrame({\n    "Sector": ["Tech", "Tech", "Finance"],\n    "Region": ["US", "EU", "US"],\n    "Revenue": [100, 80, 90]\n})\n# Filter Sector == 'Tech' and create a pivot table of Revenue by Region\ntech_df = df[df["Sector"] == "Tech"]\npivot = None\nprint(pivot)\n`,
            hint: `Use tech_df.pivot_table(index="Region", values="Revenue", aggfunc="sum")`,
            test: `assert len(pivot) == 2 and float(pivot.loc["US"].iloc[0]) == 100.0, "Expected US=100, EU=80 in pivot."`
        }
    };

    function initChallenges() {
        Object.entries(CHALLENGES).forEach(([topicId, cfg]) => {
            const panel = document.getElementById(topicId);
            if (!panel) return;
            const box = panel.querySelector('.practice-box, .challenge-box');
            if (!box || box.dataset.challengeInit === 'true') return;
            box.dataset.challengeInit = 'true';

            const heading = box.querySelector('h5');
            const badge = document.createElement('span');
            badge.className = 'challenge-badge-solved hidden';
            badge.textContent = '✓ Solved';
            if (heading) heading.appendChild(badge);

            const workspace = document.createElement('div');
            workspace.className = 'challenge-workspace';

            const textarea = document.createElement('textarea');
            textarea.className = 'challenge-editor';
            textarea.value = cfg.starter;
            textarea.rows = Math.min(14, Math.max(4, cfg.starter.split('\n').length + 1));
            textarea.spellcheck = false;
            window.PyRunner?.attachTabSupport(textarea);

            const actions = document.createElement('div');
            actions.className = 'challenge-actions';

            const runBtn = document.createElement('button');
            runBtn.type = 'button';
            runBtn.className = 'py-btn py-btn-run';
            runBtn.textContent = '▶ Run';

            const checkBtn = document.createElement('button');
            checkBtn.type = 'button';
            checkBtn.className = 'py-btn py-btn-check';
            checkBtn.textContent = '✓ Check Solution';

            const hintBtn = document.createElement('button');
            hintBtn.type = 'button';
            hintBtn.className = 'py-btn py-btn-hint';
            hintBtn.textContent = '💡 Hint';

            const solutionBtn = document.createElement('button');
            solutionBtn.type = 'button';
            solutionBtn.className = 'py-btn py-btn-reset hidden';
            solutionBtn.textContent = '🔓 Show Solution';

            const resetBtn = document.createElement('button');
            resetBtn.type = 'button';
            resetBtn.className = 'py-btn py-btn-reset';
            resetBtn.textContent = '↺ Reset';

            actions.append(runBtn, checkBtn, hintBtn, solutionBtn, resetBtn);

            let failedAttempts = 0;

            const hintBox = document.createElement('div');
            hintBox.className = 'challenge-hint-box hidden';
            hintBox.textContent = cfg.hint;

            const outputEl = document.createElement('div');
            outputEl.className = 'py-output-panel hidden';

            workspace.append(textarea, actions, hintBox, outputEl);
            box.appendChild(workspace);

            // Restore solved badge if already solved
            if (window.ProgressTracker?.isChallengeSolved(topicId)) {
                badge.classList.remove('hidden');
            }

            hintBtn.addEventListener('click', () => {
                hintBox.classList.toggle('hidden');
            });

            solutionBtn.addEventListener('click', () => {
                hintBox.classList.remove('hidden');
                hintBox.textContent = `Reference Hint/Answer: ${cfg.hint}`;
            });

            resetBtn.addEventListener('click', () => {
                textarea.value = cfg.starter;
                outputEl.classList.add('hidden');
            });

            function setStatus(msg) {
                outputEl.classList.remove('hidden', 'py-output-error', 'py-output-pass');
                outputEl.innerHTML = `<div class="py-output-status"><span class="py-spinner"></span>${window.PyRunner.escapeHtml(msg)}</div>`;
            }

            runBtn.addEventListener('click', async () => {
                runBtn.disabled = checkBtn.disabled = true;
                try {
                    const res = await window.PyRunner.runCode(textarea.value, { onStatus: setStatus });
                    outputEl.classList.remove('hidden', 'py-output-error', 'py-output-pass');
                    if (res.error) {
                        outputEl.classList.add('py-output-error');
                        outputEl.innerHTML = `<div class="py-output-label">Error</div><pre class="py-output-pre">${window.PyRunner.escapeHtml(res.error)}</pre>`;
                    } else {
                        const out = [res.stdout, res.stderr].filter(Boolean).join('\n').trim();
                        outputEl.innerHTML = `<div class="py-output-label">Output</div><pre class="py-output-pre">${window.PyRunner.escapeHtml(out || '(Executed — no output)')}</pre>`;
                    }
                } catch (err) {
                    outputEl.classList.remove('hidden');
                    outputEl.classList.add('py-output-error');
                    outputEl.innerHTML = `<div class="py-output-label">Error</div><pre class="py-output-pre">${window.PyRunner.escapeHtml(err.message || String(err))}</pre>`;
                } finally {
                    runBtn.disabled = checkBtn.disabled = false;
                }
            });

            checkBtn.addEventListener('click', async () => {
                runBtn.disabled = checkBtn.disabled = true;
                try {
                    const res = await window.PyRunner.runWithTests(textarea.value, cfg.test, { onStatus: setStatus });
                    outputEl.classList.remove('hidden', 'py-output-error', 'py-output-pass');
                    if (res.passed) {
                        outputEl.classList.add('py-output-pass');
                        const out = res.stdout.trim();
                        let passHtml = '';
                        if (res.dfHtml) {
                            passHtml += `<div class="py-output-label">DataFrame Preview</div><div class="py-df-scroll">${res.dfHtml}</div>`;
                        }
                        passHtml += `<div class="py-output-label">✓ Challenge Passed!</div><pre class="py-output-pre">${window.PyRunner.escapeHtml(out || 'All checks passed!')}</pre>`;
                        outputEl.innerHTML = passHtml;
                        badge.classList.remove('hidden');
                        const streak = window.ProgressTracker?.markChallengeSolved(topicId) || 1;
                        if (window.showDeviceToast) window.showDeviceToast(`🔥 Challenge Solved! Streak: ${streak}`);
                        if (window.launchConfettiBurst) window.launchConfettiBurst();
                    } else {
                        failedAttempts += 1;
                        if (failedAttempts >= 2) solutionBtn.classList.remove('hidden');
                        outputEl.classList.add('py-output-error');
                        const msg = res.error || res.testError;
                        outputEl.innerHTML = `<div class="py-output-label">✗ Not Quite (Attempt ${failedAttempts})</div><pre class="py-output-pre">${window.PyRunner.escapeHtml(msg)}</pre>`;
                    }
                } catch (err) {
                    outputEl.classList.remove('hidden');
                    outputEl.classList.add('py-output-error');
                    outputEl.innerHTML = `<div class="py-output-label">Error</div><pre class="py-output-pre">${window.PyRunner.escapeHtml(err.message || String(err))}</pre>`;
                } finally {
                    runBtn.disabled = checkBtn.disabled = false;
                }
            });
        });
    }

    window.ChallengeIds = Object.keys(CHALLENGES);
    document.addEventListener('DOMContentLoaded', initChallenges);
})();
