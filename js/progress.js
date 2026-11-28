/**
 * Persistent Learning Progress Tracker (localStorage)
 * Tracks completed topics and solved challenges; updates sidebar & progress pill.
 */
(function () {
    const STORAGE_KEY = 'pyds_progress_v1';
    const CURRICULUM_TOPICS = [
        'topicA', 'topicB', 'topicC', 'topicD', 'topicE', 'topicF', 'topicG', 'topicH', 'topicI',
        'topic1', 'topic2', 'topic3', 'topic3b', 'topic4', 'topic5', 'topic6', 'topic7', 'merging', 'topic8', 'topic9', 'topic10'
    ];

    function loadState() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return { completedTopics: [], solvedChallenges: [], streak: 0 };
            const parsed = JSON.parse(raw);
            return {
                completedTopics: Array.isArray(parsed.completedTopics) ? parsed.completedTopics : [],
                solvedChallenges: Array.isArray(parsed.solvedChallenges) ? parsed.solvedChallenges : [],
                streak: Number(parsed.streak) || 0
            };
        } catch {
            return { completedTopics: [], solvedChallenges: [], streak: 0 };
        }
    }

    function saveState(state) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch {
            // Ignore storage quota errors
        }
    }

    let state = loadState();

    function isTopicCompleted(id) {
        return state.completedTopics.includes(id);
    }

    function isChallengeSolved(id) {
        return state.solvedChallenges.includes(id);
    }

    function toggleTopicComplete(id) {
        if (isTopicCompleted(id)) {
            state.completedTopics = state.completedTopics.filter(t => t !== id);
        } else {
            state.completedTopics.push(id);
            window.launchConfettiBurst?.();
        }
        saveState(state);
        syncUI();
    }

    function markChallengeSolved(id) {
        if (!isChallengeSolved(id)) {
            state.solvedChallenges.push(id);
            state.streak = (state.streak || 0) + 1;
        }
        if (!isTopicCompleted(id) && CURRICULUM_TOPICS.includes(id)) {
            state.completedTopics.push(id);
        }
        saveState(state);
        syncUI();
        return state.streak;
    }

    function getStreak() {
        return state.streak || 0;
    }

    function syncUI() {
        // 1. Sidebar checkmarks
        document.querySelectorAll('#sidebar .nav-link').forEach(link => {
            const topic = link.dataset.topic;
            if (!topic) return;
            link.classList.toggle('is-completed', isTopicCompleted(topic));
        });

        // 2. Topic completion buttons
        CURRICULUM_TOPICS.forEach(id => {
            const btn = document.querySelector(`.topic-complete-btn[data-topic-complete="${id}"]`);
            if (!btn) return;
            const done = isTopicCompleted(id);
            btn.classList.toggle('is-completed', done);
            btn.textContent = done ? '✓ Topic Completed' : 'Mark Topic Complete';
        });

        // 3. Mastery badge inside #progress-pill
        const pill = document.getElementById('progress-pill');
        if (pill) {
            let badge = document.getElementById('progress-mastery-badge');
            if (!badge) {
                badge = document.createElement('span');
                badge.id = 'progress-mastery-badge';
                badge.className = 'progress-mastery-badge';
                const content = pill.querySelector('.progress-content');
                if (content) content.after(badge);
            }
            const doneCount = CURRICULUM_TOPICS.filter(isTopicCompleted).length;
            badge.textContent = `${doneCount}/${CURRICULUM_TOPICS.length} Done`;
        }

        // 4. Refresh Bento Dashboard if present
        window.UIRedesign?.renderBentoDashboard?.();
    }

    function injectTopicCompleteBars() {
        CURRICULUM_TOPICS.forEach(id => {
            const panel = document.getElementById(id);
            if (!panel || panel.querySelector('.topic-complete-bar')) return;

            const bar = document.createElement('div');
            bar.className = 'topic-complete-bar';

            const label = document.createElement('span');
            label.className = 'text-sm text-slate-500 dark:text-slate-400';
            label.textContent = 'Finished reading and practicing this module?';

            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'topic-complete-btn';
            btn.dataset.topicComplete = id;
            btn.addEventListener('click', () => toggleTopicComplete(id));

            bar.append(label, btn);
            panel.appendChild(bar);
        });
    }

    window.ProgressTracker = {
        isTopicCompleted,
        isChallengeSolved,
        toggleTopicComplete,
        markChallengeSolved,
        getStreak,
        syncUI
    };

    document.addEventListener('DOMContentLoaded', () => {
        injectTopicCompleteBars();
        syncUI();
    });
})();
