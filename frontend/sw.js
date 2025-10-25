// sw.js
self.addEventListener('install', event => {
    console.log('Service Worker installed');
    self.skipWaiting(); // activate immediately
  });
  
  self.addEventListener('activate', event => {
    console.log('Service Worker activated');
  });
  
  self.addEventListener('fetch', event => {
    // just pass through all requests
    event.respondWith(fetch(event.request));
  });
  