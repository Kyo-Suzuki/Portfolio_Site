import { createSafeImage, el } from '../../utils/dom.js';

/**
 * 単独画像モジュール (type: "image")
 * @param {{ title?: string, src?: string, alt?: string, caption?: string }} mod
 * @param {{ openLightbox?: (items: Array<{src: string, alt?: string, caption?: string}>, startIndex: number) => void }} context
 */
export function renderImageModule(mod, context = {}) {
  const src = typeof mod.src === 'string' ? mod.src.trim() : '';
  if (!src) {
    return null;
  }

  const alt = typeof mod.alt === 'string' ? mod.alt.trim() : mod.caption || mod.title || 'プロダクト画像';
  const caption = typeof mod.caption === 'string' ? mod.caption.trim() : '';

  const frame = createSafeImage({
    src,
    alt,
    className: 'detail-single-image-frame',
    placeholderText: '画像を読み込めませんでした',
    onClick:
      typeof context.openLightbox === 'function'
        ? () => context.openLightbox([{ src, alt, caption }], 0)
        : undefined
  });

  return el('section', { className: 'detail-module detail-module--image' }, [
    mod.title ? el('h3', { className: 'detail-module-title', textContent: mod.title }) : null,
    el('figure', { className: 'detail-single-figure' }, [
      frame,
      caption ? el('figcaption', { className: 'detail-caption', textContent: caption }) : null
    ])
  ]);
}
