// オプションページの「自動送信」チェックボックス要素を取得する
const autoSubmitEl = document.getElementById('autoSubmit');

// ストレージから設定を読み込んでチェックボックスの状態に反映する非同期関数
async function load() {
  // chrome.storage.sync から autoSubmit の値を取得する（未設定時のデフォルトは false）
  const { autoSubmit } = await chrome.storage.sync.get({ autoSubmit: false });
  // 取得した値をチェックボックスの checked 状態にセットする
  autoSubmitEl.checked = Boolean(autoSubmit);
}

// チェックボックスの現在値をストレージに保存する非同期関数
async function save() {
  // チェックボックスの checked 状態を chrome.storage.sync に書き込む
  await chrome.storage.sync.set({ autoSubmit: autoSubmitEl.checked });
}

// チェックボックスが変更されるたびに save を呼び出す
autoSubmitEl.addEventListener('change', save);
// ページ読み込み時に設定を復元する
load();
