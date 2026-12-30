// Lanceur de Texte, Présentation et PDF : même contrat que le moteur (host.js), sans charger ses 1 Mo.
const LIB = { docx: 'https://cdn.jsdelivr.net/npm/docx@8.5.0/+esm', pptxgen: 'https://cdn.jsdelivr.net/npm/pptxgenjs@3.12.0/+esm', pdfjs: 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs', pdflib: 'https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/+esm' }, got = {};
const lib = async n => { try { const m = await (got[n] ||= import(LIB[n])); return m.default && typeof m.default === 'object' ? { ...m.default, ...m } : m; } catch { delete got[n]; throw new Error('Un module n’a pas pu être chargé. Vérifiez la connexion, puis réessayez.'); } };
window.__engine(async (b, app, itemId) => {
  const R = document.documentElement, theme = () => R.classList.toggle('jdark', b.dark()); theme(); b.on('prefs', theme); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', theme);
  const m = await import({ 'jacopo-text': './text.js', 'jacopo-slides': './slides.js', 'jacopo-pdf': './pdf.js' }[app]), api = await m.default(document.getElementById('app'), b, lib);
  window.__josOpen = async id => { if (await api.leave()) { b.recent(id); await api.open(id); } }; window.__josClose = () => api.leave(); window.__josInsert = ids => api.insert(ids); window.__josCall = w => api.call(w);
  if (itemId) { b.recent(itemId); await api.open(itemId); }
});
