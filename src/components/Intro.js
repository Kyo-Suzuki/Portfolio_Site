import { el } from '../utils/dom.js';
import { resolveAssetPath } from '../utils/path.js';

/**
 * イントロ画面のビジュアル画像パス（未設定時は空文字のままにする）
 * 例: '/media/intro-desktop.png'
 */
const INTRO_VISUAL_IMAGE = 'media/top_background.jpeg';

/**
 * トップページのフルスクリーン・イントロ画面（中央にHeroセクションを内包）を生成する独立コンポーネント
 * @param {object} settings - normalizeSettings() で正規化されたサイト設定
 * @param {{ onEnter?: () => void, imageSrc?: string, imageAlt?: string }} [options]
 * @returns {HTMLElement}
 */
export function renderIntro(settings, options = {}) {
  const { onEnter, imageSrc = INTRO_VISUAL_IMAGE, imageAlt = '' } = options;

  const siteName = settings?.site?.brandName || settings?.site?.title || 'Portfolio';
  const hero = settings?.hero || {};

  const resolvedSrc = resolveAssetPath(imageSrc);
  const hasImage = Boolean(resolvedSrc);

  const visualContent = hasImage
    ? el('img', {
        className: 'intro-visual-image',
        src: resolvedSrc,
        alt: imageAlt || `${siteName} ビジュアル`,
        decoding: 'async'
      })
    : null;

  // 画面いっぱいに広がるビジュアル領域
  const visualStage = el(
    'div',
    {
      className: `intro-visual-stage ${hasImage ? 'has-image' : 'is-empty'}`.trim()
    },
    visualContent ? [visualContent] : []
  );

  const visualArea = el('div', { className: 'intro-visual-area' }, [visualStage]);

  const enterButton = el('a', {
    className: 'btn btn-primary intro-enter-btn',
    href: '#projects',
    textContent: hero.ctaProjectsLabel || 'VIEW PORTFOLIO',
    onClick: (e) => {
      if (typeof onEnter === 'function') {
        e.preventDefault();
        onEnter();
      }
    }
  });

  // Heroセクションの内容をイントロの中央部にそのまま配置
  const heroContent = el('div', { className: 'intro-hero-content' }, [
    el('div', { className: 'hero-grid' }, [
      el('div', { className: 'hero-identity' }, [
        hero.eyebrow ? el('p', { className: 'hero-eyebrow', textContent: hero.eyebrow }) : null,
        el('h1', { className: 'hero-title', textContent: hero.name }),
        hero.role ? el('p', { className: 'hero-role', textContent: hero.role }) : null
      ]),
      el('div', { className: 'hero-overview' }, [
        hero.summary ? el('p', { className: 'hero-summary', textContent: hero.summary }) : null,
        el('div', { className: 'hero-actions' }, [
          enterButton,
        ])
      ])
    ])
  ]);

  const overlay = el('div', { className: 'intro-overlay' }, [
    el('div', { className: 'container intro-inner' }, [
      heroContent
    ])
  ]);

  return el(
    'section',
    {
      className: 'intro-section',
      attributes: { 'aria-label': 'イントロダクション' }
    },
    [visualArea, overlay]
  );
}
