import { h, fill, ask, search, fold, btn } from '../ui.js';
import { S, emit, saveInstalled, errorText } from '../store.js';
import { APPS, installed } from '../registry.js';
import { appIcon, notify } from '../notify.js';
import { find, close, open } from '../wm.js';
import { pin, unpin } from '../shell.js';
import { frame, si, sh } from './kit.js';
export async function install(...ids) { const old = S.installed; S.installed = [...new Set([...old, ...ids])]; emit('apps'); try { await saveInstalled(); ids.forEach(pin); } catch (e) { S.installed = old; emit('apps'); notify('Shop', errorText(e), { app: 'shop' }); throw e; } }
export async function uninstall(id) { if (!await ask(`Désinstaller ${APPS[id].name} ?`, 'Vos documents sont conservés. Vous pourrez la réinstaller à tout moment.', 'Désinstaller')) return; find(id).forEach(w => close(w, true)); S.installed = S.installed.filter(x => x !== id); emit('apps'); unpin(id); await saveInstalled(); }
const HUE = { 'jacopo-text': 215, 'jacopo-sheet': 145, 'jacopo-slides': 24, 'jacopo-pdf': 3, 'studio-photo': 330, 'jacopo-draw': 280, 'jacopo-video': 255 }, PACK = ['jacopo-text', 'jacopo-sheet', 'jacopo-slides', 'jacopo-pdf'];
const DESC = { explorer: 'Fichiers, dossiers, tags et Drive.', browser: 'Onglets, favoris et recherche.', notes: 'Notes avec cases à cocher et mise en forme.', photos: 'Votre photothèque Drive.', music: 'Bibliothèque, playlists et touches média.', calendar: 'Mois, semaine, jour, séries et .ics.', reminders: 'Listes, priorités et langage naturel.', weather: 'Prévisions sur 8 jours.', clock: 'Monde, alarmes, chrono, minuteur.', calculator: 'Standard et scientifique.', translator: '20 langues.', wallet: 'Cartes et codes-barres.', terminal: 'Commandes sur vos fichiers.', settings: 'Tout personnaliser.' };
export default function shop(w, args) {
  const [side, main] = frame(w); let cat = 'home', q = '';
  const action = id => installed(id) ? btn('Ouvrir', e => { e.stopPropagation(); open(id); }, { class: 'pillb' }) : btn('Obtenir', async e => { e.stopPropagation(); const b = e.currentTarget; b.disabled = true; b.classList.add('busy'); try { await install(id); } catch { b.disabled = false; } }, { class: 'pillb', primary: true });
  const row = a => h('article.sp-app', {}, appIcon(a.id), h('div', {}, h('b', {}, a.name), h('small', {}, a.desc || DESC[a.id] || a.cat)), action(a.id));
  function draw() {
    const l = Object.values(APPS).filter(a => !a.hidden && a.id !== 'shop'), cats = [...new Set(l.map(a => a.cat))].sort(); w.setTitle('Shop'); fill(side, h('div.side-in', {}, si('star', 'Découvrir', { on: cat === 'home' && !q, onclick: () => { cat = 'home'; q = ''; draw(); } }), si('check', 'Installées', { on: cat === 'in' && !q, onclick: () => { cat = 'in'; q = ''; draw(); } }), sh('Catégories'), cats.map(c => si('apps', c, { on: cat === c && !q, onclick: () => { cat = c; q = ''; draw(); } }))));
    if (q || cat !== 'home') { const r = l.filter(a => q ? fold(a.name + a.words + (a.desc || '')).includes(fold(q)) : cat === 'in' ? installed(a.id) : a.cat === cat); return fill(main, h('div.shop', {}, h('h1', {}, q ? `Résultats pour « ${q} »` : cat === 'in' ? 'Installées' : cat), r.length ? h('div.sp-grid', {}, r.map(row)) : h('p.dim', {}, 'Aucune app trouvée.'))); }
    const all = PACK.every(installed); fill(main, h('div.shop', {}, h('section.sp-hero', {}, h('div', {}, h('small', {}, 'Pack bureautique'), h('h1', {}, 'Texte, Tableur, Présentation, PDF'), h('p', {}, 'Quatre apps qui ouvrent vos fichiers Office et les enregistrent dans votre Drive.'), all ? btn('Installé', () => {}, { disabled: true }) : btn('Tout installer', () => install(...PACK), { primary: true })), h('div.sp-fan', {}, PACK.map(appIcon))), h('h2', {}, 'Créer'), h('div.sp-cards', {}, Object.values(APPS).filter(a => a.store && !PACK.includes(a.id)).map(a => h('article.sp-card', { style: { '--h': HUE[a.id] } }, appIcon(a.id), h('b', {}, a.name), h('p', {}, a.desc), action(a.id)))), h('h2', {}, 'Bureautique'), h('div.sp-grid', {}, PACK.map(id => row(APPS[id]))), h('h2', {}, 'Incluses avec Jacopo OS'), h('div.sp-grid', {}, l.filter(a => !a.store).map(row))));
  }
  w.setTools(h('span.gap'), search('Rechercher une app', v => { q = v; draw(); })); w.on('apps', draw); draw(); return {};
}
