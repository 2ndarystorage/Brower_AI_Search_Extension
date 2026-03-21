<div align="center">

# 🔍 Browser AI Search Extension

**選択したテキストをワンクリックで Claude / ChatGPT へ送信する Chrome / Edge 拡張機能**

![Manifest V3](https://img.shields.io/badge/Manifest-V3-blue?logo=googlechrome)
![Chrome](https://img.shields.io/badge/Chrome-対応-green?logo=googlechrome)
![Edge](https://img.shields.io/badge/Edge-対応-green?logo=microsoftedge)
![Version](https://img.shields.io/badge/version-1.1-orange)
![License](https://img.shields.io/badge/license-MIT-lightgrey)

</div>

---

## ✨ 概要

Webページ上の任意のテキストを選択して右クリックするだけで、**Claude** または **ChatGPT** の入力欄にテキストを自動送信できる拡張機能です。
コピー&ペーストなしに、気になる文章をそのまま AI へ質問できます。

```
テキストを選択 → 右クリック → AIサービスを選択 → 自動入力 (→ 自動送信)
```

---

## 🎯 主な機能

| 機能 | 説明 |
|------|------|
| 🖱️ **右クリックメニュー統合** | 選択テキスト上で右クリックするとメニューに追加 |
| 🤖 **Claude 対応** | `claude.ai` の入力欄へ自動入力 |
| 💬 **ChatGPT 対応** | `chatgpt.com` の入力欄へ自動入力 |
| ⚡ **自動送信オプション** | Enter キー送出まで自動化するか選択可能 |
| 🔄 **リトライ機能** | ページ読み込みが遅い場合も自動リトライ |

---

## 🖼️ UI イメージ

### ① 右クリックメニュー

```
┌──────────────────────────────┐
│  ページ上で文字を選択して右クリック  │
├──────────────────────────────┤
│  🔍 Claudeで検索              │  ← クリック！
│  🔍 ChatGPTで検索             │  ← クリック！
│  ──────────────────          │
│  コピー                       │
│  貼り付け                     │
│  ...                         │
└──────────────────────────────┘
```

### ② オプション設定画面

```
┌─────────────────────────────────────────────────────┐
│  Browser AI Search 設定                              │
│                                                     │
│  ┌───────────────────────────────────────────────┐  │
│  │  ☑  Enter を付加して検索まで実行する           │  │
│  │                                               │  │
│  │  オフの場合は文字の入力までで止まります。       │  │
│  └───────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────┘
```

| 設定 | 動作 |
|------|------|
| ✅ オン | テキスト入力 → **Enter 自動送信**（即座に検索実行）|
| ☐ オフ | テキスト入力のみ（送信前に内容を確認・編集可能）|

---

## 🔄 動作フロー

```mermaid
sequenceDiagram
    participant U as 👤 ユーザー
    participant C as 🖱️ 右クリックメニュー
    participant B as ⚙️ background.js
    participant T as 🌐 新しいタブ
    participant S as 📝 content.js

    U->>C: テキスト選択 → 右クリック
    C->>B: 選択テキスト & 送信先を通知
    B->>T: Claude.ai / ChatGPT を新規タブで開く
    T-->>B: ページ読み込み完了
    B->>S: クエリテキストをメッセージ送信
    S->>T: 入力欄を検出して自動入力
    S->>T: (オプション ON) Enter キー送出
```

---

## 🗂️ ファイル構成

```
BrowerAISearch/
├── 📄 manifest.json      # 拡張機能の設定・権限定義
├── ⚙️  background.js     # 右クリックメニュー登録・タブ管理
├── 📝 content.js         # AIサービスへの入力自動化
├── 🎛️  options.js        # オプション設定の読み書き
├── 🖼️  options.html      # オプション設定UI
└── 🖼️  icons/
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

---

## 🚀 インストール方法

### Chrome の場合

```
1. chrome://extensions/  をアドレスバーに入力して開く
```

```
2. 右上の「開発者モード」をオンにする
   ┌──────────────────────────────────┐
   │  拡張機能                  ⚙️ 👤  │
   │                    開発者モード 🔘 │ ← オン！
   └──────────────────────────────────┘
```

```
3.「パッケージ化されていない拡張機能を読み込む」をクリック
   → このリポジトリのフォルダを選択
```

### Edge の場合

```
1. edge://extensions/  を開く
2. 左メニューの「開発者モード」をオン
3.「展開して読み込み」をクリック → フォルダを選択
```

---

## ⚙️ オプション設定の開き方

```
拡張機能アイコン一覧
      ↓
対象拡張の「︙」または「詳細」
      ↓
「拡張機能のオプション」をクリック
```

---

## 🌐 対応サービス

| サービス | URL | 入力欄の検出方式 |
|---------|-----|----------------|
| ![Claude](https://img.shields.io/badge/Claude-AI-blueviolet) | `https://claude.ai/*` | ProseMirror / contenteditable |
| ![ChatGPT](https://img.shields.io/badge/ChatGPT-OpenAI-74aa9c) | `https://chatgpt.com/*` | textarea / contenteditable |

---

## 🛡️ 必要な権限

| 権限 | 用途 |
|------|------|
| `contextMenus` | 右クリックメニューへの項目追加 |
| `storage` | オプション設定の保存・読み込み |
| `host_permissions` | claude.ai / chatgpt.com へのスクリプト挿入 |

---

## 📋 バージョン履歴

| バージョン | 変更内容 |
|-----------|---------|
| 1.1 | ChatGPT 対応・自動送信オプション追加 |
| 1.0 | Claude 対応・初回リリース |

> バージョンルール：`1.x` の `x` をリリースごとにインクリメント

---

<div align="center">

**Made with ❤️ for AI-powered browsing**

</div>
