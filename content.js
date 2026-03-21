// Claude / ChatGPT の入力フィールドに検索テキストを自動入力するコンテンツスクリプト

// 指定ミリ秒だけ非同期で待機するユーティリティ関数
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// 要素が画面上に見えているかどうかを判定する関数
function isVisible(el) {
  // getBoundingClientRect で要素の幅・高さを取得し、どちらも 0 より大きければ可視と判断する
  const rect = el.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0;
}

// 指定要素に Enter キーのキーボードイベントを発火する関数
function pressEnter(el) {
  // keydown / keypress / keyup の各イベントに共通するパラメーター
  const eventInit = {
    bubbles: true,      // 親要素にイベントを伝播させる
    cancelable: true,   // イベントをキャンセル可能にする
    key: 'Enter',       // キー名
    code: 'Enter',      // 物理キーコード
    keyCode: 13,        // 旧来の keyCode（後方互換）
    which: 13           // 旧来の which（後方互換）
  };
  // keydown → keypress → keyup の順に送出して Enter 押下を再現する
  el.dispatchEvent(new KeyboardEvent('keydown', eventInit));
  el.dispatchEvent(new KeyboardEvent('keypress', eventInit));
  el.dispatchEvent(new KeyboardEvent('keyup', eventInit));
}

// 自動送信が有効な場合のみ Enter を押す非同期関数
async function maybeSubmit(el) {
  // ストレージから autoSubmit の設定値を取得する（デフォルトは false）
  const { autoSubmit } = await chrome.storage.sync.get({ autoSubmit: false });
  // 無効なら何もしない
  if (!autoSubmit) return;
  // テキスト入力後わずかに待ってから Enter を押す
  await sleep(100);
  pressEnter(el);
}

// セレクターリストに一致する可視要素が現れるまで待ち続ける非同期関数
async function waitForInput(selectors, timeout = 20000) {
  // 待機開始時刻を記録する
  const start = Date.now();
  // タイムアウトに達するまでポーリングを繰り返す
  while (Date.now() - start < timeout) {
    // 優先度順にセレクターを試す
    for (const selector of selectors) {
      const el = document.querySelector(selector);
      // 要素が存在して可視状態であれば返す
      if (el && isVisible(el)) {
        console.log('[Search] Input found:', selector);
        return el;
      }
    }
    // 見つからなければ 300ms 待機してから再試行する
    await sleep(300);
  }
  // タイムアウト超過時はエラーログを出して null を返す
  console.error('[Search] Input element not found within timeout');
  return null;
}

// 入力要素にテキストをセットする非同期関数
async function setInputText(el, text) {
  // まず要素にフォーカスを当てる
  el.focus();
  // フォーカス後にわずか待機して安定させる
  await sleep(150);

  // contenteditable 要素（ProseMirror など）への入力処理
  if (el.contentEditable === 'true') {
    // 既存の内容を消去する
    el.innerHTML = '';
    await sleep(50);

    // execCommand でテキストを挿入する（モダンな contenteditable 向け）
    const ok = document.execCommand('insertText', false, text);
    if (!ok) {
      // execCommand が使えない場合は直接 textContent に代入する
      el.textContent = text;

      // カーソルをテキスト末尾に移動させる
      const range = document.createRange();
      range.selectNodeContents(el);
      range.collapse(false); // false = 末尾に折りたたむ
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);

      // React 等のフレームワークが変更を検知できるよう InputEvent を発火する
      el.dispatchEvent(new InputEvent('input', {
        bubbles: true,
        cancelable: true,
        inputType: 'insertText',
        data: text,
      }));
    }

    // IME 確定を模倣するためにダミーキーイベントを送出する
    el.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, key: 'Process' }));
    el.dispatchEvent(new KeyboardEvent('keyup',   { bubbles: true, key: 'Process' }));

  // textarea / input 要素への入力処理
  } else if (el.tagName === 'TEXTAREA' || el.tagName === 'INPUT') {
    // 要素の種類に応じたネイティブプロトタイプを選択する
    const proto = el instanceof HTMLTextAreaElement
      ? HTMLTextAreaElement.prototype
      : HTMLInputElement.prototype;
    // React などが value を書き換えないよう、ネイティブの setter を取得する
    const nativeSetter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;

    if (nativeSetter) {
      // ネイティブ setter 経由で値をセットする（React の内部状態も更新される）
      nativeSetter.call(el, text);
    } else {
      // ネイティブ setter が取れない場合は直接代入する
      el.value = text;
    }
    // input / change イベントを発火してフレームワークに変更を通知する
    el.dispatchEvent(new Event('input',  { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }

  // 入力完了のログを出力する（長いテキストは先頭 40 文字のみ表示）
  console.log('[Search] Done:', text.substring(0, 40));
}

// Claude の入力欄を探すセレクターリスト（優先度順）
const CLAUDE_SELECTORS = [
  'div.ProseMirror[contenteditable="true"]',          // ProseMirror エディター
  'div[contenteditable="true"][data-placeholder]',    // プレースホルダー付き div
  'div[contenteditable="true"][aria-label]',          // aria-label 付き div
  'div[contenteditable="true"]',                      // 汎用 contenteditable div
  'textarea'                                          // フォールバック: textarea
];

// ChatGPT の入力欄を探すセレクターリスト（優先度順）
const CHATGPT_SELECTORS = [
  'textarea#prompt-textarea',                                         // ID 指定
  'div[contenteditable="true"][data-testid="prompt-textarea"]',      // テスト属性付き div
  'div[contenteditable="true"][aria-label]',                         // aria-label 付き div
  'div[contenteditable="true"]',                                     // 汎用 contenteditable div
  'textarea',                                                        // textarea フォールバック
  'input[type="text"]'                                               // 最終フォールバック
];

// background script からのメッセージを受信して入力操作を行うリスナー
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  // メッセージまたはクエリが空の場合は無視する
  if (!message || !message.query) return;

  // Claude 向けのクエリを受け取った場合の処理
  if (message.type === 'CLAUDE_QUERY') {
    console.log('[Search] Claude message received:', message.query.substring(0, 40));
    // background script に受信確認を返す
    sendResponse({ ok: true });

    // 非同期で入力操作を実行する（IIFE）
    (async () => {
      // Claude の入力欄が現れるまで待つ
      const inputEl = await waitForInput(CLAUDE_SELECTORS);
      if (!inputEl) return;
      // 入力欄が準備できたらわずか待機する
      await sleep(300);
      // クエリテキストをセットする
      await setInputText(inputEl, message.query);
      // 自動送信設定に応じて Enter を押す
      await maybeSubmit(inputEl);
    })();
  }

  // ChatGPT 向けのクエリを受け取った場合の処理
  if (message.type === 'CHATGPT_QUERY') {
    console.log('[Search] ChatGPT message received:', message.query.substring(0, 40));
    // background script に受信確認を返す
    sendResponse({ ok: true });

    // 非同期で入力操作を実行する（IIFE）
    (async () => {
      // ChatGPT の入力欄が現れるまで待つ
      const inputEl = await waitForInput(CHATGPT_SELECTORS);
      if (!inputEl) return;
      // 入力欄が準備できたらわずか待機する
      await sleep(300);
      // クエリテキストをセットする
      await setInputText(inputEl, message.query);
      // 自動送信設定に応じて Enter を押す
      await maybeSubmit(inputEl);
    })();
  }
});
