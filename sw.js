const CACHE_NAME = "quiz-app-v1"; //問題更新時v2などに変更
const urlsToCache = [
  "./",
  "./index.html",
  "./quiz.json"
];

// インストール
self.addEventListener("install", event => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(urlsToCache);
    })
  );
});

// 有効化（古いキャッシュ削除）
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.map(key => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      )
    )
  );
  self.clients.claim();
});

// 通信制御
self.addEventListener("fetch", event => {

  // index.htmlは常に最新
  if (event.request.url.includes("index.html") || event.request.url.endsWith("/")) {
    event.respondWith(fetch(event.request));
    return;
  }

  // quiz.jsonはキャッシュ優先
  if (event.request.url.includes("quiz.json")) {
    event.respondWith(
      caches.match(event.request).then(response => {
        return response || fetch(event.request);
      })
    );
    return;
  }

  // その他（基本ネット優先）
  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request))
  );
});
