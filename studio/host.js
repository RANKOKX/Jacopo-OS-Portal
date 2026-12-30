// Chargé avant le moteur : raccourcis système renvoyés au bureau, et attente du moteur.
(() => {
  let start; const engine = new Promise(r => start = r); window.__engine = start;
  window.__jos = async (bridge, app, itemId) => { const boot = await engine; try { await boot(bridge, app, itemId); } finally { bridge.ready(); } };
  if (window.top === window) { location.replace('../'); return; }
  const SYS = e => (e.altKey && ['Space', 'KeyW', 'KeyM', 'KeyN', 'Enter', 'Backquote', 'KeyL'].includes(e.code)) || ['F3', 'F4', 'F11'].includes(e.key) || (e.ctrlKey && !e.shiftKey && !e.target.closest?.('input,textarea,[contenteditable]') && ['ArrowUp'].includes(e.key)) || ((e.ctrlKey || e.metaKey) && (e.key === ',' || (!e.shiftKey && e.code === 'KeyK')));
  addEventListener('keydown', e => { if (!SYS(e)) return; e.preventDefault(); e.stopImmediatePropagation(); parent.document.body.dispatchEvent(new parent.KeyboardEvent('keydown', { key: e.key, code: e.code, altKey: e.altKey, ctrlKey: e.ctrlKey, metaKey: e.metaKey, shiftKey: e.shiftKey, bubbles: true, cancelable: true })); }, true);
})();
