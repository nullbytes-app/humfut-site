# HumFut website

Marketing, Support and Privacy Policy pages for **HumFut: Sounds for Calls** (iOS), served by Cloudflare Pages at https://humfut.nullbytes.app.

- `index.html`, `sounds.html`, `how-to-play-sounds-on-a-call.html`, `support.html`, `privacy.html`: the pages (static HTML, no build step).
- `assets/`: styles, scripts, icons, demo sounds, and `gifs/`: the two GIF Pad backgrounds in the phone mockups (our own drawings; each `.gif` has a `.jpg` key-frame still). Asset links carry `?v=<hash>` for cache busting.
- `sitemap.xml`, `robots.txt`, `llms.txt`: for search engines and AI assistants.
- `_redirects`: Cloudflare Pages redirects. `/report` and `/report/<pack id>` open the report form, which is part of HumFut Studio. The TestFlight beta has ended, so the old `/beta` and `/beta.html` links go to the home page.

HumFut is live on the [App Store](https://apps.apple.com/app/humfut-sounds-for-calls/id6815140274), and every App Store button goes there (the link has no country code, so Apple opens each visitor's own store).

The site has no server-side code, environment variables or bindings. To preview locally: `npx wrangler pages dev .`
