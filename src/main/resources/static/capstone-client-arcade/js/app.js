// Entry point: wires the header, routes and global shortcuts.

import { route, startRouter } from './router.js';
import { initHeader } from './header.js';
import { isLoggedIn } from './state.js';
import { loadCatalog } from './catalog.js';
import { refreshCart } from './cart.js';
import { logout } from './auth.js';
import { closeModal, isModalOpen } from './ui.js';
import { watchArtwork } from './artwork.js';

import * as discover from './views/discover.js';
import * as browse from './views/browse.js';
import * as product from './views/product.js';
import * as cart from './views/cart.js';
import * as orders from './views/orders.js';
import * as profile from './views/profile.js';
import * as admin from './views/admin.js';

route('', discover.render);
route('browse', browse.render, { title: 'Browse' });
route('product', product.render, { title: 'Product' });
route('cart', cart.render, { auth: true, title: 'My Cart', lockedMessage: 'Sign in to view your cart and check out.' });
route('orders', orders.render, { auth: true, title: 'Order history', lockedMessage: 'Sign in to see your order history.' });
route('profile', profile.render, { auth: true, title: 'Account settings', lockedMessage: 'Sign in to manage your account and shipping address.' });
route('admin', admin.render, { admin: true, title: 'Manage store' });

initHeader();
watchArtwork();

window.addEventListener('auth:expired', () => logout({ expired: true }));

document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && isModalOpen()) closeModal();
});

startRouter(document.getElementById('view'));

loadCatalog().catch(() => { /* each view shows its own error with a retry */ });
if (isLoggedIn()) refreshCart();
