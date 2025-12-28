// src/service-worker.js
/* eslint-disable no-restricted-globals */
import { clientsClaim } from 'workbox-core';
import { precacheAndRoute, createHandlerBoundToURL } from 'workbox-precaching';
import { registerRoute } from 'workbox-routing';
import { StaleWhileRevalidate } from 'workbox-strategies';
import { ExpirationPlugin } from 'workbox-expiration';

clientsClaim();

// Precacha TODO lo que genera el build (JS/CSS/assets con hash)
precacheAndRoute(self.__WB_MANIFEST);

// Para React Router (SPA): cualquier navegación -> index.html (offline también)
const fileExtensionRegexp = new RegExp('/[^/?]+\\.[^/]+$');
registerRoute(
  ({ request, url }) => {
    if (request.mode !== 'navigate') return false;
    if (url.pathname.startsWith('/_')) return false;
    if (fileExtensionRegexp.test(url.pathname)) return false;
    return true;
  },
  createHandlerBoundToURL(process.env.PUBLIC_URL + '/index.html')
);

// Ejemplo cache runtime para imágenes (opcional)
registerRoute(
  ({ url }) => url.origin === self.location.origin && url.pathname.match(/\.(png|jpg|jpeg|gif|svg)$/),
  new StaleWhileRevalidate({
    cacheName: 'images',
    plugins: [new ExpirationPlugin({ maxEntries: 80 })],
  })
);

// Permite activar updates más rápido si lo usas (opcional)
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
