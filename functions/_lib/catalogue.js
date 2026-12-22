// The hosted store catalogue, read the way the iOS app reads it: the signature is checked over
// the payload bytes before anything is parsed, then the app's rules decide which packs show.
// Mirrors StoreCatalogueVerifier.swift, StoreCatalogueRules.swift and StoreThemeSetBlock.swift.
// Unknown fields are ignored, as in the app.

export const STORE_BASE = 'https://humfut-store.nullbytes.app/v1/';

// Public halves only, by key name.
export const PRODUCTION_KEYS = {
  '6d7745b3bc510236': '/vhk5KQvkmXQxTe7HvsSt39sbVuPUyqXpPudE0axMow=',
};

// A theme set naming anything else is hidden, as in the app. When the app gains a tap effect or
// Pad style, add it here too or that set's page reads "no longer in the store".
const TAP_EFFECTS = ['water', 'swell', 'sheen', 'breath', 'sparkle', 'glow'];
const PAD_STYLES = ['glass', 'lit', 'stitched', 'frosted', 'neon'];

export const PAD_COLORS = ['orange', 'ochre', 'teal', 'blue', 'rose', 'olive'];

const MAX_ENVELOPE = 512 * 1024;
const MAX_PACK_FILE = 50 * 1024 * 1024;
const MAX_IMAGE_FILE = 1024 * 1024;
const COVER_SIDE = 600;

export const isValidID = (id) => typeof id === 'string' && /^[a-z0-9-]+$/.test(id);

const isString = (v) => typeof v === 'string';
const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const present = (v) => v !== undefined && v !== null;

const bytesFromBase64 = (text) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0));

/** Returns the parsed payload of a correctly signed envelope; throws for anything else. */
async function verifiedPayload(bytes, keys) {
  if (bytes.byteLength > MAX_ENVELOPE) throw new Error('too large');
  const { keyID, signature, payload } = JSON.parse(new TextDecoder().decode(bytes));
  if (![keyID, signature, payload].every(isString)) throw new Error('malformed envelope');
  if (!Object.hasOwn(keys, keyID)) throw new Error('unknown key');
  const key = await crypto.subtle.importKey('raw', bytesFromBase64(keys[keyID]), { name: 'Ed25519' }, false, ['verify']);
  const body = bytesFromBase64(payload);
  if (!(await crypto.subtle.verify({ name: 'Ed25519' }, key, bytesFromBase64(signature), body))) {
    throw new Error('bad signature');
  }
  return JSON.parse(new TextDecoder().decode(body));
}

function checkShape(c) {
  const ok = isObject(c)
    && isString(c.catalogVersion) && c.catalogVersion.split('.').filter(Boolean)[0] === '1'
    && Number.isInteger(c.serial)
    && isObject(c.store) && typeof c.store.enabled === 'boolean' && Number.isInteger(c.store.minBuild)
    && Array.isArray(c.packs)
    && Array.isArray(c.shelves)
    && c.shelves.every((s) => isObject(s) && isString(s.id) && isString(s.title)
      && Array.isArray(s.packIDs) && s.packIDs.every(isString));
  if (!ok) throw new Error('malformed catalogue');
}

function isAcceptableFile(file, cap) {
  return isObject(file)
    && Number.isInteger(file.byteCount) && file.byteCount > 0 && file.byteCount <= cap
    && isString(file.path) && file.path !== '' && !file.path.includes(':')
    && !file.path.startsWith('/') && !file.path.includes('..')
    && isString(file.sha256) && /^[0-9a-f]{64}$/.test(file.sha256);
}

/** The store address of a checked file path, or null if it would leave the store's folder. */
function storeURL(path) {
  const url = new URL(path.split('/').map(encodeURIComponent).join('/'), STORE_BASE).href;
  return url.startsWith(STORE_BASE) ? url : null;
}

const isPointSize = (v) => Array.isArray(v) && v.length === 2 && v.every((n) => typeof n === 'number' && n > 0);

const hasTiles = (block) => isPointSize(block.tileSizePt)
  && isAcceptableFile(block.tile2x, MAX_IMAGE_FILE) && isAcceptableFile(block.tile3x, MAX_IMAGE_FILE);

function isAcceptableTheme(block) {
  if (!isObject(block) || !hasTiles(block)) return false;
  if (!isString(block.backgroundName) || !block.backgroundName) return false;
  if (!TAP_EFFECTS.includes(block.tapEffect) || !PAD_STYLES.includes(block.padStyle)) return false;
  const o = block.overlay;
  if (!present(o)) return true;
  return isObject(o) && isPointSize(o.sizePt)
    && isAcceptableFile(o.image2x, MAX_IMAGE_FILE) && isAcceptableFile(o.image3x, MAX_IMAGE_FILE)
    && typeof o.opacity === 'number' && o.opacity >= 0 && o.opacity <= 1;
}

/** A broken cover picture drops only the picture; the page then draws the emoji. */
function coverImageURL(block) {
  if (!isObject(block) || !isAcceptableFile(block, MAX_IMAGE_FILE)) return null;
  const size = block.pixelSize;
  if (!Array.isArray(size) || size.length !== 2 || size.some((n) => n !== COVER_SIDE)) return null;
  if (!/\.(png|gif)$/i.test(block.path)) return null;
  return storeURL(block.path);
}

/** One pack as the page needs it, or null when the app would skip it. */
function acceptedPack(raw) {
  if (!isObject(raw) || !isValidID(raw.id) || present(raw.price) || !isString(raw.title)) return null;
  const { cover, kind } = raw;
  if (!isObject(cover) || !isString(cover.emoji) || !PAD_COLORS.includes(cover.color)) return null;
  const pack = { id: raw.id, kind, title: raw.title, emoji: cover.emoji, color: cover.color, sounds: [], soundCount: null, image: null };
  let mainFile;
  if (kind === 'theme') {
    if (present(raw.file) || present(raw.background) || !isAcceptableTheme(raw.theme)) return null;
    mainFile = raw.theme.tile3x;
  } else if (kind === 'background') {
    if (present(raw.file) || present(raw.theme) || !isObject(raw.background) || !hasTiles(raw.background)) return null;
    mainFile = raw.background.tile3x;
  } else if (kind === 'sounds') {
    if (present(raw.background) || present(raw.theme) || !isAcceptableFile(raw.file, MAX_PACK_FILE)) return null;
    mainFile = raw.file;
    if (Array.isArray(raw.pads)) {
      pack.soundCount = raw.pads.length;
      pack.sounds = raw.pads
        .filter((s) => isObject(s) && isString(s.name) && s.name.trim())
        .map((s) => ({
          name: s.name,
          emoji: isString(s.emoji) ? s.emoji : '',
          color: PAD_COLORS.includes(s.color) ? s.color : null,
        }));
    }
    pack.image = coverImageURL(raw.coverImage);
  } else {
    return null;
  }
  pack.fileURL = storeURL(mainFile.path);
  return pack.fileURL ? pack : null;
}

/**
 * A taken-down pack's files are deleted at once, but it can stay in the signed catalogue until
 * the next publish. HEAD only: the store counts downloads. Only a clear "not there" hides the
 * pack, since the catalogue itself verified.
 */
async function isDeleted(url, fetch) {
  try {
    const { status } = await fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(3000) });
    return status === 404 || status === 410;
  } catch {
    return false;
  }
}

/**
 * The pack with this id if the store shows it, else null. Throws when the catalogue cannot be
 * fetched, verified or read, so nothing unverified is ever shown.
 * `store.minBuild` is not applied: a web page has no app build to compare it with.
 */
export async function findPack(id, { fetch, keys }) {
  const response = await fetch(STORE_BASE + 'catalog.json', { signal: AbortSignal.timeout(6000) });
  if (!response.ok) throw new Error('store answered ' + response.status);
  const catalogue = await verifiedPayload(await response.arrayBuffer(), keys);
  checkShape(catalogue);
  if (!catalogue.store.enabled) return null;
  if (!catalogue.shelves.some((s) => s.packIDs.includes(id))) return null;
  // The first good pack with an id wins, so a repeated id cannot swap content.
  for (const raw of catalogue.packs) {
    if (raw?.id !== id) continue;
    const pack = acceptedPack(raw);
    if (pack) return (await isDeleted(pack.fileURL, fetch)) ? null : pack;
  }
  return null;
}
