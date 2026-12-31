// Cart actions shared by every page. The cart itself is rendered by views/cart.js.

import { api } from './api.js';
import { emptyCart, isLoggedIn, normalizeCart, state } from './state.js';
import { showError, toast } from './ui.js';
import { openAuth } from './auth.js';
import { navigate } from './router.js';

// Cart requests run one at a time so rapid clicks cannot interleave.
let queue = Promise.resolve();
function enqueue(task) {
    const run = queue.then(task);
    queue = run.catch(() => {});
    return run;
}

let pending = 0;
function setBusy(delta) {
    pending += delta;
    document.body.classList.toggle('cart-busy', pending > 0);
}

function mutate(task, fallback) {
    setBusy(1);
    return enqueue(task)
        .then(data => {
            state.set({ cart: normalizeCart(data) });
            return true;
        })
        .catch(error => {
            showError(error, fallback);
            refreshCart();
            return false;
        })
        .finally(() => setBusy(-1));
}

export async function refreshCart() {
    if (!isLoggedIn()) {
        state.set({ cart: emptyCart() });
        return;
    }
    try {
        state.set({ cart: normalizeCart(await api.cart()) });
    } catch (error) {
        showError(error, 'Could not load your cart.');
    }
}

export const quantityInCart = productId =>
    state.get().cart.items.find(item => item.productId === productId)?.quantity || 0;

export async function addToCart(productId) {
    if (!isLoggedIn()) {
        openAuth({ reason: 'Sign in to add items to your cart.' });
        return false;
    }

    const ok = await mutate(() => api.addToCart(productId), 'Could not add that item.');
    if (ok) {
        const name = state.get().cart.items.find(i => i.productId === productId)?.product.name || 'Item';
        toast(`${name} added to your cart`, 'success', { action: { label: 'View cart', run: () => navigate('cart') } });
    }
    return ok;
}

export function setQuantity(productId, quantity) {
    return mutate(() => api.setQuantity(productId, quantity), 'Could not update the quantity.');
}

// The API has no "remove one item" endpoint, so rebuild the cart without it.
export function removeItem(productId) {
    const keep = state.get().cart.items.filter(item => item.productId !== productId);
    return mutate(async () => {
        let data = await api.clearCart();
        for (const item of keep) {
            data = await api.addToCart(item.productId);
            if (item.quantity > 1) data = await api.setQuantity(item.productId, item.quantity);
        }
        return data;
    }, 'Could not remove that item.');
}

export function clearCart() {
    return mutate(() => api.clearCart(), 'Could not clear the cart.');
}

export async function checkout() {
    const order = await enqueue(() => api.checkout());
    state.set({ cart: emptyCart() });
    return order;
}
