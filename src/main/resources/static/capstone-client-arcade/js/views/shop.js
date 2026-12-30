// Home / catalog view: hero spotlight, category tabs, filters and the product grid.

import { api } from '../api.js';
import { state } from '../state.js';
import { categoryName, loadCatalog } from '../catalog.js';
import {
    countUp, debounce, emptyState, esc, icon, img, imgSrc, isModalOpen, isTyping, priceLabel, reducedMotion
} from '../ui.js';
import { addToCart, isCartOpen } from '../cart.js';
import { openProduct, stockInfo } from '../product-modal.js';

// Filters survive navigating away and back.
const filters = { cat: '', sub: '', min: 0, max: null, q: '', sort: 'featured' };

const SORTS = {
    featured: (a, b) => (b.featured - a.featured) || a.name.localeCompare(b.name),
    'price-asc': (a, b) => a.price - b.price || a.name.localeCompare(b.name),
    'price-desc': (a, b) => b.price - a.price || a.name.localeCompare(b.name),
    name: (a, b) => a.name.localeCompare(b.name)
};

function skeletonCards(count) {
    return Array.from({ length: count }, () => `
        <div class="card card-skeleton" aria-hidden="true">
            <div class="skeleton card-skel-media"></div>
            <div class="card-body">
                <div class="skeleton skeleton-line short"></div>
                <div class="skeleton skeleton-line"></div>
                <div class="skeleton skeleton-line half"></div>
            </div>
        </div>`).join('');
}

function template() {
    return `
        <section class="hero">
            <div class="hero-bg" aria-hidden="true">
                <span class="blob blob-1"></span><span class="blob blob-2"></span><span class="blob blob-3"></span>
                <span class="hero-grid"></span>
            </div>

            <div class="hero-copy">
                <span class="eyebrow"><span class="dot-pulse"></span>Games · Gear · Accessories</span>
                <h1 class="hero-title">Level up your <span class="gradient-text">library</span>.</h1>
                <p class="hero-sub">Browse the vault, build your cart and check out in a few clicks. Every platform, every genre and all the gear to go with it.</p>
                <div class="hero-actions">
                    <button type="button" class="btn btn-primary btn-lg" data-hero="browse">Browse the vault ${icon('arrow')}</button>
                    <button type="button" class="btn btn-ghost btn-lg" data-hero="surprise">${icon('sparkles')} Surprise me</button>
                </div>
                <dl class="hero-stats">
                    <div><dt>Products</dt><dd data-stat="products">–</dd></div>
                    <div><dt>Categories</dt><dd data-stat="categories">–</dd></div>
                    <div><dt>Free to play</dt><dd data-stat="free">–</dd></div>
                </dl>
            </div>

            <div class="spotlight" id="spotlight" aria-roledescription="carousel" aria-label="Featured products">
                <div class="spotlight-card skeleton"></div>
            </div>
        </section>

        <section class="catalog" id="catalog" aria-labelledby="catalog-title">
            <div class="catalog-head">
                <div>
                    <h2 id="catalog-title" class="section-title">The Vault</h2>
                    <p class="muted" id="result-count" aria-live="polite">Loading the catalog…</p>
                </div>
                <button type="button" class="btn btn-ghost btn-sm" data-action="reset" id="reset-filters" hidden>${icon('refresh')} Reset filters</button>
            </div>

            <div class="cat-tabs" id="cat-tabs" role="tablist" aria-label="Categories"></div>

            <div class="toolbar">
                <label class="search-box">
                    ${icon('search')}
                    <input id="search" type="search" placeholder="Search games and gear…" autocomplete="off" aria-label="Search products">
                    <kbd aria-hidden="true">/</kbd>
                </label>

                <div class="price-filter">
                    <span class="toolbar-label">Price</span>
                    <div class="dual-range">
                        <div class="dual-track"><div class="dual-fill" id="dual-fill"></div></div>
                        <input type="range" id="min-price" min="0" step="1" aria-label="Minimum price">
                        <input type="range" id="max-price" min="0" step="1" aria-label="Maximum price">
                    </div>
                    <output id="price-out" class="price-out"></output>
                </div>

                <label class="select-box">
                    <span class="sr-only">Sort by</span>
                    <select id="sort">
                        <option value="featured">Featured first</option>
                        <option value="price-asc">Price: low to high</option>
                        <option value="price-desc">Price: high to low</option>
                        <option value="name">Name A–Z</option>
                    </select>
                    ${icon('chevron')}
                </label>
            </div>

            <div class="chips" id="sub-chips" role="group" aria-label="Subcategories"></div>

            <div class="grid" id="grid">${skeletonCards(8)}</div>
        </section>`;
}

function card(product, index) {
    const stock = stockInfo(product.stock);
    const free = Number(product.price) === 0;
    const soldOut = product.stock <= 0;

    return `
        <article class="card" style="--i: ${Math.min(index, 16)}">
            <button type="button" class="card-media" data-action="view" data-id="${product.productId}" aria-label="Quick view: ${esc(product.name)}">
                ${img(product.imageUrl)}
                <span class="badges">
                    ${product.featured ? `<span class="badge badge-featured">${icon('star')} Featured</span>` : ''}
                    ${free ? '<span class="badge badge-free">Free</span>' : ''}
                    ${stock.tone === 'low' || soldOut ? `<span class="badge badge-low">${soldOut ? 'Sold out' : `Only ${product.stock} left`}</span>` : ''}
                </span>
                <span class="quick">${icon('eye')} Quick view</span>
            </button>
            <div class="card-body">
                <p class="card-meta">${esc(product.subCategory || 'General')} · ${esc(categoryName(product.categoryId))}</p>
                <h3 class="card-title">${esc(product.name)}</h3>
                <div class="card-foot">
                    <span class="price ${free ? 'is-free' : ''}">${priceLabel(product.price)}</span>
                    <button type="button" class="add-btn" data-action="add" data-id="${product.productId}" ${soldOut ? 'disabled' : ''} aria-label="Add ${esc(product.name)} to cart">
                        ${icon('plus')}
                    </button>
                </div>
            </div>
            <span class="card-shine" aria-hidden="true"></span>
        </article>`;
}

export function render(root, { alive }) {
    root.innerHTML = template();

    const $ = id => root.querySelector(`#${id}`);
    const els = {
        spotlight: $('spotlight'),
        catalog: $('catalog'),
        count: $('result-count'),
        reset: $('reset-filters'),
        tabs: $('cat-tabs'),
        search: $('search'),
        min: $('min-price'),
        max: $('max-price'),
        fill: $('dual-fill'),
        priceOut: $('price-out'),
        sort: $('sort'),
        chips: $('sub-chips'),
        grid: $('grid')
    };

    let maxBound = 100;
    let results = [];
    let request = 0;
    let spotlightStarted = false;
    const disposers = [];

    const listen = (target, type, handler, options) => {
        target.addEventListener(type, handler, options);
        disposers.push(() => target.removeEventListener(type, handler, options));
    };

    /* ----- Hero ----- */

    function paintStats({ products, categories }) {
        const values = {
            products: products.length,
            categories: categories.length,
            free: products.filter(p => Number(p.price) === 0).length
        };
        root.querySelectorAll('[data-stat]').forEach(el => countUp(el, values[el.dataset.stat]));
    }

    function startSpotlight(products) {
        const featured = products.filter(p => p.featured);
        const pool = (featured.length ? featured : products).slice();
        for (let i = pool.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [pool[i], pool[j]] = [pool[j], pool[i]];
        }
        const slides = pool.slice(0, 6);
        if (!slides.length) {
            els.spotlight.innerHTML = '';
            return;
        }

        let index = 0;

        const show = next => {
            index = (next + slides.length) % slides.length;
            const p = slides[index];
            els.spotlight.innerHTML = `
                <article class="spotlight-card" style="--spot-img: url('${imgSrc(p.imageUrl)}')" aria-roledescription="slide" aria-label="${index + 1} of ${slides.length}">
                    <button type="button" class="spotlight-media" data-spot="view" data-id="${p.productId}" aria-label="View ${esc(p.name)}">
                        ${img(p.imageUrl, '', '')}
                    </button>
                    <div class="spotlight-info">
                        <span class="badge badge-featured">${icon('star')} Featured</span>
                        <h3>${esc(p.name)}</h3>
                        <p class="muted clamp-2">${esc(p.description)}</p>
                        <div class="spotlight-foot">
                            <span class="price price-lg ${Number(p.price) === 0 ? 'is-free' : ''}">${priceLabel(p.price)}</span>
                            <button type="button" class="btn btn-primary btn-sm" data-spot="add" data-id="${p.productId}">${icon('cart')} Add to cart</button>
                        </div>
                    </div>
                    <div class="spotlight-nav">
                        ${slides.map((_, i) => `<button type="button" class="dot ${i === index ? 'active' : ''}" data-dot="${i}" aria-label="Show featured item ${i + 1}" ${i === index ? 'aria-current="true"' : ''}></button>`).join('')}
                    </div>
                    ${reducedMotion() || slides.length < 2 ? '' : '<span class="spotlight-progress"></span>'}
                </article>`;
        };

        show(0);

        // The progress bar's animation is the timer: it pauses on hover/focus and advances when it ends.
        const pause = on => els.spotlight.classList.toggle('paused', on);
        listen(els.spotlight, 'animationend', event => {
            if (event.target.classList.contains('spotlight-progress')) show(index + 1);
        });
        listen(els.spotlight, 'mouseenter', () => pause(true));
        listen(els.spotlight, 'mouseleave', () => pause(els.spotlight.contains(document.activeElement)));
        listen(els.spotlight, 'focusin', () => pause(true));
        listen(els.spotlight, 'focusout', event => pause(els.spotlight.contains(event.relatedTarget)));
        listen(els.spotlight, 'click', event => {
            const dot = event.target.closest('[data-dot]');
            if (dot) {
                show(Number(dot.dataset.dot));
                return;
            }
            const action = event.target.closest('[data-spot]');
            if (!action) return;
            const id = Number(action.dataset.id);
            if (action.dataset.spot === 'view') openProduct(id);
            else addToCart(id, { source: els.spotlight.querySelector('.spotlight-media img') });
        });
    }

    /* ----- Filters ----- */

    function filtersActive() {
        return Boolean(filters.cat || filters.sub || filters.q.trim() || filters.min > 0 || filters.max < maxBound);
    }

    function paintTabs() {
        const { categories } = state.get();
        const tabs = [{ categoryId: '', name: 'All' }, ...categories];
        els.tabs.innerHTML = tabs.map(c => `
            <button type="button" role="tab" class="cat-tab" data-cat="${c.categoryId}" aria-selected="${String(c.categoryId) === String(filters.cat)}">
                ${esc(c.name)}
            </button>`).join('') + '<span class="cat-indicator" aria-hidden="true"></span>';
        requestAnimationFrame(moveIndicator);
    }

    function moveIndicator() {
        const active = els.tabs.querySelector('[aria-selected="true"]');
        const indicator = els.tabs.querySelector('.cat-indicator');
        if (!active || !indicator) return;
        indicator.style.width = `${active.offsetWidth}px`;
        indicator.style.transform = `translateX(${active.offsetLeft}px)`;
    }

    function paintChips() {
        const { products } = state.get();
        const pool = filters.cat ? products.filter(p => String(p.categoryId) === String(filters.cat)) : products;
        const subs = [...new Set(pool.map(p => p.subCategory).filter(Boolean))].sort();
        if (filters.sub && !subs.includes(filters.sub)) filters.sub = '';

        els.chips.innerHTML = ['', ...subs].map(sub => {
            const count = sub ? pool.filter(p => p.subCategory === sub).length : pool.length;
            return `
                <button type="button" class="chip" data-sub="${esc(sub)}" aria-pressed="${sub === filters.sub}">
                    ${sub ? esc(sub) : 'Everything'}<span class="chip-count">${count}</span>
                </button>`;
        }).join('');
    }

    function paintPrice() {
        const low = (filters.min / maxBound) * 100;
        const high = (filters.max / maxBound) * 100;
        els.fill.style.left = `${low}%`;
        els.fill.style.right = `${100 - high}%`;
        els.priceOut.textContent = `$${filters.min} – $${filters.max}${filters.max >= maxBound ? '+' : ''}`;
    }

    const searchSoon = debounce(() => runSearch(), 220);

    /* ----- Results ----- */

    async function runSearch() {
        const id = ++request;
        els.grid.setAttribute('aria-busy', 'true');
        els.grid.classList.add('is-loading');

        // Category, subcategory and price are filtered by the API; text search and sorting run here.
        const params = {
            cat: filters.cat || undefined,
            subCategory: filters.sub || undefined,
            minPrice: filters.min > 0 ? filters.min : undefined,
            maxPrice: filters.max < maxBound ? filters.max : undefined
        };

        try {
            const data = await api.products(params);
            if (id !== request || !alive()) return;
            results = data;
            paintGrid();
        } catch (error) {
            if (id !== request || !alive()) return;
            els.count.textContent = 'Something went wrong';
            els.grid.innerHTML = emptyState({
                iconName: 'refresh',
                title: 'Could not load products',
                message: error.message,
                actionLabel: 'Try again',
                action: 'retry'
            });
        } finally {
            if (id === request && alive()) {
                els.grid.removeAttribute('aria-busy');
                els.grid.classList.remove('is-loading');
            }
        }
    }

    function visibleProducts() {
        const q = filters.q.trim().toLowerCase();
        const matches = q
            ? results.filter(p => [p.name, p.description, p.subCategory].some(v => String(v || '').toLowerCase().includes(q)))
            : results;
        return [...matches].sort(SORTS[filters.sort] || SORTS.featured);
    }

    function paintGrid() {
        const list = visibleProducts();
        const total = state.get().products.length;
        els.count.textContent = filtersActive()
            ? `Showing ${list.length} of ${total} ${total === 1 ? 'item' : 'items'}`
            : `${list.length} ${list.length === 1 ? 'item' : 'items'} in the vault`;
        els.reset.hidden = !filtersActive();

        els.grid.innerHTML = list.length
            ? list.map(card).join('')
            : emptyState({
                iconName: 'search',
                title: 'Nothing in the vault matches that',
                message: 'Try a different search or loosen the filters.',
                actionLabel: 'Reset filters',
                action: 'reset'
            });
    }

    function resetFilters() {
        Object.assign(filters, { cat: '', sub: '', min: 0, max: maxBound, q: '' });
        els.search.value = '';
        els.min.value = 0;
        els.max.value = maxBound;
        paintTabs();
        paintChips();
        paintPrice();
        runSearch();
    }

    /* ----- Events ----- */

    listen(els.tabs, 'click', event => {
        const tab = event.target.closest('[data-cat]');
        if (!tab || tab.dataset.cat === String(filters.cat)) return;
        filters.cat = tab.dataset.cat;
        els.tabs.querySelectorAll('[data-cat]').forEach(t => t.setAttribute('aria-selected', String(t === tab)));
        moveIndicator();
        tab.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' });
        paintChips();
        runSearch();
    });

    listen(els.chips, 'click', event => {
        const chip = event.target.closest('[data-sub]');
        if (!chip) return;
        filters.sub = chip.dataset.sub === filters.sub ? '' : chip.dataset.sub;
        els.chips.querySelectorAll('[data-sub]').forEach(c => c.setAttribute('aria-pressed', String(c.dataset.sub === filters.sub)));
        runSearch();
    });

    listen(els.search, 'input', () => {
        filters.q = els.search.value;
        paintGrid();
    });

    listen(els.sort, 'change', () => {
        filters.sort = els.sort.value;
        paintGrid();
    });

    listen(els.min, 'input', () => {
        filters.min = Math.min(Number(els.min.value), filters.max);
        els.min.value = filters.min;
        paintPrice();
        searchSoon();
    });

    listen(els.max, 'input', () => {
        filters.max = Math.max(Number(els.max.value), filters.min);
        els.max.value = filters.max;
        paintPrice();
        searchSoon();
    });

    listen(root, 'click', event => {
        const hero = event.target.closest('[data-hero]');
        if (hero?.dataset.hero === 'browse') {
            els.catalog.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth' });
        } else if (hero?.dataset.hero === 'surprise') {
            const { products } = state.get();
            if (products.length) openProduct(products[Math.floor(Math.random() * products.length)].productId);
        }

        const action = event.target.closest('[data-action]');
        if (!action || !els.catalog.contains(action)) return;
        const id = Number(action.dataset.id);
        switch (action.dataset.action) {
            case 'add':
                addToCart(id, { source: action.closest('.card').querySelector('.card-media img') });
                break;
            case 'view':
                openProduct(id);
                break;
            case 'reset':
                resetFilters();
                break;
            case 'retry':
                setup();
                break;
        }
    });

    // Press "/" anywhere to jump to search.
    listen(document, 'keydown', event => {
        if (event.key !== '/' || isTyping(event.target) || isModalOpen() || isCartOpen()) return;
        event.preventDefault();
        els.search.focus();
        els.search.scrollIntoView({ block: 'center', behavior: reducedMotion() ? 'auto' : 'smooth' });
    });

    listen(window, 'resize', debounce(moveIndicator, 100));

    // 3D tilt and light sheen that follow the pointer.
    if (!reducedMotion() && matchMedia('(hover: hover)').matches) {
        listen(els.grid, 'pointermove', event => {
            const el = event.target.closest('.card:not(.card-skeleton)');
            if (!el) return;
            const rect = el.getBoundingClientRect();
            const x = (event.clientX - rect.left) / rect.width - 0.5;
            const y = (event.clientY - rect.top) / rect.height - 0.5;
            el.style.setProperty('--rx', `${(-y * 7).toFixed(2)}deg`);
            el.style.setProperty('--ry', `${(x * 9).toFixed(2)}deg`);
            el.style.setProperty('--mx', `${((x + 0.5) * 100).toFixed(1)}%`);
            el.style.setProperty('--my', `${((y + 0.5) * 100).toFixed(1)}%`);
        });
        listen(els.grid, 'pointerout', event => {
            const el = event.target.closest('.card');
            if (el && !el.contains(event.relatedTarget)) {
                el.style.removeProperty('--rx');
                el.style.removeProperty('--ry');
            }
        });
    }

    /* ----- Boot ----- */

    function setup() {
        els.grid.innerHTML = skeletonCards(8);
        els.count.textContent = 'Loading the catalog…';

        loadCatalog().then(catalog => {
            if (!alive()) return;

            const highest = Math.max(0, ...catalog.products.map(p => Number(p.price)));
            maxBound = Math.max(10, Math.ceil(highest / 10) * 10);
            if (filters.max === null || filters.max > maxBound) filters.max = maxBound;
            filters.min = Math.min(filters.min, filters.max);

            els.min.max = els.max.max = maxBound;
            els.min.value = filters.min;
            els.max.value = filters.max;
            els.search.value = filters.q;
            els.sort.value = filters.sort;

            paintStats(catalog);
            if (!spotlightStarted) {
                spotlightStarted = true;
                startSpotlight(catalog.products);
            }
            paintTabs();
            paintChips();
            paintPrice();
            runSearch();
        }).catch(error => {
            if (!alive()) return;
            els.count.textContent = 'Something went wrong';
            els.spotlight.innerHTML = '';
            els.grid.innerHTML = emptyState({
                iconName: 'refresh',
                title: 'Could not load the catalog',
                message: error.message,
                actionLabel: 'Try again',
                action: 'retry'
            });
        });
    }

    setup();

    return () => disposers.forEach(dispose => dispose());
}
