# ポートフォリオサイト

**公開サイト：** https://kyo-suzuki.github.io/Portfolio_Site/

映像編集の実務経験と、個人で取り組んできたソフトウェア・ツール制作を紹介するポートフォリオサイトです。制作物ごとに、開発の背景・主な機能・使用技術・画面イメージを掲載しています。

## 掲載内容

- **制作実績**：アプリケーションやPhotoshopプラグインの概要、開発背景、機能、使用技術
- **私について**：制作や開発に取り組む姿勢
- **使用技術・開発ツール**：プログラミング言語、API、開発環境
- **経歴**：学歴と映像編集の実務経験

## 制作実績

現在、以下の4作品を掲載しています。

| 作品 | 概要 |
| --- | --- |
| Mouse Server | スマートフォンやタブレットからWindows PCを遠隔操作するアプリケーション |
| File Manager | JSON形式のレシピに沿ってファイル・フォルダ操作を自動化するWindowsアプリケーション |
| Power Manager | 電源操作やスリープ制御を手軽に行うWindows向け常駐アプリケーション |
| Sequential Save UXP | PhotoshopでPSDファイルを連番・複数フォルダへ保存するプラグイン |

## サイトの構成・特徴

- **データ駆動型の構成**：作品情報をJSONで管理し、作品一覧や詳細画面に反映します。
- **詳細画面のモジュール構成**：作品ごとに、文章・画像ギャラリー・動画・機能一覧・使用技術などの表示要素を組み合わせられます。
- **作品情報の管理**：掲載・非掲載や表示順をJSONから設定できます。
- **レスポンシブ対応**：PC・スマートフォンなどの画面幅に合わせて表示を調整します。
- **GitHub Pages対応**：GitHub Actionsでテスト・ビルド・デプロイを自動実行します。

## 使用技術

- HTML
- CSS
- JavaScript
- Vite
- JSON
- Git / GitHub
- GitHub Actions

## ディレクトリ構成

```text
.
├── .github/workflows/    # GitHub Pagesへのデプロイ設定
├── public/
│   └── media/            # 作品画像などの静的ファイル
├── scripts/              # 補助スクリプト
├── src/
│   ├── components/       # 画面・詳細モジュール
│   ├── data/
│   │   ├── products/     # 作品ごとのJSONデータ
│   │   └── settings.json # プロフィール・経歴・スキルなど
│   ├── styles/           # スタイル
│   └── utils/            # データ読み込み・パス処理など
├── tests/                # テスト
├── index.html
├── package.json
└── vite.config.js
```

## ローカルでの実行

Node.jsがインストールされた環境で、リポジトリを取得して依存関係をインストールします。

```bash
npm ci
```

開発サーバーを起動：

```bash
npm run dev
```

テスト：

```bash
npm test
```

本番ビルド：

```bash
npm run build
```

ビルド結果は `dist/` に出力されます。ローカルで確認する場合：

```bash
npm run preview
```

## 作品データの追加・更新

1. `src/data/products/` に作品ごとのJSONファイルを追加します。
2. `public/media/` に画像などの素材を配置します。
3. JSON内で作品情報、表示順（`order`）、掲載設定（`visible`）、詳細画面のモジュールを設定します。
4. `npm run build` でビルドし、表示を確認します。

詳細画面で使用できる主なモジュールは、文章（`text`）、画像（`image`）、画像ギャラリー（`gallery`）、動画（`video`）、機能一覧（`features`）、操作手順（`usage`）、技術一覧（`tech-stack`）、コード（`code`）、リンク（`links`）、ダウンロード（`download`）、画像と文章（`image-text`）です。

## デプロイ

`main` ブランチへのプッシュ、またはGitHub Actionsからの手動実行で、テスト・ビルド後にGitHub Pagesへデプロイします。

公開設定はリポジトリの **Settings → Pages → Build and deployment** で管理します。公開元は **GitHub Actions** です。
