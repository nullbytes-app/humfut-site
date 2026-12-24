// Page HTML. The header, footer and theme script are the site's own, with root-relative links
// because these pages live under /pack/. Everything from the catalogue goes through esc().

const SITE = 'https://humfut.nullbytes.app';
const APP_ID = '6815140274';
const SHARE_IMAGE = SITE + '/assets/share.png';

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (text) => String(text).replace(/[&<>"']/g, (c) => ESCAPES[c]);

const THEME_SCRIPT = `(function () { try { var t = localStorage.getItem('humfut-theme'); if (t === 'dark') document.documentElement.setAttribute('data-theme', 'dark'); else if (t === 'system') document.documentElement.removeAttribute('data-theme'); } catch (e) {} })();`;

const APPLE_SYMBOL = `<symbol id="i-apple" viewBox="0 0 24 24"><path fill="currentColor" d="M16.4 12.6c0-2.4 2-3.6 2.1-3.7-1.1-1.7-2.9-1.9-3.5-1.9-1.5-.2-2.9.9-3.7.9-.8 0-1.9-.9-3.2-.8-1.6 0-3.1 1-4 2.4-1.7 3-.4 7.4 1.2 9.8.8 1.2 1.8 2.5 3 2.4 1.2 0 1.7-.8 3.1-.8 1.5 0 1.9.8 3.2.8 1.3 0 2.2-1.2 3-2.4.9-1.4 1.3-2.7 1.3-2.8-.1 0-2.5-1-2.5-3.9zM14 5.5c.7-.8 1.1-1.9 1-3-1 0-2.1.7-2.8 1.5-.6.7-1.2 1.8-1 2.9 1.1.1 2.1-.6 2.8-1.4z"/></symbol>`;

const HEADER = `<header class="nav">
  <div class="wrap">
    <a class="nav-brand" href="/"><img class="hf-app-icon" src="/assets/icons/icon-128.png" alt="" width="32" height="32">HumFut</a>
    <nav class="nav-links" aria-label="Main">
      <a href="/#how-it-works">How it works</a>
      <a href="/#soundboard">Soundboard</a>
      <a href="/#add-sounds">Add sounds</a>
      <a href="/#store">Store</a>
      <a href="/support.html">Support</a>
      <a href="/privacy.html">Privacy</a>
    </nav>
    <div class="theme" data-theme-menu>
      <button type="button" class="theme-btn" aria-haspopup="true" aria-expanded="false" aria-controls="theme-list" aria-label="Appearance: Light">
        <svg class="ti ti-system" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor"/></svg>
        <svg class="ti ti-light" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
        <svg class="ti ti-dark" viewBox="0 0 24 24" aria-hidden="true"><path d="M19.5 14.6A8 8 0 0 1 9.4 4.5a8 8 0 1 0 10.1 10.1z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>
      </button>
      <div class="theme-list" id="theme-list" role="menu" aria-label="Appearance" hidden>
        <button type="button" role="menuitemradio" aria-checked="false" data-set-theme="system">System</button>
        <button type="button" role="menuitemradio" aria-checked="true" data-set-theme="light">Light</button>
        <button type="button" role="menuitemradio" aria-checked="false" data-set-theme="dark">Dark</button>
      </div>
    </div>
    <a class="hf-store js-appstore" href="https://apps.apple.com/app/humfut-soundboard-for-calls/id6815140274" target="_blank" rel="noopener"><svg viewBox="0 0 24 24"><use href="#i-apple"/></svg><span class="hf-store-lines"><span class="hf-store-big">Get the app</span></span></a>
  </div>
</header>`;

const STORE_BADGE = `<a class="hf-store js-appstore" href="https://apps.apple.com/app/humfut-soundboard-for-calls/id6815140274" target="_blank" rel="noopener"><svg viewBox="0 0 24 24"><use href="#i-apple"/></svg><span class="hf-store-lines"><span class="hf-store-small">Download on the</span><span class="hf-store-big">App Store</span></span></a>`;

const FOOTER = `<footer class="hf-footer">
  <div class="wrap">
    <span class="footer-brand"><img class="hf-app-icon" src="/assets/icons/icon-128.png" alt="" width="32" height="32">HumFut</span>
    <nav aria-label="Footer">
      <a href="/#how-it-works">How it works</a>
      <a href="/#add-sounds">How to add sounds</a>
      <a href="/support.html">Support</a>
      <a href="/privacy.html">Privacy Policy</a>
      <a href="mailto:humfut-support@nullbytes.app">Contact</a>
      <a class="js-appstore" href="https://apps.apple.com/app/humfut-soundboard-for-calls/id6815140274" target="_blank" rel="noopener">App Store</a>
    </nav>
    <span>© 2026 nullBytes.</span>
  </div>
</footer>`;

const HEAD_LINKS = `<link rel="icon" type="image/png" sizes="32x32" href="/assets/icons/favicon-32.png">
<link rel="icon" type="image/png" sizes="64x64" href="/assets/icons/favicon-64.png">
<link rel="apple-touch-icon" href="/assets/icons/apple-touch-icon.png">
<link rel="stylesheet" href="/assets/tokens.css?v=da149e72">
<link rel="stylesheet" href="/assets/components.css?v=da149e72">
<link rel="stylesheet" href="/assets/site.css?v=b610a31f">
<link rel="stylesheet" href="/assets/pack.css?v=1">`;

function layout({ title, head, main }) {
  return `<!doctype html>
<html lang="en" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="theme-color" content="#f2f5f7">
${head}
${HEAD_LINKS}
<script>document.documentElement.classList.add('js');</script>
<script>
  ${THEME_SCRIPT}
</script>
</head>
<body class="pack-body">
<a class="skip" href="#main">Skip to content</a>
<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  ${APPLE_SYMBOL}
</svg>
${HEADER}
<main id="main">
${main}
</main>
${FOOTER}
<script src="/assets/site.js?v=da149e72" defer></script>
</body>
</html>
`;
}

const KINDS = { sounds: 'Sound pack', theme: 'Theme set', background: 'Background' };

const countText = (n) => (n === 1 ? '1 sound' : `${n} sounds`);

function summary(pack) {
  if (pack.kind === 'theme') return 'A theme set for your HumFut board, from the HumFut store.';
  if (pack.kind === 'background') return 'A background for your HumFut board, from the HumFut store.';
  const what = pack.soundCount ? countText(pack.soundCount) : 'Sounds';
  return `${what} to play on your calls, from the HumFut store.`;
}

function soundList(pack) {
  if (!pack.sounds.length) return '';
  const items = pack.sounds.map((s) => `<li><span class="pack-chip${s.color ? ` pack-${s.color}` : ''}" aria-hidden="true">${esc(s.emoji)}</span><span>${esc(s.name)}</span></li>`);
  return `<section class="pack-sounds" aria-labelledby="sounds-title">
    <h2 id="sounds-title">Sounds in this pack</h2>
    <ul>
      ${items.join('\n      ')}
    </ul>
  </section>`;
}

export function packPage(pack) {
  const url = `${SITE}/pack/${pack.id}`;
  const title = esc(pack.title);
  const description = esc(summary(pack));
  const image = esc(pack.image ?? SHARE_IMAGE);
  const [width, height] = pack.image ? [600, 600] : [1200, 630];
  const alt = pack.image ? `Cover of ${title}` : 'HumFut, Soundboard for Calls';
  const head = `<meta name="description" content="${description}">
<meta name="apple-itunes-app" content="app-id=${APP_ID}, app-argument=${url}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="HumFut">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${title} — HumFut">
<meta property="og:description" content="${description}">
<meta property="og:image" content="${image}">
<meta property="og:image:width" content="${width}">
<meta property="og:image:height" content="${height}">
<meta property="og:image:alt" content="${alt}">
<meta name="twitter:card" content="${pack.image ? 'summary' : 'summary_large_image'}">
<meta name="twitter:title" content="${title} — HumFut">
<meta name="twitter:description" content="${description}">
<meta name="twitter:image" content="${image}">
<meta name="twitter:image:alt" content="${alt}">`;
  const cover = pack.image
    ? `<img class="pack-cover" src="${image}" alt="" width="600" height="600">`
    : `<div class="pack-cover pack-${pack.color}" aria-hidden="true">${esc(pack.emoji)}</div>`;
  const main = `<div class="wrap pack-wrap">
  <div class="pack-hero">
    ${cover}
    <div>
      <p class="pack-kind">${KINDS[pack.kind]}</p>
      <h1>${title}</h1>
      <p class="lede">${description}</p>
      <div class="pack-actions">
        <a class="pack-open" href="humfut://pack/${pack.id}">Open in HumFut</a>
        ${STORE_BADGE}
      </div>
      <p class="pack-note">Don’t have HumFut yet? Get it from the App Store, then tap this link again.</p>
    </div>
  </div>
  ${soundList(pack)}
</div>`;
  return layout({ title: `${title} — HumFut`, head, main });
}

function plainPage(heading, text) {
  const main = `<div class="wrap pack-wrap pack-plain">
  <h1>${heading}</h1>
  <p class="lede">${text}</p>
  <div class="pack-actions">
    ${STORE_BADGE}
  </div>
</div>`;
  return layout({ title: `${heading} — HumFut`, head: '<meta name="robots" content="noindex">', main });
}

export const gonePage = () => plainPage('This pack is no longer in the store', 'It may have been taken down, or the link may be wrong.');

export const unavailablePage = () => plainPage('This pack can’t be shown right now', 'Please try the link again in a few minutes.');
