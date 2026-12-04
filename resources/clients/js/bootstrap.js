/*
 * CatLab Drinks - Simple bar automation system
 * Copyright (C) 2019 Thijs Van der Schaeghe
 * CatLab Interactive bvba, Gent, Belgium
 * http://www.catlab.eu/
 *
 * This program is free software; you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation; either version 3 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License along
 * with this program; if not, write to the Free Software Foundation, Inc.,
 * 51 Franklin Street, Fifth Floor, Boston, MA 02110-1301 USA.
 */

window._ = require('lodash');

/**
 * We'll load jQuery and the Bootstrap jQuery plugin which provides support
 * for JavaScript based Bootstrap features such as modals and tabs. This
 * code may be modified to fit the specific needs of your application.
 */

try {
    window.Popper = require('popper.js').default;
} catch (e) {}

/**
 * We'll load the axios HTTP library which allows us to easily issue requests
 * to our Laravel back-end. This library automatically handles sending the
 * CSRF token as a header based on the value of the "XSRF" token cookie.
 *
 * WARNING: if an axios instance is already defined, this will be used instead of
 * the default axios instance, as it might have interceptors that are required
 * for specific environments.
 */
if (typeof(window.axios) === 'undefined') {
	window.axios = require('axios');
}

if (typeof(CATLAB_DRINKS_CONFIG) === 'undefined') {
    window.CATLAB_DRINKS_CONFIG = {};
}

let token = document.head.querySelector('meta[name="csrf-token"]');

if (token) {
    window.axios.defaults.headers.common['X-CSRF-TOKEN'] = token.content;
} else {
    console.error('CSRF token not found: https://laravel.com/docs/csrf#csrf-x-csrf-token');
}

if (typeof(CATLAB_DRINKS_CONFIG) === 'undefined') {
    window.CATLAB_DRINKS_CONFIG = {};
}

if (typeof(window.CATLAB_DRINKS_CONFIG.ROUTER_MODE) === 'undefined') {
    window.CATLAB_DRINKS_CONFIG.ROUTER_MODE = 'history';
}

if (typeof(window.CATLAB_DRINKS_CONFIG.ROUTER_BASE) === 'undefined') {
    window.CATLAB_DRINKS_CONFIG.ROUTER_BASE = '/order/';
}

if (typeof(window.CATLAB_DRINKS_CONFIG.API) === 'undefined') {
    window.CATLAB_DRINKS_CONFIG.API = '';
}

window.axios.defaults.headers.common['X-Requested-With'] = 'XMLHttpRequest';
window.axios.defaults.headers.common['X-Event-Token'] = EVENT_TOKEN;

// Set signature headers if available (for signed remote order URLs).
// A header can only carry Latin-1 characters, so the card token and the name are
// percent-encoded. X-Signed-Params-Encoding tells the server to decode them.
if (typeof(ORDER_SIGNATURE) !== 'undefined' && ORDER_SIGNATURE) {
    window.axios.defaults.headers.common['X-Signature'] = ORDER_SIGNATURE;
}
if (typeof(ORDER_CARD_TOKEN) !== 'undefined' && ORDER_CARD_TOKEN) {
    window.axios.defaults.headers.common['X-Card-Token'] = encodeURIComponent(ORDER_CARD_TOKEN);
    window.axios.defaults.headers.common['X-Signed-Params-Encoding'] = 'uri';
}
if (typeof(ORDER_NAME) !== 'undefined' && ORDER_NAME) {
    window.axios.defaults.headers.common['X-Order-Name'] = encodeURIComponent(ORDER_NAME);
    window.axios.defaults.headers.common['X-Signed-Params-Encoding'] = 'uri';
}

/**
 * Echo exposes an expressive API for subscribing to channels and listening
 * for events that are broadcast by Laravel. Echo and event broadcasting
 * allows your team to easily build robust real-time web applications.
 */

// import Echo from 'laravel-echo'

// window.Pusher = require('pusher-js');

// window.Echo = new Echo({
//     broadcaster: 'pusher',
//     key: process.env.MIX_PUSHER_APP_KEY,
//     cluster: process.env.MIX_PUSHER_APP_CLUSTER,
//     encrypted: true
// });
