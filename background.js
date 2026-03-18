// 右クリック時点の選択テキストをメモリに保持
const pendingQueryByTarget = new Map();

const TARGETS = {
  CLAUDE: {
    id: "searchWithClaude",
    title: 'Claude検索',
    url: "https://claude.ai/new",
    messageType: "CLAUDE_QUERY"
  },
  GEMINI: {
    id: "searchWithGemini",
    title: 'Gemini検索',
    url: "https://gemini.google.com/app",
    messageType: "GEMINI_QUERY"
  }
};

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: TARGETS.CLAUDE.id,
    title: TARGETS.CLAUDE.title,
    contexts: ["selection"]
  });

  chrome.contextMenus.create({
    id: TARGETS.GEMINI.id,
    title: TARGETS.GEMINI.title,
    contexts: ["selection"]
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  const target = Object.values(TARGETS).find(t => t.id === info.menuItemId);
  if (!target) return;

  const query = info.selectionText?.trim();
  if (!query) return;

  pendingQueryByTarget.set(target.id, query);
  console.log(`[Search] Captured text for ${target.id}:`, query.substring(0, 50));

  chrome.tabs.create({ url: target.url }, (newTab) => {
    const onUpdated = (tabId, changeInfo) => {
      if (tabId !== newTab.id || changeInfo.status !== "complete") return;

      chrome.tabs.onUpdated.removeListener(onUpdated);

      const queryToSend = pendingQueryByTarget.get(target.id);
      if (!queryToSend) return;
      pendingQueryByTarget.delete(target.id);

      // 少し待機してコンテンツスクリプトの準備完了を確保してから送信
      setTimeout(() => {
        chrome.tabs.sendMessage(
          tabId,
          { type: target.messageType, query: queryToSend },
          () => {
            if (chrome.runtime.lastError) {
              // content script がまだ準備できていない場合はリトライ
              console.warn(`[Search] Retry sending message to ${target.id}...`);
              setTimeout(() => {
                chrome.tabs.sendMessage(tabId, {
                  type: target.messageType,
                  query: queryToSend
                });
              }, 1000);
            }
          }
        );
      }, 500);
    };

    chrome.tabs.onUpdated.addListener(onUpdated);
  });
});
