// Claude / Gemini の入力フィールドに検索テキストを自動入力するコンテンツスクリプト

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function isVisible(el) {
  const rect = el.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0;
}

async function waitForInput(selectors, timeout = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    for (const selector of selectors) {
      const el = document.querySelector(selector);
      if (el && isVisible(el)) {
        console.log('[Search] Input found:', selector);
        return el;
      }
    }
    await sleep(300);
  }
  console.error('[Search] Input element not found within timeout');
  return null;
}

async function setInputText(el, text) {
  el.focus();
  await sleep(150);

  if (el.contentEditable === 'true') {
    el.innerHTML = '';
    await sleep(50);

    const ok = document.execCommand('insertText', false, text);
    if (!ok) {
      el.textContent = text;

      const range = document.createRange();
      range.selectNodeContents(el);
      range.collapse(false);
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);

      el.dispatchEvent(new InputEvent('input', {
        bubbles: true,
        cancelable: true,
        inputType: 'insertText',
        data: text,
      }));
    }

    el.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, key: 'Process' }));
    el.dispatchEvent(new KeyboardEvent('keyup',   { bubbles: true, key: 'Process' }));

  } else if (el.tagName === 'TEXTAREA' || el.tagName === 'INPUT') {
    const proto = el instanceof HTMLTextAreaElement
      ? HTMLTextAreaElement.prototype
      : HTMLInputElement.prototype;
    const nativeSetter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;

    if (nativeSetter) {
      nativeSetter.call(el, text);
    } else {
      el.value = text;
    }
    el.dispatchEvent(new Event('input',  { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }

  console.log('[Search] Done:', text.substring(0, 40));
}

const CLAUDE_SELECTORS = [
  'div.ProseMirror[contenteditable="true"]',
  'div[contenteditable="true"][data-placeholder]',
  'div[contenteditable="true"][aria-label]',
  'div[contenteditable="true"]',
  'textarea'
];

const GEMINI_SELECTORS = [
  'rich-textarea .ql-editor',
  'div.ql-editor[contenteditable="true"]',
  'div[contenteditable="true"][aria-label]',
  'div[contenteditable="true"]',
  'textarea',
  'input[type="text"]'
];

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (!message || !message.query) return;

  if (message.type === 'CLAUDE_QUERY') {
    console.log('[Search] Claude message received:', message.query.substring(0, 40));
    sendResponse({ ok: true });

    (async () => {
      const inputEl = await waitForInput(CLAUDE_SELECTORS);
      if (!inputEl) return;
      await sleep(300);
      await setInputText(inputEl, message.query);
    })();
  }

  if (message.type === 'GEMINI_QUERY') {
    console.log('[Search] Gemini message received:', message.query.substring(0, 40));
    sendResponse({ ok: true });

    (async () => {
      const inputEl = await waitForInput(GEMINI_SELECTORS);
      if (!inputEl) return;
      await sleep(300);
      await setInputText(inputEl, message.query);
    })();
  }
});
