# Browser AI Search Extension

Chromeの Extension、Edgeのアドオンに両対応しています。選択したテキストを右クリックメニューからClaudeまたはChatGPTで検索します。

## 機能
- 右クリックメニューに「Claudeで検索」「ChatGPTで検索」を表示
- 選択したテキストを各サービスの入力欄へ自動入力
- オプションで「Enter を付加して検索まで実行する」か、「入力までで止める」かを切り替え可能

## 使い方
1. ブラウザの拡張機能ページを開く
   - Chrome: `chrome://extensions/`
   - Edge: `edge://extensions/`
2. 右上の **開発者モード** をオン
3. **「パッケージ化されていない拡張機能を読み込む」** をクリック
4. このフォルダ（`/Users/akirashow/work/Claude/BrowerAISearch`）を選択
5. 任意のページで文字列を選択 → 右クリック → 「Claudeで検索」または「ChatGPTで検索」

## オプション設定
拡張機能一覧 → 対象拡張の「詳細」→「拡張機能のオプション」

- **Enter を付加して検索まで実行する**
  - オン: 入力後に Enter を押して検索を実行
  - オフ: 入力のみで停止

## 対応サイト
- Claude: `https://claude.ai/*`
- ChatGPT: `https://chatgpt.com/*`

## バージョン更新ルール
- 1.x の x を更新ごとにインクリメント
