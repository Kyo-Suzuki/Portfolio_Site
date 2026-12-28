import { el } from '../../utils/dom.js';

/**
 * 使用方法・操作手順モジュール (type: "usage")
 * @param {{ title?: string, steps?: Array<string|{ title?: string, description?: string }> }} mod
 */
export function renderUsageModule(mod) {
  const steps = normalizeSteps(mod.steps || mod.items);
  if (steps.length === 0) {
    return null;
  }

  return el('section', { className: 'detail-module detail-module--usage' }, [
    mod.title ? el('h3', { className: 'detail-module-title', textContent: mod.title }) : null,
    el(
      'ol',
      { className: 'detail-usage-list' },
      steps.map((step, index) =>
        el('li', { className: 'detail-usage-step' }, [
          el('span', { className: 'detail-usage-number', textContent: String(index + 1) }),
          el('div', { className: 'detail-usage-content' }, [
            step.title ? el('strong', { className: 'detail-usage-title', textContent: step.title }) : null,
            step.description ? el('p', { className: 'detail-usage-desc', textContent: step.description }) : null
          ])
        ])
      )
    )
  ]);
}

function normalizeSteps(steps) {
  if (!Array.isArray(steps)) {
    return [];
  }
  return steps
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
