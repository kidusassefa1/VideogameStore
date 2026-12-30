// Store manager for administrators: product and category CRUD.

import { api } from '../api.js';
import { state } from '../state.js';
import { categoryName, loadCatalog } from '../catalog.js';
import { IMAGE_BASE } from '../config.js';
import {
    closeModal, confirmDialog, emptyState, esc, icon, img, imgSrc, money, openModal, showError, toast
} from '../ui.js';

let tab = 'products';
let photos = null;

function loadPhotos() {
    if (!photos) {
        photos = fetch(`${IMAGE_BASE}photos.json`)
            .then(response => (response.ok ? response.json() : []))
            .catch(() => []);
    }
    return photos;
}

/* ---------- Product form ---------- */

async function productForm(existing, onSaved) {
    const { categories, products } = state.get();
    const editing = Boolean(existing);
    const p = existing || { name: '', price: '', categoryId: categories[0]?.categoryId, subCategory: '', stock: 0, featured: false, imageUrl: '', description: '' };
    const subs = [...new Set(products.map(x => x.subCategory).filter(Boolean))].sort();
    const images = await loadPhotos();

    const body = openModal(`
        <form class="form" novalidate>
            <h2 class="modal-title">${editing ? 'Edit product' : 'New product'}</h2>
            <div class="pf-layout">
                <div class="pf-preview">
                    <img id="pf-img" src="${imgSrc(p.imageUrl)}" alt="" onerror="this.onerror=null;this.src='${IMAGE_BASE}no-image.jpg'">
                    <span class="muted small">Preview</span>
                </div>
                <div class="form-grid">
                    <label class="field span-2"><span>Name</span><input name="name" required autofocus></label>
                    <label class="field"><span>Price ($)</span><input name="price" type="number" min="0" step="0.01" inputmode="decimal" required></label>
                    <label class="field"><span>Stock</span><input name="stock" type="number" min="0" step="1" inputmode="numeric" required></label>
                    <label class="field"><span>Category</span>
                        <span class="select-box select-block">
                            <select name="categoryId">${categories.map(c => `<option value="${c.categoryId}">${esc(c.name)}</option>`).join('')}</select>
                            ${icon('chevron')}
                        </span>
                    </label>
                    <label class="field"><span>Subcategory</span><input name="subCategory" list="pf-subs" placeholder="e.g. RPG"></label>
                    <label class="field span-2"><span>Image file</span><input name="imageUrl" list="pf-images" placeholder="e.g. elden-ring.jpg" spellcheck="false"></label>
                    <label class="field span-2"><span>Description</span><textarea name="description" rows="3"></textarea></label>
                    <label class="check span-2"><input type="checkbox" name="featured"><span class="check-box">${icon('check')}</span> Feature this product on the home page</label>
                </div>
            </div>
            <datalist id="pf-subs">${subs.map(s => `<option value="${esc(s)}">`).join('')}</datalist>
            <datalist id="pf-images">${images.map(s => `<option value="${esc(s)}">`).join('')}</datalist>
            <p class="form-error" role="alert" hidden></p>
            <div class="modal-actions">
                <button type="button" class="btn btn-ghost" data-cancel>Cancel</button>
                <button type="submit" class="btn btn-primary"><span class="spinner" aria-hidden="true"></span><span>${editing ? 'Save changes' : 'Create product'}</span></button>
            </div>
        </form>`, { label: editing ? 'Edit product' : 'New product', size: 'lg' });

    const form = body.querySelector('form');
    const el = form.elements;
    el.name.value = p.name;
    el.price.value = p.price;
    el.stock.value = p.stock;
    el.categoryId.value = p.categoryId ?? '';
    el.subCategory.value = p.subCategory || '';
    el.imageUrl.value = p.imageUrl || '';
    el.description.value = p.description || '';
    el.featured.checked = Boolean(p.featured);

    const preview = body.querySelector('#pf-img');
    el.imageUrl.addEventListener('input', () => {
        preview.onerror = () => { preview.onerror = null; preview.src = `${IMAGE_BASE}no-image.jpg`; };
        preview.src = imgSrc(el.imageUrl.value.trim());
    });

    body.querySelector('[data-cancel]').addEventListener('click', () => closeModal());

    form.addEventListener('submit', async event => {
        event.preventDefault();
        const error = form.querySelector('.form-error');
        error.hidden = true;

        const price = Number(el.price.value);
        const stock = Number(el.stock.value);
        const problem = !el.name.value.trim() ? 'Give the product a name.'
            : el.price.value === '' || !(price >= 0) ? 'Enter a price of 0 or more.'
            : el.stock.value === '' || !Number.isInteger(stock) || stock < 0 ? 'Stock must be a whole number of 0 or more.'
            : !el.categoryId.value ? 'Create a category first.'
            : '';
        if (problem) {
            error.textContent = problem;
            error.hidden = false;
            return;
        }

        const payload = {
            name: el.name.value.trim(),
            price: Math.round(price * 100) / 100,
            stock,
            categoryId: Number(el.categoryId.value),
            subCategory: el.subCategory.value.trim(),
            imageUrl: el.imageUrl.value.trim(),
            description: el.description.value.trim(),
            featured: el.featured.checked
        };

        const submit = form.querySelector('[type="submit"]');
        submit.disabled = true;
        submit.classList.add('loading');
        try {
            if (editing) await api.updateProduct(existing.productId, payload);
            else await api.createProduct(payload);
            closeModal();
            toast(editing ? `${payload.name} updated` : `${payload.name} created`, 'success');
            onSaved();
        } catch (err) {
            error.textContent = err.message;
            error.hidden = false;
        } finally {
            submit.disabled = false;
            submit.classList.remove('loading');
        }
    });
}

/* ---------- Category form ---------- */

function categoryForm(existing, onSaved) {
    const editing = Boolean(existing);
    const body = openModal(`
        <form class="form" novalidate>
            <h2 class="modal-title">${editing ? 'Edit category' : 'New category'}</h2>
            <label class="field"><span>Name</span><input name="name" required autofocus></label>
            <label class="field"><span>Description</span><textarea name="description" rows="3"></textarea></label>
            <p class="form-error" role="alert" hidden></p>
            <div class="modal-actions">
                <button type="button" class="btn btn-ghost" data-cancel>Cancel</button>
                <button type="submit" class="btn btn-primary"><span class="spinner" aria-hidden="true"></span><span>${editing ? 'Save changes' : 'Create category'}</span></button>
            </div>
        </form>`, { label: editing ? 'Edit category' : 'New category', size: 'sm' });

    const form = body.querySelector('form');
    form.elements.name.value = existing?.name || '';
    form.elements.description.value = existing?.description || '';
    body.querySelector('[data-cancel]').addEventListener('click', () => closeModal());

    form.addEventListener('submit', async event => {
        event.preventDefault();
        const error = form.querySelector('.form-error');
        const payload = { name: form.elements.name.value.trim(), description: form.elements.description.value.trim() };
        if (!payload.name) {
            error.textContent = 'Give the category a name.';
            error.hidden = false;
            return;
        }

        const submit = form.querySelector('[type="submit"]');
        submit.disabled = true;
        submit.classList.add('loading');
        try {
            if (editing) await api.updateCategory(existing.categoryId, payload);
            else await api.createCategory(payload);
            closeModal();
            toast(editing ? `${payload.name} updated` : `${payload.name} created`, 'success');
            onSaved();
        } catch (err) {
            error.textContent = err.message;
            error.hidden = false;
        } finally {
            submit.disabled = false;
            submit.classList.remove('loading');
        }
    });
}

/* ---------- View ---------- */

export function render(root, { alive }) {
    const filter = { q: '', cat: '' };

    root.innerHTML = `
        <section class="page">
            <header class="page-head">
                <div>
                    <p class="eyebrow-sm">${icon('shield')} Admin</p>
                    <h1 class="page-title">Store manager</h1>
                </div>
                <button type="button" class="btn btn-primary" data-new></button>
            </header>

            <div class="stat-row" id="admin-stats"></div>

            <div class="seg" role="tablist" aria-label="Manage">
                <button type="button" role="tab" data-tab="products">${icon('layers')} Products</button>
                <button type="button" role="tab" data-tab="categories">${icon('tag')} Categories</button>
            </div>

            <div id="admin-panel" class="admin-panel"><div class="skeleton skeleton-table"></div></div>
        </section>`;

    const panel = root.querySelector('#admin-panel');
    const newButton = root.querySelector('[data-new]');

    function paintStats() {
        const { products, categories } = state.get();
        const units = products.reduce((sum, p) => sum + p.stock, 0);
        const value = products.reduce((sum, p) => sum + p.stock * Number(p.price), 0);
        root.querySelector('#admin-stats').innerHTML = [
            ['Products', products.length.toLocaleString('en-US')],
            ['Categories', categories.length],
            ['Units in stock', units.toLocaleString('en-US')],
            ['Inventory value', money(value)]
        ].map(([label, v]) => `<div class="stat-card"><span class="stat-label">${label}</span><span class="stat-value">${v}</span></div>`).join('');
    }

    function paintTabs() {
        root.querySelectorAll('[data-tab]').forEach(t => t.setAttribute('aria-selected', String(t.dataset.tab === tab)));
        newButton.innerHTML = `${icon('plus')} ${tab === 'products' ? 'New product' : 'New category'}`;
    }

    function productRows() {
        const q = filter.q.trim().toLowerCase();
        const rows = state.get().products
            .filter(p => !filter.cat || String(p.categoryId) === filter.cat)
            .filter(p => !q || p.name.toLowerCase().includes(q) || String(p.subCategory || '').toLowerCase().includes(q))
            .sort((a, b) => a.name.localeCompare(b.name));

        if (!rows.length) return `<tr><td colspan="6">${emptyState({ iconName: 'search', title: 'No products match' })}</td></tr>`;

        return rows.map(p => `
            <tr data-id="${p.productId}">
                <td>
                    <span class="cell-product">
                        <span class="cell-thumb">${img(p.imageUrl)}</span>
                        <span><strong>${esc(p.name)}</strong><span class="muted small">${esc(p.subCategory || 'General')}</span></span>
                    </span>
                </td>
                <td class="hide-sm">${esc(categoryName(p.categoryId))}</td>
                <td class="num">${money(p.price)}</td>
                <td class="num hide-sm"><span class="stock-chip ${p.stock < 15 ? 'low' : ''}">${p.stock.toLocaleString('en-US')}</span></td>
                <td>
                    <button type="button" class="switch" role="switch" aria-checked="${Boolean(p.featured)}" data-feature aria-label="Featured: ${esc(p.name)}"><span></span></button>
                </td>
                <td class="actions">
                    <button type="button" class="icon-btn icon-btn-sm" data-edit aria-label="Edit ${esc(p.name)}">${icon('edit')}</button>
                    <button type="button" class="icon-btn icon-btn-sm danger" data-delete aria-label="Delete ${esc(p.name)}">${icon('trash')}</button>
                </td>
            </tr>`).join('');
    }

    function paintProducts() {
        const { categories } = state.get();
        panel.innerHTML = `
            <div class="toolbar toolbar-admin">
                <label class="search-box">${icon('search')}<input type="search" data-filter-q placeholder="Filter products…" aria-label="Filter products"></label>
                <label class="select-box">
                    <span class="sr-only">Category</span>
                    <select data-filter-cat>
                        <option value="">All categories</option>
                        ${categories.map(c => `<option value="${c.categoryId}">${esc(c.name)}</option>`).join('')}
                    </select>
                    ${icon('chevron')}
                </label>
            </div>
            <div class="table-wrap panel">
                <table class="table">
                    <thead>
                        <tr>
                            <th>Product</th><th class="hide-sm">Category</th><th class="num">Price</th>
                            <th class="num hide-sm">Stock</th><th>Featured</th><th><span class="sr-only">Actions</span></th>
                        </tr>
                    </thead>
                    <tbody>${productRows()}</tbody>
                </table>
            </div>`;
        panel.querySelector('[data-filter-q]').value = filter.q;
        panel.querySelector('[data-filter-cat]').value = filter.cat;
    }

    function paintCategories() {
        const { categories, products } = state.get();
        panel.innerHTML = categories.length ? `
            <div class="cat-grid">
                ${categories.map((c, i) => {
                    const count = products.filter(p => p.categoryId === c.categoryId).length;
                    return `
                    <article class="cat-card panel" data-id="${c.categoryId}" style="--i: ${i}">
                        <div class="cat-card-head">
                            <span class="cat-icon">${icon('tag')}</span>
                            <div class="cat-card-actions">
                                <button type="button" class="icon-btn icon-btn-sm" data-edit aria-label="Edit ${esc(c.name)}">${icon('edit')}</button>
                                <button type="button" class="icon-btn icon-btn-sm danger" data-delete aria-label="Delete ${esc(c.name)}">${icon('trash')}</button>
                            </div>
                        </div>
                        <h3>${esc(c.name)}</h3>
                        <p class="muted">${esc(c.description || 'No description.')}</p>
                        <p class="cat-count">${count} ${count === 1 ? 'product' : 'products'}</p>
                    </article>`;
                }).join('')}
            </div>` : `<div class="panel">${emptyState({ iconName: 'tag', title: 'No categories yet' })}</div>`;
    }

    function paint() {
        if (!alive()) return;
        paintStats();
        paintTabs();
        if (tab === 'products') paintProducts();
        else paintCategories();
    }

    async function reload() {
        try {
            await loadCatalog(true);
        } catch (error) {
            showError(error, 'Could not refresh the catalog.');
        }
        paint();
    }

    root.addEventListener('click', onClick);
    root.addEventListener('input', onInput);
    root.addEventListener('change', onInput);

    function onInput(event) {
        if (event.target.matches('[data-filter-q]')) filter.q = event.target.value;
        else if (event.target.matches('[data-filter-cat]')) filter.cat = event.target.value;
        else return;
        panel.querySelector('tbody').innerHTML = productRows();
    }

    async function onClick(event) {
        const tabButton = event.target.closest('[data-tab]');
        if (tabButton) {
            tab = tabButton.dataset.tab;
            paint();
            return;
        }
        if (event.target.closest('[data-new]')) {
            if (tab === 'products') productForm(null, reload);
            else categoryForm(null, reload);
            return;
        }

        const holder = event.target.closest('[data-id]');
        if (!holder) return;
        const id = Number(holder.dataset.id);

        if (tab === 'products') {
            const product = state.get().products.find(p => p.productId === id);
            if (!product) return;

            if (event.target.closest('[data-edit]')) productForm(product, reload);
            else if (event.target.closest('[data-delete]')) {
                const ok = await confirmDialog({
                    title: `Delete ${product.name}?`,
                    message: 'It will be removed from the catalog. Past orders keep their records.',
                    confirmLabel: 'Delete product',
                    danger: true
                });
                if (!ok) return;
                try {
                    await api.deleteProduct(id);
                    toast(`${product.name} deleted`, 'success');
                    reload();
                } catch (error) {
                    showError(error, 'Could not delete that product. It may be in a cart.');
                }
            } else if (event.target.closest('[data-feature]')) {
                const toggle = event.target.closest('[data-feature]');
                const featured = !product.featured;
                toggle.setAttribute('aria-checked', String(featured));
                toggle.disabled = true;
                try {
                    await api.updateProduct(id, { ...product, featured });
                    toast(featured ? `${product.name} is now featured` : `${product.name} is no longer featured`, 'success');
                    reload();
                } catch (error) {
                    toggle.setAttribute('aria-checked', String(product.featured));
                    toggle.disabled = false;
                    showError(error, 'Could not update that product.');
                }
            }
        } else {
            const category = state.get().categories.find(c => c.categoryId === id);
            if (!category) return;

            if (event.target.closest('[data-edit]')) categoryForm(category, reload);
            else if (event.target.closest('[data-delete]')) {
                const count = state.get().products.filter(p => p.categoryId === id).length;
                if (count) {
                    toast(`Move or delete the ${count} ${count === 1 ? 'product' : 'products'} in ${category.name} first.`, 'error');
                    return;
                }
                const ok = await confirmDialog({
                    title: `Delete ${category.name}?`,
                    message: 'The category will be removed from the store.',
                    confirmLabel: 'Delete category',
                    danger: true
                });
                if (!ok) return;
                try {
                    await api.deleteCategory(id);
                    toast(`${category.name} deleted`, 'success');
                    reload();
                } catch (error) {
                    showError(error, 'Could not delete that category.');
                }
            }
        }
    }

    reload();

    return () => {
        root.removeEventListener('click', onClick);
        root.removeEventListener('input', onInput);
        root.removeEventListener('change', onInput);
    };
}
