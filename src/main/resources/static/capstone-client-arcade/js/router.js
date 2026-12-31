// Hash router: #/, #/browse?cat=1, #/product/12, #/cart, #/orders, #/profile, #/admin.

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

function parseHash() {
    const raw = location.hash.replace(/^#\/?/, '');
    const [pathPart, queryPart = ''] = raw.split('?');
    const [path = '', ...params] = pathPart.split('/').filter(Boolean);
    return { path, params, query: new URLSearchParams(queryPart) };
}

export function currentPath() {
    return parseHash().path;
}

export function navigate(path) {
    const target = `#/${path}`;
    if (location.hash === target || (!location.hash && path === '')) refresh();
    else location.hash = target;
}

// Updates the address bar without re-rendering (e.g. when browse filters change).
export function replaceQuery(path, params) {
    const entries = Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== '');
    const qs = new URLSearchParams(entries).toString();
    history.replaceState(null, '', `#/${path}${qs ? `?${qs}` : ''}`);
}

export async function refresh() {
    const { path: requested, params, query } = parseHash();
    const path = routes.has(requested) ? requested : '';
    const entry = routes.get(path);

    if (typeof cleanup === 'function') cleanup();
    cleanup = null;

    const id = ++navigation;
    const alive = () => id === navigation;

    window.dispatchEvent(new CustomEvent('route:change', { detail: { path } }));
    document.title = entry.title ? `${entry.title} | GameVault` : 'GameVault | Games, gear & accessories';

    if (entry.auth && !isLoggedIn()) {
        renderLocked('Sign in to continue', entry.lockedMessage || 'You need to be signed in to view this page.', true);
        return;
    }
    if (entry.admin && !isAdmin()) {
        renderLocked('Admins only', 'Sign in with an administrator account to manage the store.', !isLoggedIn());
        return;
    }

    const result = await entry.render(root, { alive, params, query });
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
                <a class="btn btn-secondary" href="#/">Back to store</a>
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
