/**
 * XSS安全なDOM生成ヘルパー
 */

import { resolveAssetPath } from './path.js';

/**
 * 要素を生成する汎用ヘルパー
 * @param {string} tag
 * @param {Record<string, unknown>} [props]
 * @param {Array<Node|string|null|undefined|false>} [children]
 * @returns {HTMLElement}
 */
export function el(tag, props = {}, children = []) {
  const node = document.createElement(tag);

  for (const [key, value] of Object.entries(props || {})) {
    if (value === undefined || value === null || value === false) {
      continue;
    }

    if (key === 'className') {
      node.className = String(value);
    } else if (key === 'textContent') {
      node.textContent = String(value);
    } else if (key === 'dataset' && typeof value === 'object') {
      for (const [dKey, dVal] of Object.entries(value)) {
        if (dVal !== undefined && dVal !== null) {
          node.dataset[dKey] = String(dVal);
        }
      }
    } else if (key.startsWith('on') && typeof value === 'function') {
      const eventName = key.slice(2).toLowerCase();
      node.addEventListener(eventName, value);
    } else if (key === 'attributes' && typeof value === 'object') {
      for (const [aKey, aVal] of Object.entries(value)) {
        if (aVal !== undefined && aVal !== null) {
          node.setAttribute(aKey, String(aVal));
        }
      }
    } else if (key in node && key !== 'list') {
      node[key] = value;
    } else {
      node.setAttribute(key, value === true ? '' : String(value));
    }
  }

  appendChildren(node, children);
  return node;
}

function appendChildren(parent, children) {
  const list = Array.isArray(children) ? children : [children];
  for (const child of list) {
    if (child === null || child === undefined || child === false) {
      continue;
    }
    if (Array.isArray(child)) {
      appendChildren(parent, child);
    } else if (child instanceof Node) {
      parent.appendChild(child);
    } else {
      parent.appendChild(document.createTextNode(String(child)));
    }
  }
}

/**
 * 読み込み失敗時のフォールバック表示付き画像コンテナを生成する
 * @param {{ src: string, alt?: string, className?: string, placeholderText?: string, onClick?: () => void }} options
 * @returns {HTMLElement}
 */
export function createSafeImage({
  src,
  alt = '',
  className = '',
  placeholderText = '画像を読み込めませんでした',
  onClick
}) {
  const resolved = resolveAssetPath(src);
  const wrapper = el('div', { className: `media-frame ${className}`.trim() });

  const renderFallback = (message) => {
    wrapper.replaceChildren(
      el('div', { className: 'media-fallback', role: 'img', attributes: { 'aria-label': alt || message } }, [
        el('span', { className: 'media-fallback-label', textContent: 'NO PREVIEW' }),
        el('span', { className: 'media-fallback-text', textContent: message })
      ])
    );
  };

  if (!resolved) {
    renderFallback(placeholderText);
    return wrapper;
  }

  const img = el('img', {
    src: resolved,
    alt: alt || '',
    loading: 'lazy',
    decoding: 'async'
  });

  img.addEventListener('error', () => {
    renderFallback(placeholderText);
  });

  if (typeof onClick === 'function') {
    wrapper.classList.add('is-clickable');
    const button = el(
      'button',
      {
        type: 'button',
        className: 'media-zoom-trigger',
        attributes: { 'aria-label': `${alt || '画像'}を拡大表示` },
        onClick
      },
      [img, el('span', { className: 'media-zoom-hint', attributes: { 'aria-hidden': 'true' }, textContent: '拡大表示' })]
    );
    wrapper.appendChild(button);
  } else {
    wrapper.appendChild(img);
  }

  return wrapper;
}
