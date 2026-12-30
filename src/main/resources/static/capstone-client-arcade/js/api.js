// Thin wrapper over fetch for every backend endpoint.

import { API_BASE } from './config.js';
import { state } from './state.js';

export class ApiError extends Error {
    constructor(status, message, { expired = false } = {}) {
        super(message);
        this.status = status;
        this.expired = expired;
    }
}

const FRIENDLY = {
    400: 'That request was not valid.',
    401: 'Please sign in to continue.',
    403: 'You do not have permission to do that.',
    404: 'We could not find that.',
    409: 'That conflicts with the current state.',
    500: 'The server hit an error. Please try again.'
};

function messageFor(status, data, path) {
    if (data && typeof data === 'object' && data.message) {
        // Domain errors from GlobalExceptionHandler are { message } and are written for people.
        // Spring's own error bodies also carry a status field and technical messages.
        if (!('status' in data) || path === '/login') return data.message;
    }
    return FRIENDLY[status] || (status >= 500 ? FRIENDLY[500] : 'Something went wrong.');
}

async function request(method, path, body) {
    const headers = { Accept: 'application/json' };
    if (body !== undefined) headers['Content-Type'] = 'application/json';

    const token = state.get().user?.token;
    if (token) headers.Authorization = `Bearer ${token}`;

    let response;
    try {
        response = await fetch(API_BASE + path, {
            method,
            headers,
            body: body !== undefined ? JSON.stringify(body) : undefined
        });
    } catch {
        throw new ApiError(0, 'Cannot reach the store server. Is the backend running?');
    }

    if (response.status === 204) return null;

    const text = await response.text();
    let data = null;
    if (text) {
        try { data = JSON.parse(text); } catch { data = text; }
    }

    if (!response.ok) {
        const expired = response.status === 401 && Boolean(token) && path !== '/login';
        if (expired) window.dispatchEvent(new CustomEvent('auth:expired'));
        throw new ApiError(response.status, messageFor(response.status, data, path), { expired });
    }

    return data;
}

function query(params) {
    const entries = Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== '');
    const qs = new URLSearchParams(entries).toString();
    return qs ? `?${qs}` : '';
}

export const api = {
    login: (username, password) => request('POST', '/login', { username, password }),
    register: (username, password, confirmPassword) =>
        request('POST', '/register', { username, password, confirmPassword, role: 'USER' }),

    categories: () => request('GET', '/categories'),
    createCategory: category => request('POST', '/categories', category),
    updateCategory: (id, category) => request('PUT', `/categories/${id}`, category),
    deleteCategory: id => request('DELETE', `/categories/${id}`),

    products: (params = {}) => request('GET', `/products${query(params)}`),
    product: id => request('GET', `/products/${id}`),
    createProduct: product => request('POST', '/products', product),
    updateProduct: (id, product) => request('PUT', `/products/${id}`, product),
    deleteProduct: id => request('DELETE', `/products/${id}`),

    cart: () => request('GET', '/cart'),
    addToCart: productId => request('POST', `/cart/products/${productId}`),
    setQuantity: (productId, quantity) => request('PUT', `/cart/products/${productId}`, { quantity }),
    clearCart: () => request('DELETE', '/cart'),

    checkout: () => request('POST', '/orders'),
    orders: () => request('GET', '/orders'),

    profile: () => request('GET', '/profile'),
    updateProfile: profile => request('PUT', '/profile', profile)
};
