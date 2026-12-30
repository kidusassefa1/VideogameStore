// Hash router: #/ (shop), #/orders, #/profile, #/admin.

import { isAdmin, isLoggedIn } from './state.js';
import { esc, icon } from './ui.js';
import { openAuth } from './auth.js';

const routes = new Map();
let root;
let cleanup = null;
let navigation = 0;

export function route(path, render, options = {}) {
    routes.set(path, { render, ...options });
}

export function currentPath() {
    return location.hash.replace(/^#\/?/, '').split(/[?/]/)[0];
}

export function navigate(path) {
    const target = `#/${path}`;
    if (location.hash === target || (!location.hash && path === '')) refresh();
    else location.hash = target;
}

export async function refresh() {
    const requested = currentPath();
    const path = routes.has(requested) ? requested : '';
    const entry = routes.get(path);

    if (typeof cleanup === 'function') cleanup();
    cleanup = null;

    const id = ++navigation;
    const alive = () => id === navigation;

    window.dispatchEvent(new CustomEvent('route:change', { detail: { path } }));
    document.title = entry.title ? `${entry.title} · GameVault Arcade` : 'GameVault Arcade';

    root.classList.remove('view-enter');
    void root.offsetWidth;
    root.classList.add('view-enter');

    if (entry.auth && !isLoggedIn()) {
        renderLocked('Sign in to continue', entry.lockedMessage || 'This page is only available to signed-in players.', true);
        return;
    }
    if (entry.admin && !isAdmin()) {
        renderLocked('Admins only', 'Sign in with an administrator account to manage the store.', !isLoggedIn());
        return;
    }

    const result = await entry.render(root, { alive });
    if (alive()) cleanup = result;
    else if (typeof result === 'function') result();
}

function renderLocked(title, message, showSignIn) {
    root.innerHTML = `
        <section class="locked">
            <div class="locked-icon">${icon('shield')}</div>
            <h1 class="page-title">${esc(title)}</h1>
            <p class="muted">${esc(message)}</p>
            <div class="locked-actions">
                ${showSignIn ? '<button type="button" class="btn btn-primary" data-locked-signin>Sign in</button>' : ''}
                <a class="btn btn-ghost" href="#/">Back to the shop</a>
            </div>
        </section>`;
    root.querySelector('[data-locked-signin]')?.addEventListener('click', () => openAuth());
}

export function startRouter(element) {
    root = element;
    window.addEventListener('hashchange', () => {
        refresh();
        window.scrollTo({ top: 0 });
    });
    refresh();
}
