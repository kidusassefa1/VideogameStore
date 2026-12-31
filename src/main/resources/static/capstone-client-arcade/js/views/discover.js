// Store home: featured hero carousel, product shelves and category tiles.

import { categoryName, loadCatalog } from '../catalog.js';
import { cardSkeletons, priceTag, refreshShelves, shelf, wireStorefront } from '../components.js';
import { refresh } from '../router.js';
import { emptyState, esc, icon, img, reducedMotion } from '../ui.js';

const HERO_SIZE = 6;

function skeleton() {
    return `
        <section class="hero is-skeleton" aria-hidden="true">
            <div class="hero-stage skeleton"></div>
            <ol class="hero-rail">${'<li class="hero-thumb skeleton"></li>'.repeat(HERO_SIZE)}</ol>
        </section>
        <section class="shelf">
            <header class="shelf-head"><span class="skeleton skeleton-line w-20"></span></header>
            <div class="shelf-track">${cardSkeletons(5)}</div>
        </section>`;
}

// Prefer games with wide key art for the hero; accessory photos don't crop well.
function heroPicks(products, categories) {
    const gameCategories = new Set(categories.filter(c => /game/i.test(c.name)).map(c => c.categoryId));
    const featured = products.filter(p => p.featured);
    const games = featured.filter(p => gameCategories.has(p.categoryId));
    const pool = games.length >= 3 ? games : featured.length ? featured : products;
    return [...pool].sort((a, b) => b.price - a.price || a.name.localeCompare(b.name)).slice(0, HERO_SIZE);
}

function hero(slides) {
    return `
        <section class="hero" aria-roledescription="carousel" aria-label="Featured">
            <div class="hero-stage">
                ${slides.map((p, i) => `
                    <article class="hero-slide ${i === 0 ? 'active' : ''}" aria-roledescription="slide" aria-label="${i + 1} of ${slides.length}" ${i === 0 ? '' : 'inert'}>
                        ${img(p.imageUrl, '', i === 0 ? 'fetchpriority="high"' : 'loading="lazy"')}
                        <div class="hero-shade"></div>
                        <div class="hero-copy">
                            <span class="hero-kicker">${esc(p.subCategory || categoryName(p.categoryId))}</span>
                            <h2 class="hero-title">${esc(p.name)}</h2>
                            <p class="hero-desc">${esc(p.description)}</p>
                            <div class="hero-price">${priceTag(p)}</div>
                            <div class="hero-actions">
                                <button type="button" class="btn btn-primary btn-lg" data-add="${p.productId}" ${p.stock <= 0 ? 'disabled' : ''}>
                                    ${Number(p.price) === 0 ? 'Get it free' : 'Add to cart'}
                                </button>
                                <a class="btn btn-glass btn-lg" href="#/product/${p.productId}">View details</a>
                            </div>
                        </div>
                    </article>`).join('')}
            </div>
            <ol class="hero-rail" aria-label="Featured titles">
                ${slides.map((p, i) => `
                    <li>
                        <button type="button" class="hero-thumb ${i === 0 ? 'active' : ''}" data-slide="${i}" aria-label="Show ${esc(p.name)}" ${i === 0 ? 'aria-current="true"' : ''}>
                            <span class="hero-thumb-fill"></span>
                            <span class="hero-thumb-img">${img(p.imageUrl)}</span>
                            <span class="hero-thumb-name">${esc(p.name)}</span>
                        </button>
                    </li>`).join('')}
            </ol>
        </section>`;
}

function categoryTiles(products, categories) {
    const tiles = categories.map(c => {
        const items = products.filter(p => p.categoryId === c.categoryId);
        if (!items.length) return '';
        const cover = items.find(p => p.featured) || items[0];
        return `
            <a class="cat-tile" href="#/browse?cat=${c.categoryId}">
                ${img(cover.imageUrl)}
                <span class="cat-tile-shade"></span>
                <span class="cat-tile-text">
                    <span class="cat-tile-name">${esc(c.name)}</span>
                    <span class="cat-tile-count">${items.length} ${items.length === 1 ? 'item' : 'items'} ${icon('chevron-right')}</span>
                </span>
            </a>`;
    }).join('');
    return tiles ? `
        <section class="section">
            <header class="shelf-head"><h2 class="shelf-title">Browse by category</h2></header>
            <div class="cat-tiles">${tiles}</div>
        </section>` : '';
}

export function render(root, { alive }) {
    root.innerHTML = `<div class="discover">${skeleton()}</div>`;
    const disposeStorefront = wireStorefront(root);
    const onRetry = event => { if (event.target.closest('[data-action="retry"]')) refresh(); };
    root.addEventListener('click', onRetry);

    function startHero(section, count) {
        if (!section || count < 2) return;
        let index = 0;
        const slides = section.querySelectorAll('.hero-slide');
        const thumbs = section.querySelectorAll('.hero-thumb');

        const show = next => {
            index = (next + count) % count;
            slides.forEach((slide, i) => {
                slide.classList.toggle('active', i === index);
                slide.toggleAttribute('inert', i !== index);
            });
            thumbs.forEach((thumb, i) => {
                thumb.classList.toggle('active', i === index);
                if (i === index) thumb.setAttribute('aria-current', 'true');
                else thumb.removeAttribute('aria-current');
            });
        };

        const onClick = event => {
            const thumb = event.target.closest('[data-slide]');
            if (thumb) show(Number(thumb.dataset.slide));
        };
        // The active thumbnail's fill animation is the autoplay timer; hovering pauses it.
        const onEnd = event => {
            if (!reducedMotion() && event.target.classList.contains('hero-thumb-fill')) show(index + 1);
        };
        const pause = on => () => section.classList.toggle('paused', on);
        const onEnter = pause(true);
        const onLeave = pause(false);

        section.addEventListener('click', onClick);
        section.addEventListener('animationend', onEnd);
        section.addEventListener('mouseenter', onEnter);
        section.addEventListener('mouseleave', onLeave);
        section.addEventListener('focusin', onEnter);
        section.addEventListener('focusout', onLeave);
    }

    loadCatalog().then(({ products, categories }) => {
        if (!alive()) return;

        const slides = heroPicks(products, categories);
        const byName = (a, b) => a.name.localeCompare(b.name);
        const featured = products.filter(p => p.featured).sort(byName);
        const free = products.filter(p => Number(p.price) === 0).sort(byName);
        const deals = products.filter(p => Number(p.price) > 0 && Number(p.price) < 30).sort((a, b) => a.price - b.price);

        root.querySelector('.discover').innerHTML = `
            ${slides.length ? hero(slides) : ''}
            ${shelf({ title: 'Featured & recommended', products: featured, href: '#/browse?sort=featured' })}
            ${shelf({ title: 'Free to play', products: free, href: '#/browse?price=free' })}
            ${categoryTiles(products, categories)}
            ${shelf({ title: 'Great picks under $30', products: deals, href: '#/browse?price=30&sort=price-asc' })}
            ${categories.map(c => shelf({
                title: c.name,
                products: products.filter(p => p.categoryId === c.categoryId).sort((a, b) => (b.featured - a.featured) || byName(a, b)),
                href: `#/browse?cat=${c.categoryId}`
            })).join('')}`;

        startHero(root.querySelector('.hero'), slides.length);
        requestAnimationFrame(() => refreshShelves(root));
    }).catch(error => {
        if (!alive()) return;
        root.querySelector('.discover').innerHTML = emptyState({
            iconName: 'refresh',
            title: 'The store could not be loaded',
            message: error.message,
            actionLabel: 'Try again',
            action: 'retry'
        });
    });

    return () => {
        disposeStorefront();
        root.removeEventListener('click', onRetry);
    };
}
