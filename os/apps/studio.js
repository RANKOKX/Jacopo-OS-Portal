// Hôte des apps lourdes (Texte, Tableur, Présentation, PDF, Studio Photo, Dessin, Vidéo).
// Chacune tourne dans un cadre isolé de même origine : leur moteur (≈ 1 Mo) n'est chargé qu'à l'ouverture et ne peut plus gêner le bureau.
import { h, fill, tool, menu } from '../ui.js';
import { icon } from '../icons.js';
import { item, alive } from '../store.js';
import { bridge } from '../bridge.js';
import { accepts, docIcon } from '../files.js';
export default function studio(w, args) {
  const f = h('iframe.studio', { title: w.A.name }), cover = h('div.win-load', {}, h('img.app-ic', { src: `assets/icons/apps/${w.app}.svg`, alt: '' }), h('div.spin')); let ready = null; const up = new Promise(r => ready = r), b = bridge(w, () => { cover.classList.add('out'); setTimeout(() => cover.remove(), 300); ready(); });
  f.addEventListener('load', () => { try { f.contentWindow.__jos(b, w.app, args.itemId || null); } catch (e) { fill(cover, h('div.empty', {}, icon('warn'), h('h3', {}, 'Moteur introuvable'), h('p', {}, e.message))); } }, { once: true }); f.src = 'studio/index.html'; w.body.replaceChildren(h('div.main', {}, f, cover));
  // Les clics dans le cadre ne remontent pas : on les relaie pour l'activation et la fermeture des menus.
  up.then(() => f.contentDocument.addEventListener('pointerdown', () => { w.focus(); dispatchEvent(new PointerEvent('pointerdown')); document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); }, true));
  const call = fn => { try { f.contentWindow.__josCall?.(fn); } catch (e) { console.warn(e); } }, list = () => alive().filter(i => accepts(w.app, i)).slice(0, 14).map(i => ({ label: i.name, action: () => openDoc(i.id) })), openDoc = id => up.then(() => f.contentWindow.__josOpen(id)), ob = tool('folder', 'Ouvrir depuis le Finder', () => { const l = list(); menu(l.length ? l : [{ label: 'Aucun document compatible', disabled: true }], { anchor: ob, align: 'right' }); });
  w.setTools(h('span.gap'), ob, tool('more', 'Commandes de l’app', () => call('commands')), tool('info', 'Aide', () => call('help')));
  return { onArgs: a => a.itemId && openDoc(a.itemId), canClose: async () => { try { return f.contentWindow.__josClose ? await f.contentWindow.__josClose() : true; } catch { return true; } }, onClose: () => { b.dispose(); f.src = 'about:blank'; }, menus: () => ({ Fichier: [{ label: 'Ouvrir…', sub: list().length ? list() : [{ label: 'Aucun document', disabled: true }] }, { label: 'Exporter…', action: () => call('export') }] }) };
}
