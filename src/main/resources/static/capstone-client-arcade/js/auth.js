// Sign-in / registration modal and session handling.

import { api } from './api.js';
import { emptyCart, setUser, state } from './state.js';
import { closeModal, esc, focusInitial, icon, openModal, setModalLabel, toast } from './ui.js';
import { closeCart, refreshCart } from './cart.js';
import { refresh } from './router.js';

function template(mode, reason) {
    const isLogin = mode === 'login';
    const subtitle = reason || (isLogin
        ? 'Sign in to manage your cart, profile and orders.'
        : 'Create an account in seconds and start building your library.');

    return `
        <div class="auth">
            <div class="auth-head">
                <span class="brand-mark brand-mark-lg">${icon('gamepad')}</span>
                <h2 class="modal-title">${isLogin ? 'Welcome back' : 'Join the vault'}</h2>
                <p class="muted">${esc(subtitle)}</p>
            </div>

            <div class="seg seg-full" role="tablist" aria-label="Account">
                <button type="button" role="tab" data-mode="login" aria-selected="${isLogin}">Sign in</button>
                <button type="button" role="tab" data-mode="register" aria-selected="${!isLogin}">Create account</button>
            </div>

            <form class="form" novalidate>
                <label class="field">
                    <span>Username</span>
                    <input name="username" autocomplete="username" autocapitalize="none" spellcheck="false" required autofocus>
                </label>
                <label class="field">
                    <span>Password</span>
                    <span class="input-affix">
                        <input name="password" type="password" autocomplete="${isLogin ? 'current-password' : 'new-password'}" required>
                        <button type="button" class="affix-btn" data-toggle-password aria-label="Show password" aria-pressed="false">${icon('eye')}</button>
                    </span>
                </label>
                ${isLogin ? '' : `
                <label class="field">
                    <span>Confirm password</span>
                    <input name="confirm" type="password" autocomplete="new-password" required>
                </label>`}
                <p class="form-error" role="alert" hidden></p>
                <button class="btn btn-primary btn-lg btn-block" type="submit">
                    <span class="spinner" aria-hidden="true"></span>
                    <span>${isLogin ? 'Sign in' : 'Create account'}</span>
                </button>
            </form>
        </div>`;
}

function wire(body, mode, reason) {
    const form = body.querySelector('form');
    const errorEl = body.querySelector('.form-error');
    const submit = form.querySelector('[type="submit"]');

    body.querySelectorAll('[data-mode]').forEach(tab => {
        tab.addEventListener('click', () => {
            if (tab.dataset.mode === mode) return;
            const username = form.elements.username.value;
            body.innerHTML = template(tab.dataset.mode, reason);
            body.querySelector('[name="username"]').value = username;
            setModalLabel(tab.dataset.mode === 'login' ? 'Sign in' : 'Create account');
            wire(body, tab.dataset.mode, reason);
            focusInitial(body);
        });
    });

    body.querySelector('[data-toggle-password]').addEventListener('click', event => {
        const button = event.currentTarget;
        const showing = button.getAttribute('aria-pressed') === 'true';
        form.querySelectorAll('input[type="password"], input[data-revealed]').forEach(input => {
            input.type = showing ? 'password' : 'text';
            input.toggleAttribute('data-revealed', !showing);
        });
        button.setAttribute('aria-pressed', String(!showing));
        button.setAttribute('aria-label', showing ? 'Show password' : 'Hide password');
    });

    const fail = message => {
        errorEl.textContent = message;
        errorEl.hidden = false;
        form.classList.remove('shake');
        void form.offsetWidth;
        form.classList.add('shake');
    };

    form.addEventListener('submit', async event => {
        event.preventDefault();
        errorEl.hidden = true;

        // The backend lowercases usernames when it authenticates, so keep accounts lowercase.
        const username = form.elements.username.value.trim().toLowerCase();
        const password = form.elements.password.value;

        if (!username || !password) return fail('Enter a username and password.');
        if (mode === 'register' && password !== form.elements.confirm.value) {
            return fail('The passwords do not match.');
        }

        submit.disabled = true;
        submit.classList.add('loading');

        try {
            if (mode === 'register') {
                try {
                    await api.register(username, password, form.elements.confirm.value);
                } catch (error) {
                    throw error.status === 400 ? new Error('That username is already taken.') : error;
                }
            }
            await signIn(username, password);
            closeModal({ restoreFocus: false });
            toast(mode === 'register' ? `Welcome to the vault, ${username}!` : `Welcome back, ${username}!`, 'success');
            await refreshCart();
            refresh();
        } catch (error) {
            fail(error.message || 'Sign in failed.');
        } finally {
            submit.disabled = false;
            submit.classList.remove('loading');
        }
    });
}

async function signIn(username, password) {
    const response = await api.login(username, password);
    const authorities = response.user.authorities || [];
    setUser({
        token: response.token,
        id: response.user.id,
        username: response.user.username,
        role: authorities.some(a => a.name === 'ROLE_ADMIN') ? 'ROLE_ADMIN' : 'ROLE_USER'
    });
}

export function openAuth({ mode = 'login', reason = '' } = {}) {
    const body = openModal(template(mode, reason), {
        label: mode === 'login' ? 'Sign in' : 'Create account',
        size: 'sm'
    });
    wire(body, mode, reason);
}

export function logout({ expired = false } = {}) {
    if (!state.get().user) return;
    setUser(null);
    state.set({ cart: emptyCart() });
    closeCart();
    toast(expired ? 'Your session expired. Please sign in again.' : 'Signed out. See you soon!', expired ? 'error' : 'info');
    refresh();
}
