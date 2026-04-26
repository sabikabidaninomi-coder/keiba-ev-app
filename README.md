# 競馬 期待値アナライザー PWA

## デプロイ手順（Netlify）

### 1. GitHubにアップロード
```bash
git init
git add .
git commit -m "init"
gh repo create keiba-ev-app --public --push
```

### 2. Netlifyにデプロイ
1. https://netlify.com にアクセスしてログイン（無料）
2. "Add new site" → "Import an existing project" → GitHubを選択
3. リポジトリを選択してデプロイ

### 3. APIキーを設定（重要）
1. Netlifyのサイト管理画面を開く
2. Site configuration → Environment variables
3. "Add a variable" をクリック
4. Key: `ANTHROPIC_API_KEY`
5. Value: あなたのAnthropicのAPIキー（sk-ant-...）
6. "Save" → "Deploy site" で再デプロイ

### 4. iPhoneでPWA化
1. SafariでデプロイされたURLを開く
2. 画面下の共有ボタン（□↑）をタップ
3. "ホーム画面に追加" → "追加"

## ファイル構成
```
keiba-netlify/
├── netlify.toml          # Netlify設定
├── public/
│   ├── index.html        # メインアプリ
│   ├── manifest.json     # PWA設定
│   ├── sw.js             # Service Worker
│   └── icons/            # アプリアイコン
└── netlify/functions/
    └── claude.mjs        # APIキーを安全に管理するサーバー関数
```
