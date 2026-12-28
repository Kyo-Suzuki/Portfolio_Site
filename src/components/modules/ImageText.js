import { createSafeImage, el } from '../../utils/dom.js';

/**
 * 画像と文章の組み合わせモジュール (type: "image-text")
 * @param {{ title?: string, src?: string, alt?: string, caption?: string, content?: string|string[], layout?: 'left'|'right' }} mod
 * @param {{ openLightbox?: (items: Array<{src: string, alt?: string, caption?: string}>, startIndex: number) => void }} context
 */
export function renderImageTextModule(mod, context = {}) {
  const src = typeof mod.src === 'string' ? mod.src.trim() : '';
  const paragraphs = normalizeParagraphs(mod.content);

  if (!src && paragraphs.length === 0) {
    return null;
  }

  const layout = mod.layout === 'right' ? 'right' : 'left';
  const alt = typeof mod.alt === 'string' ? mod.alt.trim() : mod.caption || mod.title || 'イメージ';
  const caption = typeof mod.caption === 'string' ? mod.caption.trim() : '';

  const mediaColumn = src
    ? el('figure', { className: 'detail-image-text-media' }, [
        createSafeImage({
          src,
          alt,
          className: 'detail-image-text-frame',
          placeholderText: '画像を読み込めませんでした',
          onClick:
            typeof context.openLightbox === 'function'
              ? () => context.openLightbox([{ src, alt, caption }], 0)
              : undefined
        }),
        caption ? el('figcaption', { className: 'detail-caption', textContent: caption }) : null
      ])
    : null;

  const textColumn =
    paragraphs.length > 0
      ? el(
          'div',
          { className: 'detail-image-text-body' },
          paragraphs.map((p) => el('p', { textContent: p }))
        )
      : null;

  return el('section', { className: 'detail-module detail-module--image-text' }, [
    mod.title ? el('h3', { className: 'detail-module-title', textContent: mod.title }) : null,
    el('div', { className: `detail-image-text-grid is-${layout}` }, [mediaColumn, textColumn])
  ]);
}

function normalizeParagraphs(content) {
  if (Array.isArray(content)) {
    return content.filter((p) => typeof p === 'string' && p.trim()).map((p) => p.trim());
  }
  if (typeof content === 'string' && content.trim()) {
    return content
      .split(/\r?\n\s*\r?\n/)
      .map((p) => p.trim())
      .filter(Boolean);
  }
  return [];
}
