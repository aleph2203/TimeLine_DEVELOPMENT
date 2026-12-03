/**
 * Chuẩn bị tài nguyên cho bản HTML/CSS/JS thuần trong site/:
 * - Sao chép db.json + ảnh minh họa.
 * - Sinh site/js/seed.js để bản tĩnh chạy được cả khi mở bằng file://.
 * - Chuyển shared/api.js (ES module) sang site/js/api.js (script cổ điển)
 *   để các trang không phụ thuộc import và vẫn dùng chung một tầng dữ liệu.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const site = path.join(root, 'site')

for (const dir of ['pages', 'css', 'js/modules', 'assets/data', 'assets/images']) {
  fs.mkdirSync(path.join(site, dir), { recursive: true })
}

const db = JSON.parse(fs.readFileSync(path.join(root, 'db.json'), 'utf8'))
fs.writeFileSync(path.join(site, 'db.json'), JSON.stringify(db, null, 2))
fs.writeFileSync(path.join(site, 'assets/data/db.json'), JSON.stringify(db, null, 2))
fs.writeFileSync(
  path.join(site, 'js/seed.js'),
  `/* Sinh tự động từ db.json — dùng cho chế độ mở trực tiếp file:// */\nwindow.SU_VIET_SEED = ${JSON.stringify(db)};\n`,
)

for (const image of ['dien-bien-phu.png', 'history-events-atlas.png']) {
  const source = path.join(root, 'src/assets', image)
  if (fs.existsSync(source)) fs.copyFileSync(source, path.join(site, 'assets/images', image))
}

let api = fs.readFileSync(path.join(root, 'shared/api.js'), 'utf8')

// import.meta không tồn tại trong script cổ điển: ghi nhớ đường dẫn file lúc nạp.
api = api.replace(
  "export const DB_KEY = 'su-viet-db-v1';",
  `const SCRIPT_BASE =
  typeof document !== 'undefined' && document.currentScript && document.currentScript.src
    ? document.currentScript.src
    : typeof location !== 'undefined'
      ? location.href
      : 'http://localhost/';

const DB_KEY = 'su-viet-db-v1';`,
)
api = api.replace("export const SESSION_KEY = 'su-viet-session-v1';", "const SESSION_KEY = 'su-viet-session-v1';")
api = api.replace('export class ApiError extends Error {', 'class ApiError extends Error {')
api = api.replace('export function configureApi(options = {}) {', 'function configureApi(options = {}) {')
api = api.replace('export async function resetDatabase() {', 'async function resetDatabase() {')
api = api.replace('export const hashForDemo = hashPassword;', 'const hashForDemo = hashPassword;')
api = api.replace('export { getSession };', '')
api = api.replace("push(new URL('../../db.json', import.meta.url).href)", "push(new URL('../db.json', SCRIPT_BASE).href)")
api = api.replace('export const api = {', 'const api = {')
api = api.replace(/\nexport default api;\s*$/, '\n')

// Ưu tiên seed nhúng sẵn để không cần fetch khi mở file://.
api = api.replace(
  'async function fetchSeed() {\n  for (const url of seedUrls()) {',
  `async function fetchSeed() {
  if (typeof window !== 'undefined' && window.SU_VIET_SEED && Array.isArray(window.SU_VIET_SEED.users)) {
    return clone(window.SU_VIET_SEED);
  }
  for (const url of seedUrls()) {`,
)

// Bổ sung SHA-256 thuần JS để fallback vẫn khớp hash mật khẩu mẫu 123456.
const sha256 = `
function sha256Hex(text) {
  const rightRotate = (value, amount) => (value >>> amount) | (value << (32 - amount));
  const mathPow = Math.pow;
  const maxWord = mathPow(2, 32);
  let result = '';
  const words = [];
  const asciiBitLength = text.length * 8;
  let hash = (sha256Hex.h = sha256Hex.h || []);
  let k = (sha256Hex.k = sha256Hex.k || []);
  let primeCounter = k.length;
  const isComposite = {};
  for (let candidate = 2; primeCounter < 64; candidate += 1) {
    if (!isComposite[candidate]) {
      for (let i = 0; i < 313; i += candidate) isComposite[i] = candidate;
      hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
      k[primeCounter] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
      primeCounter += 1;
    }
  }
  text = unescape(encodeURIComponent(text));
  for (let i = 0; i < text.length; i += 1) words[i >> 2] |= text.charCodeAt(i) << ((3 - i) % 4) * 8;
  words[text.length >> 2] |= 0x80 << ((3 - text.length) % 4) * 8;
  const lengthIndex = ((text.length + 8) >> 6) * 16 + 15;
  words[lengthIndex] = asciiBitLength;
  for (let block = 0; block < words.length; block += 16) {
    const w = words.slice(block, block + 16);
    const previousHash = hash.slice(0);
    for (let i = 0; i < 64; i += 1) {
      if (i < 16) {
        hash[i] = w[i];
      } else {
        const gamma0x = hash[i - 15];
        const gamma1x = hash[i - 2];
        hash[i] =
          hash[i - 16] +
          (rightRotate(gamma0x, 7) ^ rightRotate(gamma0x, 18) ^ (gamma0x >>> 3)) +
          hash[i - 7] +
          (rightRotate(gamma1x, 17) ^ rightRotate(gamma1x, 19) ^ (gamma1x >>> 10));
      }
      const ch = (hash[i - 64] & hash[i - 32]) ^ (~hash[i - 64] & hash[i - 8]);
      const maj = (hash[i - 64] & hash[i - 32]) ^ (hash[i - 64] & hash[i - 16]) ^ (hash[i - 32] & hash[i - 16]);
      const sigma0 = rightRotate(hash[i - 64], 2) ^ rightRotate(hash[i - 64], 13) ^ rightRotate(hash[i - 64], 22);
      const sigma1 = rightRotate(hash[i - 8], 6) ^ rightRotate(hash[i - 8], 11) ^ rightRotate(hash[i - 8], 25);
      const temp1 = hash[i] + k[i] + sigma1 + ch;
      const temp2 = sigma0 + maj;
      hash[i + 64] = (temp1 + temp2) | 0;
      hash[i + 32] = (hash[i - 64] + temp1) | 0;
    }
    for (let i = 0; i < 8; i += 1) hash[i] = (hash[i] + previousHash[i]) | 0;
  }
  for (let i = 0; i < 8; i += 1) {
    let word = hash[i];
    if (word < 0) word = (word >>> 0).toString(16);
    else word = word.toString(16);
    result += word.padStart(8, '0');
  }
  return result;
}

`
api = api.replace('async function hashPassword(password) {', sha256 + 'async function hashPassword(password) {')
api = api.replace(
  `  let hash = 5381;
  for (let index = 0; index < text.length; index += 1) {
    hash = ((hash << 5) + hash + text.charCodeAt(index)) >>> 0;
  }
  return \`fallback-\${hash.toString(16)}\`;`,
  '  return sha256Hex(text);',
)

api += `
/* Giao diện cho bản HTML/CSS/JS thuần */
window.SuViet = Object.freeze({
  api,
  ApiError,
  DB_KEY,
  SESSION_KEY,
  configureApi,
  resetDatabase,
  hashForDemo,
  getSession,
});
`

fs.writeFileSync(path.join(site, 'js/api.js'), api)
console.log('Site assets ready:', site)
console.log('Classic api.js lines:', api.split('\n').length)
