# HumFut website

Marketing, Support and Privacy Policy pages for **HumFut: Soundboard for Calls** (iOS), served by Cloudflare Pages at https://humfut.nullbytes.app.

- `index.html`, `sounds.html`, `how-to-play-sounds-on-a-call.html`, `play-music-on-a-call-on-iphone.html`, `support.html`, `privacy.html`: the pages (static HTML, no build step).
- `404.html`: what Cloudflare Pages shows, with a 404, for an address that does not exist. Its links are root-relative because it can appear at any depth.
- `assets/`: styles, scripts, icons, demo sounds, `share.png` (the picture in link previews, 1200 by 630), and `gifs/`: the two GIF Pad backgrounds in the phone mockups (our own drawings; each `.gif` has a `.jpg` key-frame still). Asset links carry `?v=<hash>` for cache busting.
- `sitemap.xml`, `robots.txt`, `llms.txt`: for search engines and AI assistants. The sitemap also lists the two packs that stay in the store, Game Show and Party; take a pack's line out if it leaves.
- Page addresses have no `.html`: Cloudflare Pages redirects `/support.html` to `/support`, so canonical tags, links and the sitemap use the short form. Old `.html` links keep working.
- `_redirects`: Cloudflare Pages redirects. `/report` and `/report/<pack id>` open the report form, which is part of HumFut Studio. The TestFlight beta has ended, so the old `/beta` and `/beta.html` links go to the home page.

HumFut is live on the [App Store](https://apps.apple.com/app/humfut-soundboard-for-calls/id6815140274), and every App Store button goes there (the link has no country code, so Apple opens each visitor's own store).

- `functions/`: the store pack pages at `/pack/<pack id>`, rendered from the store's signed catalogue (nothing to publish per pack; a taken-down pack disappears by itself). The rules in `functions/_lib/catalogue.js` follow the app's, except that unknown tap effects, Pad styles and cover colours do not hide a pack.
- The Store section on the home page names four packs by hand. When one leaves the store, take its card out.
- `.well-known/apple-app-site-association` and `_headers`: let `/pack/*` links open the app.

The only server-side code is the pack pages; there are no environment variables or bindings. To preview locally: `npx wrangler pages dev .` To test: `node --test tests/*.test.mjs`
