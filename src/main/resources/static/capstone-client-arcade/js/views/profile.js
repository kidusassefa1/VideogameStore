// Profile editor with completeness meter and unsaved-change tracking.

import { api } from '../api.js';
import { state } from '../state.js';
import { emptyState, esc, icon, initials, showError, toast } from '../ui.js';

const FIELDS = [
    { name: 'firstName', label: 'First name', autocomplete: 'given-name', group: 'contact' },
    { name: 'lastName', label: 'Last name', autocomplete: 'family-name', group: 'contact' },
    { name: 'email', label: 'Email', type: 'email', autocomplete: 'email', group: 'contact' },
    { name: 'phone', label: 'Phone', type: 'tel', autocomplete: 'tel', group: 'contact' },
    { name: 'address', label: 'Street address', autocomplete: 'street-address', group: 'shipping', wide: true },
    { name: 'city', label: 'City', autocomplete: 'address-level2', group: 'shipping' },
    { name: 'state', label: 'State', autocomplete: 'address-level1', group: 'shipping' },
    { name: 'zip', label: 'ZIP code', autocomplete: 'postal-code', group: 'shipping' }
];

function field(f) {
    return `
        <label class="field ${f.wide ? 'span-2' : ''}">
            <span>${f.label}</span>
            <input name="${f.name}" type="${f.type || 'text'}" autocomplete="${f.autocomplete}">
        </label>`;
}

export async function render(root, { alive }) {
    const { user } = state.get();

    root.innerHTML = `
        <section class="page page-narrow">
            <header class="page-head">
                <h1 class="page-title">Account settings</h1>
            </header>
            <div class="account-card panel">
                <div class="avatar avatar-xl" id="profile-avatar">${esc(initials(user.username))}</div>
                <div class="account-id">
                    <strong id="profile-name">${esc(user.username)}</strong>
                    <span class="muted">@${esc(user.username)} · ${user.role === 'ROLE_ADMIN' ? 'Administrator' : 'Member'}</span>
                </div>
                <span class="account-status" id="account-status"></span>
            </div>

            <form class="panel form profile-form" id="profile-form" novalidate aria-busy="true">
                <fieldset>
                    <legend>Contact information</legend>
                    <div class="form-grid">${FIELDS.filter(f => f.group === 'contact').map(field).join('')}</div>
                </fieldset>
                <fieldset>
                    <legend>Shipping address</legend>
                    <p class="muted small">Every order ships to this address.</p>
                    <div class="form-grid">${FIELDS.filter(f => f.group === 'shipping').map(field).join('')}</div>
                </fieldset>
                <div class="form-actions">
                    <span class="dirty-note" hidden>You have unsaved changes</span>
                    <button type="button" class="btn btn-secondary" data-revert disabled>Discard</button>
                    <button type="submit" class="btn btn-primary" disabled>
                        <span class="spinner" aria-hidden="true"></span><span>Save changes</span>
                    </button>
                </div>
            </form>
        </section>`;

    const form = root.querySelector('#profile-form');
    const save = form.querySelector('[type="submit"]');
    const revert = form.querySelector('[data-revert]');
    const dirtyNote = form.querySelector('.dirty-note');
    const inputs = FIELDS.map(f => form.elements[f.name]);
    inputs.forEach(input => { input.disabled = true; });

    let saved;
    try {
        saved = await api.profile();
    } catch (error) {
        if (!alive()) return;
        form.outerHTML = `<div class="panel">${emptyState({ iconName: 'user', title: 'Could not load your profile', message: error.message })}</div>`;
        return;
    }
    if (!alive()) return;

    const current = () => Object.fromEntries(FIELDS.map(f => [f.name, form.elements[f.name].value.trim()]));

    function fill(profile) {
        FIELDS.forEach(f => { form.elements[f.name].value = profile[f.name] ?? ''; });
        update();
    }

    function update() {
        const values = current();
        const dirty = FIELDS.some(f => values[f.name] !== String(saved[f.name] ?? '').trim());
        save.disabled = !dirty;
        revert.disabled = !dirty;
        dirtyNote.hidden = !dirty;

        const shippingReady = ['address', 'city', 'state', 'zip'].every(key => String(saved[key] ?? '').trim());
        const status = root.querySelector('#account-status');
        status.className = `account-status ${shippingReady ? 'ok' : 'warn'}`;
        status.innerHTML = shippingReady
            ? `${icon('check')} Ready for checkout`
            : `${icon('pin')} Add a shipping address to check out`;

        const name = [values.firstName, values.lastName].filter(Boolean).join(' ');
        root.querySelector('#profile-name').textContent = name || state.get().user.username;
        root.querySelector('#profile-avatar').textContent = initials(name || state.get().user.username);
    }

    inputs.forEach(input => { input.disabled = false; });
    form.removeAttribute('aria-busy');
    fill(saved);

    form.addEventListener('input', update);
    revert.addEventListener('click', () => fill(saved));

    form.addEventListener('submit', async event => {
        event.preventDefault();
        const email = form.elements.email;
        if (email.value && !email.checkValidity()) {
            email.focus();
            toast('Enter a valid email address.', 'error');
            return;
        }

        save.disabled = true;
        save.classList.add('loading');
        try {
            saved = await api.updateProfile(current());
            if (!alive()) return;
            fill(saved);
            toast('Profile saved', 'success');
        } catch (error) {
            showError(error, 'Could not save your profile.');
            update();
        } finally {
            save.classList.remove('loading');
        }
    });
}
