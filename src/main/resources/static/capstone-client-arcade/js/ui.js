// Shared UI helpers: icons, formatting, toasts and modals.

import { IMAGE_BASE } from './config.js';

const ICONS = {
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    cart: '<circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2 3h3l2.6 12.4a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 2-1.6L22 7H6"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    trash: '<path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>',
    chevron: '<path d="m6 9 6 6 6-6"/>',
    'chevron-left': '<path d="m15 18-6-6 6-6"/>',
    'chevron-right': '<path d="m9 18 6-6-6-6"/>',
    package: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    truck: '<path d="M1 4h14v12H1zM15 9h4l3 3v4h-7"/><circle cx="5.5" cy="18.5" r="2"/><circle cx="18.5" cy="18.5" r="2"/>',
    pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
    refresh: '<path d="M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5M21 12a9 9 0 0 1-15 6.7L3 16M3 21v-5h5"/>',
    tag: '<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
    layers: '<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5M2 12l10 5 10-5"/>',
    sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
    receipt: '<path d="M4 2v20l3-2 3 2 3-2 3 2 3-2 1 .7V2l-1 .7-3-2-3 2-3-2-3 2-3-2z"/><path d="M8 7h8M8 11h8M8 15h5"/>'
};

export function icon(name, cls = '') {
    return `<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONS[name] || ''}</svg>`;
}

export const LOGO_MARK = `
    <svg class="logo-mark" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
        <path d="M16 2 28.1 9v14L16 30 3.9 23V9z" fill="currentColor"/>
        <path d="M21 12.4a5.6 5.6 0 1 0 .4 6.6H16.4v-3h5.4" fill="none" stroke="var(--bg)" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;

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
// data-art lets artwork.js crop white padding and pick a presentation for the frame.
export function img(name, alt = '', attrs = 'loading="lazy"') {
    const src = imgSrc(name);
    return `<img src="${src}" data-art="${src}" alt="${esc(alt)}" onerror="${FALLBACK}" ${attrs}>`;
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

    const iconName = { success: 'check', error: 'x' }[type] || 'cart';
    el.innerHTML = `
        <span class="toast-icon">${icon(iconName)}</span>
        <span class="toast-msg">${esc(message)}</span>
        ${action ? `<button type="button" class="toast-action">${esc(action.label)}</button>` : ''}
        <button type="button" class="toast-close" aria-label="Dismiss">${icon('x')}</button>`;

    let timer;
    const dismiss = () => {
        clearTimeout(timer);
        el.classList.add('leaving');
        setTimeout(() => el.remove(), 200);
    };

    el.querySelector('.toast-close').addEventListener('click', dismiss);
    if (action) {
        el.querySelector('.toast-action').addEventListener('click', () => {
            dismiss();
            action.run();
        });
    }

    root.append(el);
    while (root.children.length > 3) root.firstElementChild.remove();

    timer = setTimeout(dismiss, timeout);
    el.addEventListener('mouseenter', () => clearTimeout(timer));
    el.addEventListener('mouseleave', () => { timer = setTimeout(dismiss, 1500); });
}

export function showError(error, fallback = 'Something went wrong.') {
    if (error?.expired) return; // the session-expired handler already told the user
    toast(error?.message || fallback, 'error', { timeout: 5000 });
}

/* ---------- Modals ---------- */

export function syncScrollLock() {
    document.body.classList.toggle('no-scroll', Boolean(document.querySelector('.modal-backdrop.open')));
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
    setTimeout(() => wrap.remove(), immediate ? 0 : 180);

    onClose?.();
    if (restoreFocus && previous && document.contains(previous)) previous.focus();
}

export const isModalOpen = () => Boolean(modal);

export function confirmDialog({ title, message, confirmLabel = 'Confirm', danger = false }) {
    return new Promise(resolve => {
        let confirmed = false;
        const body = openModal(`
            <div class="confirm">
                <h2 class="modal-title">${esc(title)}</h2>
                <p class="muted">${esc(message)}</p>
                <div class="modal-actions">
                    <button type="button" class="btn btn-secondary" data-cancel>Cancel</button>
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

export function bump(el) {
    if (!el) return;
    el.classList.remove('bump');
    void el.offsetWidth; // restart the animation
    el.classList.add('bump');
}

export function emptyState({ iconName = 'search', title, message = '', actionLabel, action, href }) {
    const button = actionLabel
        ? (href
            ? `<a class="btn btn-primary" href="${esc(href)}">${esc(actionLabel)}</a>`
            : `<button type="button" class="btn btn-primary" data-action="${esc(action)}">${esc(actionLabel)}</button>`)
        : '';
    return `
        <div class="empty">
            <div class="empty-icon">${icon(iconName)}</div>
            <h3>${esc(title)}</h3>
            ${message ? `<p class="muted">${esc(message)}</p>` : ''}
            ${button}
        </div>`;
}
