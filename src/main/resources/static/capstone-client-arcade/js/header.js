// Top navigation with store search, cart link and account menu, plus the mobile tab bar.

import { isAdmin, state } from './state.js';
import { categoryName } from './catalog.js';
import { bump, esc, icon, img, initials, isModalOpen, isTyping, LOGO_MARK, priceLabel } from './ui.js';
import { logout, openAuth } from './auth.js';
import { currentPath, navigate } from './router.js';

function render() {
    const { user } = state.get();
    const topbar = document.getElementById('topbar');
    const tabbar = document.getElementById('tabbar');

    topbar.innerHTML = `
        <div class="topbar-inner">
            <a href="#/" class="logo" aria-label="GameVault store home">
                ${LOGO_MARK}<span class="logo-word">GAMEVAULT</span>
            </a>

            <nav class="primary-nav" aria-label="Main">
                <a href="#/" data-nav="">Store</a>
                <a href="#/browse" data-nav="browse">Browse</a>
                <a href="#/orders" data-nav="orders">Orders</a>
                ${isAdmin() ? '<a href="#/admin" data-nav="admin">Manage</a>' : ''}
            </nav>

            <div class="store-search" role="search">
                ${icon('search')}
                <input id="store-search" type="search" placeholder="Search store" autocomplete="off" spellcheck="false"
                       role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="search-pop" aria-label="Search store">
                <kbd aria-hidden="true">/</kbd>
                <div class="search-pop" id="search-pop" role="listbox" hidden></div>
            </div>

            <div class="topbar-actions">
                <a href="#/cart" class="cart-link" data-nav="cart" data-cart-target aria-label="Cart">
                    ${icon('cart')}<span class="cart-link-label">Cart</span>
                    <span class="cart-count" data-cart-count hidden>0</span>
                </a>
                ${user ? `
                <div class="menu">
                    <button type="button" class="account-btn" data-menu-toggle aria-haspopup="true" aria-expanded="false" aria-label="Account menu">
                        <span class="avatar">${esc(initials(user.username))}</span>
                        <span class="account-name">${esc(user.username)}</span>
                        ${icon('chevron')}
                    </button>
                    <div class="menu-panel" role="menu" hidden>
                        <div class="menu-head">
                            <span class="avatar avatar-lg">${esc(initials(user.username))}</span>
                            <span><strong>${esc(user.username)}</strong><span class="muted small">${isAdmin() ? 'Administrator' : 'Member'}</span></span>
                        </div>
                        <a role="menuitem" href="#/profile">${icon('user')} Account settings</a>
                        <a role="menuitem" href="#/orders">${icon('receipt')} Order history</a>
                        ${isAdmin() ? `<a role="menuitem" href="#/admin">${icon('shield')} Manage store</a>` : ''}
                        <button type="button" role="menuitem" data-logout>${icon('logout')} Sign out</button>
                    </div>
                </div>` : `
                <button type="button" class="btn btn-primary btn-sm" data-signin>Sign in</button>`}
            </div>
        </div>`;

    tabbar.innerHTML = `
        <a href="#/" data-nav="">${icon('home')}<span>Store</span></a>
        <a href="#/browse" data-nav="browse">${icon('grid')}<span>Browse</span></a>
        <a href="#/cart" data-nav="cart" data-cart-target>${icon('cart')}<span>Cart</span><span class="cart-count" data-cart-count hidden>0</span></a>
        ${user
            ? `<a href="#/profile" data-nav="profile">${icon('user')}<span>Account</span></a>`
            : `<button type="button" data-signin>${icon('user')}<span>Sign in</span></button>`}`;

    wireSearch(topbar.querySelector('.store-search'));
    updateCount(false);
    setActive(currentPath());
}

/* ---------- Search ---------- */

function matches(query) {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return state.get().products
        .map(p => {
            const name = p.name.toLowerCase();
            const score = name.startsWith(q) ? 0 : name.includes(q) ? 1 : String(p.subCategory || '').toLowerCase().includes(q) ? 2 : -1;
            return { p, score };
        })
        .filter(r => r.score >= 0)
        .sort((a, b) => a.score - b.score || a.p.name.localeCompare(b.p.name))
        .slice(0, 6)
        .map(r => r.p);
}

function wireSearch(box) {
    const input = box.querySelector('input');
    const pop = box.querySelector('.search-pop');
    let results = [];
    let active = -1;

    const close = () => {
        pop.hidden = true;
        input.setAttribute('aria-expanded', 'false');
        input.removeAttribute('aria-activedescendant');
        active = -1;
    };

    const paint = () => {
        const q = input.value.trim();
        if (!q) return close();
        results = matches(q);
        pop.innerHTML = `
            ${results.length ? results.map((p, i) => `
                <a class="search-item ${i === active ? 'active' : ''}" id="search-opt-${i}" role="option" aria-selected="${i === active}" href="#/product/${p.productId}">
                    <span class="search-thumb">${img(p.imageUrl)}</span>
                    <span class="search-text">
                        <span class="search-name">${esc(p.name)}</span>
                        <span class="search-meta">${esc(categoryName(p.categoryId))}</span>
                    </span>
                    <span class="search-price">${priceLabel(p.price)}</span>
                </a>`).join('') : '<p class="search-empty">No matches in the store</p>'}
            <a class="search-all ${active === results.length ? 'active' : ''}" id="search-opt-${results.length}" role="option" href="#/browse?q=${encodeURIComponent(q)}">
                ${icon('search')} See all results for “${esc(q)}”
            </a>`;
        pop.hidden = false;
        input.setAttribute('aria-expanded', 'true');
        if (active >= 0) input.setAttribute('aria-activedescendant', `search-opt-${active}`);
        else input.removeAttribute('aria-activedescendant');
    };

    input.addEventListener('input', () => { active = -1; paint(); });
    input.addEventListener('focus', paint);
    input.addEventListener('blur', () => setTimeout(close, 120));
    pop.addEventListener('mousedown', event => event.preventDefault());
    pop.addEventListener('click', () => {
        close();
        input.value = '';
        input.blur();
    });

    input.addEventListener('keydown', event => {
        const count = results.length + 1; // + "see all"
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            if (pop.hidden) return paint();
            active = event.key === 'ArrowDown' ? (active + 1) % count : (active - 1 + count) % count;
            paint();
        } else if (event.key === 'Enter') {
            event.preventDefault();
            const q = input.value.trim();
            if (active >= 0 && active < results.length) navigate(`product/${results[active].productId}`);
            else if (q) navigate(`browse?q=${encodeURIComponent(q)}`);
            close();
            input.value = '';
            input.blur();
        } else if (event.key === 'Escape') {
            close();
            input.blur();
        }
    });
}

/* ---------- Badges, menus, active link ---------- */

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
        const match = link.dataset.nav === path || (path === 'product' && link.dataset.nav === 'browse');
        if (match) link.setAttribute('aria-current', 'page');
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

    if (target.matches('[data-signin]')) openAuth();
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
        if (event.key === '/' && !isTyping(event.target) && !isModalOpen()) {
            event.preventDefault();
            document.getElementById('store-search')?.focus();
        }
    });

    state.subscribe((next, previous) => {
        if (next.user !== previous.user) render();
        else if (next.cart.count !== previous.cart.count) updateCount();
    });

    window.addEventListener('route:change', event => {
        closeMenus();
        setActive(event.detail.path);
    });

    const topbar = document.getElementById('topbar');
    const onScroll = () => topbar.classList.toggle('scrolled', window.scrollY > 4);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
}
