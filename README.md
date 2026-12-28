# ポートフォリオサイト

[portfolio_site_specification.md](./portfolio_site_specification.md) に基づいて構築された、データ駆動型の静的ポートフォリオサイトです。

## 特徴

- **JSON自動認識**: `src/data/products/*.json` にファイルを追加するだけでビルド時に自動収集され、一覧へ反映されます（JavaScriptの手動編集は不要）。
- **モジュール式詳細モーダル**: プロダクトごとに 11 種類のモジュールを自由な順番・組み合わせで構成できます。
- **公開・並び順制御**: `visible` / `order` により全作品を対等に管理・表示できます。
- **GitHub Pages 対応**: 相対ベースパス（`base: './'`）とパス解決ヘルパーにより、サブディレクトリ公開でもメディアパスが正しく動作します。

---

## コマンド一覧

```bash
# 開発サーバー起動
npm run dev

# 本番ビルド (dist/ に出力)
npm run build

# ビルド結果のローカル確認
npm run preview

# ロジック単体テスト
npm test

# 動作確認用ダミーデータ（ダミー実績・ダミー画像・ダミー経歴）を一括削除
npm run clean:dummy
```

---

## ダミーデータの削除方法

動作確認が終わったら、以下のいずれかでダミーデータをきれいに削除できます。

### 方法1：コマンドで一括削除する（推奨）

```bash
npm run clean:dummy
```

以下が自動で実行されます：
1. `src/data/products/dummy-*.json` を削除
2. `public/media/dummy-*/` を削除
3. `src/data/settings.json` を空の初期設定にリセット（上部のダミー通知バナーも非表示になります）

※ `settings.json` をすでに書き換えている場合は、`npm run clean:dummy -- --keep-settings` を実行するとダミープロダクト・ダミー画像だけ削除します。

### 方法2：手動で削除する

1. `src/data/products/` 内の `dummy-*.json` を削除
2. `public/media/` 内の `dummy-*` フォルダを削除
3. `src/data/settings.json` をご自身の情報に書き換え（`site.dummyBanner` を `false` に変更）

---

## 新しいプロダクトの追加手順

1. `src/data/_product-template.json` をコピーし、`src/data/products/<任意のid>.json` として保存します。
2. `public/media/<任意のid>/` フォルダを作成し、サムネイル画像・スクリーンショット・動画（H.264 MP4推奨）などを配置します。
3. JSON内の項目・`modules` を編集します。
4. `npm run build` を実行すると自動的に認識・反映されます。

### 利用可能なモジュール一覧（11種）

| `type` | 用途 | 主な設定項目 |
| --- | --- | --- |
| `text` | 見出し・文章 | `title`, `content`（または `paragraphs`） |
| `gallery` | 複数スクリーンショット（拡大表示可） | `title`, `images` |
| `image` | 単独画像（拡大表示可） | `title`, `src`, `alt`, `caption` |
| `video` | 動画プレイヤー（`preload="none"`） | `title`, `src`, `poster`, `caption` |
| `features` | 機能一覧 | `title`, `items` |
| `usage` | 使用方法・操作手順 | `title`, `steps` |
| `tech-stack` | 使用技術 | `title`, `items` または `groups` |
| `code` | コード・技術解説（コピー付） | `title`, `description`, `language`, `code` |
| `links` | 外部リンク | `title`, `items` |
| `download` | ダウンロードリンク | `title`, `items` |
| `image-text` | 画像と文章の組み合わせ | `title`, `layout` (`left`/`right`), `src`, `content` |

---

## GitHub Pages への公開

`.github/workflows/deploy.yml` を同梱しています。GitHub リポジトリの **Settings > Pages > Source** を **GitHub Actions** に設定し、`main` ブランチへプッシュすると自動でテスト・ビルド・デプロイが実行されます。
