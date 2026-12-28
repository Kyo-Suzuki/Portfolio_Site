import { el } from '../../utils/dom.js';
import { sanitizeUrl } from '../../utils/path.js';

/**
 * 外部リンクモジュール (type: "links")
 * @param {{ title?: string, items?: Array<{ label?: string, url?: string, description?: string }> }} mod
 */
export function renderLinksModule(mod) {
  const items = normalizeLinks(mod.items);
  if (items.length === 0) {
    return null;
  }

  return el('section', { className: 'detail-module detail-module--links' }, [
    mod.title ? el('h3', { className: 'detail-module-title', textContent: mod.title }) : null,
    el(
      'ul',
      { className: 'detail-links-list' },
      items.map((item) =>
        el('li', { className: 'detail-link-item' }, [
          el(
            'a',
            {
              className: 'detail-link-anchor',
              href: item.url,
              target: item.isExternal ? '_blank' : undefined,
              rel: item.isExternal ? 'noopener noreferrer' : undefined
            },
            [
              el('span', { className: 'detail-link-head' }, [
                el('span', { className: 'detail-link-label', textContent: item.label }),
                el('span', { className: 'detail-link-arrow', attributes: { 'aria-hidden': 'true' }, textContent: '↗' })
              ]),
              item.description ? el('span', { className: 'detail-link-desc', textContent: item.description }) : null
            ]
          )
        ])
      )
    )
  ]);
}

function normalizeLinks(items) {
  if (!Array.isArray(items)) {
    return [];
  }
  return items
    .map((entry) => {
      if (!entry || typeof entry !== 'object') {
        return null;
      }
      const url = sanitizeUrl(entry.url);
      const label = typeof entry.label === 'string' && entry.label.trim() ? entry.label.trim() : url;
      if (!url || !label) {
        return null;
      }
      return {
        label,
        url,
        description: typeof entry.description === 'string' ? entry.description.trim() : '',
        isExternal: /^https?:/i.test(url)
      };
    })
    .filter(Boolean);
}
