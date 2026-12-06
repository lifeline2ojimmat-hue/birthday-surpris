/* AtikasBday offline cache. All files are local to this website. */
const CACHE_NAME = 'atikasbday-offline-v2';
const CORE_FILES = [
  './', './index.html', './style.css', './script.js', './manifest.json'
];
const ASSET_FILES = [
  "./assets/audio/alfaaz.mp3",
  "./assets/audio/dilruba-dilnasheen.mp3",
  "./assets/audio/haareya.mp3",
  "./assets/audio/i-think-they-call-this-love.mp3",
  "./assets/audio/i-wanna-be-yours.mp3",
  "./assets/audio/kalank.mp3",
  "./assets/audio/song.mp3",
  "./assets/audio/tera-naam-doon.mp3",
  "./assets/audio/tu-chahiye.mp3",
  "./assets/audio/zaalima.mp3",
  "./assets/icons/apple-touch-icon.png",
  "./assets/icons/icon-192.png",
  "./assets/icons/icon-512.png",
  "./assets/og-image.jpg",
  "./assets/photos/cat-hats.webp",
  "./assets/photos/cat-love.webp",
  "./assets/photos/forest.webp",
  "./assets/photos/garden.webp",
  "./assets/photos/hug-night.webp",
  "./assets/photos/kiss-marks.webp",
  "./assets/photos/scared.webp",
  "./assets/photos/sky-heart.webp",
  "./assets/photos/zootopia.webp",
  "./assets/rapunzel-couple.webp",
  "./assets/rapunzel-tiny.webp",
  "./assets/stickers/A-cat.webp",
  "./assets/stickers/A-thought.webp",
  "./assets/stickers/birthday-bouquet.webp",
  "./assets/stickers/bouquet-buddy.webp",
  "./assets/stickers/cake-buddy.webp",
  "./assets/stickers/cat-bouquet.webp",
  "./assets/stickers/cat-heart.webp",
  "./assets/stickers/cat-party.webp",
  "./assets/stickers/cat-paws.webp",
  "./assets/stickers/couple-bouquet.webp",
  "./assets/stickers/crying-heart.webp",
  "./assets/stickers/dashed-heart.webp",
  "./assets/stickers/envelope.webp",
  "./assets/stickers/growing-heart.webp",
  "./assets/stickers/heart-hands.webp",
  "./assets/stickers/hearts-buddy.webp",
  "./assets/stickers/hug-couple.webp",
  "./assets/stickers/love-you-buddy.webp",
  "./assets/stickers/mending-heart.webp",
  "./assets/stickers/pixel-cats.webp",
  "./assets/stickers/pixel-heart.webp",
  "./assets/stickers/polar-bear.webp",
  "./assets/stickers/rose-bunny.webp",
  "./assets/stickers/spiderman-bouquet.webp",
  "./assets/stickers/spiderweb-heart.webp",
  "./assets/videos/video1.mp4",
  "./assets/videos/video2.mp4",
  "./assets/videos/video3.mp4",
  "./assets/videos/video4.mp4",
  "./assets/videos/video5.mp4",
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    for (const path of CORE_FILES) {
      try { await cache.add(new Request(path, { cache: 'reload' })); } catch (_) {}
    }
    // Download one file at a time to avoid overwhelming mobile connections.
    // Audio is included, so all ten songs can play without an internet connection.
    let cachedCount = 0;
    for (const path of ASSET_FILES) {
      try {
        const response = await fetch(new Request(path, { cache: 'reload' }));
        if (response.ok && response.type !== 'opaque') { await cache.put(path, response); cachedCount++; }
      } catch (_) { /* Retry missing assets on a later visit. */ }
    }
    await self.skipWaiting();
    const clientsList = await self.clients.matchAll({ includeUncontrolled: true });
    for (const client of clientsList) client.postMessage({ type: 'ATIKASBDAY_CACHE_FINISHED', cached: cachedCount, total: ASSET_FILES.length });
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith('atikasbday-') && key !== CACHE_NAME).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request, { ignoreSearch: true });
    if (cached) return cached;
    try {
      const response = await fetch(request);
      if (response.ok && response.type !== 'opaque') cache.put(request, response.clone()).catch(() => {});
      return response;
    } catch (error) {
      if (request.mode === 'navigate') {
        const fallback = await cache.match('./index.html');
        if (fallback) return fallback;
      }
      throw error;
    }
  })());
});
