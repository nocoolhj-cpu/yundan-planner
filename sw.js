/* 윤단 학습플래너 — 서비스 워커
   - fetch: 크롬 WebAPK '앱 설치' 조건(등록 + fetch 핸들러)을 만족시키되,
     업데이트와 구글 시트 실시간 통신이 캐시에 막히지 않도록 아무것도 캐시하지 않고 그대로 보낸다.
   - push: 단이가 미션을 '확인 대기'로 누르면 엄마·아빠 폰에 알림을 띄운다.
   - notificationclick: 알림을 누르면 이미 열린 플래너 탭으로 가거나(없으면) 새 창으로 연다. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (event) => {
  event.respondWith(fetch(event.request));
});

var PLANNER_URL = 'https://nocoolhj-cpu.github.io/yundan-planner/';

self.addEventListener('push', (event) => {
  var data = {};
  if (event.data) {
    try { data = event.data.json() || {}; } catch (e) {
      try { data = { body: event.data.text() }; } catch (e2) { data = {}; }
    }
  }
  var title = data.title || '⚾ 윤단 학습플래너';
  var body  = data.body  || '윤단이가 미션을 완료했어요! 확인해 주세요.';
  var url   = data.url   || PLANNER_URL;
  var icon  = new URL('./icon-192.png', self.registration.scope).href;
  var options = {
    body: body,
    icon: icon,
    badge: icon,
    lang: 'ko',
    data: { url: url }
  };
  // renotify 는 tag 가 있을 때만 허용된다 (태그 없이 쓰면 알림이 뜨지 않는다)
  if (data.tag) { options.tag = data.tag; options.renotify = true; }
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  var target = (event.notification.data && event.notification.data.url) || PLANNER_URL;
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (var i = 0; i < clientList.length; i++) {
        var c = clientList[i];
        if (c.url && c.url.indexOf(PLANNER_URL) === 0) {
          return c.focus();
        }
      }
      return self.clients.openWindow(target);
    })
  );
});
