import { createSafeImage, el } from '../utils/dom.js';

/**
 * プロダクト表示コンポーネント（全作品を対等に扱うオープングリッド表示）
 * @param {import('../utils/projectLoader.js').NormalizedProduct} product
 * @param {(product: any, triggerEl: HTMLElement) => void} onSelect
 * @returns {HTMLElement}
 */
export function renderProjectCard(product, onSelect) {
  const thumb = createSafeImage({
    src: product.thumbnail,
    alt: `${product.title} のサムネイル`,
    className: 'project-card-thumb',
    placeholderText: 'スクリーンショット未設定'
  });

  const metaLabels = [];
  if (product.isDummy) {
    metaLabels.push(el('span', { className: 'label-dummy', textContent: 'サンプル' }));
  }

  const techList =
    product.technologies.length > 0
      ? el(
          'ul',
          { className: 'tag-list project-card-tags' },
          product.technologies.map((tech) => el('li', { className: 'tag-item', textContent: tech }))
        )
      : null;

  const trigger = el(
    'button',
    {
      type: 'button',
      className: 'project-card-trigger',
      attributes: { 'aria-label': `${product.title} の詳細を開く` },
      onClick: (event) => onSelect(product, event.currentTarget)
    },
    [
      el('div', { className: 'project-card-media' }, [thumb]),
      el('div', { className: 'project-card-body' }, [
        metaLabels.length > 0 ? el('div', { className: 'project-meta-row' }, metaLabels) : null,
        el('h3', { className: 'project-card-title', textContent: product.title }),
        product.description ? el('p', { className: 'project-card-desc', textContent: product.description }) : null,
        techList,
        el('span', { className: 'project-card-more' }, [
          el('span', { textContent: '詳細・画面を見る' }),
          el('span', {
            className: 'project-card-more-arrow',
            attributes: { 'aria-hidden': 'true' },
            textContent: '→'
          })
        ])
      ])
    ]
  );

  return el(
    'article',
    {
      className: 'project-card',
      dataset: { productId: product.id }
    },
    [trigger]
  );
}
