// 右クリック時点の選択テキストをメモリに保持（送信先IDをキーにした Map）
const pendingQueryByTarget = new Map();

// 対応している検索先の定義（Claude と ChatGPT）
const TARGETS = {
  CLAUDE: {
    // コンテキストメニューの識別子
    id: "searchWithClaude",
    // メニューに表示するラベル
    title: 'Claudeで検索',
    // 開く URL
    url: "https://claude.ai/new",
    // content script に送るメッセージタイプ
    messageType: "CLAUDE_QUERY"
  },
  CHATGPT: {
    // コンテキストメニューの識別子
    id: "searchWithChatGPT",
    // メニューに表示するラベル
    title: 'ChatGPTで検索',
    // 開く URL
    url: "https://chatgpt.com/",
    // content script に送るメッセージタイプ
    messageType: "CHATGPT_QUERY"
  }
};

// 拡張機能のインストール・更新時にコンテキストメニューを登録する
chrome.runtime.onInstalled.addListener(() => {
  // 「Claudeで検索」メニュー項目を作成（テキスト選択時のみ表示）
  chrome.contextMenus.create({
    id: TARGETS.CLAUDE.id,
    title: TARGETS.CLAUDE.title,
    contexts: ["selection"]
  });

  // 「ChatGPTで検索」メニュー項目を作成（テキスト選択時のみ表示）
  chrome.contextMenus.create({
    id: TARGETS.CHATGPT.id,
    title: TARGETS.CHATGPT.title,
    contexts: ["selection"]
  });
});

// コンテキストメニューがクリックされたときの処理
chrome.contextMenus.onClicked.addListener((info, tab) => {
  // クリックされたメニュー ID に対応する検索先を特定する
  const target = Object.values(TARGETS).find(t => t.id === info.menuItemId);
  // 対応する検索先が見つからなければ何もしない
  if (!target) return;

  // 選択テキストを取得して前後の空白を除去する
  const query = info.selectionText?.trim();
  // テキストが空の場合は何もしない
  if (!query) return;

  // 後で content script に送れるよう、検索先 ID をキーにテキストを保存する
  pendingQueryByTarget.set(target.id, query);
  console.log(`[Search] Captured text for ${target.id}:`, query.substring(0, 50));

  // 指定 URL を新しいタブで開く
  chrome.tabs.create({ url: target.url }, (newTab) => {
    // タブの読み込み状態を監視するリスナー
    const onUpdated = (tabId, changeInfo) => {
      // 対象タブ以外、またはまだ読み込み完了でない場合は無視する
      if (tabId !== newTab.id || changeInfo.status !== "complete") return;

      // 一度だけ実行すればよいのでリスナーを解除する
      chrome.tabs.onUpdated.removeListener(onUpdated);

      // 保存しておいたクエリを取り出す
      const queryToSend = pendingQueryByTarget.get(target.id);
      // クエリが消えていれば（例：タイムアウト等）何もしない
      if (!queryToSend) return;
      // 取り出したので Map からエントリを削除する
      pendingQueryByTarget.delete(target.id);

      // 少し待機してコンテンツスクリプトの準備完了を確保してから送信
      setTimeout(() => {
        chrome.tabs.sendMessage(
          tabId,
          // クエリ本文と対象サービスのメッセージタイプを一緒に送る
          { type: target.messageType, query: queryToSend },
          () => {
            if (chrome.runtime.lastError) {
              // content script がまだ準備できていない場合はリトライ
              console.warn(`[Search] Retry sending message to ${target.id}...`);
              // 1秒後に再送する
              setTimeout(() => {
                chrome.tabs.sendMessage(tabId, {
                  type: target.messageType,
                  query: queryToSend
                });
              }, 1000);
            }
          }
        );
      }, 500); // 500ms 待機してから送信
    };

    // タブ更新イベントの監視を開始する
    chrome.tabs.onUpdated.addListener(onUpdated);
  });
});
