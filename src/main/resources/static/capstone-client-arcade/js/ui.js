// Shared UI helpers: icons, formatting, toasts, modals, confetti and motion effects.

import { IMAGE_BASE } from './config.js';

const ICONS = {
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    cart: '<circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2 3h3l2.6 12.4a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 2-1.6L22 7H6"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
    trash: '<path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>',
    star: '<path d="m12 2.5 2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5-4.8-4.6 6.6-.9z"/>',
    chevron: '<path d="m6 9 6 6 6-6"/>',
    package: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    arrow: '<path d="M5 12h14M13 5l7 7-7 7"/>',
    back: '<path d="M19 12H5M11 19l-7-7 7-7"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    sparkles: '<path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="m19 15 .9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9z"/>',
    gamepad: '<path d="M6 12h4M8 10v4"/><circle cx="15" cy="13" r=".8"/><circle cx="18" cy="11" r=".8"/><path d="M17.3 5H6.7a4 4 0 0 0-4 3.6L2 15a3 3 0 0 0 5.2 2L9 15h6l1.8 2A3 3 0 0 0 22 15l-.7-6.4a4 4 0 0 0-4-3.6z"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    truck: '<path d="M1 4h14v12H1zM15 9h4l3 3v4h-7"/><circle cx="5.5" cy="18.5" r="2"/><circle cx="18.5" cy="18.5" r="2"/>',
    pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
    refresh: '<path d="M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5M21 12a9 9 0 0 1-15 6.7L3 16M3 21v-5h5"/>',
    tag: '<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
    layers: '<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5M2 12l10 5 10-5"/>'
};

export function icon(name, cls = '') {
    return `<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONS[name] || ''}</svg>`;
}

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export function esc(value) {
    return String(value ?? '').replace(/[&<>"']/g, c => ESCAPES[c]);
}

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
export const money = value => currency.format(Number(value) || 0);
export const priceLabel = value => (Number(value) === 0 ? 'Free' : money(value));

export function formatDate(value, options = { month: 'short', day: 'numeric', year: 'numeric' }) {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString('en-US', options);
}

export function initials(text) {
    const parts = String(text || '?').trim().split(/\s+/).filter(Boolean);
    return ((parts[0]?.[0] || '?') + (parts[1]?.[0] || '')).toUpperCase();
}

export const imgSrc = name => IMAGE_BASE + encodeURIComponent(name || 'no-image.jpg');
const FALLBACK = `this.onerror=null;this.src='${IMAGE_BASE}no-image.jpg'`;
export function img(name, alt = '', attrs = 'loading="lazy"') {
    return `<img src="${imgSrc(name)}" alt="${esc(alt)}" onerror="${FALLBACK}" ${attrs}>`;
}

export function debounce(fn, wait = 250) {
    let timer;
    return (...args) => {
        clearTimeout(timer);
        timer = setTimeout(() => fn(...args), wait);
    };
}

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function isTyping(target) {
    return target instanceof HTMLElement &&
        (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));
}

/* ---------- Toasts ---------- */

export function toast(message, type = 'info', { action, timeout = 3800 } = {}) {
    const root = document.getElementById('toast-root');
    const el = document.createElement('div');
    el.className = `toast toast-${type}`;
    el.setAttribute('role', type === 'error' ? 'alert' : 'status');

    const iconName = { success: 'check', error: 'x' }[type] || 'sparkles';
    el.innerHTML = `
        <span class="toast-icon">${icon(iconName)}</span>
        <span class="toast-msg">${esc(message)}</span>
        ${action ? `<button type="button" class="toast-action">${esc(action.label)}</button>` : ''}
        <button type="button" class="toast-close" aria-label="Dismiss">${icon('x')}</button>`;

    let timer;
    const dismiss = () => {
        clearTimeout(timer);
        el.classList.add('leaving');
        setTimeout(() => el.remove(), 250);
    };

    el.querySelector('.toast-close').addEventListener('click', dismiss);
    if (action) {
        el.querySelector('.toast-action').addEventListener('click', () => {
            dismiss();
            action.run();
        });
    }

    root.append(el);
    while (root.children.length > 4) root.firstElementChild.remove();

    timer = setTimeout(dismiss, timeout);
    el.addEventListener('mouseenter', () => clearTimeout(timer));
    el.addEventListener('mouseleave', () => { timer = setTimeout(dismiss, 1500); });
}

export function showError(error, fallback = 'Something went wrong.') {
    if (error?.expired) return; // the session-expired handler already told the user
    toast(error?.message || fallback, 'error', { timeout: 5000 });
}

/* ---------- Overlays ---------- */

export function syncScrollLock() {
    const open = document.querySelector('.modal-backdrop.open, .drawer-wrap.open');
    document.body.classList.toggle('no-scroll', Boolean(open));
}

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function trapFocus(container, event) {
    if (event.key !== 'Tab') return;
    const items = [...container.querySelectorAll(FOCUSABLE)].filter(el => el.offsetParent !== null);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
    }
}

let modal = null;

export function openModal(content, { label = 'Dialog', size = 'md', onClose } = {}) {
    const previous = modal ? modal.previous : document.activeElement;
    if (modal) closeModal({ immediate: true, restoreFocus: false });

    const wrap = document.createElement('div');
    wrap.className = 'modal-backdrop';
    wrap.innerHTML = `
        <div class="modal modal-${size}" role="dialog" aria-modal="true" aria-label="${esc(label)}">
            <button type="button" class="icon-btn modal-close" aria-label="Close">${icon('x')}</button>
            <div class="modal-body"></div>
        </div>`;

    const body = wrap.querySelector('.modal-body');
    body.innerHTML = content;

    wrap.addEventListener('mousedown', event => { if (event.target === wrap) closeModal(); });
    wrap.querySelector('.modal-close').addEventListener('click', () => closeModal());
    wrap.addEventListener('keydown', event => trapFocus(wrap, event));

    document.getElementById('modal-root').append(wrap);
    modal = { wrap, onClose, previous };

    requestAnimationFrame(() => {
        wrap.classList.add('open');
        syncScrollLock();
    });
    focusInitial(body, wrap);

    return body;
}

export function focusInitial(body, fallbackContainer = body) {
    setTimeout(() => {
        const target = body.querySelector('[autofocus]') || fallbackContainer.querySelector('.modal-close');
        target?.focus();
    }, 60);
}

export function setModalLabel(label) {
    modal?.wrap.querySelector('.modal')?.setAttribute('aria-label', label);
}

export function closeModal({ immediate = false, restoreFocus = true } = {}) {
    if (!modal) return;
    const { wrap, onClose, previous } = modal;
    modal = null;

    wrap.classList.remove('open');
    syncScrollLock();
    setTimeout(() => wrap.remove(), immediate ? 0 : 220);

    onClose?.();
    if (restoreFocus && previous && document.contains(previous)) previous.focus();
}

export const isModalOpen = () => Boolean(modal);

export function confirmDialog({ title, message, confirmLabel = 'Confirm', danger = false }) {
    return new Promise(resolve => {
        let confirmed = false;
        const body = openModal(`
            <div class="confirm">
                <div class="confirm-icon ${danger ? 'danger' : ''}">${icon(danger ? 'trash' : 'sparkles')}</div>
                <h2 class="modal-title">${esc(title)}</h2>
                <p class="muted">${esc(message)}</p>
                <div class="modal-actions">
                    <button type="button" class="btn btn-ghost" data-cancel>Cancel</button>
                    <button type="button" class="btn ${danger ? 'btn-danger' : 'btn-primary'}" data-ok autofocus>${esc(confirmLabel)}</button>
                </div>
            </div>`, { label: title, size: 'sm', onClose: () => resolve(confirmed) });

        body.querySelector('[data-cancel]').addEventListener('click', () => closeModal());
        body.querySelector('[data-ok]').addEventListener('click', () => {
            confirmed = true;
            closeModal();
        });
    });
}

/* ---------- Motion ---------- */

export function bump(el) {
    if (!el) return;
    el.classList.remove('bump');
    void el.offsetWidth; // restart the animation
    el.classList.add('bump');
}

function visibleCartTarget() {
    return [...document.querySelectorAll('[data-cart-target]')].find(el => el.offsetParent !== null);
}

export function flyToCart(source) {
    const target = visibleCartTarget();
    if (!source || !target || reducedMotion()) {
        bump(target);
        return;
    }

    const from = source.getBoundingClientRect();
    const to = target.getBoundingClientRect();
    const ghost = document.createElement('img');
    ghost.src = source.currentSrc || source.src;
    ghost.className = 'fly-ghost';
    ghost.alt = '';
    Object.assign(ghost.style, {
        left: `${from.left}px`,
        top: `${from.top}px`,
        width: `${from.width}px`,
        height: `${from.height}px`
    });
    document.body.append(ghost);

    const dx = to.left + to.width / 2 - (from.left + from.width / 2);
    const dy = to.top + to.height / 2 - (from.top + from.height / 2);

    ghost.animate([
        { transform: 'translate(0, 0) scale(1)', opacity: 1, borderRadius: '18px' },
        { transform: `translate(${dx * 0.55}px, ${dy * 0.35 - 80}px) scale(0.55)`, opacity: 0.95, offset: 0.55 },
        { transform: `translate(${dx}px, ${dy}px) scale(0.06)`, opacity: 0.4, borderRadius: '50%' }
    ], { duration: 750, easing: 'cubic-bezier(.45,.05,.55,.95)' }).onfinish = () => {
        ghost.remove();
        bump(target);
    };
}

export function confetti() {
    if (reducedMotion()) return;

    const canvas = document.getElementById('confetti');
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
    ctx.scale(dpr, dpr);

    const colors = ['#8b5cf6', '#22d3ee', '#f472b6', '#fbbf24', '#34d399'];
    const pieces = Array.from({ length: 190 }, () => ({
        x: innerWidth / 2 + (Math.random() - 0.5) * 240,
        y: innerHeight * 0.38,
        vx: (Math.random() - 0.5) * 18,
        vy: -Math.random() * 15 - 5,
        size: Math.random() * 7 + 4,
        rotation: Math.random() * Math.PI,
        spin: (Math.random() - 0.5) * 0.35,
        color: colors[Math.floor(Math.random() * colors.length)],
        ribbon: Math.random() > 0.4
    }));

    const duration = 3200;
    const start = performance.now();
    canvas.classList.add('active');

    function frame(now) {
        const elapsed = now - start;
        ctx.clearRect(0, 0, innerWidth, innerHeight);
        ctx.globalAlpha = Math.max(0, 1 - elapsed / duration);

        for (const p of pieces) {
            p.vy += 0.38;
            p.vx *= 0.985;
            p.x += p.vx;
            p.y += p.vy;
            p.rotation += p.spin;

            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rotation);
            ctx.fillStyle = p.color;
            if (p.ribbon) {
                ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
            } else {
                ctx.beginPath();
                ctx.arc(0, 0, p.size / 2.6, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();
        }

        if (elapsed < duration) {
            requestAnimationFrame(frame);
        } else {
            ctx.clearRect(0, 0, innerWidth, innerHeight);
            canvas.classList.remove('active');
        }
    }

    requestAnimationFrame(frame);
}

export function countUp(el, target, { duration = 900, format = n => Math.round(n).toLocaleString('en-US') } = {}) {
    if (reducedMotion()) {
        el.textContent = format(target);
        return;
    }
    const start = performance.now();
    function frame(now) {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = format(target * eased);
        if (t < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
}

export function emptyState({ iconName = 'sparkles', title, message = '', actionLabel, action }) {
    return `
        <div class="empty">
            <div class="empty-icon">${icon(iconName)}</div>
            <h3>${esc(title)}</h3>
            ${message ? `<p class="muted">${esc(message)}</p>` : ''}
            ${actionLabel ? `<button type="button" class="btn btn-primary" data-action="${esc(action)}">${esc(actionLabel)}</button>` : ''}
        </div>`;
}
