// Entry point: wires the header, routes and global shortcuts.

import { route, startRouter } from './router.js';
import { initHeader } from './header.js';
import { isLoggedIn } from './state.js';
import { loadCatalog } from './catalog.js';
import { closeCart, isCartOpen, refreshCart } from './cart.js';
import { logout } from './auth.js';
import { closeModal, isModalOpen } from './ui.js';

import * as shop from './views/shop.js';
import * as orders from './views/orders.js';
import * as profile from './views/profile.js';
import * as admin from './views/admin.js';

route('', shop.render);
route('orders', orders.render, { auth: true, title: 'Orders', lockedMessage: 'Sign in to see your order history.' });
route('profile', profile.render, { auth: true, title: 'Profile', lockedMessage: 'Sign in to edit your profile and shipping address.' });
route('admin', admin.render, { admin: true, title: 'Store manager' });

initHeader();

window.addEventListener('auth:expired', () => logout({ expired: true }));

document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (isModalOpen()) closeModal();
    else if (isCartOpen()) closeCart();
});

startRouter(document.getElementById('view'));

loadCatalog().catch(() => { /* the shop view shows the error with a retry button */ });
if (isLoggedIn()) refreshCart();
