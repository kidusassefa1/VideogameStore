// Cart page: line items, order summary, shipping address and checkout.

import { api } from '../api.js';
import { state } from '../state.js';
import { categoryName } from '../catalog.js';
import { checkout, clearCart, refreshCart, removeItem, setQuantity } from '../cart.js';
import { confirmDialog, emptyState, esc, icon, img, money, priceLabel, showError } from '../ui.js';

const ADDRESS_FIELDS = ['address', 'city', 'state', 'zip'];
const hasAddress = p => p && !p.error && ADDRESS_FIELDS.every(key => String(p[key] || '').trim());

function line(item) {
    const { product } = item;
    return `
        <article class="cart-line" data-id="${item.productId}">
            <a class="cart-line-media" href="#/product/${item.productId}" tabindex="-1" aria-hidden="true">${img(product.imageUrl)}</a>
            <div class="cart-line-info">
                <span class="cart-line-kind">${esc(product.subCategory || categoryName(product.categoryId))}</span>
                <a class="cart-line-title" href="#/product/${item.productId}">${esc(product.name)}</a>
                <span class="cart-line-unit">${priceLabel(product.price)}${Number(product.price) ? ' each' : ''}</span>
                <div class="cart-line-controls">
                    <div class="stepper">
                        <button type="button" data-action="dec" aria-label="Decrease quantity of ${esc(product.name)}" ${item.quantity <= 1 ? 'disabled' : ''}>${icon('minus')}</button>
                        <output aria-label="Quantity">${item.quantity}</output>
                        <button type="button" data-action="inc" aria-label="Increase quantity of ${esc(product.name)}">${icon('plus')}</button>
                    </div>
                    <button type="button" class="link-btn" data-action="remove">Remove</button>
                </div>
            </div>
            <div class="cart-line-total">${money(item.lineTotal)}</div>
        </article>`;
}

export function render(root, { alive }) {
    let profile = null;
    let placing = false;

    root.innerHTML = `
        <div class="cart-page">
            <header class="page-head">
                <h1 class="page-title">My Cart</h1>
            </header>
            <div id="cart-content"></div>
        </div>`;
    const content = root.querySelector('#cart-content');

    function shipTo() {
        if (!profile) return '<div class="skeleton skeleton-address"></div>';
        if (profile.error) return `<p class="notice notice-error">${esc(profile.error)}</p>`;
        if (!hasAddress(profile)) {
            return `
                <div class="notice notice-warn">
                    <span>Add a shipping address to your account before checking out.</span>
                    <a class="btn btn-secondary btn-sm" href="#/profile">Add address</a>
                </div>`;
        }
        const name = [profile.firstName, profile.lastName].filter(Boolean).join(' ');
        return `
            <div class="ship-card">
                <div>
                    ${name ? `<strong>${esc(name)}</strong>` : ''}
                    <span>${esc(profile.address)}</span>
                    <span>${esc(profile.city)}, ${esc(profile.state)} ${esc(profile.zip)}</span>
                </div>
                <a class="link-btn" href="#/profile">Change</a>
            </div>`;
    }

    function paint() {
        const { cart } = state.get();
        if (!cart.items.length) {
            content.innerHTML = emptyState({
                iconName: 'cart',
                title: 'Your cart is empty',
                message: 'Browse the store and add something you like.',
                actionLabel: 'Shop now',
                href: '#/'
            });
            return;
        }

        const ready = hasAddress(profile) && !placing;
        content.innerHTML = `
            <div class="cart-layout">
                <div class="cart-lines">
                    ${cart.items.map(line).join('')}
                    <button type="button" class="link-btn link-danger cart-clear" data-action="clear">${icon('trash')} Remove all items</button>
                </div>
                <aside class="cart-summary">
                    <h2 class="summary-title">Order summary</h2>
                    <dl class="summary">
                        <div><dt>Items (${cart.count})</dt><dd>${money(cart.total)}</dd></div>
                        <div><dt>Shipping</dt><dd class="is-free">Free</dd></div>
                        <div><dt>Taxes</dt><dd>Calculated at checkout</dd></div>
                        <div class="summary-total"><dt>Total</dt><dd>${money(cart.total)}</dd></div>
                    </dl>
                    <div class="summary-ship">
                        <h3 class="section-label">${icon('pin')} Ship to</h3>
                        ${shipTo()}
                    </div>
                    <button type="button" class="btn btn-primary btn-lg btn-block ${placing ? 'loading' : ''}" data-action="place" ${ready ? '' : 'disabled'}>
                        <span class="spinner" aria-hidden="true"></span><span>Place order</span>
                    </button>
                    <p class="summary-fine">Orders ship free. You can review every order in your order history.</p>
                </aside>
            </div>`;
    }

    function confirmation(order, snapshot) {
        content.innerHTML = `
            <section class="order-done">
                <div class="order-done-icon">${icon('check')}</div>
                <h2>Thanks for your order!</h2>
                <p class="muted">Order <strong>#${esc(order.orderId)}</strong> has been placed. ${snapshot.count} ${snapshot.count === 1 ? 'item' : 'items'} · ${money(snapshot.total)}</p>
                ${snapshot.address ? `<p class="order-done-ship">${icon('truck')} Shipping to ${esc(snapshot.address)}</p>` : ''}
                <div class="order-done-actions">
                    <a class="btn btn-primary" href="#/orders">View order history</a>
                    <a class="btn btn-secondary" href="#/">Continue shopping</a>
                </div>
            </section>`;
    }

    async function place() {
        const { cart } = state.get();
        const snapshot = {
            count: cart.count,
            total: cart.total,
            address: hasAddress(profile) ? `${profile.address}, ${profile.city}, ${profile.state} ${profile.zip}` : ''
        };
        placing = true;
        paint();
        try {
            const order = await checkout();
            placing = false;
            if (alive()) confirmation(order, snapshot);
        } catch (error) {
            placing = false;
            showError(error, 'Checkout failed.');
            await refreshCart();
            if (alive()) paint();
        }
    }

    const onClick = async event => {
        const target = event.target.closest('[data-action]');
        if (!target) return;
        const row = target.closest('.cart-line');
        const id = row ? Number(row.dataset.id) : null;
        const item = id ? state.get().cart.items.find(i => i.productId === id) : null;

        switch (target.dataset.action) {
            case 'inc':
                if (item) setQuantity(id, item.quantity + 1);
                break;
            case 'dec':
                if (item && item.quantity > 1) setQuantity(id, item.quantity - 1);
                break;
            case 'remove':
                row.classList.add('is-removing');
                removeItem(id);
                break;
            case 'clear':
                if (await confirmDialog({
                    title: 'Remove all items?',
                    message: 'Everything in your cart will be removed.',
                    confirmLabel: 'Remove all',
                    danger: true
                })) clearCart();
                break;
            case 'place':
                place();
                break;
        }
    };

    root.addEventListener('click', onClick);
    const unsubscribe = state.subscribe((next, previous) => {
        if (next.cart !== previous.cart && !placing && alive() && !content.querySelector('.order-done')) paint();
    });

    paint();
    refreshCart();
    api.profile()
        .then(p => { profile = p; })
        .catch(error => { profile = { error: error.message }; })
        .finally(() => { if (alive() && !content.querySelector('.order-done')) paint(); });

    return () => {
        root.removeEventListener('click', onClick);
        unsubscribe();
    };
}
