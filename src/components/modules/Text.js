import { el } from '../../utils/dom.js';

/**
 * テキストモジュール (type: "text")
 * @param {{ title?: string, content?: string|string[], paragraphs?: string[] }} mod
 */
export function renderTextModule(mod) {
  const paragraphs = normalizeParagraphs(mod);
  if (!mod.title && paragraphs.length === 0) {
    return null;
  }

  return el('section', { className: 'detail-module detail-module--text' }, [
    mod.title ? el('h3', { className: 'detail-module-title', textContent: mod.title }) : null,
    el(
      'div',
      { className: 'detail-text-body' },
      paragraphs.map((p) => el('p', { textContent: p }))
    )
  ]);
}

function normalizeParagraphs(mod) {
  if (Array.isArray(mod.paragraphs)) {
    return mod.paragraphs.filter((p) => typeof p === 'string' && p.trim()).map((p) => p.trim());
  }
  if (Array.isArray(mod.content)) {
    return mod.content.filter((p) => typeof p === 'string' && p.trim()).map((p) => p.trim());
  }
  if (typeof mod.content === 'string' && mod.content.trim()) {
    return mod.content
      .split(/\r?\n\s*\r?\n/)
      .map((p) => p.trim())
      .filter(Boolean);
  }
  return [];
}
