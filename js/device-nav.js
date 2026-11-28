/**
 * Universal Cross-Device Input & Navigation
 * Supports Keyboard-only, Smart TV D-Pad remotes, and Arcade/Gamepad sticks.
 */
(function () {
    const FOCUSABLE_SELECTOR = [
        'a[href]:not([disabled])',
        'button:not([disabled])',
        'input:not([disabled])',
        'textarea:not([disabled])',
        'select:not([disabled])',
        'summary',
        '[tabindex]:not([tabindex="-1"])'
    ].join(', ');

    function isVisible(el) {
        if (!el || el.offsetParent === null && getComputedStyle(el).position !== 'fixed') return false;
        const rect = el.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0 && !el.closest('.hidden');
    }

    function getVisibleFocusables() {
        return Array.from(document.querySelectorAll(FOCUSABLE_SELECTOR)).filter(isVisible);
    }

    function moveFocus(step) {
        const items = getVisibleFocusables();
        if (!items.length) return;
        const active = document.activeElement;
        let idx = items.indexOf(active);
        if (idx === -1) {
            idx = step > 0 ? 0 : items.length - 1;
        } else {
            idx = (idx + step + items.length) % items.length;
        }
        const target = items[idx];
        target.focus({ preventScroll: true });
        target.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
    }

    function isEditingText() {
        const el = document.activeElement;
        if (!el) return false;
        const tag = el.tagName;
        return tag === 'TEXTAREA' || tag === 'INPUT' || tag === 'SELECT' || el.isContentEditable;
    }

    function handleEscape() {
        const searchOverlay = document.getElementById('global-search-overlay');
        if (searchOverlay && !searchOverlay.classList.contains('hidden')) {
            document.getElementById('global-search-close')?.click();
            return;
        }
        const sidebar = document.getElementById('sidebar');
        if (sidebar && sidebar.getAttribute('data-mobile-open') === 'true' && typeof window.toggleSidebarV2 === 'function') {
            window.toggleSidebarV2();
            return;
        }
        if (isEditingText()) {
            document.activeElement.blur();
        }
    }

    // Keyboard & TV Remote D-Pad support
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            handleEscape();
            return;
        }

        if (isEditingText()) return;

        if (e.key === 'ArrowDown') {
            e.preventDefault();
            moveFocus(1);
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            moveFocus(-1);
        } else if (e.altKey && e.key === 'ArrowRight' || e.key === ']') {
            document.getElementById('prog-next')?.click();
        } else if (e.altKey && e.key === 'ArrowLeft' || e.key === '[') {
            document.getElementById('prog-prev')?.click();
        }
    });

    // Gamepad / Arcade Stick API support (only polls while connected)
    let rafId = null;
    let lastMoveTime = 0;
    let prevButtons = {};

    function showDeviceToast(msg) {
        const existing = document.querySelector('.device-toast');
        if (existing) existing.remove();
        const t = document.createElement('div');
        t.className = 'device-toast';
        t.textContent = msg;
        document.body.appendChild(t);
        setTimeout(() => t.remove(), 3000);
    }
    window.showDeviceToast = showDeviceToast;

    function pollGamepads(now) {
        const pads = navigator.getGamepads ? Array.from(navigator.getGamepads()).filter(Boolean) : [];
        if (!pads.length) {
            rafId = null;
            return;
        }

        const pad = pads[0];
        const axesY = pad.axes[1] || 0;
        const axesX = pad.axes[0] || 0;
        const dUp = pad.buttons[12]?.pressed || axesY < -0.55;
        const dDown = pad.buttons[13]?.pressed || axesY > 0.55;
        const dLeft = pad.buttons[14]?.pressed || axesX < -0.55;
        const dRight = pad.buttons[15]?.pressed || axesX > 0.55;

        if (now - lastMoveTime > 220) {
            if (dDown || dRight) {
                moveFocus(1);
                lastMoveTime = now;
            } else if (dUp || dLeft) {
                moveFocus(-1);
                lastMoveTime = now;
            }
        }

        const aBtn = !!pad.buttons[0]?.pressed;
        const bBtn = !!pad.buttons[1]?.pressed;
        const lbBtn = !!pad.buttons[4]?.pressed;
        const rbBtn = !!pad.buttons[5]?.pressed;

        if (aBtn && !prevButtons.a) {
            const el = document.activeElement;
            if (el && el !== document.body) el.click();
        }
        if (bBtn && !prevButtons.b) {
            handleEscape();
        }
        if (lbBtn && !prevButtons.lb) {
            document.getElementById('prog-prev')?.click();
        }
        if (rbBtn && !prevButtons.rb) {
            document.getElementById('prog-next')?.click();
        }

        prevButtons = { a: aBtn, b: bBtn, lb: lbBtn, rb: rbBtn };
        rafId = requestAnimationFrame(pollGamepads);
    }

    window.addEventListener('gamepadconnected', () => {
        showDeviceToast('🎮 Gamepad / Arcade Stick Connected (D-Pad: Navigate, A: Select, B: Back, LB/RB: Topic)');
        if (!rafId) rafId = requestAnimationFrame(pollGamepads);
    });
})();
