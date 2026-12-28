import { el } from '../utils/dom.js';
import { renderModule } from './modules/index.js';

/**
 * プロダクト詳細モーダル
 * @param {{ openLightbox: (items: any[], startIndex: number) => void, isLightboxOpen: () => boolean }} deps
 */
export function createProjectModal({ openLightbox, isLightboxOpen }) {
  let openState = false;
  let savedScrollY = 0;
  let triggerElement = null;

  const titleEl = el('h2', { id: 'project-modal-title', className: 'modal-title' });
  const githubIcon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  githubIcon.setAttribute('viewBox', '0 0 24 24');
  githubIcon.setAttribute('width', '22');
  githubIcon.setAttribute('height', '22');
  githubIcon.setAttribute('aria-hidden', 'true');
  githubIcon.setAttribute('fill', 'currentColor');
  const githubPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  githubPath.setAttribute('d', 'M12 .9a11.1 11.1 0 0 0-3.51 21.63c.55.1.76-.24.76-.53v-2.08c-3.1.67-3.76-1.32-3.76-1.32-.5-1.29-1.24-1.63-1.24-1.63-1.01-.69.08-.68.08-.68 1.12.08 1.71 1.15 1.71 1.15 1 .1.76 2.12 3.35 1.52.1-.72.39-1.22.7-1.5-2.48-.28-5.09-1.24-5.09-5.52 0-1.22.44-2.22 1.15-3-.12-.28-.5-1.42.11-2.96 0 0 .94-.3 3.05 1.15a10.6 10.6 0 0 1 5.55 0c2.11-1.45 3.05-1.15 3.05-1.15.61 1.54.23 2.68.11 2.96.72.78 1.15 1.78 1.15 3 0 4.29-2.61 5.23-5.1 5.51.4.35.75 1.03.75 2.08V22c0 .29.2.63.76.52A11.1 11.1 0 0 0 12 .9Z');
  githubIcon.appendChild(githubPath);

  const githubLinkEl = el('a', {
    className: 'modal-github-link',
    attributes: {
      target: '_blank',
      rel: 'noopener noreferrer',
      'aria-label': 'GitHubリポジトリを開く',
      title: 'GitHub'
    }
  });
  githubLinkEl.appendChild(githubIcon);
  githubLinkEl.style.display = 'inline-flex';
  githubLinkEl.style.alignItems = 'center';
  githubLinkEl.style.textDecoration = 'none';
  const titleRowEl = el('div', { className: 'modal-title-row' }, [titleEl, githubLinkEl]);
  const badgesEl = el('div', { className: 'modal-badges' });
  const descEl = el('p', { className: 'modal-summary' });
  const tagsEl = el('ul', { className: 'tag-list modal-tags' });
  const leadBandEl = el('div', { className: 'modal-lead-band' }, [descEl, tagsEl]);
  const modulesContainer = el('div', { className: 'modal-modules' });
  const bodyEl = el('div', { className: 'modal-body' }, [leadBandEl, modulesContainer]);

  const closeBtn = el('button', {
    type: 'button',
    className: 'modal-close-btn',
    attributes: { 'aria-label': 'モーダルを閉じる' },
    textContent: '閉じる ×'
  });

  const headerEl = el('header', { className: 'modal-header' }, [
    el('div', { className: 'modal-header-main' }, [badgesEl, titleRowEl]),
    closeBtn
  ]);

  const dialogEl = el(
    'div',
    {
      className: 'modal-dialog',
      role: 'dialog',
      attributes: {
        'aria-modal': 'true',
        'aria-labelledby': 'project-modal-title'
      }
    },
    [headerEl, bodyEl]
  );

  const backdropEl = el('div', { className: 'modal-backdrop', hidden: true }, [dialogEl]);

  function lockBodyScroll() {
    savedScrollY = window.scrollY || window.pageYOffset || 0;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
  }

  function unlockBodyScroll() {
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
  }

  function open(product, sourceTrigger = null) {
    if (!product) {
      return;
    }

    triggerElement = sourceTrigger instanceof HTMLElement ? sourceTrigger : document.activeElement;
    titleEl.textContent = product.title;

    // 関連リンク内のGitHub URLをタイトル右側にも表示する。
    const githubItem = (product.modules || [])
      .filter((module) => module.type === 'links')
      .flatMap((module) => module.items || [])
      .find((item) => {
        const candidate = item.url || item.label || '';
        return /^https?:\/\/github\.com\//i.test(candidate);
      });
    if (githubItem) {
      githubLinkEl.href = githubItem.url || githubItem.label;
      githubLinkEl.hidden = false;
    } else {
      githubLinkEl.removeAttribute('href');
      githubLinkEl.hidden = true;
    }

    const badgeNodes = [];
    if (product.isDummy) {
      badgeNodes.push(el('span', { className: 'label-dummy', textContent: 'サンプルデータ' }));
    }
    badgesEl.replaceChildren(...badgeNodes);
    badgesEl.hidden = badgeNodes.length === 0;

    descEl.textContent = product.description || '';
    descEl.hidden = !product.description;

    tagsEl.replaceChildren(
      ...product.technologies.map((tech) => el('li', { className: 'tag-item', textContent: tech }))
    );
    tagsEl.hidden = product.technologies.length === 0;
    leadBandEl.hidden = !product.description && product.technologies.length === 0;

    const renderedModules = product.modules
      .map((mod) => renderModule(mod, { openLightbox }))
      .filter(Boolean);

    if (renderedModules.length > 0) {
      modulesContainer.replaceChildren(...renderedModules);
    } else {
      modulesContainer.replaceChildren(
        el('p', {
          className: 'modal-empty-modules',
          textContent: '詳細モジュールはまだ設定されていません。'
        })
      );
    }

    if (!openState) {
      lockBodyScroll();
    }

    openState = true;
    backdropEl.hidden = false;
    requestAnimationFrame(() => {
      backdropEl.classList.add('is-open');
    });
    bodyEl.scrollTop = 0;
    closeBtn.focus();
  }

  function close() {
    if (!openState) {
      return;
    }

    // 再生中の動画があれば停止する
    backdropEl.querySelectorAll('video').forEach((video) => {
      try {
        video.pause();
      } catch {
        // ignore
      }
    });

    openState = false;
    backdropEl.classList.remove('is-open');

    setTimeout(() => {
      if (!openState) {
        backdropEl.hidden = true;
      }
    }, 250);

    unlockBodyScroll();

    if (triggerElement && typeof triggerElement.focus === 'function') {
      try {
        triggerElement.focus({ preventScroll: true });
      } catch {
        triggerElement.focus();
      }
    }
    triggerElement = null;
  }

  closeBtn.addEventListener('click', close);

  backdropEl.addEventListener('click', (event) => {
    if (event.target === backdropEl) {
      close();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (!openState || event.defaultPrevented) {
      return;
    }
    if (typeof isLightboxOpen === 'function' && isLightboxOpen()) {
      return;
    }
    if (event.key === 'Escape') {
      close();
    }
  });

  return {
    element: backdropEl,
    open,
    close,
    isOpen: () => openState
  };
}
