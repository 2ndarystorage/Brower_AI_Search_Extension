const autoSubmitEl = document.getElementById('autoSubmit');

async function load() {
  const { autoSubmit } = await chrome.storage.sync.get({ autoSubmit: false });
  autoSubmitEl.checked = Boolean(autoSubmit);
}

async function save() {
  await chrome.storage.sync.set({ autoSubmit: autoSubmitEl.checked });
}

autoSubmitEl.addEventListener('change', save);
load();
