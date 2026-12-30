// Démarrage, connexion Google, verrouillage, économiseur d'écran, déconnexion.
import { h, $, fill, ask, wait, calm } from './ui.js';
import { icon } from './icons.js';
import { S, connect, signIn, signOut, openSession, errorText, setPrefs, flushPrefs, on, data, saveData } from './store.js';
import { readRecord, verify } from './lock.js';
import { chime, ring } from './sound.js';
import { notify } from './notify.js';
import { dismiss } from './panels.js';
import { applyTheme, gradCss, wallpaperOf } from './theme.js';
import { player, restoreVolume } from './player.js';

const KNOWN = 'jos:comptes'; // nom, e-mail et photo des comptes déjà utilisés ici — aucune donnée de bureau
const known = () => { try { return JSON.parse(localStorage.getItem(KNOWN)) || []; } catch { return []; } };
const remember = u => localStorage.setItem(KNOWN, JSON.stringify([{ uid: u.uid, name: u.displayName || u.email, email: u.email, photo: u.photoURL || '' }, ...known().filter(x => x.uid !== u.uid)].slice(0, 5)));
export const avatar = (u, cls = '') => { const n = (u?.displayName || u?.name || u?.email || '?').trim(), src = u?.photoURL || u?.photo; const f = h('span.avatar', { class: cls }, n.split(/\s+/).slice(0, 2).map(x => x[0]).join('').toUpperCase()); if (src) { const i = h('img', { src, alt: '', referrerPolicy: 'no-referrer', onload: () => f.append(i) }); } return f; };
const clockFace = () => { const t = h('div.lk-time'), d = h('div.lk-date'); const f = () => { const n = new Date(); t.textContent = n.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }); d.textContent = n.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }); }; f(); const i = setInterval(f, 1000); return { el: h('div.lk-clock', {}, d, t), stop: () => clearInterval(i) }; };

export async function start(mountDesktop) {
  const boot = $('#boot'), bar = $('#boot i'); const step = p => bar.style.width = p + '%'; step(35);
  try {
    await connect(async user => {
      if (!user) { if (S.user) return; step(100); bootOut(); return login(); }
      if (S.user && S.user.uid !== user.uid) return location.reload(); // autre compte dans un autre onglet : repartir de zéro
      if (S.user) return; step(70); $('.login')?.classList.add('busy');
      await openSession(user); remember(user); step(100); restoreVolume(); applyTheme(); await mountDesktop(); $('.login')?.remove(); bootOut(); if (S.prefs.v7LockOnStart && readRecord(S.prefs.v8LockPassword).status === 'valid') lock(true); reminders(); saver();
    });
  } catch (e) { console.error(e); bootOut(); login(errorText(e), true); }
  function bootOut() { boot?.classList.add('out'); setTimeout(() => boot?.remove(), 500); }
}
function login(error = '', fatal) {
  $('.login')?.remove(); const c = clockFace(), msg = h('p.lg-msg', { role: 'alert' }, error), list = h('div.lg-users');
  const go = async hint => { msg.textContent = ''; el.classList.add('busy'); try { await signIn(hint); } catch (e) { el.classList.remove('busy'); if (!['auth/popup-closed-by-user', 'auth/cancelled-popup-request'].includes(e.code)) msg.textContent = errorText(e); } };
  const draw = () => fill(list, known().map(u => h('div.lg-user', {}, h('button', { onclick: () => go(u.email) }, avatar(u), h('b', {}, u.name), h('small', {}, u.email)), h('button.lg-x', { 'aria-label': `Oublier ${u.name} sur cet appareil`, title: 'Oublier sur cet appareil', onclick: () => { localStorage.setItem(KNOWN, JSON.stringify(known().filter(x => x.uid !== u.uid))); draw(); } }, icon('x'))))); draw();
  const el = h('main.login', {}, h('div.lk-bg'), c.el, h('div.lg-card.glass', {}, h('img.lg-logo', { src: 'assets/icons/jacopo-mark.svg', alt: '' }), h('h1', {}, 'Jacopo OS'), list, fatal ? h('button.btn.primary.big', { onclick: () => location.reload() }, 'Réessayer') : h('button.btn.primary.big', { onclick: () => go() }, icon('user'), known().length ? 'Autre compte Google' : 'Continuer avec Google'), msg, h('small', {}, 'Chaque compte a son bureau, ses fichiers et son Drive. ', h('a', { href: 'privacy.html', target: '_blank', rel: 'noopener' }, 'Confidentialité')))); document.body.append(el);
}
export async function askLogout() { if (await ask('Fermer la session ?', 'Vos données restent synchronisées dans votre compte. Les copies locales de cet appareil seront effacées.', 'Fermer la session', false)) { await flushPrefs(); signOut(); } }

/* ── Verrouillage ── */
let locked = null; export const isLocked = () => !!locked;
export function lock(instant) {
  if (locked) return; dismiss(); const st = readRecord(S.prefs.v8LockPassword).status, c = clockFace(), err = h('p.lg-msg', { role: 'alert' }); let busy = false;
  const field = h('input.lk-pw', { type: 'password', placeholder: 'Mot de passe', autocomplete: 'current-password', 'aria-label': 'Mot de passe' }), form = h('form.lk-form', { onsubmit: async e => { e.preventDefault(); if (busy) return; if (st !== 'valid') return open(); busy = true; form.classList.add('busy'); try { if (await verify(field.value, S.prefs.v8LockPassword)) return open(); field.value = ''; err.textContent = 'Mot de passe incorrect.'; chime('error'); form.animate([{ translate: '0' }, { translate: '-9px' }, { translate: '8px' }, { translate: '-5px' }, { translate: '0' }], 320); } catch (x) { err.textContent = x.message; } finally { busy = false; form.classList.remove('busy'); field.focus(); } } }, st === 'valid' ? [field, h('button.tool', { type: 'submit', 'aria-label': 'Déverrouiller' }, icon('chev-r'))] : h('button.btn', { type: 'submit' }, 'Déverrouiller'));
  const el = h('section.lockscreen', { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Écran verrouillé' }, h('div.lk-bg'), c.el, h('div.lk-user', {}, avatar(S.user, 'xl'), h('b', {}, S.user.displayName || S.user.email), form, err, st !== 'none' && h('button.lk-link', { onclick: recover }, 'Mot de passe oublié ?'), h('button.lk-link', { onclick: askLogout }, 'Changer d’utilisateur')));
  const open = () => { chime('unlock'); locked = null; c.stop(); $('#shell').inert = false; el.classList.add('out'); setTimeout(() => el.remove(), calm() ? 0 : 420); };
  async function recover() { try { const p = new S.fb.GoogleAuthProvider(), r = await S.fb.reauthenticateWithPopup(S.auth.currentUser, p); if (r.user.uid !== S.user.uid) throw new Error('Ce n’est pas le compte de ce bureau.'); await setPrefs({ v8LockPassword: null, v7LockOnStart: false }); open(); notify('Verrouillage', 'Mot de passe retiré. Vous pouvez en choisir un autre dans Réglages.', { icon: 'lock' }); } catch (e) { err.textContent = errorText(e); } }
  el.addEventListener('keydown', e => e.stopPropagation()); $('#shell').inert = true; document.body.append(el); locked = el; if (!instant) chime('lock'); (el.querySelector('input') || el.querySelector('.btn')).focus();
}

/* ── Rappels et événements à l'heure dite (tant que l'onglet est ouvert) ── */
function reminders() {
  const done = new Set(), at = (d, t) => +new Date(`${d}T${t || '09:00'}:00`), check = () => { const n = Date.now(); for (const e of data('event')) { if (!e.reminder && e.reminder !== 0) continue; const m = Number(e.reminder); if (!m) continue; const t = at(e.date, e.time) - m * 6e4, k = e.id + t; if (t <= n && n - t < 6e4 && !done.has(k)) { done.add(k); alertUser(e.title, m >= 60 ? 'Commence dans 1 heure.' : `Commence dans ${m} minutes.`, 'calendar'); } } for (const r of data('reminder')) { if (r.done || !r.due) continue; const t = at(r.due, r.time), k = r.id + t; if (t <= n && n - t < 6e4 && !done.has(k)) { done.add(k); alertUser(r.title, 'C’est maintenant.', 'reminders', [['Terminé', () => saveData('reminder', { done: true }, r.id)]]); } } };
  setInterval(check, 15000); check();
}
export function alertUser(title, msg, app, actions) { notify(title, msg, { app, actions }); if (document.hidden && 'Notification' in window && Notification.permission === 'granted' && S.prefs.systemNotif41) navigator.serviceWorker?.ready.then(r => r.showNotification(title, { body: msg, icon: 'assets/icons/jacopo-pwa-192.png' })).catch(() => {}); }

/* ── Économiseur ── */
let idle = 0, sv = null; export function showSaver() { if (sv || locked) return; const c = clockFace(); sv = h('div.saver', {}, h('div.lk-bg'), c.el); document.body.append(sv); const born = Date.now(), end = () => { if (Date.now() - born < 600) return; for (const e of ['pointermove', 'pointerdown', 'keydown']) removeEventListener(e, end, true); c.stop(); sv.remove(); sv = null; if (S.prefs.saverLock41 && readRecord(S.prefs.v8LockPassword).status === 'valid') lock(true); }; for (const e of ['pointermove', 'pointerdown', 'keydown']) addEventListener(e, end, true); }
function saver() { const arm = () => { clearTimeout(idle); if (S.prefs.screensaverEnabled) idle = setTimeout(() => player.playing ? arm() : showSaver(), (S.prefs.screensaverDelay || 5) * 6e4); }; for (const e of ['pointermove', 'pointerdown', 'keydown']) addEventListener(e, arm, { passive: true }); on('prefs', arm); arm(); }
