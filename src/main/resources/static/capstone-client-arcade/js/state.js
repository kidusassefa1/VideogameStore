// A tiny observable store shared by every module.

const USER_KEY = 'arcade-user';

export const emptyCart = () => ({ items: [], total: 0, count: 0 });

function tokenExpired(token) {
    try {
        const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
        return Boolean(payload.exp) && payload.exp * 1000 < Date.now();
    } catch {
        return false;
    }
}

function loadUser() {
    try {
        const user = JSON.parse(localStorage.getItem(USER_KEY));
        if (!user?.token || tokenExpired(user.token)) return null;
        return user;
    } catch {
        return null;
    }
}

let data = {
    user: loadUser(),
    cart: emptyCart(),
    products: [],
    categories: []
};

const listeners = new Set();

export const state = {
    get: () => data,
    set(patch) {
        const previous = data;
        data = { ...data, ...patch };
        listeners.forEach(listener => listener(data, previous));
    },
    subscribe(listener) {
        listeners.add(listener);
        return () => listeners.delete(listener);
    }
};

export function setUser(user) {
    try {
        if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
        else localStorage.removeItem(USER_KEY);
    } catch {
        // Storage can be unavailable (private mode); the session still works in memory.
    }
    state.set({ user });
}

export const isLoggedIn = () => Boolean(data.user?.token);
export const isAdmin = () => data.user?.role === 'ROLE_ADMIN';

// The API returns { items: { "<productId>": { product, quantity, discountPercent, lineTotal } }, total }.
export function normalizeCart(raw) {
    const items = Object.values(raw?.items || {}).map(item => ({
        product: item.product,
        productId: item.product.productId,
        quantity: item.quantity,
        discount: Number(item.discountPercent || 0),
        lineTotal: Number(item.lineTotal || 0)
    }));

    items.sort((a, b) => a.product.name.localeCompare(b.product.name));

    return {
        items,
        total: Number(raw?.total || 0),
        count: items.reduce((sum, item) => sum + item.quantity, 0)
    };
}
