import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { resolveAssetPath, sanitizeUrl } from '../src/utils/path.js';
import { collectProducts, normalizeProduct } from '../src/utils/projectLoader.js';
import { normalizeSettings } from '../src/utils/settingsLoader.js';
import { MODULE_RENDERERS, renderModule } from '../src/components/modules/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

function installMinimalDomMock() {
  class MockNode {
    constructor(nodeType) {
      this.nodeType = nodeType;
      this.childNodes = [];
    }
    appendChild(child) {
      this.childNodes.push(child);
      return child;
    }
    replaceChildren(...nodes) {
      this.childNodes = [...nodes];
    }
  }

  class MockElement extends MockNode {
    constructor(tagName) {
      super(1);
      this.tagName = tagName.toUpperCase();
      this.attributes = {};
      this.dataset = {};
      this.listeners = {};
      this.className = '';
      this.textContent = '';
      this._classSet = new Set();
      this.classList = {
        add: (...names) => names.forEach((n) => this._classSet.add(n)),
        remove: (...names) => names.forEach((n) => this._classSet.delete(n)),
        contains: (name) => this._classSet.has(name) || this.className.split(/\s+/).includes(name),
        toggle: (name, force) => {
          if (force === undefined ? !this._classSet.has(name) : force) {
            this._classSet.add(name);
          } else {
            this._classSet.delete(name);
          }
        }
      };
    }
    setAttribute(name, value) {
      this.attributes[name] = String(value);
    }
    getAttribute(name) {
      return this.attributes[name] ?? null;
    }
    addEventListener(type, fn) {
      if (!this.listeners[type]) {
        this.listeners[type] = [];
      }
      this.listeners[type].push(fn);
    }
    querySelectorAll(tag) {
      const target = tag.toUpperCase();
      const results = [];
      const walk = (node) => {
        for (const child of node.childNodes || []) {
          if (child instanceof MockElement) {
            if (child.tagName === target) {
              results.push(child);
            }
            walk(child);
          }
        }
      };
      walk(this);
      return results;
    }
  }

  globalThis.Node = MockNode;
  globalThis.document = {
    createElement: (tag) => new MockElement(tag),
    createTextNode: (text) => ({ nodeType: 3, textContent: String(text) })
  };
}

test('resolveAssetPath: GitHub Pages用の相対パスと外部URLを正しく解決する', () => {
  assert.equal(resolveAssetPath('/media/app/thumb.png', './'), './media/app/thumb.png');
  assert.equal(resolveAssetPath('media/app/thumb.png', './'), './media/app/thumb.png');
  assert.equal(resolveAssetPath('/media/app/thumb.png', '/portfolio/'), '/portfolio/media/app/thumb.png');
  assert.equal(resolveAssetPath('https://example.com/a.png', './'), 'https://example.com/a.png');
  assert.equal(resolveAssetPath('', './'), '');
  assert.equal(resolveAssetPath(null, './'), '');
});

test('sanitizeUrl: 危険なスキームを拒否し安全なURLを許可する', () => {
  assert.equal(sanitizeUrl('https://github.com/example'), 'https://github.com/example');
  assert.equal(sanitizeUrl('mailto:user@example.com'), 'mailto:user@example.com');
  assert.equal(sanitizeUrl('/files/app.zip'), '/files/app.zip');
  assert.equal(sanitizeUrl('javascript:alert(1)'), '');
  assert.equal(sanitizeUrl('vbscript:msgbox'), '');
});

test('collectProducts: visibleフィルタとorder昇順ソート・不正データの安全スキップ', () => {
  const rawModules = {
    '../data/products/b.json': {
      default: { id: 'b', title: 'Project B', visible: true, featured: false, order: 20 }
    },
    '../data/products/a.json': {
      default: { id: 'a', title: 'Project A', visible: true, featured: true, order: 1 }
    },
    '../data/products/hidden.json': {
      default: { id: 'hidden', title: 'Hidden', visible: false, order: 0 }
    },
    '../data/products/broken.json': {
      default: { visible: true }
    }
  };

  const result = collectProducts(rawModules);
  assert.equal(result.length, 2);
  assert.deepEqual(
    result.map((p) => p.id),
    ['a', 'b']
  );
  assert.equal('featured' in result[0], false);

  assert.equal(normalizeProduct(null, 'null.json'), null);
  assert.equal(normalizeProduct([], 'arr.json'), null);
});

test('normalizeSettings: 空や不正な設定でも安全なデフォルト構造を返す', () => {
  const clean = normalizeSettings(null);
  assert.equal(clean.site.dummyBanner, false);
  assert.deepEqual(clean.about.paragraphs, []);
  assert.deepEqual(clean.career.items, []);
  assert.deepEqual(clean.skills.categories, []);
});

test('実配置されているプロダクトJSONとsettings.jsonの整合性を検証する', async () => {
  installMinimalDomMock();

  const productsDir = path.join(ROOT_DIR, 'src', 'data', 'products');
  const entries = await fs.readdir(productsDir);
  const jsonFiles = entries.filter((f) => f.endsWith('.json'));
  assert.ok(jsonFiles.length >= 1, 'プロダクトJSONが1件以上存在すること');

  const globMock = {};
  for (const file of jsonFiles) {
    const content = JSON.parse(await fs.readFile(path.join(productsDir, file), 'utf8'));
    globMock[`../data/products/${file}`] = { default: content };
  }

  const allProducts = collectProducts(globMock, { includeHidden: true });
  assert.equal(allProducts.length, jsonFiles.length, 'すべてのプロダクトJSONが正規化できること');

  const idSet = new Set(allProducts.map((p) => p.id));
  assert.equal(idSet.size, allProducts.length, 'プロダクトIDに重複がないこと');

  const visibleProducts = collectProducts(globMock);
  assert.ok(visibleProducts.length >= 1, '表示対象のプロダクトが1件以上存在すること');

  for (const product of allProducts) {
    for (const mod of product.modules) {
      assert.ok(mod.type in MODULE_RENDERERS, `${product.id} のモジュール種別 ${mod.type} が有効であること`);
      assert.ok(renderModule(mod), `${product.id} のモジュール ${mod.type} が描画できること`);
    }
  }

  const settingsRaw = JSON.parse(await fs.readFile(path.join(ROOT_DIR, 'src', 'data', 'settings.json'), 'utf8'));
  const settings = normalizeSettings(settingsRaw);
  assert.ok(typeof settings.site.title === 'string' && settings.site.title.length > 0);
});

test('renderModule: 11種類すべてのモジュールと未知モジュール・エラー処理が動作する', () => {
  installMinimalDomMock();

  const expectedTypes = [
    'text',
    'gallery',
    'image',
    'video',
    'features',
    'usage',
    'tech-stack',
    'code',
    'links',
    'download',
    'image-text'
  ];

  assert.deepEqual(Object.keys(MODULE_RENDERERS).sort(), [...expectedTypes].sort());

  const samples = [
    { type: 'text', title: 'T', content: 'A\n\nB' },
    { type: 'gallery', title: 'G', images: ['/media/a/1.png'] },
    { type: 'image', title: 'I', src: '/media/a/2.png' },
    { type: 'video', title: 'V', src: '/media/a/demo.mp4', caption: 'demo' },
    { type: 'features', title: 'F', items: ['Feat 1'] },
    { type: 'usage', title: 'U', steps: ['Step 1'] },
    { type: 'tech-stack', title: 'TS', items: ['JS'] },
    { type: 'code', title: 'C', language: 'js', code: 'const x = 1;' },
    { type: 'links', title: 'L', items: [{ label: 'GitHub', url: 'https://github.com/' }] },
    { type: 'download', title: 'D', items: [{ label: 'App', url: 'https://example.com/app.zip' }] },
    { type: 'image-text', title: 'IT', layout: 'right', src: '/media/a/3.png', content: 'desc' }
  ];

  for (const sample of samples) {
    const rendered = renderModule(sample);
    assert.ok(rendered, `モジュール ${sample.type} が描画されること`);
  }

  // video モジュールの preload="none" と controls 属性検証
  const videoNode = renderModule({ type: 'video', src: '/media/demo.mp4' });
  const videoTags = videoNode.querySelectorAll('video');
  assert.equal(videoTags.length, 1);
  assert.equal(videoTags[0].preload ?? videoTags[0].getAttribute('preload'), 'none');
  assert.ok(videoTags[0].controls === true || videoTags[0].getAttribute('controls') === '');

  // 未知モジュールや不正入力でも例外を投げず null を返す
  assert.equal(renderModule({ type: 'unknown-module-xyz', foo: 'bar' }), null);
  assert.equal(renderModule(null), null);
  assert.equal(renderModule({}), null);
});
