// Product page: media, description, specs, a sticky buy box and related products.

import { api } from '../api.js';
import { state } from '../state.js';
import { categoryName, loadCatalog } from '../catalog.js';
import { priceTag, refreshShelves, shelf, wireStorefront } from '../components.js';
import { quantityInCart } from '../cart.js';
import { emptyState, esc, icon, img } from '../ui.js';

function availability(stock) {
    if (stock <= 0) return { label: 'Out of stock', tone: 'bad' };
    if (stock < 15) return { label: `Only ${stock} left`, tone: 'warn' };
    return { label: 'In stock', tone: 'good' };
}

function related(product, products) {
    const others = products.filter(p => p.productId !== product.productId);
    const sameGenre = others.filter(p => p.subCategory && p.subCategory === product.subCategory);
    const sameCategory = others.filter(p => p.categoryId === product.categoryId && !sameGenre.includes(p));
    return [...sameGenre, ...sameCategory];
}

function buyActions(product) {
    if (product.stock <= 0) {
        return '<button type="button" class="btn btn-secondary btn-lg btn-block" disabled>Out of stock</button>';
    }
    const inCart = quantityInCart(product.productId);
    const free = Number(product.price) === 0;
    if (inCart) {
        return `
            <a class="btn btn-primary btn-lg btn-block" href="#/cart">${icon('cart')} View in cart</a>
            <button type="button" class="btn btn-secondary btn-block" data-add="${product.productId}">Add another</button>
            <p class="buy-note">${icon('check')} ${inCart} in your cart</p>`;
    }
    return `<button type="button" class="btn btn-primary btn-lg btn-block" data-add="${product.productId}">${free ? 'Get it free' : 'Add to cart'}</button>`;
}

function template(product, products) {
    const category = categoryName(product.categoryId);
    const stock = availability(product.stock);
    const genre = product.subCategory || 'General';

    return `
        <div class="pdp">
            <nav class="crumbs" aria-label="Breadcrumb">
                <a href="#/">Store</a>${icon('chevron-right')}
                <a href="#/browse?cat=${product.categoryId}">${esc(category)}</a>${icon('chevron-right')}
                <span aria-current="page">${esc(product.name)}</span>
            </nav>

            <h1 class="pdp-title">${esc(product.name)}</h1>
            <div class="pdp-tags">
                ${product.featured ? '<span class="tag tag-accent">Featured</span>' : ''}
                <a class="tag" href="#/browse?sub=${encodeURIComponent(genre)}">${esc(genre)}</a>
                <a class="tag" href="#/browse?cat=${product.categoryId}">${esc(category)}</a>
            </div>

            <div class="pdp-layout">
                <div class="pdp-main">
                    <div class="pdp-media">${img(product.imageUrl, product.name, 'fetchpriority="high"')}</div>

                    <section class="pdp-section">
                        <h2 class="section-label">About this ${/game/i.test(category) ? 'game' : 'product'}</h2>
                        <p class="pdp-desc">${esc(product.description || 'No description has been added yet.')}</p>
                    </section>

                    <section class="pdp-section">
                        <h2 class="section-label">Details</h2>
                        <dl class="spec-table">
                            <div><dt>Category</dt><dd>${esc(category)}</dd></div>
                            <div><dt>Genre</dt><dd>${esc(genre)}</dd></div>
                            <div><dt>Availability</dt><dd><span class="stock-dot ${stock.tone}"></span>${stock.label}</dd></div>
                            <div><dt>Units in stock</dt><dd>${product.stock.toLocaleString('en-US')}</dd></div>
                            <div><dt>Shipping</dt><dd>Free standard shipping</dd></div>
                            <div><dt>Item number</dt><dd>GV-${String(product.productId).padStart(5, '0')}</dd></div>
                        </dl>
                    </section>
                </div>

                <aside class="pdp-buy">
                    <div class="buy-box">
                        <div class="buy-thumb">${img(product.imageUrl)}</div>
                        <span class="buy-kind">${esc(category)}</span>
                        <div class="buy-price">${priceTag(product)}</div>
                        <div class="buy-actions" id="buy-actions">${buyActions(product)}</div>
                        <dl class="buy-meta">
                            <div><dt>Genre</dt><dd>${esc(genre)}</dd></div>
                            <div><dt>Availability</dt><dd class="tone-${stock.tone}">${stock.label}</dd></div>
                            <div><dt>Shipping</dt><dd>Free</dd></div>
                        </dl>
                    </div>
                </aside>
            </div>

            ${shelf({ title: 'More like this', products: related(product, products), limit: 10 })}
        </div>`;
}

export async function render(root, { alive, params }) {
    const id = Number(params[0]);
    root.innerHTML = `
        <div class="pdp" aria-busy="true">
            <span class="skeleton skeleton-line w-30"></span>
            <span class="skeleton skeleton-title"></span>
            <div class="pdp-layout">
                <div class="pdp-main"><div class="pdp-media skeleton"></div></div>
                <aside class="pdp-buy"><div class="buy-box skeleton skeleton-buy"></div></aside>
            </div>
        </div>`;

    let product;
    let products = [];
    try {
        ({ products } = await loadCatalog());
        product = products.find(p => p.productId === id) || await api.product(id);
    } catch (error) {
        if (!alive()) return;
        root.innerHTML = emptyState({
            iconName: 'search',
            title: error.status === 404 ? 'Product not found' : 'This page could not be loaded',
            message: error.status === 404 ? 'It may have been removed from the store.' : error.message,
            actionLabel: 'Browse the store',
            href: '#/browse'
        });
        return;
    }
    if (!alive()) return;

    document.title = `${product.name} | GameVault`;
    root.innerHTML = template(product, products);
    const disposeStorefront = wireStorefront(root);
    requestAnimationFrame(() => refreshShelves(root));

    // Keep the buy box in sync with the cart (e.g. after "Add to cart").
    const unsubscribe = state.subscribe((next, previous) => {
        if (next.cart === previous.cart) return;
        const box = root.querySelector('#buy-actions');
        if (box && !box.contains(document.activeElement)) box.innerHTML = buyActions(product);
        else if (box) requestAnimationFrame(() => { box.innerHTML = buyActions(product); box.querySelector('a, button')?.focus(); });
    });

    return () => {
        disposeStorefront();
        unsubscribe();
    };
}
