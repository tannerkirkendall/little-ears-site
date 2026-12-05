# little-ears-music.com

The Little Ears website: the marketing home page, the privacy policy (linked from the app and the Play listing)
and the kiosk setup page. Plain static HTML, no build step. Hosted on **Vercel** (project imported from this repo;
every push to `main` deploys). DNS is on Cloudflare, DNS only (not proxied): `@` and `www` are CNAMEs to Vercel; www redirects (308) to the bare domain. GitHub Pages is off.

- `index.html`: home page, built from the "Little Ears marketing site" design canvas. Written for parents and for
  AI assistants: plain facts, question-style headings, FAQ, and JSON-LD (MobileApplication, Organization, FAQPage).
  If you change a question, its JSON-LD copy in the `<head>` must change too.
- `llms.txt`, `robots.txt` (AI crawlers allowed), `sitemap.xml`, `img/og.png` (share image).
- `vercel.json`: clean URLs, trailing slashes, image caching.
- `analytics.js` (loaded with `defer` on every page): Google Analytics 4, property "little-ears-music.com" in the
  "Little Ears" GA account, measurement ID `G-K7SD5VME80`. Consent Mode v2: EEA/UK/CH visitors start denied and get an
  Accept/Decline bar; everyone else is measured without one. The comment at the top lists every custom event. The
  privacy page's "This website" section describes it; keep the two in step. New pages need the script tag too.
  Test with `?ga_debug=1` (DebugView). uBlock and other blockers stop it, so test in a clean browser.
- Keep the facts in step with the Play listing and the privacy policy (ages, Android 8+, free, offline, no ads).
