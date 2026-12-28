import { el } from '../../utils/dom.js';

/**
 * 機能一覧モジュール (type: "features")
 * @param {{ title?: string, items?: Array<string|{ title?: string, description?: string }> }} mod
 */
export function renderFeaturesModule(mod) {
  const items = normalizeItems(mod.items);
  if (items.length === 0) {
    return null;
  }

  return el('section', { className: 'detail-module detail-module--features' }, [
    mod.title ? el('h3', { className: 'detail-module-title', textContent: mod.title }) : null,
    el(
      'ul',
      { className: 'detail-features-list' },
      items.map((item) =>
        el('li', { className: 'detail-feature-item' }, [
          el('span', { className: 'detail-feature-marker', attributes: { 'aria-hidden': 'true' }, textContent: '✓' }),
          el('div', { className: 'detail-feature-content' }, [
            item.title ? el('strong', { className: 'detail-feature-title', textContent: item.title }) : null,
            item.description ? el('p', { className: 'detail-feature-desc', textContent: item.description }) : null
          ])
        ])
      )
    )
  ]);
}

function normalizeItems(items) {
  if (!Array.isArray(items)) {
    return [];
  }
  return items
    .map((entry) => {
      if (typeof entry === 'string' && entry.trim()) {
        return { title: entry.trim(), description: '' };
      }
      if (entry && typeof entry === 'object') {
        const title = typeof entry.title === 'string' ? entry.title.trim() : '';
        const description = typeof entry.description === 'string' ? entry.description.trim() : '';
        if (title || description) {
          return { title, description };
        }
      }
      return null;
    })
    .filter(Boolean);
}
