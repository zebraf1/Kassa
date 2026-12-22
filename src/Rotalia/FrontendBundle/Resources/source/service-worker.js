// Service worker source. The build (vite-plugin-pwa, injectManifest) bundles it with Workbox and
// injects the list of built files into self.__WB_MANIFEST, emitting build/default/service-worker.js.
// It keeps the URL of the sw-precache worker the Polymer 2 build generated, so tills that run the old
// frontend pick this worker up as an ordinary service-worker update - see README "Frontend".
import {cleanupOutdatedCaches, createHandlerBoundToURL, precacheAndRoute} from 'workbox-precaching';
import {NavigationRoute, registerRoute} from 'workbox-routing';
import {clientsClaim} from 'workbox-core';

// Take over straight away: the page reloads itself once this worker has installed (js/main.js), and
// a till that never closes its tab would otherwise keep the previous worker - and frontend - forever.
self.skipWaiting();
clientsClaim();

precacheAndRoute(self.__WB_MANIFEST);
cleanupOutdatedCaches();

// The app routes with the URL hash, so the only navigation is to "/": serve it from the precache.
registerRoute(new NavigationRoute(createHandlerBoundToURL('index.html'), {allowlist: [/^\/$/]}));

// Drop the caches of the Polymer 2 build's sw-precache worker, which this worker replaces. This must
// happen while installing: the old page reloads itself as soon as this worker is installed, usually
// before it has taken over, so the old worker answers that reload. Without its cache it fetches the
// current page from the server; with it, it would bring back the old page, which nothing reloads again.
const deleteOldCaches = event => event.waitUntil(
    caches.keys().then(keys => Promise.all(
        keys.filter(key => key.startsWith('sw-precache-')).map(key => caches.delete(key))
    ))
);
self.addEventListener('install', deleteOldCaches);
// Again once it is gone: the old worker recreates an empty cache whenever it looks for a file.
self.addEventListener('activate', deleteOldCaches);
