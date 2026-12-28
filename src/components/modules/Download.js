import { el } from '../../utils/dom.js';
import { resolveAssetPath, sanitizeUrl } from '../../utils/path.js';

/**
 * ダウンロードリンクモジュール (type: "download")
 * @param {{ title?: string, items?: Array<{ label?: string, url?: string, version?: string, size?: string, platform?: string, note?: string }> }} mod
 */
export function renderDownloadModule(mod) {
  const items = normalizeDownloads(mod.items);
  if (items.length === 0) {
    return null;
  }

  return el('section', { className: 'detail-module detail-module--download' }, [
    mod.title ? el('h3', { className: 'detail-module-title', textContent: mod.title }) : null,
    el(
      'ul',
      { className: 'detail-download-list' },
      items.map((item) => {
        const meta = [item.version, item.platform, item.size].filter(Boolean).join(' · ');
        return el('li', { className: 'detail-download-item' }, [
          el('div', { className: 'detail-download-info' }, [
            el('strong', { className: 'detail-download-label', textContent: item.label }),
            meta ? el('span', { className: 'detail-download-meta', textContent: meta }) : null,
            item.note ? el('p', { className: 'detail-download-note', textContent: item.note }) : null
          ]),
          el('a', {
            className: 'btn btn-secondary detail-download-btn',
            href: item.resolvedUrl,
            target: item.isExternal ? '_blank' : undefined,
            rel: item.isExternal ? 'noopener noreferrer' : undefined,
            download: item.isExternal ? undefined : '',
            textContent: 'ダウンロード'
          })
        ]);
      })
    )
  ]);
}

function normalizeDownloads(items) {
  if (!Array.isArray(items)) {
    return [];
  }
  return items
    .map((entry) => {
      if (!entry || typeof entry !== 'object') {
        return null;
      }
      const sanitized = sanitizeUrl(entry.url);
      if (!sanitized) {
        return null;
      }
      const isExternal = /^https?:/i.test(sanitized);
      const resolvedUrl = isExternal ? sanitized : resolveAssetPath(sanitized);
      const label = typeof entry.label === 'string' && entry.label.trim() ? entry.label.trim() : 'ダウンロードファイル';
      if (!resolvedUrl) {
        return null;
      }
      return {
        label,
        resolvedUrl,
        isExternal,
        version: typeof entry.version === 'string' ? entry.version.trim() : '',
        size: typeof entry.size === 'string' ? entry.size.trim() : '',
        platform: typeof entry.platform === 'string' ? entry.platform.trim() : '',
        note: typeof entry.note === 'string' ? entry.note.trim() : ''
      };
    })
    .filter(Boolean);
}
