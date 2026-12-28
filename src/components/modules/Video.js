import { el } from '../../utils/dom.js';
import { resolveAssetPath } from '../../utils/path.js';

/**
 * 動画プレイヤーモジュール (type: "video")
 * 仕様要件:
 * - HTML標準の動画プレイヤーを使用 (MP4 / H.264 推奨)
 * - 再生・一時停止・シーク操作に対応 (controls)
 * - preload="none" を基本とし、不要な先読みを避ける
 * - 動画をクリックしたら再生できる
 * - 存在しない/再生できない場合も安全にエラー表示
 * @param {{ title?: string, src?: string, poster?: string, caption?: string, mimeType?: string }} mod
 */
export function renderVideoModule(mod) {
  const rawSrc = typeof mod.src === 'string' ? mod.src.trim() : '';
  if (!rawSrc) {
    return null;
  }

  const resolvedSrc = resolveAssetPath(rawSrc);
  const resolvedPoster = typeof mod.poster === 'string' && mod.poster.trim() ? resolveAssetPath(mod.poster) : '';
  const mimeType = typeof mod.mimeType === 'string' && mod.mimeType.trim() ? mod.mimeType.trim() : 'video/mp4';
  const caption = typeof mod.caption === 'string' ? mod.caption.trim() : '';

  const container = el('div', { className: 'detail-video-container' });

  const video = el('video', {
    className: 'detail-video-player',
    controls: true,
    preload: 'none',
    playsinline: true,
    poster: resolvedPoster || undefined
  });

  const source = el('source', {
    src: resolvedSrc,
    type: mimeType
  });
  video.appendChild(source);

  // 動画領域クリックで再生・一時停止をトグルしやすい挙動（ブラウザ標準コントロールと競合しないようメタデータ読み込み後に補助）
  video.addEventListener('click', (event) => {
    // コントロールバー付近のクリックはブラウザ標準に任せる
    const rect = video.getBoundingClientRect();
    const clickFromBottom = rect.bottom - event.clientY;
    if (clickFromBottom < 48) {
      return;
    }
    if (video.paused) {
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {});
      }
    } else {
      video.pause();
    }
  });

  const showErrorFallback = () => {
    container.replaceChildren(
      el('div', { className: 'media-fallback detail-video-fallback' }, [
        el('span', { className: 'media-fallback-label', textContent: 'VIDEO UNAVAILABLE' }),
        el('p', {
          className: 'media-fallback-text',
          textContent: '動画を読み込めませんでした（ファイル未配置または非対応形式）'
        }),
        el('code', { className: 'media-fallback-path', textContent: rawSrc })
      ])
    );
  };

  video.addEventListener('error', showErrorFallback);
  source.addEventListener('error', showErrorFallback);

  container.appendChild(video);

  return el('section', { className: 'detail-module detail-module--video' }, [
    mod.title ? el('h3', { className: 'detail-module-title', textContent: mod.title }) : null,
    el('figure', { className: 'detail-video-figure' }, [
      container,
      caption ? el('figcaption', { className: 'detail-caption', textContent: caption }) : null
    ])
  ]);
}
