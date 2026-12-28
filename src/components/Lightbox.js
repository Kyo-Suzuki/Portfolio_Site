import { el } from '../utils/dom.js';
import { resolveAssetPath } from '../utils/path.js';

/**
 * 画像拡大表示用ライトボックス
 */
export function createLightbox() {
  let items = [];
  let currentIndex = 0;
  let lastFocusedElement = null;
  let openState = false;

  const closeBtn = el('button', {
    type: 'button',
    className: 'lightbox-close',
    attributes: { 'aria-label': '拡大表示を閉じる' },
    textContent: '閉じる ×'
  });

  const prevBtn = el('button', {
    type: 'button',
    className: 'lightbox-nav lightbox-prev',
    attributes: { 'aria-label': '前の画像' },
    textContent: '←'
  });

  const nextBtn = el('button', {
    type: 'button',
    className: 'lightbox-nav lightbox-next',
    attributes: { 'aria-label': '次の画像' },
    textContent: '→'
  });

  const imgEl = el('img', { className: 'lightbox-image', alt: '' });
  const captionEl = el('p', { className: 'lightbox-caption' });
  const counterEl = el('span', { className: 'lightbox-counter' });
  const errorEl = el('div', {
    className: 'media-fallback lightbox-error',
    textContent: '画像を読み込めませんでした'
  });

  const stage = el('div', { className: 'lightbox-stage' }, [imgEl, errorEl]);

  const dialog = el(
    'div',
    {
      className: 'lightbox-dialog',
      role: 'dialog',
      attributes: {
        'aria-modal': 'true',
        'aria-label': '画像拡大プレビュー'
      }
    },
    [
      el('div', { className: 'lightbox-toolbar' }, [counterEl, closeBtn]),
      el('div', { className: 'lightbox-body' }, [prevBtn, stage, nextBtn]),
      captionEl
    ]
  );

  const backdrop = el('div', { className: 'lightbox-backdrop', hidden: true }, [dialog]);

  function renderCurrent(direction = 0) {
    const item = items[currentIndex];
    if (!item) {
      return;
    }

    const resolved = resolveAssetPath(item.src);
    errorEl.hidden = true;
    imgEl.hidden = false;
    imgEl.classList.remove('is-entering', 'is-entering-next', 'is-entering-prev');

    if (!resolved) {
      imgEl.hidden = true;
      errorEl.hidden = false;
    } else {
      imgEl.src = resolved;
      imgEl.alt = item.alt || item.caption || '拡大画像';
      // src更新後にアニメーションを再適用し、初回表示と画像切替を区別する。
      void imgEl.offsetWidth;
      imgEl.classList.add('is-entering');
      if (direction > 0) imgEl.classList.add('is-entering-next');
      if (direction < 0) imgEl.classList.add('is-entering-prev');
    }

    captionEl.textContent = item.caption || '';
    captionEl.hidden = !item.caption;

    const multiple = items.length > 1;
    prevBtn.hidden = !multiple;
    nextBtn.hidden = !multiple;
    counterEl.textContent = multiple ? `${currentIndex + 1} / ${items.length}` : '';
  }

  imgEl.addEventListener('error', () => {
    imgEl.hidden = true;
    errorEl.hidden = false;
  });

  function open(nextItems, startIndex = 0) {
    if (!Array.isArray(nextItems) || nextItems.length === 0) {
      return;
    }
    lastFocusedElement = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    items = nextItems;
    currentIndex = Math.max(0, Math.min(startIndex, nextItems.length - 1));
    openState = true;
    renderCurrent();
    backdrop.hidden = false;
    document.body.classList.add('has-lightbox-open');
    closeBtn.focus();
  }

  function close() {
    if (!openState) {
      return;
    }
    openState = false;
    backdrop.hidden = true;
    imgEl.removeAttribute('src');
    document.body.classList.remove('has-lightbox-open');
    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      lastFocusedElement.focus();
    }
  }

  function step(delta) {
    if (items.length <= 1) {
      return;
    }
    currentIndex = (currentIndex + delta + items.length) % items.length;
    renderCurrent(delta);
  }

  closeBtn.addEventListener('click', close);
  prevBtn.addEventListener('click', () => step(-1));
  nextBtn.addEventListener('click', () => step(1));

  backdrop.addEventListener('click', (event) => {
    if (event.target === backdrop) {
      close();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (!openState) {
      return;
    }
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopImmediatePropagation();
      close();
    } else if (event.key === 'ArrowLeft') {
      step(-1);
    } else if (event.key === 'ArrowRight') {
      step(1);
    }
  });

  return {
    element: backdrop,
    open,
    close,
    isOpen: () => openState
  };
}
