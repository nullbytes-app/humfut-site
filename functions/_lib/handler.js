import { findPack, isValidID, PRODUCTION_KEYS } from './catalogue.js';
import { packPage, gonePage, unavailablePage } from './page.js';

// Short lifetimes so a takedown takes effect within minutes.
const CACHE = { 200: 'public, max-age=120', 404: 'public, max-age=60', 503: 'no-store' };

function answer(request, status, html) {
  return new Response(request.method === 'HEAD' ? null : html, {
    status,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': CACHE[status],
      'x-content-type-options': 'nosniff',
      'referrer-policy': 'strict-origin-when-cross-origin',
    },
  });
}

const isRead = (request) => request.method === 'GET' || request.method === 'HEAD';
const notAllowed = () => new Response(null, { status: 405, headers: { allow: 'GET, HEAD' } });

/** `fetch` and `keys` are injectable for tests; neither ever comes from the request. */
export function createHandler({ fetch: get = (...args) => fetch(...args), keys = PRODUCTION_KEYS } = {}) {
  return async ({ request, params }) => {
    if (!isRead(request)) return notAllowed();
    const id = params.id;
    if (!isValidID(id)) return answer(request, 404, gonePage());
    try {
      const pack = await findPack(id, { fetch: get, keys });
      return pack ? answer(request, 200, packPage(pack)) : answer(request, 404, gonePage());
    } catch (error) {
      console.error('pack page:', error.message);
      return answer(request, 503, unavailablePage());
    }
  };
}

/** For addresses under /pack that name no pack. */
export function noSuchPack({ request }) {
  return isRead(request) ? answer(request, 404, gonePage()) : notAllowed();
}
