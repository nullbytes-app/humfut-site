// /pack and deeper addresses name no pack. Without this, Pages would answer with 404.html, which does not mention packs.
export { noSuchPack as onRequest } from '../_lib/handler.js';
