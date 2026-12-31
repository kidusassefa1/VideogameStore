// Browse: full catalog grid with a filter sidebar. Filters live in the URL (#/browse?cat=2&sub=RPG).

import { api } from '../api.js';
import { state } from '../state.js';
import { categoryName, loadCatalog } from '../catalog.js';
import { cardSkeletons, productCard, wireStorefront } from '../components.js';
import { debounce, emptyState, esc, icon } from '../ui.js';
import { replaceQuery } from '../router.js';

const PRICES = [
    { value: '', label: 'Any price' },
    { value: 'free', label: 'Free', max: 0 },
    { value: '10', label: 'Under $10', max: 10 },
    { value: '20', label: 'Under $20', max: 20 },
    { value: '30', label: 'Under $30', max: 30 },
    { value: '60', label: 'Under $60', max: 60 },
    { value: 'over60', label: '$60 and above', min: 60 }
];

const SORTS = {
    featured: { label: 'Featured', fn: (a, b) => (b.featured - a.featured) || a.name.localeCompare(b.name) },
    name: { label: 'Alphabetical', fn: (a, b) => a.name.localeCompare(b.name) },
    'price-asc': { label: 'Price: Low to High', fn: (a, b) => a.price - b.price || a.name.localeCompare(b.name) },
    'price-desc': { label: 'Price: High to Low', fn: (a, b) => b.price - a.price || a.name.localeCompare(b.name) }
};

export function render(root, { alive, query }) {
    const filters = {
        cat: query.get('cat') || '',
        sub: query.get('sub') || '',
        price: PRICES.some(p => p.value === query.get('price')) ? query.get('price') : '',
        q: query.get('q') || '',
        sort: SORTS[query.get('sort')] ? query.get('sort') : 'featured'
    };

    root.innerHTML = `
        <div class="browse">
            <header class="page-head">
                <h1 class="page-title">Browse</h1>
            </header>
            <div class="browse-layout">
                <div class="browse-main">
                    <div class="browse-bar">
                        <label class="sort-control">
                            <span>Show:</span>
                            <span class="select-box select-inline">
                                <select id="sort">${Object.entries(SORTS).map(([k, s]) => `<option value="${k}">${s.label}</option>`).join('')}</select>
                                ${icon('chevron')}
                            </span>
                        </label>
                        <button type="button" class="btn btn-secondary btn-sm filters-toggle" aria-expanded="false" aria-controls="filters">
                            ${icon('sliders')} Filters <span class="filter-badge" hidden></span>
                        </button>
                    </div>
                    <div class="active-filters" id="active-filters"></div>
                    <div class="card-grid" id="results" aria-live="polite">${cardSkeletons(12)}</div>
                </div>

                <aside class="filters" id="filters" aria-label="Filters">
                    <div class="filters-head">
                        <h2>Filters <span class="filter-badge" hidden></span></h2>
                        <button type="button" class="link-btn" data-reset>Reset</button>
                    </div>
                    <label class="filter-search">
                        ${icon('search')}
                        <input id="keyword" type="search" placeholder="Keywords" autocomplete="off" aria-label="Filter by keyword">
                    </label>
                    <details class="filter-group" open>
                        <summary>Category ${icon('chevron')}</summary>
                        <div class="filter-options" data-group="cat"></div>
                    </details>
                    <details class="filter-group" open>
                        <summary>Genre ${icon('chevron')}</summary>
                        <div class="filter-options" data-group="sub"></div>
                    </details>
                    <details class="filter-group" open>
                        <summary>Price ${icon('chevron')}</summary>
                        <div class="filter-options" data-group="price"></div>
                    </details>
                </aside>
            </div>
        </div>`;

    const els = {
        results: root.querySelector('#results'),
        active: root.querySelector('#active-filters'),
        sort: root.querySelector('#sort'),
        keyword: root.querySelector('#keyword'),
        filters: root.querySelector('#filters'),
        toggle: root.querySelector('.filters-toggle'),
        groups: Object.fromEntries([...root.querySelectorAll('[data-group]')].map(el => [el.dataset.group, el]))
    };
    els.sort.value = filters.sort;
    els.keyword.value = filters.q;

    let results = [];
    let request = 0;
    const disposeStorefront = wireStorefront(root);

    const option = (group, value, label, count) => `
        <button type="button" class="filter-option" data-group="${group}" data-value="${esc(value)}" aria-pressed="${filters[group] === value}">
            <span class="filter-check">${icon('check')}</span>
            <span class="filter-label">${esc(label)}</span>
            ${count !== undefined ? `<span class="filter-count">${count}</span>` : ''}
        </button>`;

    function paintFilters() {
        const { products, categories } = state.get();

        els.groups.cat.innerHTML = categories.map(c =>
            option('cat', String(c.categoryId), c.name, products.filter(p => p.categoryId === c.categoryId).length)).join('');

        const pool = filters.cat ? products.filter(p => String(p.categoryId) === filters.cat) : products;
        const subs = [...new Set(pool.map(p => p.subCategory).filter(Boolean))].sort();
        if (filters.sub && !subs.includes(filters.sub)) filters.sub = '';
        els.groups.sub.innerHTML = subs.map(s => option('sub', s, s, pool.filter(p => p.subCategory === s).length)).join('');

        els.groups.price.innerHTML = PRICES.map(p => option('price', p.value, p.label)).join('');

        const chips = [];
        if (filters.q.trim()) chips.push(['q', `“${filters.q.trim()}”`]);
        if (filters.cat) chips.push(['cat', categoryName(Number(filters.cat))]);
        if (filters.sub) chips.push(['sub', filters.sub]);
        if (filters.price) chips.push(['price', PRICES.find(p => p.value === filters.price).label]);
        els.active.innerHTML = chips.map(([key, label]) => `
            <button type="button" class="filter-chip" data-remove="${key}" aria-label="Remove filter ${esc(label)}">${esc(label)} ${icon('x')}</button>`).join('')
            + (chips.length > 1 ? '<button type="button" class="link-btn" data-reset>Clear all</button>' : '');

        root.querySelectorAll('.filter-badge').forEach(badge => {
            badge.textContent = chips.length;
            badge.hidden = chips.length === 0;
        });
    }

    function syncUrl() {
        replaceQuery('browse', {
            q: filters.q.trim(),
            cat: filters.cat,
            sub: filters.sub,
            price: filters.price,
            sort: filters.sort === 'featured' ? '' : filters.sort
        });
    }

    // Category, genre and price go to the API; keyword matching and sorting happen here.
    async function search() {
        const id = ++request;
        const price = PRICES.find(p => p.value === filters.price) || {};
        els.results.classList.add('is-loading');
        try {
            const data = await api.products({
                cat: filters.cat || undefined,
                subCategory: filters.sub || undefined,
                minPrice: price.min,
                maxPrice: price.max
            });
            if (id !== request || !alive()) return;
            results = data;
            paintResults();
        } catch (error) {
            if (id !== request || !alive()) return;
            els.results.innerHTML = emptyState({ iconName: 'refresh', title: 'Could not load products', message: error.message, actionLabel: 'Try again', action: 'retry' });
        } finally {
            if (id === request && alive()) els.results.classList.remove('is-loading');
        }
    }

    function paintResults() {
        const q = filters.q.trim().toLowerCase();
        const list = (q
            ? results.filter(p => [p.name, p.description, p.subCategory].some(v => String(v || '').toLowerCase().includes(q)))
            : [...results]
        ).sort(SORTS[filters.sort].fn);

        els.results.innerHTML = list.length
            ? list.map(productCard).join('')
            : emptyState({ title: 'No results found', message: 'Try different keywords or remove some filters.', actionLabel: 'Reset filters', action: 'reset' });
    }

    function update({ refetch = true } = {}) {
        syncUrl();
        paintFilters();
        if (refetch) search();
        else paintResults();
    }

    function reset() {
        Object.assign(filters, { cat: '', sub: '', price: '', q: '' });
        els.keyword.value = '';
        update();
    }

    const onClick = event => {
        const opt = event.target.closest('.filter-option');
        if (opt) {
            const { group, value } = opt.dataset;
            filters[group] = filters[group] === value && group !== 'price' ? '' : value;
            if (group === 'cat') filters.sub = '';
            update();
            return;
        }
        const chip = event.target.closest('[data-remove]');
        if (chip) {
            const key = chip.dataset.remove;
            filters[key] = '';
            if (key === 'q') els.keyword.value = '';
            update({ refetch: key !== 'q' });
            return;
        }
        if (event.target.closest('[data-reset], [data-action="reset"]')) reset();
        if (event.target.closest('[data-action="retry"]')) search();
        if (event.target.closest('.filters-toggle')) {
            const open = !els.filters.classList.contains('open');
            els.filters.classList.toggle('open', open);
            els.toggle.setAttribute('aria-expanded', String(open));
        }
    };

    const onKeyword = debounce(() => {
        filters.q = els.keyword.value;
        update({ refetch: false });
    }, 200);

    const onSort = () => {
        filters.sort = els.sort.value;
        update({ refetch: false });
    };

    root.addEventListener('click', onClick);
    els.keyword.addEventListener('input', onKeyword);
    els.sort.addEventListener('change', onSort);

    loadCatalog().then(() => {
        if (!alive()) return;
        paintFilters();
        search();
    }).catch(error => {
        if (!alive()) return;
        els.results.innerHTML = emptyState({ iconName: 'refresh', title: 'Could not load the store', message: error.message, actionLabel: 'Try again', action: 'retry' });
    });

    return () => {
        disposeStorefront();
        root.removeEventListener('click', onClick);
    };
}
