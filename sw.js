/* 윤단 학습플래너 — pass-through 서비스 워커
   크롬 WebAPK '앱 설치' 조건(등록 + fetch 핸들러)을 만족시키되,
   업데이트와 구글 시트 실시간 통신이 캐시에 막히지 않도록 아무것도 캐시하지 않고 그대로 보낸다. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (event) => {
  event.respondWith(fetch(event.request));
});
