// 업무기록 서비스워커: 같은 주소(GitHub Pages)의 화면 파일만 저장합니다.
// 서버(Apps Script) 요청과 데이터는 저장하지 않습니다.
var CACHE = 'worklog-app-v1';
var KEEP = ['worklog-thumbs']; // 사진 미리보기 저장소는 지우지 않습니다.
var FILES = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "icon-192.png",
  "icon-512.png",
  "apple-touch-icon.png",
  "part-css-01.txt",
  "part-css-02.txt",
  "part-css-03.txt",
  "part-css-04.txt",
  "part-html-01.txt",
  "part-html-02.txt",
  "part-html-03.txt",
  "part-js-01.txt",
  "part-js-02.txt",
  "part-js-03.txt",
  "part-js-04.txt",
  "part-js-05.txt",
  "part-js-06.txt",
  "part-js-07.txt",
  "part-js-08.txt",
  "part-js-09.txt",
  "part-js-10.txt"
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).catch(function () {}).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE && KEEP.indexOf(k) === -1; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

// 먼저 인터넷에서 최신 파일을 받고, 안 되면 저장해 둔 파일을 씁니다.
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.indexOf('/__thumb/') !== -1) return;
  e.respondWith(fetch(req).then(function (res) {
    if (res && res.ok && res.type === 'basic') {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(req, copy); });
    }
    return res;
  }).catch(function () {
    return caches.match(req, { ignoreSearch: true }).then(function (hit) {
      return hit || (req.mode === 'navigate' ? caches.match('index.html') : Response.error());
    });
  }));
});
