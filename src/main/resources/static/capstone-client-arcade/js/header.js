// Top bar, mobile tab bar, theme toggle and user menu.

import { isAdmin, state } from './state.js';
import { bump, esc, icon, initials } from './ui.js';
import { openCart } from './cart.js';
import { logout, openAuth } from './auth.js';
import { currentPath } from './router.js';

const THEME_KEY = 'arcade-theme';

function theme() {
    return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
}

function toggleTheme() {
    const next = theme() === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem(THEME_KEY, next); } catch { /* ignore */ }
    render();
}

function cartButton(extraClass = '') {
    return `
        <button type="button" class="icon-btn cart-btn ${extraClass}" data-open-cart data-cart-target aria-label="Open cart">
            ${icon('cart')}
            <span class="badge-count" data-cart-count hidden>0</span>
        </button>`;
}

function render() {
    const { user } = state.get();
    const topbar = document.getElementById('topbar');
    const tabbar = document.getElementById('tabbar');

    topbar.innerHTML = `
        <div class="topbar-inner">
            <a href="#/" class="brand" aria-label="GameVault Arcade home">
                <span class="brand-mark">${icon('gamepad')}</span>
                <span class="brand-name">Game<span>Vault</span></span>
                <span class="brand-tag">Arcade</span>
            </a>

            <nav class="nav" aria-label="Main">
                <a href="#/" data-nav="">Shop</a>
                <a href="#/orders" data-nav="orders">Orders</a>
                <a href="#/profile" data-nav="profile">Profile</a>
                ${isAdmin() ? '<a href="#/admin" data-nav="admin">Admin</a>' : ''}
            </nav>

            <div class="topbar-actions">
                <button type="button" class="icon-btn" data-theme-toggle aria-label="Switch to ${theme() === 'dark' ? 'light' : 'dark'} theme">
                    ${icon(theme() === 'dark' ? 'sun' : 'moon')}
                </button>
                ${cartButton('hide-mobile')}
                ${user ? `
                <div class="menu">
                    <button type="button" class="user-chip" data-menu-toggle aria-haspopup="true" aria-expanded="false">
                        <span class="avatar">${esc(initials(user.username))}</span>
                        <span class="user-name">${esc(user.username)}</span>
                        ${icon('chevron')}
                    </button>
                    <div class="menu-panel" role="menu" hidden>
                        <p class="menu-label">Signed in as <strong>${esc(user.username)}</strong>${isAdmin() ? ' <span class="role-pill">Admin</span>' : ''}</p>
                        <a role="menuitem" href="#/profile">${icon('user')} Profile</a>
                        <a role="menuitem" href="#/orders">${icon('package')} Orders</a>
                        ${isAdmin() ? `<a role="menuitem" href="#/admin">${icon('shield')} Store manager</a>` : ''}
                        <button type="button" role="menuitem" data-logout>${icon('logout')} Sign out</button>
                    </div>
                </div>` : `
                <button type="button" class="btn btn-primary btn-sm" data-signin>Sign in</button>`}
            </div>
        </div>`;

    tabbar.innerHTML = `
        <a href="#/" data-nav="">${icon('grid')}<span>Shop</span></a>
        <a href="#/orders" data-nav="orders">${icon('package')}<span>Orders</span></a>
        <button type="button" data-open-cart data-cart-target class="tab-cart">
            ${icon('cart')}<span>Cart</span>
            <span class="badge-count" data-cart-count hidden>0</span>
        </button>
        ${user
            ? `<a href="#/profile" data-nav="profile">${icon('user')}<span>Profile</span></a>`
            : `<button type="button" data-signin>${icon('user')}<span>Sign in</span></button>`}`;

    updateCount(false);
    setActive(currentPath());
}

function updateCount(animate = true) {
    const { count } = state.get().cart;
    document.querySelectorAll('[data-cart-count]').forEach(badge => {
        badge.textContent = count > 99 ? '99+' : String(count);
        badge.hidden = count === 0;
        if (animate) bump(badge);
    });
}

function setActive(path) {
    document.querySelectorAll('[data-nav]').forEach(link => {
        if (link.dataset.nav === path) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
    });
}

function closeMenus() {
    document.querySelectorAll('[data-menu-toggle][aria-expanded="true"]').forEach(button => {
        button.setAttribute('aria-expanded', 'false');
        button.nextElementSibling.hidden = true;
    });
}

function onClick(event) {
    const target = event.target.closest('button, a');
    if (!target) return;

    if (target.matches('[data-open-cart]')) openCart();
    else if (target.matches('[data-signin]')) openAuth();
    else if (target.matches('[data-theme-toggle]')) toggleTheme();
    else if (target.matches('[data-logout]')) { closeMenus(); logout(); }
    else if (target.matches('[data-menu-toggle]')) {
        const open = target.getAttribute('aria-expanded') === 'true';
        closeMenus();
        if (!open) {
            target.setAttribute('aria-expanded', 'true');
            target.nextElementSibling.hidden = false;
        }
    } else if (target.closest('.menu-panel')) closeMenus();
}

export function initHeader() {
    render();

    document.getElementById('topbar').addEventListener('click', onClick);
    document.getElementById('tabbar').addEventListener('click', onClick);

    document.addEventListener('click', event => {
        if (!event.target.closest('.menu')) closeMenus();
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') closeMenus();
    });

    state.subscribe((next, previous) => {
        if (next.user !== previous.user) render();
        else if (next.cart !== previous.cart && next.cart.count !== previous.cart.count) updateCount();
    });

    window.addEventListener('route:change', event => {
        closeMenus();
        setActive(event.detail.path);
    });

    const topbar = document.getElementById('topbar');
    const onScroll = () => topbar.classList.toggle('scrolled', window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
}
