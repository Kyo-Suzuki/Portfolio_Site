/**
 * 動作確認用のダミープロダクト・ダミーメディア・ダミー設定を一括削除するスクリプト
 *
 * 使い方:
 *   npm run clean:dummy                  -> ダミープロダクト、ダミー画像、ダミー経歴・設定をすべて初期化
 *   npm run clean:dummy -- --keep-settings -> ダミープロダクト・ダミー画像のみ削除（settings.jsonは維持）
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const PRODUCTS_DIR = path.join(ROOT_DIR, 'src', 'data', 'products');
const MEDIA_DIR = path.join(ROOT_DIR, 'public', 'media');
const SETTINGS_PATH = path.join(ROOT_DIR, 'src', 'data', 'settings.json');

const CLEAN_SETTINGS = {
  site: {
    title: 'ポートフォリオ',
    brandName: 'Portfolio',
    footerText: 'GitHub Pages 対応 静的ポートフォリオ',
    dummyBanner: false
  },
  hero: {
    eyebrow: 'ソフトウェア開発ポートフォリオ',
    name: '氏名を設定してください',
    role: 'ソフトウェアエンジニア',
    summary: 'src/data/settings.json を編集して自己紹介や制作内容を設定できます。',
    ctaProjectsLabel: '制作実績を見る',
    ctaContactLabel: '連絡先へ'
  },
  about: {
    title: '私について',
    paragraphs: []
  },
  skills: {
    title: '使用技術・開発環境',
    categories: []
  },
  career: {
    title: '経歴',
    items: []
  },
  contact: {
    title: '連絡先',
    message: '',
    email: '',
    links: []
  }
};

async function removeMatchingEntries(dirPath, predicate) {
  let entries = [];
  try {
    entries = await fs.readdir(dirPath, { withFileTypes: true });
  } catch (err) {
    if (err && err.code === 'ENOENT') {
      return [];
    }
    throw err;
  }

  const removed = [];
  for (const entry of entries) {
    if (predicate(entry)) {
      const target = path.join(dirPath, entry.name);
      await fs.rm(target, { recursive: true, force: true });
      removed.push(target);
    }
  }
  return removed;
}

async function run() {
  const keepSettings = process.argv.includes('--keep-settings');

  const removedProducts = await removeMatchingEntries(
    PRODUCTS_DIR,
    (entry) => entry.isFile() && /^dummy-.*\.json$/i.test(entry.name)
  );

  const removedMedia = await removeMatchingEntries(
    MEDIA_DIR,
    (entry) => entry.isDirectory() && /^dummy-/i.test(entry.name)
  );

  // products フォルダが空になっても管理しやすいよう .gitkeep を残す
  await fs.mkdir(PRODUCTS_DIR, { recursive: true });
  await fs.writeFile(path.join(PRODUCTS_DIR, '.gitkeep'), '', 'utf8');

  if (!keepSettings) {
    await fs.writeFile(SETTINGS_PATH, `${JSON.stringify(CLEAN_SETTINGS, null, 2)}\n`, 'utf8');
  }

  console.log('=== ダミーデータの削除結果 ===');
  console.log(`削除したダミープロダクトJSON: ${removedProducts.length}件`);
  removedProducts.forEach((p) => console.log(`  - ${path.relative(ROOT_DIR, p)}`));
  console.log(`削除したダミーメディアフォルダ: ${removedMedia.length}件`);
  removedMedia.forEach((p) => console.log(`  - ${path.relative(ROOT_DIR, p)}`));
  if (keepSettings) {
    console.log('settings.json: --keep-settings 指定のため変更しませんでした');
  } else {
    console.log('settings.json: 空の初期テンプレートへリセットしました');
  }
}

run().catch((err) => {
  console.error('ダミーデータの削除中にエラーが発生しました:', err);
  process.exitCode = 1;
});
