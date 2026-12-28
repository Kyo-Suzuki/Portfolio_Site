import { renderTextModule } from './Text.js';
import { renderGalleryModule } from './Gallery.js';
import { renderImageModule } from './Image.js';
import { renderVideoModule } from './Video.js';
import { renderFeaturesModule } from './Features.js';
import { renderUsageModule } from './Usage.js';
import { renderTechStackModule } from './TechStack.js';
import { renderCodeModule } from './Code.js';
import { renderLinksModule } from './Links.js';
import { renderDownloadModule } from './Download.js';
import { renderImageTextModule } from './ImageText.js';

/**
 * モジュール種別と表示コンポーネントの対応レジストリ
 * 新規モジュールを追加する場合は、コンポーネントを作成しここへ1行追加するだけで拡張できる。
 */
export const MODULE_RENDERERS = {
  text: renderTextModule,
  gallery: renderGalleryModule,
  image: renderImageModule,
  video: renderVideoModule,
  features: renderFeaturesModule,
  usage: renderUsageModule,
  'tech-stack': renderTechStackModule,
  code: renderCodeModule,
  links: renderLinksModule,
  download: renderDownloadModule,
  'image-text': renderImageTextModule
};

/**
 * 単一モジュールを描画する。
 * 未知のモジュール種別や不正データ・描画例外が発生してもサイト全体は停止させない。
 * @param {unknown} mod
 * @param {Record<string, unknown>} [context]
 * @returns {HTMLElement|null}
 */
export function renderModule(mod, context = {}) {
  if (!mod || typeof mod !== 'object' || typeof mod.type !== 'string') {
    console.warn('[portfolio] 不正なモジュール設定をスキップしました:', mod);
    return null;
  }

  const renderer = MODULE_RENDERERS[mod.type.trim()];
  if (typeof renderer !== 'function') {
    console.warn(`[portfolio] 未対応のモジュール種別 "${mod.type}" をスキップしました`);
    return null;
  }

  try {
    return renderer(mod, context) || null;
  } catch (error) {
    console.error(`[portfolio] モジュール "${mod.type}" の描画中にエラーが発生しました:`, error);
    return null;
  }
}
