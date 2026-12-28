/**
 * アセットパスや外部リンクURLを安全に解決するユーティリティ
 */

const EXTERNAL_SCHEME_RE = /^(https?:|data:|blob:)/i;
const ALLOWED_LINK_SCHEME_RE = /^(https?:|mailto:)/i;

/**
 * JSON等に記述されたメディアパスを、公開ベースURL（GitHub Pagesのサブパス含む）に合わせて解決する
 * @param {unknown} rawPath
 * @param {string} [baseUrl]
 * @returns {string}
 */
export function resolveAssetPath(rawPath, baseUrl) {
  if (typeof rawPath !== 'string') {
    return '';
  }

  const trimmed = rawPath.trim();
  if (!trimmed) {
    return '';
  }

  if (EXTERNAL_SCHEME_RE.test(trimmed)) {
    return trimmed;
  }

  const resolvedBase =
    typeof baseUrl === 'string' && baseUrl.length > 0
      ? baseUrl
      : (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.BASE_URL) || './';

  const normalizedBase = resolvedBase.endsWith('/') ? resolvedBase : `${resolvedBase}/`;
  const cleanRelative = trimmed.replace(/^\/+/, '').replace(/^\.\//, '');

  if (!cleanRelative) {
    return '';
  }

  return `${normalizedBase}${cleanRelative}`;
}

/**
 * 外部リンク用URLを検証し、安全なスキームのみ許可する
 * @param {unknown} rawUrl
 * @returns {string}
 */
export function sanitizeUrl(rawUrl) {
  if (typeof rawUrl !== 'string') {
    return '';
  }

  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return '';
  }

  if (trimmed.startsWith('#') || trimmed.startsWith('/') || trimmed.startsWith('./') || trimmed.startsWith('../')) {
    return trimmed;
  }

  if (ALLOWED_LINK_SCHEME_RE.test(trimmed)) {
    return trimmed;
  }

  // スキームを含まない相対パスの場合は許可し、それ以外の不明スキーム（javascript: 等）は拒否
  if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) {
    return trimmed;
  }

  return '';
}
