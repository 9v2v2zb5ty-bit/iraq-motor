/* Iraq Motors service worker
   - الصفحات (HTML) و Firestore دائماً من الإنترنت أولاً → ما تطلع نسخة قديمة
   - الأيقونات والخطوط فقط تنحفظ بالكاش
   - غيّر رقم VERSION كل ما ترفع نسخة جديدة */
var VERSION = 'im-2026-12-05-1';
var STATIC = 'im-static-' + VERSION;

self.addEventListener('install', function (e) {
  self.skipWaiting();
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      /* امسح كل كاش قديم (بما فيه الكاش اللي يسبب النسخة القديمة) */
      return Promise.all(keys.filter(function (k) { return k !== STATIC; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('message', function (e) {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);

  /* الصفحة نفسها: الشبكة أولاً بدون كاش المتصفح */
  if (req.mode === 'navigate' || (req.headers.get('accept') || '').indexOf('text/html') > -1) {
    e.respondWith(
      fetch(req, { cache: 'no-store' }).catch(function () {
        return caches.match('/index.html').then(function (r) { return r || Response.error(); });
      })
    );
    return;
  }

  /* أي شي من نفس الموقع غير الأيقونات: الشبكة مباشرة */
  if (url.origin === self.location.origin && !/\/icons\/|\.(png|jpg|jpeg|webp|svg|ico|woff2?)$/i.test(url.pathname)) {
    return;
  }

  /* الأيقونات والصور والخطوط: كاش أولاً + تحديث بالخلفية */
  if (/\.(png|jpg|jpeg|webp|svg|ico|woff2?)$/i.test(url.pathname)) {
    e.respondWith(
      caches.open(STATIC).then(function (c) {
        return c.match(req).then(function (hit) {
          var net = fetch(req).then(function (res) {
            if (res && res.ok) c.put(req, res.clone());
            return res;
          }).catch(function () { return hit; });
          return hit || net;
        });
      })
    );
  }
});
