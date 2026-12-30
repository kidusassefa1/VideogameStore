// Product quick view with quantity picker and related products.

import { api } from './api.js';
import { state } from './state.js';
import { categoryName } from './catalog.js';
import { esc, icon, img, imgSrc, openModal, priceLabel, setModalLabel, showError } from './ui.js';
import { addToCart } from './cart.js';

export function stockInfo(stock) {
    if (stock <= 0) return { label: 'Out of stock', tone: 'out' };
    if (stock < 15) return { label: 'Almost gone', tone: 'low' };
    if (stock < 40) return { label: 'Selling fast', tone: 'mid' };
    return { label: 'In stock', tone: 'high' };
}

function related(product) {
    const others = state.get().products.filter(p => p.productId !== product.productId);
    const sameSub = others.filter(p => p.subCategory && p.subCategory === product.subCategory);
    const sameCat = others.filter(p => p.categoryId === product.categoryId && !sameSub.includes(p));
    return [...sameSub, ...sameCat].slice(0, 4);
}

function template(product) {
    const stock = stockInfo(product.stock);
    const inCart = state.get().cart.items.find(i => i.productId === product.productId)?.quantity || 0;
    const fill = Math.max(4, Math.min(100, product.stock));
    const more = related(product);

    return `
        <div class="pd">
            <div class="pd-media" style="--spot-img: url('${imgSrc(product.imageUrl)}')">
                ${img(product.imageUrl, product.name, '')}
                ${product.featured ? `<span class="badge badge-featured pd-badge">${icon('star')} Featured</span>` : ''}
            </div>

            <div class="pd-info">
                <p class="eyebrow-sm">${esc(categoryName(product.categoryId))} · ${esc(product.subCategory || 'General')}</p>
                <h2 class="pd-title">${esc(product.name)}</h2>
                <p class="pd-price ${Number(product.price) === 0 ? 'is-free' : ''}">${priceLabel(product.price)}</p>
                <p class="pd-desc">${esc(product.description || 'No description yet.')}</p>

                <div class="stock stock-${stock.tone}">
                    <div class="stock-row">
                        <span class="stock-label"><span class="stock-dot"></span>${stock.label}</span>
                        <span class="muted">${product.stock.toLocaleString('en-US')} available</span>
                    </div>
                    <div class="stock-bar"><span style="width: ${fill}%"></span></div>
                </div>

                <div class="pd-buy">
                    <div class="stepper" data-stepper>
                        <button type="button" data-step="-1" aria-label="Decrease quantity">${icon('minus')}</button>
                        <output data-qty aria-live="polite">1</output>
                        <button type="button" data-step="1" aria-label="Increase quantity">${icon('plus')}</button>
                    </div>
                    <button type="button" class="btn btn-primary btn-lg pd-add" data-add ${product.stock <= 0 ? 'disabled' : ''}>
                        <span class="spinner" aria-hidden="true"></span>
                        ${icon('cart')}<span>${product.stock <= 0 ? 'Out of stock' : 'Add to cart'}</span>
                    </button>
                </div>
                ${inCart ? `<p class="pd-incart">${icon('check')} ${inCart} already in your cart</p>` : ''}
            </div>
        </div>

        ${more.length ? `
        <div class="pd-related">
            <h3>You might also like</h3>
            <div class="related-row">
                ${more.map(p => `
                    <button type="button" class="related" data-related="${p.productId}">
                        <span class="related-media">${img(p.imageUrl)}</span>
                        <span class="related-name">${esc(p.name)}</span>
                        <span class="related-price">${priceLabel(p.price)}</span>
                    </button>`).join('')}
            </div>
        </div>` : ''}`;
}

function wire(body, product) {
    let quantity = 1;
    const max = Math.max(1, Math.min(10, product.stock));
    const output = body.querySelector('[data-qty]');

    body.querySelectorAll('[data-step]').forEach(button => {
        button.addEventListener('click', () => {
            quantity = Math.min(max, Math.max(1, quantity + Number(button.dataset.step)));
            output.textContent = quantity;
        });
    });

    const add = body.querySelector('[data-add]');
    add.addEventListener('click', async () => {
        add.disabled = true;
        add.classList.add('loading');
        const ok = await addToCart(product.productId, {
            source: body.querySelector('.pd-media img'),
            quantity
        });
        if (ok && body.isConnected) show(body, product);
        else if (body.isConnected) {
            add.disabled = false;
            add.classList.remove('loading');
        }
    });

    body.querySelectorAll('[data-related]').forEach(button => {
        button.addEventListener('click', () => {
            const next = state.get().products.find(p => p.productId === Number(button.dataset.related));
            if (!next) return;
            show(body, next);
            body.closest('.modal').scrollTop = 0;
        });
    });
}

function show(body, product) {
    body.innerHTML = template(product);
    setModalLabel(product.name);
    wire(body, product);
}

export async function openProduct(productId) {
    let product = state.get().products.find(p => p.productId === productId);
    if (!product) {
        try {
            product = await api.product(productId);
        } catch (error) {
            showError(error, 'Could not load that product.');
            return;
        }
    }
    const body = openModal('', { label: product.name, size: 'lg' });
    show(body, product);
}
