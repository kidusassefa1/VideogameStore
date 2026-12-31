// Reusable storefront pieces: product cards, shelves, price tags and add-to-cart wiring.

import { categoryName } from './catalog.js';
import { addToCart } from './cart.js';
import { esc, icon, img, money, reducedMotion } from './ui.js';

export function priceTag(product, cls = '') {
    const free = Number(product.price) === 0;
    return `<span class="price ${free ? 'is-free' : ''} ${cls}">${free ? 'Free' : money(product.price)}</span>`;
}

export function productTags(product) {
    const tags = [];
    if (product.stock <= 0) tags.push('<span class="tag tag-muted">Sold out</span>');
    else if (product.stock < 15) tags.push(`<span class="tag tag-warn">Only ${product.stock} left</span>`);
    return tags.join('');
}

export function productCard(product) {
    const soldOut = product.stock <= 0;
    return `
        <article class="game-card">
            <div class="game-card-media">
                ${img(product.imageUrl)}
                ${product.featured ? '<span class="game-card-flag">Featured</span>' : ''}
            </div>
            <button type="button" class="game-card-add" data-add="${product.productId}" ${soldOut ? 'disabled' : ''}
                    aria-label="Add ${esc(product.name)} to cart" title="Add to cart">${icon('plus')}</button>
            <div class="game-card-body">
                <span class="game-card-kind">${esc(product.subCategory || categoryName(product.categoryId))}</span>
                <a class="game-card-title" href="#/product/${product.productId}">${esc(product.name)}</a>
                <div class="game-card-foot">${productTags(product)}${priceTag(product)}</div>
            </div>
        </article>`;
}

export function cardSkeletons(count) {
    return Array.from({ length: count }, () => `
        <div class="game-card is-skeleton" aria-hidden="true">
            <div class="game-card-media skeleton"></div>
            <div class="game-card-body">
                <span class="skeleton skeleton-line w-30"></span>
                <span class="skeleton skeleton-line w-80"></span>
                <span class="skeleton skeleton-line w-25"></span>
            </div>
        </div>`).join('');
}

export function shelf({ title, products, href, limit = 12 }) {
    if (!products.length) return '';
    return `
        <section class="shelf">
            <header class="shelf-head">
                <h2 class="shelf-title">
                    ${href ? `<a href="${esc(href)}">${esc(title)}${icon('chevron-right')}</a>` : esc(title)}
                </h2>
                <div class="shelf-nav">
                    <button type="button" class="shelf-btn" data-shelf="-1" aria-label="Previous ${esc(title)}" disabled>${icon('chevron-left')}</button>
                    <button type="button" class="shelf-btn" data-shelf="1" aria-label="Next ${esc(title)}">${icon('chevron-right')}</button>
                </div>
            </header>
            <div class="shelf-track">${products.slice(0, limit).map(productCard).join('')}</div>
        </section>`;
}

function syncShelfButtons(track) {
    const nav = track.closest('.shelf')?.querySelector('.shelf-nav');
    if (!nav) return; // loading skeletons have no arrows
    const max = track.scrollWidth - track.clientWidth - 2;
    nav.querySelector('[data-shelf="-1"]').disabled = track.scrollLeft <= 2;
    nav.querySelector('[data-shelf="1"]').disabled = track.scrollLeft >= max;
    nav.hidden = max <= 0;
}

// Wires shelf arrows and every [data-add] button inside root. Returns a cleanup function.
export function wireStorefront(root) {
    const onClick = async event => {
        const arrow = event.target.closest('[data-shelf]');
        if (arrow) {
            const track = arrow.closest('.shelf').querySelector('.shelf-track');
            track.scrollBy({ left: Number(arrow.dataset.shelf) * track.clientWidth * 0.92, behavior: reducedMotion() ? 'auto' : 'smooth' });
            return;
        }

        const add = event.target.closest('[data-add]');
        if (add && !add.disabled) {
            add.disabled = true;
            add.classList.add('is-busy');
            const ok = await addToCart(Number(add.dataset.add));
            add.classList.remove('is-busy');
            if (ok) {
                add.classList.add('is-added');
                setTimeout(() => add.classList.remove('is-added'), 1400);
            }
            add.disabled = false;
        }
    };

    const onScroll = event => {
        if (event.target.classList?.contains('shelf-track')) syncShelfButtons(event.target);
    };
    const onResize = () => root.querySelectorAll('.shelf-track').forEach(syncShelfButtons);

    root.addEventListener('click', onClick);
    root.addEventListener('scroll', onScroll, true);
    window.addEventListener('resize', onResize);
    requestAnimationFrame(onResize);

    return () => {
        root.removeEventListener('click', onClick);
        root.removeEventListener('scroll', onScroll, true);
        window.removeEventListener('resize', onResize);
    };
}

export function refreshShelves(root) {
    root.querySelectorAll('.shelf-track').forEach(syncShelfButtons);
}
