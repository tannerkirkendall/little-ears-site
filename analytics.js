/* Google Analytics 4 for little-ears-music.com (the website only; the app has no analytics).
 *
 * Consent: Google Consent Mode v2. Visitors in the EEA, UK and Switzerland start with everything denied (Google
 * applies that default by their IP location) and see a small Accept / Decline bar; everyone else is measured with
 * cookies and sees no bar. The choice is kept in localStorage ("le_consent"); the privacy page has a link that
 * clears it. Without consent GA only gets cookieless pings.
 *
 * Events on top of GA's automatic page_view and enhanced measurement:
 *   link_click       every link (text, url, type: anchor/internal/outbound/mailto, section it sits in)
 *   join_beta_click  any link to /beta/                                   (key event)
 *   beta_join_group  the Google Group link or subscribe email             (key event)
 *   beta_opt_in      Play's testing opt-in page                           (key event)
 *   beta_install     the Play Store listing                               (key event)
 *   contact_click    a mailto: link                                       (key event)
 *   section_view     a page section scrolled into view (once per page)
 *   faq_toggle       an FAQ question opened or closed
 *   scroll_depth     25 / 50 / 75 / 100 % of the page
 *   time_on_page     10 / 30 / 60 / 180 s of visible time
 *   copy_text        text copied from the page
 *   web_vitals       LCP, CLS, INP, FCP, TTFB
 *   consent_choice   Accept / Decline on the bar
 * Add ?ga_debug=1 to a URL to see its events in GA's DebugView.
 */
(function () {
  var ID = 'G-K7SD5VME80';
  var STORE = 'le_consent';
  var REGIONS = ['AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT',
    'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE', 'IS', 'LI', 'NO', 'GB', 'CH'];
  var ALL = { ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted', analytics_storage: 'granted' };
  var NONE = { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied' };

  window.dataLayer = window.dataLayer || [];
  function gtag() { dataLayer.push(arguments); }
  window.gtag = gtag;

  function stored() { try { return localStorage.getItem(STORE); } catch (e) { return null; } }
  function store(v) { try { v ? localStorage.setItem(STORE, v) : localStorage.removeItem(STORE); } catch (e) {} }

  gtag('consent', 'default', ALL);
  gtag('consent', 'default', Object.assign({ region: REGIONS, wait_for_update: 500 }, NONE));
  var choice = stored();
  if (choice === 'granted') gtag('consent', 'update', ALL);
  if (choice === 'denied') gtag('consent', 'update', NONE);

  gtag('js', new Date());
  var debug = /[?&]ga_debug=1\b/.test(location.search);
  gtag('config', ID, Object.assign({
    user_properties: {
      color_scheme: matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light',
      is_android: /Android/i.test(navigator.userAgent) ? 'yes' : 'no'
    }
  }, debug ? { debug_mode: true } : {}));

  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
  document.head.appendChild(s);

  function send(name, params) { gtag('event', name, params || {}); }

  // ---- Consent bar (EEA/UK/CH visitors only; guessed from the time zone, Google decides the default by IP) ----
  function inEurope() {
    try {
      var tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
      return /^Europe\//.test(tz) || /^Atlantic\/(Reykjavik|Canary|Madeira|Azores|Faroe)$/.test(tz);
    } catch (e) { return false; }
  }

  function showBar() {
    if (document.getElementById('le-consent')) return;
    var bar = document.createElement('div');
    bar.id = 'le-consent';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Cookie choice');
    bar.style.cssText = 'position:fixed;left:12px;right:12px;bottom:12px;z-index:1000;max-width:720px;margin:0 auto;' +
      'display:flex;flex-wrap:wrap;align-items:center;gap:12px 16px;padding:14px 18px;border-radius:18px;' +
      'background:#14224A;color:#FFFFFF;font:600 15px/1.4 Nunito,system-ui,sans-serif;box-shadow:0 10px 30px rgba(10,20,60,.35)';
    bar.innerHTML =
      '<span style="flex:1 1 280px">This website uses cookies from Google Analytics to see how people find and use it. ' +
      'The Little Ears app itself has none. <a href="/privacy/#website" style="color:#FFFFFF;font-weight:800">More</a></span>' +
      '<span style="display:flex;gap:8px">' +
      '<button type="button" data-choice="denied" style="min-height:44px;padding:0 18px;border-radius:22px;border:2px solid rgba(255,255,255,.7);background:transparent;color:#FFFFFF;font:800 15px Nunito,system-ui,sans-serif;cursor:pointer">Decline</button>' +
      '<button type="button" data-choice="granted" style="min-height:44px;padding:0 18px;border-radius:22px;border:0;background:#FF9A2E;color:#14224A;font:800 15px Nunito,system-ui,sans-serif;cursor:pointer">Accept</button>' +
      '</span>';
    bar.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-choice]');
      if (!b) return;
      var v = b.getAttribute('data-choice');
      store(v);
      gtag('consent', 'update', v === 'granted' ? ALL : NONE);
      send('consent_choice', { choice: v === 'granted' ? 'accept' : 'decline' });
      bar.remove();
    });
    document.body.appendChild(bar);
  }

  // ---- Helpers ----
  function sectionOf(el) {
    if (el.closest('nav, .nav')) return 'nav';
    if (el.closest('footer')) return 'footer';
    var sec = el.closest('section, header');
    if (!sec) return 'page';
    return sec.id || sec.getAttribute('aria-labelledby') || sec.className || sec.tagName.toLowerCase();
  }
  function textOf(el) {
    return (el.innerText || el.getAttribute('aria-label') || el.getAttribute('title') || '').replace(/\s+/g, ' ').trim().slice(0, 100);
  }

  // ---- Clicks ----
  function onClick(e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var href = a.getAttribute('href');
    var url;
    try { url = new URL(href, location.href); } catch (err) { return; }
    var type = url.protocol === 'mailto:' ? 'mailto'
      : href.charAt(0) === '#' || (url.host === location.host && url.pathname === location.pathname && url.hash) ? 'anchor'
      : url.host === location.host ? 'internal' : 'outbound';
    var p = { link_text: textOf(a), link_url: url.href.slice(0, 200), link_domain: url.host, link_type: type, section: sectionOf(a) };
    send('link_click', p);

    if (url.host === location.host && /^\/beta\/?$/.test(url.pathname) && location.pathname.indexOf('/beta') !== 0) send('join_beta_click', p);
    if (url.host === 'groups.google.com' || /\+subscribe@googlegroups\.com/.test(href)) send('beta_join_group', p);
    else if (url.host === 'play.google.com' && url.pathname.indexOf('/apps/testing') === 0) send('beta_opt_in', p);
    else if (url.host === 'play.google.com' && url.pathname.indexOf('/store/apps/details') === 0) send('beta_install', p);
    else if (type === 'mailto') send('contact_click', p);
  }

  // ---- Sections seen ----
  function watchSections() {
    if (!('IntersectionObserver' in window)) return;
    var seen = {};
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        var name = el.id || el.getAttribute('aria-labelledby') || 'section';
        io.unobserve(el);
        if (seen[name]) return;
        seen[name] = true;
        var h = el.querySelector('h1, h2');
        send('section_view', { section: name, section_title: h ? textOf(h) : '' });
      });
    }, { rootMargin: '0px 0px -50% 0px' });
    document.querySelectorAll('section, main > .card').forEach(function (el) { io.observe(el); });
  }

  // ---- FAQ ----
  function watchFaq() {
    document.querySelectorAll('details').forEach(function (d) {
      d.addEventListener('toggle', function () {
        var s = d.querySelector('summary');
        send('faq_toggle', { question: s ? textOf(s) : '', action: d.open ? 'open' : 'close' });
      });
    });
  }

  // ---- Scroll depth ----
  function watchScroll() {
    var marks = [25, 50, 75, 100], done = {};
    function check() {
      var h = document.documentElement.scrollHeight - innerHeight;
      var pct = h <= 0 ? 100 : Math.round(scrollY / h * 100);
      marks.forEach(function (m) {
        if (pct >= m && !done[m]) { done[m] = true; send('scroll_depth', { percent: m }); }
      });
    }
    addEventListener('scroll', function () { clearTimeout(check.t); check.t = setTimeout(check, 200); }, { passive: true });
  }

  // ---- Visible time ----
  function watchTime() {
    var marks = [10, 30, 60, 180], i = 0, visible = 0, last = Date.now();
    setInterval(function () {
      var now = Date.now();
      if (document.visibilityState === 'visible') visible += now - last;
      last = now;
      if (i < marks.length && visible >= marks[i] * 1000) send('time_on_page', { seconds: marks[i++] });
    }, 1000);
  }

  // ---- Copy ----
  function onCopy() {
    var t = String(getSelection() || '').replace(/\s+/g, ' ').trim();
    if (t) send('copy_text', { text: t.slice(0, 100), length: t.length });
  }

  // ---- Web vitals ----
  function vitals() {
    var v = document.createElement('script');
    v.src = 'https://unpkg.com/web-vitals@4.2.4/dist/web-vitals.iife.js';
    v.async = true;
    v.onload = function () {
      function report(m) {
        send('web_vitals', { metric_name: m.name, value: Math.round(m.name === 'CLS' ? m.value * 1000 : m.value),
          metric_rating: m.rating, metric_id: m.id, non_interaction: true });
      }
      ['onLCP', 'onCLS', 'onINP', 'onFCP', 'onTTFB'].forEach(function (f) { if (window.webVitals && webVitals[f]) webVitals[f](report); });
    };
    document.head.appendChild(v);
  }

  function start() {
    document.addEventListener('click', onClick, true);
    document.addEventListener('copy', onCopy);
    document.querySelectorAll('[data-consent-reset]').forEach(function (a) {
      a.addEventListener('click', function (e) { e.preventDefault(); store(null); showBar(); });
    });
    watchSections();
    watchFaq();
    watchScroll();
    watchTime();
    vitals();
    if (!stored() && inEurope()) showBar();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
