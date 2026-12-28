import { el } from '../../utils/dom.js';

/**
 * 使用技術モジュール (type: "tech-stack")
 * @param {{ title?: string, items?: string[], groups?: Array<{ category?: string, items?: string[] }> }} mod
 */
export function renderTechStackModule(mod) {
  const groups = normalizeGroups(mod);
  if (groups.length === 0) {
    return null;
  }

  return el('section', { className: 'detail-module detail-module--tech-stack' }, [
    mod.title ? el('h3', { className: 'detail-module-title', textContent: mod.title }) : null,
    el(
      'div',
      { className: 'detail-tech-groups' },
      groups.map((group) =>
        el('div', { className: 'detail-tech-group' }, [
          group.category ? el('h4', { className: 'detail-tech-category', textContent: group.category }) : null,
          el(
            'ul',
            { className: 'tag-list' },
            group.items.map((tech) => el('li', { className: 'tag-item', textContent: tech }))
          )
        ])
      )
    )
  ]);
}

function normalizeGroups(mod) {
  if (Array.isArray(mod.groups)) {
    const groups = mod.groups
      .filter((g) => g && typeof g === 'object')
      .map((g) => ({
        category: typeof g.category === 'string' ? g.category.trim() : '',
        items: Array.isArray(g.items)
          ? g.items.filter((i) => typeof i === 'string' && i.trim()).map((i) => i.trim())
          : []
      }))
      .filter((g) => g.items.length > 0);

    if (groups.length > 0) {
      return groups;
    }
  }

  if (Array.isArray(mod.items)) {
    const items = mod.items.filter((i) => typeof i === 'string' && i.trim()).map((i) => i.trim());
    if (items.length > 0) {
      return [{ category: '', items }];
    }
  }

  return [];
}
