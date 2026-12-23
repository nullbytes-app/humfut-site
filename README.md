# HumFut website

Marketing, Support and Privacy Policy pages for **HumFut: Sounds for Calls** (iOS), served by Cloudflare Pages at https://humfut.nullbytes.app.

- `index.html`, `sounds.html`, `how-to-play-sounds-on-a-call.html`, `play-music-on-a-call-on-iphone.html`, `support.html`, `privacy.html`: the pages (static HTML, no build step).
- `assets/`: styles, scripts, icons, demo sounds, and `gifs/`: the two GIF Pad backgrounds in the phone mockups (our own drawings; each `.gif` has a `.jpg` key-frame still). Asset links carry `?v=<hash>` for cache busting.
- `sitemap.xml`, `robots.txt`, `llms.txt`: for search engines and AI assistants.
- `_redirects`: Cloudflare Pages redirects. `/report` and `/report/<pack id>` open the report form, which is part of HumFut Studio. The TestFlight beta has ended, so the old `/beta` and `/beta.html` links go to the home page.

HumFut is live on the [App Store](https://apps.apple.com/app/humfut-sounds-for-calls/id6815140274), and every App Store button goes there (the link has no country code, so Apple opens each visitor's own store).

- `functions/`: the store pack pages at `/pack/<pack id>`, rendered from the store's signed catalogue (nothing to publish per pack; a taken-down pack disappears by itself). The rules in `functions/_lib/catalogue.js` follow the app's, except that unknown tap effects, Pad styles and cover colours do not hide a pack.
- `.well-known/apple-app-site-association` and `_headers`: let `/pack/*` links open the app.

The only server-side code is the pack pages; there are no environment variables or bindings. To preview locally: `npx wrangler pages dev .` To test: `node --test tests/*.test.mjs`
