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
            <div class="profile-hero panel">
                <div class="avatar avatar-xl" id="profile-avatar">${esc(initials(user.username))}</div>
                <div class="profile-id">
                    <p class="eyebrow-sm">Account</p>
                    <h1 class="page-title" id="profile-name">${esc(user.username)}</h1>
                    <p class="muted">@${esc(user.username)} <span class="role-pill">${user.role === 'ROLE_ADMIN' ? 'Admin' : 'Player'}</span></p>
                </div>
                <div class="completeness" id="completeness">
                    <svg viewBox="0 0 36 36" class="ring" aria-hidden="true">
                        <circle cx="18" cy="18" r="15.5" class="ring-track"/>
                        <circle cx="18" cy="18" r="15.5" class="ring-fill" pathLength="100"/>
                    </svg>
                    <span class="ring-value">–</span>
                    <span class="ring-label">complete</span>
                </div>
            </div>

            <form class="panel form profile-form" id="profile-form" novalidate aria-busy="true">
                <fieldset>
                    <legend>${icon('user')} Contact</legend>
                    <div class="form-grid">${FIELDS.filter(f => f.group === 'contact').map(field).join('')}</div>
                </fieldset>
                <fieldset>
                    <legend>${icon('truck')} Shipping address</legend>
                    <p class="muted small">Checkout ships every order to this address.</p>
                    <div class="form-grid">${FIELDS.filter(f => f.group === 'shipping').map(field).join('')}</div>
                </fieldset>
                <div class="form-actions">
                    <span class="dirty-note" hidden>${icon('edit')} Unsaved changes</span>
                    <button type="button" class="btn btn-ghost" data-revert disabled>Revert</button>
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

        const filled = FIELDS.filter(f => values[f.name]).length;
        const percent = Math.round((filled / FIELDS.length) * 100);
        const ring = root.querySelector('#completeness');
        ring.style.setProperty('--pct', percent);
        ring.querySelector('.ring-value').textContent = `${percent}%`;
        ring.classList.toggle('done', percent === 100);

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
