/**
 * プロダクトJSONの自動収集・検証・正規化ロジック
 */

/**
 * Viteのimport.meta.globなどで収集された生モジュール群からプロダクト一覧を構築する
 * @param {Record<string, unknown>} rawModules
 * @param {{ includeHidden?: boolean }} [options]
 * @returns {Array<NormalizedProduct>}
 */
export function collectProducts(rawModules, { includeHidden = false } = {}) {
  if (!rawModules || typeof rawModules !== 'object') {
    return [];
  }

  const normalized = [];

  for (const [filePath, loaded] of Object.entries(rawModules)) {
    const data = unwrapJsonModule(loaded);

    // 通常表示では visible: false のプロダクトを除外する。
    // includeHidden を指定した場合は、管理・検証用途としてすべて読み込む。
    if (!includeHidden && data && typeof data === 'object' && data.visible === false) {
      continue;
    }

    const product = normalizeProduct(data, filePath);
    if (!product) {
      continue;
    }
    normalized.push(product);
  }

  normalized.sort((a, b) => {
    if (a.order !== b.order) {
      return a.order - b.order;
    }
    return a.id.localeCompare(b.id, 'ja');
  });

  return normalized;
}

/**
 * JSONモジュールの default export を取り出す
 * @param {unknown} loaded
 * @returns {unknown}
 */
function unwrapJsonModule(loaded) {
  if (loaded && typeof loaded === 'object' && 'default' in loaded) {
    return loaded.default;
  }
  return loaded;
}

/**
 * 単一プロダクトJSONを検証・正規化する。不正な場合はnullを返してクラッシュを防ぐ
 * @param {unknown} raw
 * @param {string} [sourcePath]
 * @returns {NormalizedProduct|null}
 */
export function normalizeProduct(raw, sourcePath = '') {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    console.warn(`[portfolio] 不正なプロダクトJSONをスキップしました: ${sourcePath}`);
    return null;
  }

  const fallbackId = extractFileId(sourcePath);
  const id = typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : fallbackId;
  const title = typeof raw.title === 'string' ? raw.title.trim() : '';

  if (!id || !title) {
    console.warn(`[portfolio] 必須項目(id/title)が不足しているプロダクトをスキップしました: ${sourcePath}`);
    return null;
  }

  const order = typeof raw.order === 'number' && Number.isFinite(raw.order) ? raw.order : Number.MAX_SAFE_INTEGER;
  const thumbnail = typeof raw.thumbnail === 'string' ? raw.thumbnail.trim() : '';
  const description = typeof raw.description === 'string' ? raw.description.trim() : '';
  const isDummy = Boolean(raw.isDummy);

  const technologies = Array.isArray(raw.technologies)
    ? raw.technologies.filter((t) => typeof t === 'string' && t.trim()).map((t) => t.trim())
    : [];

  const modules = Array.isArray(raw.modules)
    ? raw.modules.filter((m) => m && typeof m === 'object' && !Array.isArray(m) && typeof m.type === 'string' && m.type.trim())
    : [];

  return {
    id,
    title,
    order,
    thumbnail,
    description,
    technologies,
    modules,
    isDummy,
    sourcePath
  };
}

function extractFileId(sourcePath) {
  if (typeof sourcePath !== 'string' || !sourcePath) {
    return '';
  }
  const fileName = sourcePath.split('/').pop() || '';
  return fileName.replace(/\.json$/i, '').trim();
}

/**
 * 公開対象の src/data/products/*.json だけをビルド時に自動収集する
 * @returns {Array<NormalizedProduct>}
 */
export function loadWorkspaceProducts() {
  const globbed = import.meta.glob('../data/products/*.json', { eager: true });
  return collectProducts(globbed);
}
