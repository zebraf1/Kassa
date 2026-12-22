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

// Drop the caches of the Polymer 2 build's sw-precache worker, which this worker replaces.
self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys().then(keys => Promise.all(
            keys.filter(key => key.startsWith('sw-precache-')).map(key => caches.delete(key))
        ))
    );
});
