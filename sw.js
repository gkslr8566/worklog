// 업무기록 서비스워커: 같은 주소(GitHub Pages)의 화면 파일만 저장합니다.
// 서버(Apps Script) 요청과 데이터는 저장하지 않습니다.
//
// ※ 화면 파일(part-*.txt, index.html 등)을 고친 뒤에는 아래 CACHE 버전 숫자를 꼭 하나 올려주세요.
//    (예: v3 → v4) 숫자가 바뀌어야 휴대폰이 새 화면 파일을 한꺼번에 받아 다음 실행부터 씁니다.
//    숫자를 안 올리면 휴대폰은 저장해 둔 예전 화면을 계속 씁니다.
var CACHE = 'worklog-app-v9';
var KEEP = ['worklog-thumbs']; // 사진 미리보기 저장소는 지우지 않습니다.
var FILES = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "IMG_7576.png",
  "IMG_7577.png",
  "IMG_7578.png",
  "part-css-01.txt",
  "part-css-02.txt",
  "part-css-03.txt",
  "part-css-04.txt",
  "part-css-05.txt",
  "part-css-06.txt",
  "part-css-07.txt",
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
  "part-js-07b.txt",
  "part-js-07c.txt",
  "part-js-07d.txt",
  "part-js-07e.txt",
  "part-js-08.txt",
  "part-js-09.txt",
  "part-js-10.txt"
];

// 새 버전은 모든 화면 파일을 한꺼번에 받습니다. 하나라도 실패하면 아무것도 저장하지 않아서 예전·새 파일이 섞이지 않습니다.
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return c.addAll(FILES.map(function (f) { return new Request(f, { cache: 'reload' }); }));
  }).catch(function () {}).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE && KEEP.indexOf(k) === -1; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

// 저장해 둔 화면 파일을 바로 씁니다(인터넷을 기다리지 않아 앱이 바로 열립니다).
// 저장된 게 없을 때만 인터넷에서 받아 저장합니다.
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.indexOf('/__thumb/') !== -1) return;
  if (url.pathname.slice(-6) === '/sw.js') return;
  e.respondWith(caches.open(CACHE).then(function (c) {
    return c.match(req, { ignoreSearch: true }).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        if (res && res.ok && res.type === 'basic') c.put(req, res.clone());
        return res;
      }).catch(function () {
        return req.mode === 'navigate' ? c.match('index.html') : Response.error();
      });
    });
  }));
});
