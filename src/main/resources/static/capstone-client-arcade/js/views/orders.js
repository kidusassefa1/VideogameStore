// Order history: summary stats plus expandable order cards.

import { api } from '../api.js';
import { countUp, emptyState, esc, formatDate, icon, img, money } from '../ui.js';
import { navigate } from '../router.js';

function skeleton() {
    return Array.from({ length: 3 }, () => '<div class="order skeleton skeleton-order" aria-hidden="true"></div>').join('');
}

function orderCard(order, index) {
    const count = order.items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = Number(order.total) - Number(order.shippingAmount || 0);
    const open = index === 0;
    const thumbs = order.items.slice(0, 4);
    const extra = order.items.length - thumbs.length;

    return `
        <article class="order ${open ? 'open' : ''}" style="--i: ${Math.min(index, 10)}">
            <button type="button" class="order-head" aria-expanded="${open}" aria-controls="order-${order.orderId}">
                <span class="order-icon">${icon('package')}</span>
                <span class="order-id">
                    <span class="order-num">Order #${esc(order.orderId)}</span>
                    <span class="muted small">${formatDate(order.date, { month: 'long', day: 'numeric', year: 'numeric' })} · ${count} ${count === 1 ? 'item' : 'items'}</span>
                </span>
                <span class="order-thumbs" aria-hidden="true">
                    ${thumbs.map(item => img(item.imageUrl)).join('')}
                    ${extra > 0 ? `<span class="thumb-more">+${extra}</span>` : ''}
                </span>
                <span class="order-total">${money(order.total)}</span>
                ${icon('chevron', 'chev')}
            </button>

            <div class="order-body" id="order-${order.orderId}">
                <div class="order-body-inner">
                    <ul class="order-items">
                        ${order.items.map(item => `
                            <li>
                                <span class="oi-media">${img(item.imageUrl)}</span>
                                <span class="oi-info">
                                    <strong>${esc(item.name)}</strong>
                                    <span class="muted small">${item.quantity} × ${money(item.salesPrice)}</span>
                                </span>
                                <span class="oi-total">${money(item.lineTotal)}</span>
                            </li>`).join('')}
                    </ul>
                    <div class="order-foot">
                        <p class="order-ship">${icon('truck')}
                            <span>Shipped to <strong>${esc(order.address || 'No address on file')}</strong>${order.city ? `, ${esc(order.city)}, ${esc(order.state)} ${esc(order.zip)}` : ''}</span>
                        </p>
                        <dl class="summary summary-compact">
                            <div><dt>Subtotal</dt><dd>${money(subtotal)}</dd></div>
                            <div><dt>Shipping</dt><dd>${Number(order.shippingAmount) ? money(order.shippingAmount) : '<span class="free">Free</span>'}</dd></div>
                            <div class="summary-total"><dt>Total</dt><dd>${money(order.total)}</dd></div>
                        </dl>
                    </div>
                </div>
            </div>
        </article>`;
}

export async function render(root, { alive }) {
    root.innerHTML = `
        <section class="page">
            <header class="page-head">
                <div>
                    <p class="eyebrow-sm">Account</p>
                    <h1 class="page-title">Your orders</h1>
                </div>
            </header>
            <div class="stat-row" id="order-stats">
                ${['Orders', 'Items bought', 'Lifetime spend'].map(label => `
                    <div class="stat-card"><span class="stat-label">${label}</span><span class="stat-value">–</span></div>`).join('')}
            </div>
            <div class="orders" id="orders">${skeleton()}</div>
        </section>`;

    const list = root.querySelector('#orders');
    const stats = root.querySelector('#order-stats');

    list.addEventListener('click', event => {
        const head = event.target.closest('.order-head');
        if (head) {
            const order = head.closest('.order');
            const open = !order.classList.contains('open');
            order.classList.toggle('open', open);
            head.setAttribute('aria-expanded', String(open));
            return;
        }
        if (event.target.closest('[data-action="shop"]')) navigate('');
        if (event.target.closest('[data-action="retry"]')) render(root, { alive });
    });

    let orders;
    try {
        orders = await api.orders();
    } catch (error) {
        if (!alive()) return;
        stats.hidden = true;
        list.innerHTML = emptyState({
            iconName: 'refresh',
            title: 'Could not load your orders',
            message: error.message,
            actionLabel: 'Try again',
            action: 'retry'
        });
        return;
    }
    if (!alive()) return;

    if (!orders.length) {
        stats.hidden = true;
        list.innerHTML = emptyState({
            iconName: 'package',
            title: 'No orders yet',
            message: 'When you check out, your orders will show up here with everything you bought.',
            actionLabel: 'Start shopping',
            action: 'shop'
        });
        return;
    }

    const items = orders.reduce((sum, o) => sum + o.items.reduce((s, i) => s + i.quantity, 0), 0);
    const spend = orders.reduce((sum, o) => sum + Number(o.total), 0);
    const values = [orders.length, items, spend];
    stats.querySelectorAll('.stat-value').forEach((el, i) => {
        countUp(el, values[i], i === 2 ? { format: money } : undefined);
    });

    list.innerHTML = orders.map(orderCard).join('');
}
