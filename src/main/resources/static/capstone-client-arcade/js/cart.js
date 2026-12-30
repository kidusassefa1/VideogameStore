// Cart actions and the slide-in cart drawer with its two-step checkout.

import { api } from './api.js';
import { emptyCart, isLoggedIn, normalizeCart, state } from './state.js';
import {
    closeModal, confetti, confirmDialog, emptyState, esc, flyToCart, icon, img, money,
    openModal, priceLabel, showError, syncScrollLock, toast, trapFocus
} from './ui.js';
import { openAuth } from './auth.js';
import { navigate } from './router.js';

/* ---------- Actions ---------- */

// Cart requests run one at a time so rapid clicks cannot interleave.
let queue = Promise.resolve();
function enqueue(task) {
    const run = queue.then(task);
    queue = run.catch(() => {});
    return run;
}

let pending = 0;
function setBusy(delta) {
    pending += delta;
    drawer?.classList.toggle('busy', pending > 0);
}

function mutate(task, fallback) {
    setBusy(1);
    return enqueue(task)
        .then(data => {
            state.set({ cart: normalizeCart(data) });
            return true;
        })
        .catch(error => {
            showError(error, fallback);
            refreshCart();
            return false;
        })
        .finally(() => setBusy(-1));
}

export async function refreshCart() {
    if (!isLoggedIn()) {
        state.set({ cart: emptyCart() });
        return;
    }
    try {
        state.set({ cart: normalizeCart(await api.cart()) });
    } catch (error) {
        showError(error, 'Could not load your cart.');
    }
}

export async function addToCart(productId, { source, quantity = 1 } = {}) {
    if (!isLoggedIn()) {
        openAuth({ reason: 'Sign in to start building your cart.' });
        return false;
    }

    const ok = await mutate(async () => {
        let data = await api.addToCart(productId);
        if (quantity > 1) {
            const now = data.items?.[productId]?.quantity ?? 1;
            data = await api.setQuantity(productId, now + quantity - 1);
        }
        return data;
    }, 'Could not add that item.');

    if (ok) {
        flyToCart(source);
        const name = state.get().cart.items.find(i => i.productId === productId)?.product.name || 'Item';
        toast(`${name} added to your cart`, 'success', { action: { label: 'View cart', run: openCart } });
    }
    return ok;
}

// The API has no "remove one item" endpoint, so rebuild the cart without it.
function removeItem(productId) {
    const keep = state.get().cart.items.filter(item => item.productId !== productId);
    return mutate(async () => {
        let data = await api.clearCart();
        for (const item of keep) {
            data = await api.addToCart(item.productId);
            if (item.quantity > 1) data = await api.setQuantity(item.productId, item.quantity);
        }
        return data;
    }, 'Could not remove that item.');
}

/* ---------- Drawer ---------- */

let drawer = null;
let step = 'cart';
let profile = null;
let placing = false;
let previousFocus = null;

const ADDRESS_FIELDS = ['address', 'city', 'state', 'zip'];
const hasAddress = p => p && !p.error && ADDRESS_FIELDS.every(key => String(p[key] || '').trim());

function build() {
    drawer = document.createElement('div');
    drawer.className = 'drawer-wrap';
    drawer.innerHTML = `
        <div class="drawer-scrim" data-close></div>
        <aside class="drawer" role="dialog" aria-modal="true" aria-labelledby="drawer-title">
            <header class="drawer-head">
                <h2 id="drawer-title" class="drawer-title"></h2>
                <button type="button" class="icon-btn" data-close aria-label="Close cart">${icon('x')}</button>
            </header>
            <div class="drawer-body"></div>
            <footer class="drawer-foot"></footer>
        </aside>`;
    document.getElementById('drawer-root').append(drawer);

    drawer.addEventListener('click', onClick);
    drawer.addEventListener('keydown', event => trapFocus(drawer.querySelector('.drawer'), event));

    state.subscribe((next, previous) => {
        if (next.cart !== previous.cart && isCartOpen()) paint();
    });
}

export function openCart() {
    if (!isLoggedIn()) {
        openAuth({ reason: 'Sign in to see your cart.' });
        return;
    }
    if (!drawer) build();
    if (isCartOpen()) return;

    closeModal({ restoreFocus: false });
    previousFocus = document.activeElement;
    step = 'cart';
    paint();

    requestAnimationFrame(() => {
        drawer.classList.add('open');
        syncScrollLock();
        setTimeout(() => drawer.querySelector('[data-close].icon-btn')?.focus(), 80);
    });
    refreshCart();
}

export function closeCart() {
    if (!isCartOpen()) return;
    drawer.classList.remove('open');
    syncScrollLock();
    if (previousFocus && document.contains(previousFocus)) previousFocus.focus();
}

export const isCartOpen = () => Boolean(drawer?.classList.contains('open'));

function paint() {
    const { cart } = state.get();
    const title = drawer.querySelector('.drawer-title');
    const body = drawer.querySelector('.drawer-body');
    const foot = drawer.querySelector('.drawer-foot');

    if (step === 'checkout' && !cart.items.length && !placing) step = 'cart';

    if (step === 'cart') {
        title.innerHTML = `Your cart ${cart.count ? `<span class="count-pill">${cart.count}</span>` : ''}`;

        if (!cart.items.length) {
            body.innerHTML = emptyState({
                iconName: 'cart',
                title: 'Your cart is empty',
                message: 'Find something great in the vault and it will show up here.',
                actionLabel: 'Browse the vault',
                action: 'browse'
            });
            foot.innerHTML = '';
            return;
        }

        body.innerHTML = `<ul class="cart-list">${cart.items.map(cartItem).join('')}</ul>`;
        foot.innerHTML = `
            ${summary(cart)}
            <button type="button" class="btn btn-primary btn-lg btn-block" data-action="checkout">
                Checkout ${icon('arrow')}
            </button>
            <button type="button" class="link-btn link-danger" data-action="clear">Clear cart</button>`;
        return;
    }

    // Checkout step
    title.textContent = 'Checkout';
    const addressReady = hasAddress(profile);

    body.innerHTML = `
        <button type="button" class="link-btn back-link" data-action="back">${icon('back')} Back to cart</button>

        <section class="checkout-block">
            <h3 class="block-title">${icon('pin')} Ship to</h3>
            ${shippingBlock()}
        </section>

        <section class="checkout-block">
            <h3 class="block-title">${icon('package')} Order summary</h3>
            <ul class="mini-list">
                ${cart.items.map(item => `
                    <li>
                        ${img(item.product.imageUrl)}
                        <span class="mini-name">${esc(item.product.name)} <span class="muted">× ${item.quantity}</span></span>
                        <span>${money(item.lineTotal)}</span>
                    </li>`).join('')}
            </ul>
        </section>`;

    foot.innerHTML = `
        ${summary(cart)}
        <button type="button" class="btn btn-primary btn-lg btn-block ${placing ? 'loading' : ''}" data-action="place" ${addressReady && !placing ? '' : 'disabled'}>
            <span class="spinner" aria-hidden="true"></span>
            <span>Place order · ${money(cart.total)}</span>
        </button>`;
}

function shippingBlock() {
    if (!profile) return '<div class="skeleton skeleton-block"></div>';
    if (profile.error) {
        return `<p class="notice notice-error">${esc(profile.error)}</p>`;
    }
    if (!hasAddress(profile)) {
        return `
            <div class="notice notice-warn">
                <p>Add your shipping address to your profile before placing an order.</p>
                <button type="button" class="btn btn-sm btn-primary" data-action="profile">Complete profile</button>
            </div>`;
    }
    const name = [profile.firstName, profile.lastName].filter(Boolean).join(' ');
    return `
        <div class="address-card">
            ${name ? `<strong>${esc(name)}</strong>` : ''}
            <span>${esc(profile.address)}</span>
            <span>${esc(profile.city)}, ${esc(profile.state)} ${esc(profile.zip)}</span>
            <button type="button" class="link-btn" data-action="profile">${icon('edit')} Edit</button>
        </div>`;
}

function cartItem(item) {
    const { product } = item;
    return `
        <li class="cart-item" data-id="${item.productId}">
            <div class="ci-media">${img(product.imageUrl)}</div>
            <div class="ci-info">
                <p class="ci-name">${esc(product.name)}</p>
                <p class="ci-unit">${priceLabel(product.price)}${Number(product.price) ? ' each' : ''}</p>
                <div class="ci-controls">
                    <div class="stepper stepper-sm">
                        <button type="button" data-action="dec" aria-label="${item.quantity === 1 ? 'Remove' : 'Decrease quantity of'} ${esc(product.name)}">
                            ${icon(item.quantity === 1 ? 'trash' : 'minus')}
                        </button>
                        <output aria-label="Quantity">${item.quantity}</output>
                        <button type="button" data-action="inc" aria-label="Increase quantity of ${esc(product.name)}">${icon('plus')}</button>
                    </div>
                    <button type="button" class="link-btn" data-action="remove">Remove</button>
                </div>
            </div>
            <p class="ci-total">${money(item.lineTotal)}</p>
        </li>`;
}

function summary(cart) {
    return `
        <dl class="summary">
            <div><dt>Subtotal</dt><dd>${money(cart.total)}</dd></div>
            <div><dt>Shipping</dt><dd class="free">Free</dd></div>
            <div class="summary-total"><dt>Total</dt><dd>${money(cart.total)}</dd></div>
        </dl>`;
}

async function onClick(event) {
    const target = event.target.closest('[data-close], [data-action]');
    if (!target) return;
    if (target.hasAttribute('data-close')) return closeCart();

    const row = target.closest('.cart-item');
    const id = row ? Number(row.dataset.id) : null;
    const item = id ? state.get().cart.items.find(i => i.productId === id) : null;

    switch (target.dataset.action) {
        case 'inc':
            if (item) mutate(() => api.setQuantity(id, item.quantity + 1), 'Could not update the quantity.');
            break;
        case 'dec':
            if (!item) break;
            if (item.quantity > 1) mutate(() => api.setQuantity(id, item.quantity - 1), 'Could not update the quantity.');
            else { row.classList.add('removing'); removeItem(id); }
            break;
        case 'remove':
            row.classList.add('removing');
            removeItem(id);
            break;
        case 'clear':
            if (await confirmDialog({
                title: 'Clear your cart?',
                message: 'Every item will be removed. This cannot be undone.',
                confirmLabel: 'Clear cart',
                danger: true
            })) mutate(() => api.clearCart(), 'Could not clear the cart.');
            break;
        case 'checkout':
            goToCheckout();
            break;
        case 'back':
            step = 'cart';
            paint();
            break;
        case 'place':
            placeOrder();
            break;
        case 'browse':
            closeCart();
            navigate('');
            break;
        case 'profile':
            closeCart();
            navigate('profile');
            break;
    }
}

async function goToCheckout() {
    step = 'checkout';
    profile = null;
    paint();
    try {
        profile = await api.profile();
    } catch (error) {
        profile = { error: error.message };
    }
    if (isCartOpen() && step === 'checkout') paint();
}

async function placeOrder() {
    const { cart } = state.get();
    const snapshot = { total: cart.total, count: cart.count, address: profile };

    placing = true;
    paint();
    try {
        const order = await enqueue(() => api.checkout());
        state.set({ cart: emptyCart() });
        placing = false;
        closeCart();
        celebrate(order, snapshot);
    } catch (error) {
        showError(error, 'Checkout failed.');
        await refreshCart();
    } finally {
        placing = false;
        if (isCartOpen()) paint();
    }
}

function celebrate(order, { total, count, address }) {
    confetti();
    const body = openModal(`
        <div class="success">
            <div class="success-badge">${icon('check')}</div>
            <p class="eyebrow-sm">Order confirmed</p>
            <h2 class="modal-title">Order #${esc(order.orderId)} is on its way</h2>
            <p class="muted">${count} ${count === 1 ? 'item' : 'items'} · ${money(total)}</p>
            ${address?.address ? `
            <p class="success-ship">${icon('truck')} Shipping to ${esc(address.address)}, ${esc(address.city)}, ${esc(address.state)} ${esc(address.zip)}</p>` : ''}
            <div class="modal-actions">
                <button type="button" class="btn btn-ghost" data-keep>Keep shopping</button>
                <button type="button" class="btn btn-primary" data-orders autofocus>View my orders</button>
            </div>
        </div>`, { label: 'Order confirmed', size: 'sm' });

    body.querySelector('[data-keep]').addEventListener('click', () => closeModal());
    body.querySelector('[data-orders]').addEventListener('click', () => {
        closeModal({ restoreFocus: false });
        navigate('orders');
    });
}
