// Loads the full product list and categories once and keeps them in the store.

import { api } from './api.js';
import { state } from './state.js';

let pending = null;

export function loadCatalog(force = false) {
    if (!pending || force) {
        pending = Promise.all([api.products(), api.categories()])
            .then(([products, categories]) => {
                state.set({ products, categories });
                return { products, categories };
            })
            .catch(error => {
                pending = null;
                throw error;
            });
    }
    return pending;
}

export function categoryName(categoryId) {
    return state.get().categories.find(c => c.categoryId === categoryId)?.name ?? 'Uncategorized';
}
