import { createSafeImage, el } from '../../utils/dom.js';

/**
 * ギャラリーモジュール (type: "gallery")
 * @param {{ title?: string, images?: Array<string|{ src: string, alt?: string, caption?: string }> }} mod
 * @param {{ openLightbox?: (items: Array<{src: string, alt?: string, caption?: string}>, startIndex: number) => void }} context
 */
export function renderGalleryModule(mod, context = {}) {
  const items = normalizeImages(mod.images);
  if (items.length === 0) {
    return null;
  }

  const grid = el(
    'div',
    { className: 'detail-gallery-grid' },
    items.map((item, index) => {
      const imageNode = createSafeImage({
        src: item.src,
        alt: item.alt || item.caption || `${mod.title || 'スクリーンショット'} ${index + 1}`,
        className: 'detail-gallery-frame',
        placeholderText: '画像を読み込めませんでした',
        onClick:
          typeof context.openLightbox === 'function'
            ? () => context.openLightbox(items, index)
            : undefined
      });

      return el('figure', { className: 'detail-gallery-item' }, [
        imageNode,
        item.caption ? el('figcaption', { className: 'detail-caption', textContent: item.caption }) : null
      ]);
    })
  );

  return el('section', { className: 'detail-module detail-module--gallery' }, [
    mod.title ? el('h3', { className: 'detail-module-title', textContent: mod.title }) : null,
    grid
  ]);
}

function normalizeImages(images) {
  if (!Array.isArray(images)) {
    return [];
  }
  return images
    .map((entry) => {
      if (typeof entry === 'string' && entry.trim()) {
        return { src: entry.trim(), alt: '', caption: '' };
      }
      if (entry && typeof entry === 'object' && typeof entry.src === 'string' && entry.src.trim()) {
        return {
          src: entry.src.trim(),
          alt: typeof entry.alt === 'string' ? entry.alt.trim() : '',
          caption: typeof entry.caption === 'string' ? entry.caption.trim() : ''
        };
      }
      return null;
    })
    .filter(Boolean);
}
