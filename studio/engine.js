const firebaseConfig={},firebaseConfigured=false; // la session vient du bureau (voir l’adaptateur en fin de fichier)
import { GOOGLE_DRIVE_CLIENT_ID } from '../google-drive-config.js';
import { JACOPO_META_SHEET, encodeJacopoSheetMetadata, decodeJacopoSheetMetadata, secondsToSrtTime, parseSrtDocument, buildSrtDocument } from './modules/v12-document-formats.js';
import { encodeJacopoSheetMetadataV13, decodeJacopoSheetMetadataV13, normalizeJacopoWorkbookProjectV13, evaluateJacopoFormulaV13, jacopoFormulaToExcelV13 } from './modules/v13-workspace.js';
import { encodeJacopoSheetMetadataV14, decodeJacopoSheetMetadataV14, normalizeJacopoWorkbookProjectV14, workbookProjectToLegacyV14, parseDelimitedTextV14, serializeDelimitedTextV14, detectDelimitedTextV14 } from './modules/v14-workspace.js';
import { encodeJacopoSheetMetadataV15, decodeJacopoSheetMetadataV15, normalizeJacopoWorkbookProjectV15, normalizeJacopoDeckProjectV15, normalizeJacopoCaptionProjectV15, sanitizeConditionalRulesV15, evaluateConditionalRuleV15, evaluateJacopoFormulaV15, jacopoFormulaToExcelV15 } from './modules/v15-workspace.js';
import { normalizeWorkspaceRecentsV16, recordWorkspaceRecentV16, searchWorkspaceItemsV16, parseCellAddressV16, translateFormulaReferencesV16 } from './modules/v16-workspace.js';
import { JACOPO_V17_VERSION, V17_APPLICATIONS, normalizeWorkspaceCommandsV17, searchWorkspaceCommandsV17, formatWorkspaceDiagnosticsV17 } from './modules/v17-workspace.js';
import { JACOPO_V18_VERSION, V18_SHEET_MAX_ROWS, V18_SHEET_MAX_COLUMNS, searchWorkspaceCommandsV18, getSheetViewportV18, getSheetPageForCellV18, sheetColumnLabelV18 } from './modules/v18-workspace.js';
import { JACOPO_V19_VERSION, evaluateJacopoFormulaV19, resolveWorkspaceShortcutV19, workspaceShortcutCatalogV19, jacopoFormulaToExcelV19 } from './modules/v19-workspace.js';
import { JACOPO_V20_VERSION, evaluateJacopoFormulaV20, jacopoFormulaToExcelV20 } from './modules/v20-workspace.js';
import { JACOPO_V27_VERSION, JACOPO_V27_FORMULA_GUIDE, evaluateJacopoFormulaV27, jacopoFormulaToExcelV27 } from './modules/v27-workspace.js';
import { JACOPO_V28_VERSION } from './modules/v28-workspace.js';
import { JACOPO_V29_VERSION } from './modules/v29-workspace.js';
import { JACOPO_V30_VERSION, evaluateJacopoFormulaV30, formatJacopoDateSerialV30 } from './modules/v30-workspace.js';
import { JACOPO_V31_VERSION, JACOPO_V31_FORMULA_GUIDE, evaluateJacopoFormulaV31, jacopoFormulaToExcelV31 } from './modules/v31-workspace.js';
import { JACOPO_V32_VERSION } from './modules/v32-workspace.js';
import { JACOPO_V33_VERSION, JACOPO_V33_FORMULA_GUIDE, evaluateJacopoFormulaV33, jacopoFormulaToExcelV33 } from './modules/v33-workspace.js';
import { JACOPO_V34_VERSION, JACOPO_V34_FORMULA_GUIDE, evaluateJacopoFormulaV34, jacopoFormulaToExcelV34 } from './modules/v34-workspace.js';
import { JACOPO_V35_VERSION, parseCellAddressV35, formatCellAddressV35, normalizeRangeV35, extractRangeMatrixV35, serializeTsvV35 } from './modules/v35-workspace.js';
import { JACOPO_V36_VERSION, sortMatrixRowsV36, inspectSortRowsV36, remapSortedFormulaReferencesV36 } from './modules/v36-workspace.js';
import { JACOPO_V37_VERSION, sortMatrixRowsV37 } from './modules/v37-workspace.js';
import { JACOPO_V38_VERSION, JACOPO_V38_CACHE, filterMatrixRowsV38, normalizeFilterConfigV38 } from './modules/v38-workspace.js';
import { JACOPO_V39_VERSION, JACOPO_V39_CACHE, V39_APPLICATION_GUIDE, V39_COMMON_SHORTCUTS, getApplicationGuideV39, analyzeDocumentTextV39, serializeCsvV39, buildCalendarIcsV39, normalizeFileNameV39 } from './modules/v39-workspace.js';

import { JACOPO_V40_VERSION, JACOPO_V40_CACHE, V40_APP_ICON_FILES, appIconPathV40, normalizePasswordRecordV40, verifyPasswordRecordV40, classifyEmbeddedUrlV40, resolveBrowserInputV40, wikipediaSearchUrlV40, browserSearchExternalUrlsV40, trashItemOptimisticV40 } from './modules/v40-workspace.js';
const $ = (id) => document.getElementById(id);
const state = {
  user: null, db: null, auth: null, driveToken:null, driveFolderId:null, driveTokenClient:null, driveQuota:null, driveAccountEmail:null, driveObjects:new Map(), wallpaperObjectUrl:null, items: [], bookmarks: [], prefs: {theme:'auto',wallpaper:'golden-gate',dockSize:100,sounds:true,reducedMotion:false,accent:'#0a84ff',glass:.48,dockAutoHide:false},
  unsubItems:null, unsubPrefs:null, unsubBookmarks:null, ownerReady:false, windows:new Map(), z:20, activeNote:null,
  noteRemoteUpdate:false, noteSaveTimer:null, selectedFile:null, musicIndex:0, musicQueue:[], repeat:false, shuffle:false, browserUrl:'', browserHistory:[], browserHistoryIndex:-1, settingsTab:'general', explorerOptions:{parentId:null,query:'',sort:'name',view:'grid'}, browserTabs:[], activeBrowserTab:null, desktopDrag:null, desktopSuppressClick:false
};
const APP_NAMES={explorer:'Explorateur',notes:'Bloc-notes',photos:'Photos',music:'Musique',browser:'Navigateur',settings:'Réglages',trash:'Corbeille'};const WINDOW_TITLES={explorer:'Mon espace',notes:'Notes',photos:'Photothèque',music:'Bibliothèque',browser:'Web',settings:'Général',trash:'Corbeille'};
let iconSvg=(name)=>({
  folder:'<svg viewBox="0 0 64 64" aria-hidden="true"><path fill="#f6c95d" d="M5 17a6 6 0 0 1 6-6h15l7 7h20a6 6 0 0 1 6 6v24a6 6 0 0 1-6 6H11a6 6 0 0 1-6-6z"/><path fill="#ffe59a" d="M5 25h54l-5 24a6 6 0 0 1-6 5H11a6 6 0 0 1-6-5z"/></svg>',
  text:'<svg viewBox="0 0 64 64" aria-hidden="true"><path fill="#f8fafc" d="M15 5h24l12 12v39a4 4 0 0 1-4 4H15a4 4 0 0 1-4-4V9a4 4 0 0 1 4-4"/><path fill="#cbd5e1" d="M39 5v13h12"/><path stroke="#7c8ba1" stroke-width="3" stroke-linecap="round" d="M20 30h25M20 39h25M20 48h18"/></svg>',
  image:'<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="5" y="8" width="54" height="48" rx="8" fill="#8bd7c5"/><circle cx="42" cy="22" r="6" fill="#fff1b8"/><path d="m8 48 15-17 10 10 8-8 15 18H8z" fill="#338b83"/></svg>',
  audio:'<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="7" y="7" width="50" height="50" rx="13" fill="#8d7ce8"/><path d="M37 17v25a7 7 0 1 1-5-6.7V23l16-4v18a7 7 0 1 1-5-6.7V17z" fill="#fff"/></svg>',
  other:'<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="9" y="7" width="46" height="50" rx="8" fill="#9ba9bd"/><path d="M19 22h26M19 31h26M19 40h18" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>',
  note:'<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="9" y="6" width="46" height="52" rx="8" fill="#f6d76b"/><path d="M19 22h26M19 31h26M19 40h20" stroke="#9b7a24" stroke-width="3" stroke-linecap="round"/></svg>',
  explorer:'<svg viewBox="0 0 64 64" aria-hidden="true"><path fill="#f6c95d" d="M5 17a6 6 0 0 1 6-6h15l7 7h20a6 6 0 0 1 6 6v24a6 6 0 0 1-6 6H11a6 6 0 0 1-6-6z"/><path fill="#ffe59a" d="M5 25h54l-5 24a6 6 0 0 1-6 5H11a6 6 0 0 1-6-5z"/></svg>',
  notes:'<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="8" y="5" width="48" height="54" rx="9" fill="#f5d66b"/><path d="M19 22h26M19 32h26M19 42h18" stroke="#987728" stroke-width="3" stroke-linecap="round"/></svg>',
  photos:'<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="26" fill="#f4f4f4"/><path d="M32 6a26 26 0 0 1 22 12L32 32z" fill="#f06b68"/><path d="M54 18a26 26 0 0 1-4 29L32 32z" fill="#f6c85c"/><path d="M50 47a26 26 0 0 1-35 5l17-20z" fill="#61b99b"/><path d="M15 52A26 26 0 0 1 10 18l22 14z" fill="#62a8e8"/><path d="M10 18A26 26 0 0 1 32 6v26z" fill="#a78be8"/></svg>',
  music:'<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="5" y="5" width="54" height="54" rx="15" fill="#9278df"/><path d="M37 15v27a8 8 0 1 1-6-7.7V22l17-4v20a8 8 0 1 1-6-7.7V15z" fill="#fff"/></svg>',
  browser:'<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="27" fill="#55a9e8"/><path d="M5 32h54M32 5c12 13 12 41 0 54M32 5C20 18 20 46 32 59" stroke="#fff" stroke-width="3" fill="none"/><path d="M8 19h48M8 45h48" stroke="#d9f0ff" stroke-width="2"/></svg>',
  settings:'<svg viewBox="0 0 64 64" aria-hidden="true"><path fill="#aeb8c7" d="m27 4 10 0 2 7 6 3 7-3 6 9-5 5v7l5 5-6 9-7-3-6 3-2 7H27l-2-7-6-3-7 3-6-9 5-5v-7l-5-5 6-9 7 3 6-3z"/><circle cx="32" cy="32" r="10" fill="#64748b"/><circle cx="32" cy="32" r="5" fill="#dbe4ef"/></svg>'
})[name]||'<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="8" y="8" width="48" height="48" rx="12" fill="#8796ad"/></svg>';
const ICONS={folder:iconSvg('folder'),text:iconSvg('text'),image:iconSvg('image'),audio:iconSvg('audio'),other:iconSvg('other'),note:iconSvg('notes'),app:iconSvg('explorer')};
const SERVER_TIMESTAMP=()=>window.firebaseServerTimestamp?.() ?? new Date();

function notify(title,message,kind='info'){
  const el=document.createElement('div');el.className='notification';el.innerHTML=`<div class="notification-copy"><b>${escapeHtml(title)}</b><span>${escapeHtml(message)}</span></div><button type="button" aria-label="Fermer la notification">×</button>`;el.querySelector('button').onclick=()=>el.remove();$('notification-area').append(el);setTimeout(()=>el.remove(),5200);
}
function escapeHtml(value=''){return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function setSync(status,label){const el=$('sync-indicator');el.className='sync-indicator '+status;$('sync-label').textContent=label;$('control-sync').textContent='État de synchronisation : '+label.toLowerCase();}
function updateClock(){const d=new Date();$('menu-time').textContent=d.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'});$('menu-date').textContent=d.toLocaleDateString('fr-FR',{weekday:'short',day:'numeric',month:'short'});$('login-clock').textContent=d.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'});$('login-date').textContent=d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});}
function sound(freq=560){if(!state.prefs.sounds)return;try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const ctx=new C(),o=ctx.createOscillator(),g=ctx.createGain(),tones={open:660,close:420,notify:560,success:780,error:220,trash:180};const hz=typeof freq==='number'?freq:(tones[freq]||560),volume=Math.max(0,Math.min(1,Number(state.prefs.soundVolume??55)/100));if(!volume){ctx.close();return;}o.frequency.value=hz;o.type='sine';g.gain.setValueAtTime(.035*volume,ctx.currentTime);g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.09);o.connect(g);g.connect(ctx.destination);o.start();o.stop(ctx.currentTime+.1);o.onended=()=>ctx.close();}catch{}}
function applyPrefs(){const actualTheme=state.prefs.theme==='auto'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):state.prefs.theme;document.body.classList.toggle('dark-ui',actualTheme==='dark');document.body.classList.toggle('light-ui',actualTheme==='light');document.documentElement.dataset.appearance=actualTheme;document.documentElement.style.setProperty('--gg-glass',String(state.prefs.glass??.48));document.documentElement.classList.toggle('reduce-motion-user',!!state.prefs.reducedMotion);$('dock').classList.toggle('dock-auto-hide',!!state.prefs.dockAutoHide);$('desktop').className='desktop wallpaper-'+(state.prefs.wallpaper||'aurora');$('desktop').style.setProperty('--photo-wallpaper',state.prefs.wallpaperImage?`url("${state.prefs.wallpaperImage}")`:'none');if(state.prefs.wallpaper==='photo'&&state.prefs.wallpaperDriveFileId&&state.driveToken){loadWallpaperFromDrive();}else if(state.prefs.wallpaper!=='photo')$('desktop').style.setProperty('--photo-wallpaper','none');if(state.prefs.wallpaperAsset&&window.ggWallpaper){try{window.ggWallpaper.set(state.prefs.wallpaperAsset);}catch{}}$('dock').style.zoom=String((state.prefs.dockSize||100)/100);if($('dock-size'))$('dock-size').value=state.prefs.dockSize||100;if($('control-glass'))$('control-glass').value=Math.round((state.prefs.glass??.48)*100);if($('control-drive')?.querySelector('small'))$('control-drive').querySelector('small').textContent=driveReady()?'Connecté':'Non connecté';$('theme-label').textContent=state.prefs.theme==='auto'?'Automatique':state.prefs.theme==='dark'?'Sombre':'Clair';$('sound-label').textContent=state.prefs.sounds?'Activés':'Désactivés';$('sound-toggle').classList.toggle('active',state.prefs.sounds);document.documentElement.style.setProperty('--gg-accent',state.prefs.accent||'#0a84ff');}
async function loadWallpaperFromDrive(){try{const item={id:'__wallpaper__',driveFileId:state.prefs.wallpaperDriveFileId};const blob=await driveBlob(item);if(state.wallpaperObjectUrl)URL.revokeObjectURL(state.wallpaperObjectUrl);state.wallpaperObjectUrl=URL.createObjectURL(blob);$('desktop').style.setProperty('--photo-wallpaper',`url(\"${state.wallpaperObjectUrl}\")`);}catch(e){console.warn('Fond Drive indisponible',e);}}
function showLogin(){ clearTimeout(window.__jacopoBootGuard);$('boot').classList.add('hidden');$('login-screen').classList.remove('hidden');$('desktop-shell').classList.add('hidden'); }
function showDesktop(){ clearTimeout(window.__jacopoBootGuard);$('boot').classList.add('hidden');$('login-screen').classList.add('hidden');$('desktop-shell').classList.remove('hidden');$('menu-avatar').src=state.user?.photoURL||''; }
function codeMessage(err){const code=err?.code||'';const map={'auth/unauthorized-domain':'Ce domaine GitHub Pages n’est pas autorisé dans Firebase Authentication.','auth/popup-closed-by-user':'La fenêtre de connexion a été fermée.','auth/popup-blocked':'Le navigateur a bloqué la fenêtre Google. Autorisez les fenêtres pop-up.','permission-denied':'Accès refusé par les règles de sécurité Firebase.','unavailable':'Firebase est temporairement indisponible. Vérifiez votre connexion.','failed-precondition':'Une configuration Firebase manque ou un index est nécessaire.'};return map[code]||err?.message||'Une erreur inattendue est survenue.';}

async function bootFirebase(){
  if(!firebaseConfigured){$('boot-status').textContent='Configuration Firebase à compléter';setTimeout(()=>{ $('boot').classList.add('hidden');showLogin();$('login-message').textContent='Complétez firebase-config.js puis rechargez cette page pour activer la connexion.';const retry=$('boot-retry');if(retry){retry.classList.remove('hidden');retry.textContent='Réessayer';$('login-screen').querySelector('.login-card')?.append(retry);}},500);return;}
  try{
    const [appMod,authMod,firestoreMod]=await Promise.all([
      import('https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js'),import('https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js'),import('https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js')
    ]);
    const app=appMod.getApps().length?appMod.getApp():appMod.initializeApp(firebaseConfig);state.auth=authMod.getAuth(app);state.db=firestoreMod.getFirestore(app);
    state.fb={...authMod,...firestoreMod};window.firebaseServerTimestamp=firestoreMod.serverTimestamp;
    $('boot-progress').style.width='100%';$('boot-status').textContent='Services prêts';
    authMod.onAuthStateChanged(state.auth,async user=>{if(user){state.user=user;await initializeWorkspace();}else{cleanupListeners();state.user=null;showLogin();}});
  }catch(err){console.error(err);$('boot-status').textContent='Erreur de configuration';setTimeout(()=>{ $('boot').classList.add('hidden');showLogin();$('login-message').textContent=codeMessage(err);$('login-screen').querySelector('.login-card')?.append($('boot-retry'));$('boot-retry')?.classList.remove('hidden'); },600);}
}
function cleanupListeners(){[state.unsubItems,state.unsubPrefs,state.unsubBookmarks].forEach(fn=>{try{fn?.();}catch{}});state.unsubItems=state.unsubPrefs=state.unsubBookmarks=null;state.items=[];state.bookmarks=[];state.ownerReady=false;state.driveToken=null;state.driveFolderId=null;state.driveQuota=null;state.driveAccountEmail=null;for(const url of state.driveObjects.values())URL.revokeObjectURL(url);state.driveObjects.clear();const audio=$('audio-player');if(audio){audio.pause();audio.removeAttribute('src');if(audio.dataset.objectUrl){URL.revokeObjectURL(audio.dataset.objectUrl);delete audio.dataset.objectUrl;}}if(state.wallpaperObjectUrl){URL.revokeObjectURL(state.wallpaperObjectUrl);state.wallpaperObjectUrl=null;}}
async function initializeWorkspace(){
  cleanupListeners();setSync('','Connexion à votre espace…');$('boot-status').textContent='Connexion à votre espace…';
  try{
    state.ownerReady=true;window.jacopoWallpaperStorageKey='jacopo-wallpaper-'+state.user.uid;window.ggWallpaper?.restore?.();await seedDefaults();listenWorkspace();applyPrefs();renderDesktopIcons();showDesktop();
    $('login-profile').classList.remove('hidden');$('login-avatar').src=state.user.photoURL||'';$('login-name').textContent=state.user.displayName||state.user.email;
    setSync('online','Synchronisé');notify('Bienvenue',`Bonjour ${state.user.displayName||'!'} Votre espace personnel est prêt.`);sound(660);
    initDriveIdentity();
  }catch(err){console.error(err);setSync('error','Erreur');$('boot').classList.add('hidden');showLogin();$('login-message').textContent=codeMessage(err);$('login-screen').querySelector('.login-card')?.append($('boot-retry'));$('boot-retry')?.classList.remove('hidden');}
}
async function seedDefaults(){
  const ref=state.fb.collection(state.db,'users',state.user.uid,'items');const snap=await state.fb.getDocs(ref);if(!snap.empty)return;
  const batch=state.fb.writeBatch(state.db),now=state.fb.serverTimestamp();
  const defaults=[{id:'folder-documents',type:'folder',name:'Documents',parentId:null},{id:'folder-images',type:'folder',name:'Images',parentId:null},{id:'folder-musique',type:'folder',name:'Musique',parentId:null},{id:'welcome-note',type:'note',name:'Bienvenue sur Jacopo OS',content:`Bienvenue dans votre espace personnel !

• Vos fichiers, notes et réglages se synchronisent entre vos ordinateurs.
• Utilisez l’Explorateur pour envoyer des fichiers.
• Le Centre de contrôle permet de personnaliser votre bureau.

Bon travail !`,parentId:'folder-documents'}];
  defaults.forEach(item=>batch.set(state.fb.doc(ref,item.id),{...item,createdAt:now,updatedAt:now,deleted:false}));
  try{await batch.commit();}catch(err){console.error(err);}
  const pref=state.fb.doc(state.db,'users',state.user.uid,'settings','preferences');const ps=await state.fb.getDoc(pref);if(!ps.exists())await state.fb.setDoc(pref,state.prefs);
}
function listenWorkspace(){
  const itemsRef=state.fb.collection(state.db,'users',state.user.uid,'items');state.unsubItems=state.fb.onSnapshot(itemsRef,snap=>{state.items=snap.docs.map(d=>({id:d.id,...d.data()}));renderDesktopIcons();refreshOpenWindows();setSync('online','Synchronisé');},err=>{console.error(err);setSync('error','Erreur de lecture');notify('Synchronisation',codeMessage(err));});
  const prefRef=state.fb.doc(state.db,'users',state.user.uid,'settings','preferences');state.unsubPrefs=state.fb.onSnapshot(prefRef,snap=>{if(snap.exists()){state.prefs={...state.prefs,...snap.data()};applyPrefs();renderDesktopIcons();}},err=>notify('Réglages',codeMessage(err)));
  const bmRef=state.fb.collection(state.db,'users',state.user.uid,'bookmarks');state.unsubBookmarks=state.fb.onSnapshot(bmRef,snap=>{state.bookmarks=snap.docs.map(d=>({id:d.id,...d.data()}));const browser=state.windows.get('browser');if(browser)renderBrowserFavorites(browser.el.querySelector('.window-content'));},err=>console.warn(err));
}
function itemsRef(){return state.fb.collection(state.db,'users',state.user.uid,'items');}
function activeItems(parentId=null,includeDeleted=false){return state.items.filter(x=>(includeDeleted?x.deleted===true:!x.deleted)&&(x.parentId??null)===parentId);}
async function addItem(data){if(!state.ownerReady)return;const ref=state.fb.doc(itemsRef());await state.fb.setDoc(ref,{...data,createdAt:state.fb.serverTimestamp(),updatedAt:state.fb.serverTimestamp(),deleted:false});return ref.id;}
async function updateItem(id,patch){const current=state.items.find(i=>i.id===id);if(current?.driveFileId&&typeof patch.name==='string'&&patch.name!==current.name){if(!driveReady())throw new Error('Reconnectez Google Drive avant de renommer ce fichier.');await driveApi(`files/${encodeURIComponent(current.driveFileId)}`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:patch.name})});}await state.fb.updateDoc(state.fb.doc(itemsRef(),id),{...patch,updatedAt:state.fb.serverTimestamp()});}
async function trashItem(id){const item=state.items.find(i=>i.id===id);if(item?.driveFileId){if(!driveReady()){notify('Google Drive','Reconnectez Drive avant de déplacer ce fichier dans la corbeille.');return;}try{await driveApi(`files/${encodeURIComponent(item.driveFileId)}`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({trashed:true})});}catch(e){notify('Corbeille Drive',e.message);return;}}await updateItem(id,{deleted:true,deletedAt:state.fb.serverTimestamp()});notify('Corbeille','Élément déplacé dans la corbeille Drive et dans Jacopo OS.');}
async function permanentlyDelete(item){if(item.driveFileId){if(!driveReady()){notify('Google Drive','Reconnectez Google Drive avant la suppression définitive.');return;}try{await driveApi(`files/${encodeURIComponent(item.driveFileId)}`,{method:'DELETE'});}catch(e){notify('Suppression Drive impossible',e.message);return;}}await state.fb.deleteDoc(state.fb.doc(itemsRef(),item.id));}
function renderDesktopIcons(){
  const el=$('desktop-icons');if(!el)return;
  const pinned=[['explorer','explorer'],['notes','notes'],['photos','photos'],['music','music'],['browser','browser'],['settings','settings']];
  const positions=state.prefs.desktopPositions||{};
  const apps=pinned.map(([id,label],index)=>({kind:'app',id,label,index,name:APP_NAMES[label]}));
  const files=activeItems().filter(i=>(i.type==='folder'||i.type==='file')&&i.parentId==null).slice(0,20).map((i,index)=>({kind:'item',id:i.id,item:i,index:index+apps.length,name:i.name}));
  el.innerHTML=[...apps,...files].map(entry=>{
    const key=entry.kind==='app'?`app:${entry.id}`:`item:${entry.id}`;
    const stored=entry.kind==='app'?positions[key]:entry.item.desktopPosition;
    const fallback={x:Math.floor(entry.index/6)*104,y:(entry.index%6)*104};
    const pos=stored&&Number.isFinite(stored.x)&&Number.isFinite(stored.y)?stored:fallback;
    const glyph=entry.kind==='app'?iconSvg(entry.id):ICONS[entry.item.type==='folder'?'folder':fileKind(entry.item)];
    const cls=entry.kind==='app'?({explorer:'folder-glyph',notes:'note-glyph',photos:'photo-glyph',music:'music-glyph',browser:'browser-glyph',settings:'settings-glyph'}[entry.id]):(entry.item.type==='folder'?'folder-glyph':'');
    return `<button class="desktop-icon" data-kind="${entry.kind}" data-id="${entry.id}" ${entry.kind==='item'?'draggable="true"':''} aria-label="${escapeHtml(entry.name)}" style="left:${pos.x}px;top:${pos.y}px"><span class="app-glyph ${cls}">${glyph}</span><span>${escapeHtml(entry.name)}</span></button>`;
  }).join('');
  bindDesktopIconInteractions(el);
}
function bindDesktopIconInteractions(el){
  el.querySelectorAll('.desktop-icon').forEach(button=>{
    button.addEventListener('pointerdown',e=>{
      if(e.button!==0)return;
      const rect=button.getBoundingClientRect();
      state.desktopDrag={button,pointerId:e.pointerId,startX:e.clientX,startY:e.clientY,left:parseFloat(button.style.left)||0,top:parseFloat(button.style.top)||0,moved:false};
      el.querySelectorAll('.desktop-icon.selected').forEach(x=>x.classList.remove('selected'));
      button.classList.add('selected');
      button.setPointerCapture?.(e.pointerId);
    });
    button.addEventListener('pointermove',e=>{
      const d=state.desktopDrag;if(!d||d.button!==button||d.pointerId!==e.pointerId)return;
      const dx=e.clientX-d.startX,dy=e.clientY-d.startY;
      if(!d.moved&&Math.hypot(dx,dy)<5)return;
      d.moved=true;button.classList.add('dragging');
      button.style.left=Math.max(0,Math.min(el.clientWidth-button.offsetWidth,d.left+dx))+'px';
      button.style.top=Math.max(0,Math.min(el.clientHeight-button.offsetHeight,d.top+dy))+'px';
    });
    const finish=async e=>{
      const d=state.desktopDrag;if(!d||d.button!==button||d.pointerId!==e.pointerId)return;
      state.desktopDrag=null;button.classList.remove('dragging');
      if(d.moved){state.desktopSuppressClick=true;setTimeout(()=>state.desktopSuppressClick=false,250);const pos={x:Math.round(parseFloat(button.style.left)||0),y:Math.round(parseFloat(button.style.top)||0)};
        try{if(button.dataset.kind==='app'){await savePrefs({desktopPositions:{...(state.prefs.desktopPositions||{}),[`app:${button.dataset.id}`]:pos}});}else await updateItem(button.dataset.id,{desktopPosition:pos});notify('Bureau','Position synchronisée.');}catch(err){notify('Position non enregistrée',codeMessage(err));}
      }
    };
    button.addEventListener('pointerup',finish);button.addEventListener('pointercancel',finish);
    button.addEventListener('click',e=>{if(state.desktopSuppressClick){e.preventDefault();e.stopPropagation();return;} });
    button.addEventListener('dblclick',e=>{if(state.desktopSuppressClick){e.preventDefault();return;}if(button.dataset.kind==='app')openApp(button.dataset.id);else openItem(button.dataset.id);});
    button.addEventListener('contextmenu',e=>{e.preventDefault();e.stopPropagation();if(button.dataset.kind==='item')showItemContext(e.clientX,e.clientY,button.dataset.id);else showContext(e.clientX,e.clientY,[['Ouvrir',()=>openApp(button.dataset.id)],['Réinitialiser la position',async()=>{const p={...(state.prefs.desktopPositions||{})};delete p[`app:${button.dataset.id}`];await savePrefs({desktopPositions:p});renderDesktopIcons();}]]);});
  });
}
function openApp(app,extra={}){if(!APP_NAMES[app])return;const existing=state.windows.get(app);if(existing){existing.el.classList.remove('minimized');existing.el.style.display='flex';requestAnimationFrame(()=>existing.el.classList.add('window-ready'));focusWindow(existing.el);if(extra.itemId)existing.refresh?.(extra);return;}const id='window-'+app,el=document.createElement('section');el.className='os-window gg-window';el.id=id;el.dataset.app=app;el.dataset.ggDragPersist='jacopo-window-'+app;el.style.left=`${Math.max(25,Math.min(window.innerWidth-750,110+state.windows.size*28))}px`;el.style.top=`${Math.max(52,Math.min(window.innerHeight-560,65+state.windows.size*22))}px`;el.style.zIndex=++state.z;el.innerHTML=`<div class="window-titlebar gg-toolbar"><div class="traffic"><button class="close" aria-label="Fermer" title="Fermer"><span></span></button><button class="min" aria-label="Réduire" title="Réduire"><span></span></button><button class="max" aria-label="Agrandir" title="Agrandir"><span></span></button></div><div class="window-title"><span class="window-app-mark">${iconSvg(app)}</span>${WINDOW_TITLES[app]||APP_NAMES[app]}</div><span class="window-toolbar-spacer"></span><button class="window-tool-search" data-window-search aria-label="Rechercher" title="Rechercher">⌕</button></div><div class="window-content" id="content-${app}"></div><div class="window-resize" aria-hidden="true"></div>`;$('window-layer').append(el);const win={el,app,refresh:null};state.windows.set(app,win);el.querySelector('.close').onclick=()=>closeWindow(app);el.querySelector('.min').onclick=()=>minimizeWindow(app);el.querySelector('.max').onclick=()=>toggleWindowZoom(el);el.querySelector('.window-titlebar').addEventListener('dblclick',e=>{if(!e.target.closest('.traffic,button'))toggleWindowZoom(el);});el.querySelector('[data-window-search]').onclick=()=>{const f=el.querySelector('input[type=search],input[placeholder*="Rechercher"],#browser-address');if(f)f.focus();else openSearch();};el.addEventListener('pointerdown',()=>focusWindow(el));if(window.ggWindowDrag){window.ggWindowDrag(el);el.addEventListener('pointerup',()=>saveWindowGeometry(app,el));}else makeDraggable(el,el.querySelector('.window-titlebar'));makeResizable(el,el.querySelector('.window-resize'));renderApp(app,extra);focusWindow(el);updateDock();$('dock').querySelector(`[data-app="${app}"]`)?.classList.add('dock-launching');setTimeout(()=>$('dock').querySelector(`[data-app="${app}"]`)?.classList.remove('dock-launching'),620);sound('open');requestAnimationFrame(()=>el.classList.add('window-ready'));restoreWindowGeometry(app,el);}
function focusWindow(el){state.windows.forEach(w=>w.el.classList.toggle('is-active',w.el===el));el.style.zIndex=++state.z;$('active-app-name').textContent=APP_NAMES[el.dataset.app]||'Bureau';}
function closeWindow(app){const win=state.windows.get(app);if(!win)return;win.el.classList.add('window-closing');setTimeout(()=>{win.el.remove();state.windows.delete(app);updateDock();const top=activeWindow();if(top)focusWindow(top.el);else $('active-app-name').textContent='Bureau';},150);}
function makeDraggable(el,handle){let start=null,raf=0,last=null;handle.addEventListener('pointerdown',e=>{if(e.button!==0||e.target.closest('.traffic,button,input')||el.classList.contains('maximized'))return;start={x:e.clientX,y:e.clientY,left:el.offsetLeft,top:el.offsetTop,id:e.pointerId};handle.setPointerCapture(e.pointerId);});handle.addEventListener('pointermove',e=>{if(!start||e.pointerId!==start.id)return;last={x:Math.max(0,Math.min(innerWidth-120,start.left+e.clientX-start.x)),y:Math.max(38,Math.min(innerHeight-80,start.top+e.clientY-start.y))};if(!raf)raf=requestAnimationFrame(()=>{raf=0;if(last){el.style.left=last.x+'px';el.style.top=last.y+'px';}});});const end=e=>{if(!start||e.pointerId!==start.id)return;start=null;if(raf){cancelAnimationFrame(raf);raf=0;}if(last){el.style.left=last.x+'px';el.style.top=last.y+'px';}saveWindowGeometry(el.dataset.app,el);};handle.addEventListener('pointerup',end);handle.addEventListener('pointercancel',end);handle.addEventListener('dblclick',e=>{if(!e.target.closest('.traffic,button'))toggleWindowZoom(el);});}
function makeResizable(el,handle){const edges=['n','s','e','w','ne','nw','se','sw'];edges.forEach(edge=>{const grip=document.createElement('i');grip.className='resize-grip resize-'+edge;grip.dataset.edge=edge;el.append(grip);grip.addEventListener('pointerdown',e=>{if(e.button!==0||el.classList.contains('maximized'))return;e.preventDefault();e.stopPropagation();const r=el.getBoundingClientRect();const s={x:e.clientX,y:e.clientY,left:r.left,top:r.top,w:r.width,h:r.height,edge,id:e.pointerId};grip.setPointerCapture(e.pointerId);const move=ev=>{if(ev.pointerId!==s.id)return;const dx=ev.clientX-s.x,dy=ev.clientY-s.y;let left=s.left,top=s.top,w=s.w,h=s.h;if(edge.includes('e'))w=Math.max(360,s.w+dx);if(edge.includes('s'))h=Math.max(260,s.h+dy);if(edge.includes('w')){w=Math.max(360,s.w-dx);left=s.left+s.w-w;}if(edge.includes('n')){h=Math.max(260,s.h-dy);top=s.top+s.h-h;}el.style.left=Math.max(0,left)+'px';el.style.top=Math.max(36,top)+'px';el.style.width=Math.min(w,innerWidth-Math.max(0,left))+'px';el.style.height=Math.min(h,innerHeight-Math.max(36,top))+'px';};const end=ev=>{if(ev.pointerId!==s.id)return;grip.removeEventListener('pointermove',move);grip.removeEventListener('pointerup',end);grip.removeEventListener('pointercancel',end);saveWindowGeometry(el.dataset.app,el);};grip.addEventListener('pointermove',move);grip.addEventListener('pointerup',end);grip.addEventListener('pointercancel',end);});});handle.style.display='none';}
function renderApp(app,extra={}){const target=$('content-'+app);if(!target)return;const win=state.windows.get(app);if(app==='explorer')renderExplorer(target,extra);if(app==='notes')renderNotes(target,extra);if(app==='photos')renderPhotos(target);if(app==='music')renderMusic(target);if(app==='browser')renderBrowser(target);if(app==='settings')renderSettings(target);if(app==='trash')renderTrash(target);if(win)win.refresh=(args)=>renderApp(app,args||{});}
function refreshOpenWindows(){for(const [app,win] of state.windows){if(app==='notes'){refreshNoteList(win.el.querySelector('.note-sidebar'));continue;}if(app==='browser')continue;renderApp(app);}}
function fileKind(item){const n=(item.name||'').toLowerCase();if(item.mime?.startsWith('image/')||/\.(png|jpe?g|gif|webp|svg|avif)$/.test(n))return'image';if(item.mime?.startsWith('audio/')||/\.(mp3|wav|ogg|m4a|aac|flac)$/.test(n))return'audio';if(item.mime?.startsWith('text/')||/\.(txt|md|csv|json)$/.test(n))return'text';return'other';}
function renderExplorer(target,opts={}){
  const previous=state.explorerOptions||{};
  state.explorerOptions={...previous,...opts};
  const view=state.explorerOptions,parent=view.parentId??null,current=parent?state.items.find(i=>i.id===parent):null;
  let children=activeItems(parent).filter(i=>['folder','file'].includes(i.type));
  const q=(view.query||'').trim().toLocaleLowerCase('fr');if(q)children=children.filter(i=>`${i.name} ${i.mime||''}`.toLocaleLowerCase('fr').includes(q));
  const sorters={name:(a,b)=>a.name.localeCompare(b.name,'fr',{sensitivity:'base'}),date:(a,b)=>dateValue(b.updatedAt||b.createdAt)-dateValue(a.updatedAt||a.createdAt),type:(a,b)=>fileKind(a).localeCompare(fileKind(b))||a.name.localeCompare(b.name,'fr')};
  children.sort((a,b)=>{if(a.type!==b.type)return a.type==='folder'?-1:1;return (sorters[view.sort]||sorters.name)(a,b);});
  const crumbs=[];let cursor=current;while(cursor){crumbs.unshift(cursor);cursor=cursor.parentId?state.items.find(i=>i.id===cursor.parentId):null;}
  target.innerHTML=`<div class="app-toolbar explorer-toolbar"><button class="tool-button" data-action="back" title="Retour">←</button><button class="tool-button" data-action="up" title="Dossier parent">↑</button><div class="explorer-breadcrumb"><button data-root>Mon espace</button>${crumbs.map(c=>`<span>›</span><button data-crumb="${c.id}">${escapeHtml(c.name)}</button>`).join('')}</div><span style="flex:1"></span><input class="tool-input explorer-search" id="explorer-search" placeholder="Rechercher…" value="${escapeHtml(view.query||'')}"><select id="explorer-sort" class="tool-input" aria-label="Trier par"><option value="name" ${view.sort==='name'?'selected':''}>Nom</option><option value="date" ${view.sort==='date'?'selected':''}>Date</option><option value="type" ${view.sort==='type'?'selected':''}>Type</option></select><button class="tool-button ${view.view==='grid'?'active':''}" data-view="grid" title="Affichage grille">▦</button><button class="tool-button ${view.view==='list'?'active':''}" data-view="list" title="Affichage liste">☷</button><button class="tool-button" data-action="new-folder">＋ Dossier</button><button class="tool-button" data-action="new-file">＋ Texte</button><button class="tool-button" data-action="upload">↑ Importer</button><button class="tool-button" data-action="trash">♲</button></div><div class="explorer-count muted tiny">${children.length} élément(s)</div><div class="file-grid ${view.view==='list'?'file-list':''}" id="file-grid">${children.length?children.map(i=>`<button class="file-card" data-id="${i.id}" draggable="true"><span class="file-icon">${i.type==='folder'?ICONS.folder:ICONS[fileKind(i)]}</span><span class="file-name">${escapeHtml(i.name)}</span><small>${escapeHtml(i.type==='folder'?'Dossier':fileKind(i))} · ${formatDate(i.updatedAt||i.createdAt)}</small></button>`).join(''):`<div class="empty-state" style="grid-column:1/-1"><div class="empty-icon">${iconSvg("folder")}</div><h3>${q?'Aucun résultat':'Ce dossier est vide'}</h3><p>${q?'Essayez un autre terme de recherche.':'Créez un dossier, un fichier texte ou importez vos fichiers depuis votre ordinateur.'}</p><button class="tool-button" data-action="upload">Importer des fichiers</button></div>`}</div>`;
  const finderShell=document.createElement('div');finderShell.className='finder-layout';const finderSide=document.createElement('aside');finderSide.className='finder-sidebar gg-glass';finderSide.innerHTML=`<div class="finder-section">Favoris</div><button data-place="recent">Récents</button><button data-place="root">Mon espace</button><div class="finder-section">Emplacements</div><button data-place="documents">Documents</button><button data-place="images">Images</button><button data-place="music">Musique</button><button data-place="trash">Corbeille</button><div class="finder-section">Cloud</div><button data-place="drive">Google Drive</button>`;const finderMain=document.createElement('div');finderMain.className='finder-main';while(target.firstChild)finderMain.append(target.firstChild);finderShell.append(finderSide,finderMain);target.append(finderShell);finderSide.querySelectorAll('[data-place]').forEach(b=>b.onclick=()=>{const place=b.dataset.place;if(place==='trash'){openApp('trash');return;}if(place==='drive'){window.open('https://drive.google.com/drive/my-drive','_blank','noopener');return;}const folderId=place==='documents'?'folder-documents':place==='images'?'folder-images':place==='music'?'folder-musique':null;renderExplorer(target,{parentId:folderId,query:'',sort:place==='recent'?'date':state.explorerOptions.sort});});
  target.querySelector('[data-action=back]').onclick=()=>renderExplorer(target,{parentId:null});target.querySelector('[data-action=up]').onclick=()=>renderExplorer(target,{parentId:current?.parentId??null});
  target.querySelector('[data-root]').onclick=()=>renderExplorer(target,{parentId:null});target.querySelectorAll('[data-crumb]').forEach(b=>b.onclick=()=>renderExplorer(target,{parentId:b.dataset.crumb}));
  target.querySelector('[data-action=new-folder]').onclick=async()=>{const name=prompt('Nom du dossier :');if(name?.trim())try{await addItem({type:'folder',name:name.trim(),parentId:parent});}catch(e){notify('Création impossible',codeMessage(e));}};
  target.querySelector('[data-action=new-file]').onclick=async()=>{const name=prompt('Nom du fichier texte :','Nouveau document.txt');if(name?.trim()){const id=await addItem({type:'file',name:name.trim(),mime:'text/plain',content:'',parentId:parent});openApp('notes',{itemId:id});}};
  target.querySelectorAll('[data-action=upload]').forEach(b=>b.onclick=()=>chooseFiles(parent));target.querySelector('[data-action=trash]').onclick=()=>openApp('trash');
  target.querySelector('#explorer-search').oninput=e=>{state.explorerOptions.query=e.target.value;const cursor=e.target.selectionStart;renderExplorer(target);const input=target.querySelector('#explorer-search');input.focus();input.setSelectionRange(cursor,cursor);};
  target.querySelector('#explorer-sort').onchange=e=>renderExplorer(target,{sort:e.target.value});target.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>renderExplorer(target,{view:b.dataset.view}));
  target.querySelectorAll('.file-card[data-id]').forEach(b=>{b.onclick=()=>{target.querySelectorAll('.file-card.selected').forEach(x=>x.classList.remove('selected'));b.classList.add('selected');state.selectedFile=b.dataset.id;};b.ondblclick=()=>{const item=state.items.find(i=>i.id===b.dataset.id);if(item?.type==='folder')renderExplorer(target,{parentId:item.id,query:''});else openItem(item?.id);};b.oncontextmenu=e=>{e.preventDefault();showItemContext(e.clientX,e.clientY,b.dataset.id);};});
}
function dateValue(value){if(!value)return 0;if(typeof value.toDate==='function')return value.toDate().getTime();if(value.seconds)return value.seconds*1000;return new Date(value).getTime()||0;}
function formatDate(value){const n=dateValue(value);return n?new Date(n).toLocaleDateString('fr-FR'):'—';}
function openItem(id){const item=state.items.find(i=>i.id===id);if(!item)return;if(item.type==='folder'){openApp('explorer',{parentId:id});return;}const kind=fileKind(item);if(item.type==='note'||kind==='text')openApp('notes',{itemId:id});else if(kind==='image')openApp('photos',{itemId:id});else if(kind==='audio')openApp('music',{itemId:id});else if(item.driveFileId)downloadItem(item);else notify('Fichier', 'Aucun aperçu disponible pour ce type de fichier.');}
function isDescendantFolder(candidateId,parentId){let node=state.items.find(i=>i.id===candidateId);while(node?.parentId){if(node.parentId===parentId)return true;node=state.items.find(i=>i.id===node.parentId);}return false;}
function showItemContext(x,y,id){const item=state.items.find(i=>i.id===id);if(!item)return;showContext(x,y,[['Ouvrir',()=>openItem(id)],['Ouvrir avec…',()=>{const choices=[['jacopo-text','Jacopo Texte'],['jacopo-sheet','Jacopo Tableur'],['jacopo-slides','Jacopo Présentation'],['jacopo-pdf','Jacopo PDF']];const choice=prompt('Ouvrir avec :'+String.fromCharCode(10)+choices.map((x,i)=>`${i+1}. ${x[1]}`).join(String.fromCharCode(10)));const selected=choices[Number(choice)-1];if(selected){if(!v6IsInstalled(selected[0])){state.v6PendingFile={itemId:id,app:selected[0]};openApp('shop',{detail:selected[0]});}else openApp(selected[0],{itemId:id});}}],['Renommer',async()=>{const name=prompt('Nouveau nom :',item.name);if(name?.trim())await updateItem(id,{name:name.trim()});}],['Déplacer dans un dossier…',async()=>{const folders=state.items.filter(f=>!f.deleted&&f.type==='folder'&&f.id!==id&&!isDescendantFolder(f.id,id));const list=folders.map((f,i)=>`${i+1}. ${f.name}`).join(String.fromCharCode(10));const answer=prompt(`Choisissez le numéro du dossier destination (0 = Mon espace) :${String.fromCharCode(10)}${list}`, '0');if(answer===null)return;const index=Number(answer);if(index===0)await updateItem(id,{parentId:null});else if(Number.isInteger(index)&&folders[index-1])await updateItem(id,{parentId:folders[index-1].id});else notify('Déplacement','Choix de dossier invalide.');}],['Déplacer sur le bureau',()=>updateItem(id,{parentId:null})],['Télécharger',()=>downloadItem(item)],['Mettre à la corbeille',()=>trashItem(id)]]);}
function showContext(x,y,actions){const menu=$('context-menu');menu.innerHTML=actions.map((a,i)=>`<button data-index="${i}">${escapeHtml(a[0])}</button>`).join('');menu.style.left=Math.min(x,window.innerWidth-205)+'px';menu.style.top=Math.min(y,window.innerHeight-220)+'px';menu.classList.remove('hidden');menu.querySelectorAll('button').forEach(b=>b.onclick=()=>{menu.classList.add('hidden');actions[Number(b.dataset.index)][1]();});}
function driveReady(){return !!state.driveToken;}
function driveHeaders(extra={}){if(!state.driveToken)throw new Error('Connectez Google Drive dans Réglages > Synchronisation.');return {'Authorization':`Bearer ${state.driveToken}`,...extra};}
async function driveApi(path,options={}){const response=await fetch(`https://www.googleapis.com/drive/v3/${path}`,{...options,headers:driveHeaders(options.headers||{})});if(!response.ok){let detail='';try{detail=(await response.json()).error?.message||'';}catch{}if(response.status===401){state.driveToken=null;throw new Error('Le jeton Google Drive a expiré. Reconnectez Google Drive.');}throw new Error(detail||`Google Drive a répondu ${response.status}.`);}return response.status===204?null:response.json();}
async function ensureDriveFolder(){if(state.driveFolderId)return state.driveFolderId;const q=encodeURIComponent("name='Jacopo OS Portal' and mimeType='application/vnd.google-apps.folder' and trashed=false");const found=await driveApi(`files?q=${q}&fields=files(id,name,mimeType)&pageSize=100`);if(found.files?.length){state.driveFolderId=found.files[0].id;return state.driveFolderId;}const created=await driveApi('files?fields=id,name',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:'Jacopo OS Portal',mimeType:'application/vnd.google-apps.folder'})});state.driveFolderId=created.id;return created.id;}
function connectDrive(){if(!window.google?.accounts?.oauth2){notify('Google Drive','Le service de connexion Google n’est pas encore chargé. Réessayez dans quelques secondes.');return;}if(!state.driveTokenClient){state.driveTokenClient=google.accounts.oauth2.initTokenClient({client_id:GOOGLE_DRIVE_CLIENT_ID,scope:'https://www.googleapis.com/auth/drive.file',include_granted_scopes:true,callback:async response=>{if(response.error||!response.access_token){notify('Connexion Drive',response.error_description||'Autorisation refusée.');return;}state.driveToken=response.access_token;try{const about=await driveApi('about?fields=user(emailAddress),storageQuota(limit,usage,usageInDrive,usageInDriveTrash)');state.driveAccountEmail=about.user?.emailAddress||null;if(state.driveAccountEmail&&state.user.email&&state.driveAccountEmail.toLowerCase()!==state.user.email.toLowerCase()){state.driveToken=null;notify('Compte différent',`Drive est connecté à ${state.driveAccountEmail}, mais Jacopo OS à ${state.user.email}. Aucun fichier n’a été mélangé.`);return;}state.driveQuota=about.storageQuota||null;await ensureDriveFolder();applyPrefs();notify('Google Drive connecté',`Dossier personnel prêt${state.driveAccountEmail?' pour '+state.driveAccountEmail:''}.`);refreshSettingsIfOpen();}catch(e){state.driveToken=null;notify('Google Drive',e.message||'Connexion Drive impossible.');}}});}state.driveTokenClient.requestAccessToken({prompt:state.driveToken?'':'select_account'});}
function driveXhrUpload(url,{method='POST',headers={},body,label='Fichier'}){return new Promise((resolve,reject)=>{const xhr=new XMLHttpRequest(),toast=document.createElement('div');toast.className='notification';toast.innerHTML=`<b>Envoi Google Drive</b><span>${escapeHtml(label)} — préparation…</span><progress max="100" value="0" style="width:100%;margin-top:7px"></progress><button type="button" class="tool-button" style="margin-top:7px">Annuler</button>`;$('notification-area').append(toast);const status=toast.querySelector('span'),progress=toast.querySelector('progress');let settled=false;const finish=()=>{if(settled)return;settled=true;toast.remove();};toast.querySelector('button').onclick=()=>xhr.abort();xhr.upload.onprogress=e=>{if(e.lengthComputable){const percent=Math.round(e.loaded/e.total*100);progress.value=percent;status.textContent=`${label} — ${percent} %`;}};xhr.onload=()=>{finish();if(xhr.status>=200&&xhr.status<300){try{resolve(xhr.responseText?JSON.parse(xhr.responseText):null);}catch{resolve(null);}}else{let message=`Échec du transfert (${xhr.status}).`;try{message=JSON.parse(xhr.responseText).error?.message||message;}catch{}reject(new Error(message));}};xhr.onerror=()=>{finish();reject(new Error('Erreur réseau pendant le transfert Google Drive.'));};xhr.onabort=()=>{finish();reject(new DOMException('Transfert annulé.','AbortError'));};xhr.open(method,url,true);for(const [k,v] of Object.entries(headers))xhr.setRequestHeader(k,v);xhr.send(body);});}
function initDriveIdentity(){/* Jeton demandé séparément, à la demande de l’utilisateur. */}
function refreshSettingsIfOpen(){const w=state.windows.get('settings');if(w)renderSettings(w.el.querySelector('.window-content'));}
async function driveBlob(item){if(!item.driveFileId)throw new Error('Ce fichier ne possède pas de référence Google Drive.');const response=await fetch(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(item.driveFileId)}?alt=media`,{headers:driveHeaders()});if(!response.ok)throw new Error(response.status===401?'Reconnectez Google Drive.':'Impossible de lire ce fichier dans Drive.');return response.blob();}
function setDriveObjectUrl(key,blob){const old=state.driveObjects.get(key);if(old)URL.revokeObjectURL(old);const url=URL.createObjectURL(blob);state.driveObjects.set(key,url);return url;}
function revokeDriveObjectUrl(key){const old=state.driveObjects.get(key);if(old)URL.revokeObjectURL(old);state.driveObjects.delete(key);}
function clearDriveObjectUrls(prefix){for(const key of [...state.driveObjects.keys()])if(key.startsWith(prefix))revokeDriveObjectUrl(key);}

async function chooseFiles(parentId=null){if(!driveReady()){notify('Google Drive non connecté','Ouvrez Réglages > Synchronisation et cliquez sur Connecter Google Drive. Vos notes restent disponibles.');return;}const picker=$('file-picker');picker.value='';picker.onchange=async()=>{for(const file of [...picker.files]){let createdDriveId=null;try{const folderId=await ensureDriveFolder();const metadata={name:file.name,parents:[folderId],description:'Fichier personnel Jacopo OS Portal'};const boundary='-------jacopo'+crypto.randomUUID().replace(/-/g,''),crlf=String.fromCharCode(13,10);const body=new Blob([`--${boundary}${crlf}Content-Type: application/json; charset=UTF-8${crlf}${crlf}${JSON.stringify(metadata)}${crlf}--${boundary}${crlf}Content-Type: ${file.type||'application/octet-stream'}${crlf}${crlf}`,file,`${crlf}--${boundary}--`]);let result;if(file.size<=5*1024*1024){result=await driveXhrUpload('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,mimeType,size,modifiedTime',{method:'POST',headers:driveHeaders({'Content-Type':`multipart/related; boundary=${boundary}`}),body,label:file.name});}else{const init=await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&fields=id,name,mimeType,size,modifiedTime',{method:'POST',headers:driveHeaders({'Content-Type':'application/json; charset=UTF-8','X-Upload-Content-Type':file.type||'application/octet-stream','X-Upload-Content-Length':String(file.size)}),body:JSON.stringify(metadata)});if(!init.ok)throw new Error(`Initialisation de l’envoi impossible (${init.status}).`);const uploadUrl=init.headers.get('Location');if(!uploadUrl)throw new Error('URL de transfert Drive absente.');result=await driveXhrUpload(uploadUrl,{method:'PUT',headers:{'Content-Type':file.type||'application/octet-stream'},body:file,label:file.name});}createdDriveId=result.id;let content;if((file.type.startsWith('text/')||/\.(txt|md|csv|json)$/i.test(file.name))&&file.size<=700000)content=await file.text();const createdItemId=await addItem({type:'file',name:file.name,mime:file.type||'',size:file.size,driveFileId:result.id,driveParentId:folderId,driveModifiedTime:result.modifiedTime||null,...(content!==undefined?{content}:{}),parentId});(state.v6ImportedFiles||(state.v6ImportedFiles=[])).push(createdItemId);notify('Import terminé',`${file.name} a été ajouté à votre Google Drive.`);}catch(err){if(createdDriveId){try{await driveApi(`files/${createdDriveId}`,{method:'DELETE'});}catch{}}console.error(err);notify('Échec de l’import',`${file.name} : ${err.message||codeMessage(err)}`);}}picker.value='';};picker.click();}
async function downloadItem(item){try{if(item.content!==undefined){const blob=new Blob([item.content],{type:item.mime||'text/plain'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=item.name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}else{const blob=await driveBlob(item);const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=item.name;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);}}catch(e){notify('Téléchargement impossible',e.message);}}

function renderNotes(target,opts={}){const notes=state.items.filter(i=>!i.deleted&&(i.type==='note'||(i.type==='file'&&fileKind(i)==='text')));let selected=opts.itemId||state.activeNote||notes[0]?.id||null;if(selected&&!notes.some(n=>n.id===selected))selected=notes[0]?.id||null;state.activeNote=selected;const note=notes.find(n=>n.id===selected);target.innerHTML=`<div class="note-layout"><aside class="notes-nav"><div class="notes-nav-title">Bibliothèque</div><button data-note-scope="all">Toutes les notes</button><button data-note-scope="trash">Supprimées</button></aside><aside class="note-sidebar"><div class="note-sidebar-head">Mes notes <button class="tool-button" id="note-new">＋</button></div><div id="note-list">${notes.map(n=>`<div class="note-entry ${n.id===selected?'active':''}" data-id="${n.id}"><b>${escapeHtml(n.name||'Sans titre')}</b><small>${escapeHtml((n.content||'').slice(0,55)||'Nouvelle note')}</small></div>`).join('')}</div></aside><section class="note-editor">${note?`<input id="note-title" class="note-title" value="${escapeHtml(note.name||'Sans titre')}"><textarea id="note-text" class="note-text" placeholder="Commencez à écrire…">${escapeHtml(note.content||'')}</textarea><div class="note-status"><span id="note-save-status">Synchronisé</span><span id="note-count">0 mot · 0 caractère</span></div>`:`<div class="empty-state"><div class="empty-icon">${iconSvg("notes")}</div><h3>Aucune note sélectionnée</h3><p>Créez votre première note avec le bouton +.</p></div>`}</section></div>`;
  target.querySelector('[data-note-scope=all]').onclick=()=>renderNotes(target);target.querySelector('[data-note-scope=trash]').onclick=()=>openApp('trash');target.querySelector('#note-new').onclick=async()=>{const id=await addItem({type:'note',name:'Nouvelle note',content:'',parentId:null});state.activeNote=id;renderNotes(target,{itemId:id});};target.querySelectorAll('.note-entry').forEach(b=>b.onclick=()=>{state.activeNote=b.dataset.id;renderNotes(target,{itemId:b.dataset.id});});if(note){const title=target.querySelector('#note-title'),text=target.querySelector('#note-text');const updateCount=()=>{const v=text.value;$('note-count').textContent=`${v.trim()?v.trim().split(/\s+/).length:0} mot${v.trim().split(/\s+/).length>1?'s':''} · ${v.length} caractères`;};updateCount();const save=()=>{if(state.noteRemoteUpdate)return;$('note-save-status').textContent='Enregistrement…';clearTimeout(state.noteSaveTimer);state.noteSaveTimer=setTimeout(async()=>{try{await updateItem(note.id,{name:title.value||'Sans titre',content:text.value});$('note-save-status').textContent='Synchronisé';refreshNoteList(target.querySelector('.note-sidebar'));}catch(e){$('note-save-status').textContent='Erreur de sauvegarde';notify('Note non enregistrée',codeMessage(e));}},450);};title.oninput=save;text.oninput=()=>{updateCount();save();};}}
function refreshNoteList(sidebar){if(!sidebar)return;const active=state.activeNote;sidebar.querySelector('#note-list').innerHTML=state.items.filter(i=>!i.deleted&&(i.type==='note'||(i.type==='file'&&fileKind(i)==='text'))).map(n=>`<div class="note-entry ${n.id===active?'active':''}" data-id="${n.id}"><b>${escapeHtml(n.name||'Sans titre')}</b><small>${escapeHtml((n.content||'').slice(0,55)||'Nouvelle note')}</small></div>`).join('');sidebar.querySelectorAll('.note-entry').forEach(b=>b.onclick=()=>{state.activeNote=b.dataset.id;renderApp('notes',{itemId:b.dataset.id});});}
function renderPhotos(target,opts={}){const photos=state.items.filter(i=>!i.deleted&&i.type==='file'&&fileKind(i)==='image');clearDriveObjectUrls('photo:');target.innerHTML=`<div class="app-toolbar"><b class="small">Photothèque</b><span class="muted tiny">${photos.length} image(s)</span><span style="flex:1"></span><button class="tool-button" id="photo-upload">↑ Importer des photos</button></div>${photos.length?`<div class="photo-grid">${photos.map(p=>`<button class="photo-thumb" data-id="${p.id}"><img data-photo-id="${p.id}" alt="${escapeHtml(p.name)}" loading="lazy"><span>${escapeHtml(p.name)}</span></button>`).join('')}</div>`:`<div class="empty-state"><div class="empty-icon">${iconSvg("photos")}</div><h3>Votre galerie commence ici</h3><p>Importez des photos depuis votre ordinateur. Elles seront disponibles sur vos autres appareils.</p><button class="tool-button" id="photo-empty-upload">Importer des photos</button></div>`}`;const photoShell=document.createElement('div');photoShell.className='photos-layout';const photoSide=document.createElement('aside');photoSide.className='photos-sidebar gg-glass';photoSide.innerHTML='<div class="finder-section">Photothèque</div><button class="active" data-photo-scope="all">Toutes les photos</button><div class="finder-section">Albums</div><button data-photo-scope="all">Toutes les photos</button>';const photoMain=document.createElement('div');photoMain.className='photos-main';while(target.firstChild)photoMain.append(target.firstChild);photoShell.append(photoSide,photoMain);target.append(photoShell);photoSide.querySelectorAll('[data-photo-scope]').forEach(b=>b.onclick=()=>{photoSide.querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b));});target.querySelector('#photo-upload')?.addEventListener('click',()=>chooseFiles(null));target.querySelector('#photo-empty-upload')?.addEventListener('click',()=>chooseFiles(null));target.querySelectorAll('.photo-thumb').forEach(b=>b.onclick=()=>showPhotoViewer(target,photos,b.dataset.id));photos.forEach(async p=>{try{const blob=await driveBlob(p);const img=target.querySelector(`[data-photo-id=\"${p.id}\"]`);if(img)img.src=setDriveObjectUrl(`photo:${p.id}`,blob);}catch(e){}});if(opts.itemId){const p=photos.find(x=>x.id===opts.itemId);if(p)showPhotoViewer(target,photos,p.id);}}
async function showPhotoViewer(target,photos,id){const index=photos.findIndex(p=>p.id===id),p=photos[index];if(!p?.driveFileId){notify('Photos','Connectez Google Drive pour afficher cette photo.');return;}const viewer=document.createElement('div');viewer.className='photo-viewer';viewer.innerHTML=`<button class="tool-button" id="photo-close">Fermer ✕</button><button class="tool-button" id="photo-prev" style="left:12px;right:auto">‹</button><img alt="${escapeHtml(p.name)}"><button class="tool-button" id="photo-next" style="right:12px">›</button><div style="position:absolute;bottom:10px;color:white;font-size:11px">${escapeHtml(p.name)} · ${index+1}/${photos.length}</div><div style="position:absolute;top:12px;left:12px;display:flex;gap:6px"><button class="tool-button" id="photo-wallpaper">Fond d’écran</button><button class="tool-button" id="photo-download">Télécharger</button><button class="tool-button" id="photo-delete">Supprimer</button></div>`;target.append(viewer);try{const blob=await driveBlob(p);viewer.querySelector('img').src=setDriveObjectUrl(`viewer:${p.id}`,blob);viewer.querySelector('#photo-wallpaper').onclick=()=>{savePrefs({wallpaper:'photo',wallpaperDriveFileId:p.driveFileId,wallpaperImage:null,wallpaperAsset:{type:'default'}});viewer.remove();notify('Fond d’écran','Votre photo Google Drive est maintenant le fond du bureau.');};}catch(e){notify('Photos',e.message);}viewer.querySelector('#photo-close').onclick=()=>{revokeDriveObjectUrl(`viewer:${p.id}`);viewer.remove();};viewer.querySelector('#photo-download').onclick=()=>downloadItem(p);viewer.querySelector('#photo-delete').onclick=async()=>{if(confirm(`Mettre « ${p.name} » à la corbeille ?`)){await trashItem(p.id);revokeDriveObjectUrl(`viewer:${p.id}`);viewer.remove();}};viewer.querySelector('#photo-prev').onclick=()=>{revokeDriveObjectUrl(`viewer:${p.id}`);viewer.remove();showPhotoViewer(target,photos,photos[(index-1+photos.length)%photos.length].id);};viewer.querySelector('#photo-next').onclick=()=>{revokeDriveObjectUrl(`viewer:${p.id}`);viewer.remove();showPhotoViewer(target,photos,photos[(index+1)%photos.length].id);};viewer.querySelector('img').ondblclick=e=>e.target.classList.toggle('zoomed');viewer.querySelector('img').onclick=e=>{e.target.style.transform=e.target.style.transform?'':'scale(1.5)';};}

function renderMusic(target){const tracks=state.items.filter(i=>!i.deleted&&i.type==='file'&&fileKind(i)==='audio');state.musicQueue=tracks;target.innerHTML=`<div class="music-layout"><aside class="music-sidebar"><div class="album-art" aria-hidden="true"></div><div style="text-align:center"><b id="music-title" style="font:700 13px -apple-system, BlinkMacSystemFont, "SF Pro Text", Inter, "Segoe UI", sans-serif">Aucune lecture</b><p id="music-artist" class="muted tiny">Choisissez un morceau</p></div><div class="player-controls"><button id="music-shuffle" title="Aléatoire">⤨</button><button id="music-prev" title="Précédent">◀</button><button id="music-play" title="Lecture">▶</button><button id="music-next" title="Suivant">▶|</button><button id="music-repeat" title="Répéter">↻</button></div><div class="progress-row"><span id="music-current">0:00</span><input id="music-progress" type="range" min="0" max="100" value="0"><span id="music-duration">0:00</span></div><div class="progress-row" style="margin-top:12px">Volume <input id="music-volume" type="range" min="0" max="1" step=".01" value=".8"></div><button class="tool-button" id="music-upload" style="width:100%;margin-top:18px">＋ Importer</button></aside><div class="track-list">${tracks.length?tracks.map((t,i)=>`<div class="track-row ${i===state.musicIndex?'active':''}" data-index="${i}"><span style="font-size:20px">♫</span><div style="min-width:0"><b>${escapeHtml(t.name)}</b><small>${t.size?formatBytes(t.size):'Fichier audio'}</small></div><button class="tool-button" data-track-delete="${t.id}" title="Mettre à la corbeille">♲</button></div>`).join(''):`<div class="empty-state"><div class="empty-icon">${iconSvg("music")}</div><h3>Votre bibliothèque est vide</h3><p>Ajoutez des fichiers audio pour écouter votre musique ici.</p><button class="tool-button" id="music-empty-upload">Importer de la musique</button></div>`}</div></div>`;
  const audio=$('audio-player');target.querySelector('#music-upload').onclick=()=>chooseFiles(null);target.querySelector('#music-empty-upload')?.addEventListener('click',()=>chooseFiles(null));target.querySelectorAll('.track-row').forEach(b=>b.onclick=e=>{if(e.target.closest('[data-track-delete]'))return;playTrack(Number(b.dataset.index));});target.querySelectorAll('[data-track-delete]').forEach(b=>b.onclick=async e=>{e.stopPropagation();await trashItem(b.dataset.trackDelete);});target.querySelector('#music-play').onclick=()=>{if(!audio.src&&tracks.length)playTrack(0);else if(audio.paused)audio.play().catch(e=>notify('Lecture impossible',codeMessage(e)));else audio.pause();};target.querySelector('#music-prev').onclick=()=>playTrack((state.musicIndex-1+tracks.length)%tracks.length);target.querySelector('#music-next').onclick=()=>nextTrack();target.querySelector('#music-shuffle').onclick=()=>{state.shuffle=!state.shuffle;target.querySelector('#music-shuffle').style.color=state.shuffle?'#596fd1':'';};target.querySelector('#music-repeat').onclick=()=>{state.repeat=!state.repeat;audio.loop=state.repeat;target.querySelector('#music-repeat').style.color=state.repeat?'#596fd1':'';};target.querySelector('#music-volume').oninput=e=>audio.volume=Number(e.target.value);target.querySelector('#music-progress').oninput=e=>{if(audio.duration)audio.currentTime=audio.duration*Number(e.target.value)/100;};
}
async function playTrack(index){const tracks=state.musicQueue;if(!tracks.length)return;state.musicIndex=index;const track=tracks[index];const audio=$('audio-player');try{const blob=await driveBlob(track);if(audio.dataset.objectUrl)URL.revokeObjectURL(audio.dataset.objectUrl);audio.dataset.objectUrl=URL.createObjectURL(blob);audio.src=audio.dataset.objectUrl;await audio.play();const w=state.windows.get('music');if(w)renderMusic(w.el.querySelector('.window-content'));}catch(e){notify('Lecture impossible',e.message||'Connectez Google Drive.');}}
function nextTrack(){const n=state.musicQueue.length;if(!n)return;playTrack(state.shuffle?Math.floor(Math.random()*n):(state.musicIndex+1)%n);}
function formatTime(s){if(!Number.isFinite(s))return'0:00';return`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;}function formatBytes(n){if(!n)return'';const u=['o','Ko','Mo','Go'];let i=0;while(n>=1024&&i<u.length-1){n/=1024;i++;}return`${n.toFixed(i?1:0)} ${u[i]}`;}
$('audio-player').addEventListener('timeupdate',()=>{const a=$('audio-player'),w=state.windows.get('music');if(!w)return;const c=w.el.querySelector('#music-current'),d=w.el.querySelector('#music-duration'),p=w.el.querySelector('#music-progress');if(c)c.textContent=formatTime(a.currentTime);if(d)d.textContent=formatTime(a.duration);if(p)p.value=a.duration?a.currentTime/a.duration*100:0;});$('audio-player').addEventListener('ended',()=>{if(!state.repeat)nextTrack();});$('audio-player').addEventListener('play',()=>{const b=state.windows.get('music')?.el.querySelector('#music-play');if(b)b.textContent='Ⅱ';});$('audio-player').addEventListener('pause',()=>{const b=state.windows.get('music')?.el.querySelector('#music-play');if(b)b.textContent='▶';});

function newBrowserTab(url=''){
  const tab={id:`tab-${crypto.randomUUID()}`,url,title:browserTitle(url),history:[url],index:0};state.browserTabs.push(tab);state.activeBrowserTab=tab.id;return tab;
}
function browserTitle(url){try{return new URL(url).hostname.replace(/^www\./,'')||'Nouvel onglet';}catch{return 'Nouvel onglet';}}
function currentBrowserTab(){return state.browserTabs.find(t=>t.id===state.activeBrowserTab)||state.browserTabs[0]||newBrowserTab();}
function renderBrowserFavorites(target){
  if(!target)return;const bar=target.querySelector('#browser-favorites');if(!bar)return;
  bar.innerHTML=state.bookmarks.length?state.bookmarks.map(b=>`<button class="browser-favorite" data-favorite="${b.id}" title="${escapeHtml(b.url)}">☆ ${escapeHtml(b.title||browserTitle(b.url))}</button>`).join(''):'<span class="muted tiny">Aucun favori enregistré</span>';
  bar.querySelectorAll('[data-favorite]').forEach(b=>b.onclick=()=>{const fav=state.bookmarks.find(x=>x.id===b.dataset.favorite);if(fav){const t=currentBrowserTab();t.history=t.history.slice(0,t.index+1);t.history.push(fav.url);t.index=t.history.length-1;t.url=fav.url;t.title=browserTitle(fav.url);const address=target.querySelector('#browser-address');if(address)address.value=t.url;const frame=target.querySelector('.browser-frame');if(frame)frame.src=t.url;const active=target.querySelector(`[data-tab="${t.id}"] .browser-tab-select`);if(active)active.textContent=t.title;const back=target.querySelector('#browser-back'),forward=target.querySelector('#browser-forward');if(back)back.disabled=t.index<=0;if(forward)forward.disabled=t.index>=t.history.length-1;}});
}
function renderBrowser(target){
  if(!state.browserTabs.length)newBrowserTab(state.browserUrl||'');
  target.innerHTML=`<div class="browser-tabs" id="browser-tabs"></div><div class="browser-top"><button class="tool-button" id="browser-back" title="Retour">←</button><button class="tool-button" id="browser-forward" title="Avance">→</button><button class="tool-button" id="browser-reload" title="Recharger">↻</button><button class="tool-button" id="browser-home" title="Accueil">⌂</button><input id="browser-address" class="browser-address" aria-label="Adresse ou recherche"><button class="tool-button" id="browser-go">Aller</button><button class="tool-button" id="browser-fav" title="Ajouter aux favoris">☆</button><button class="tool-button" id="browser-external" title="Ouvrir dans le navigateur">↗</button><button class="tool-button" id="browser-new-tab" title="Nouvel onglet">＋</button></div><div class="browser-favorites" id="browser-favorites"></div><div class="browser-stage" id="browser-stage"></div>`;
  const redraw=()=>{const tab=currentBrowserTab();state.browserUrl=tab.url;renderBrowserFavorites(target);target.querySelector('#browser-tabs').innerHTML=state.browserTabs.map(t=>`<div class="browser-tab ${t.id===tab.id?'active':''}" data-tab="${t.id}"><button class="browser-tab-select" title="${escapeHtml(t.url)}">${escapeHtml(t.title)}</button><button class="browser-tab-close" data-close-tab="${t.id}" aria-label="Fermer ${escapeHtml(t.title)}">×</button></div>`).join('');target.querySelectorAll('[data-tab]').forEach(b=>b.querySelector('.browser-tab-select').onclick=()=>{state.activeBrowserTab=b.dataset.tab;redraw();});target.querySelectorAll('[data-close-tab]').forEach(b=>b.onclick=e=>{e.stopPropagation();const id=b.dataset.closeTab;state.browserTabs=state.browserTabs.filter(t=>t.id!==id);if(!state.browserTabs.length)newBrowserTab();else if(state.activeBrowserTab===id)state.activeBrowserTab=state.browserTabs[Math.max(0,state.browserTabs.length-1)].id;redraw();});target.querySelector('#browser-address').value=tab.url;const stage=target.querySelector('#browser-stage');stage.innerHTML=`<iframe class="browser-frame" title="Page web" referrerpolicy="strict-origin-when-cross-origin" sandbox="allow-forms allow-scripts allow-popups allow-popups-to-escape-sandbox" src="${escapeHtml(tab.url)}"></iframe><div class="browser-external-hint"><span>Si ce site refuse l’intégration, ouvrez-le dans le navigateur externe.</span><button class="tool-button" id="browser-open-external">Ouvrir dans le navigateur ↗</button></div>`;stage.querySelector('#browser-open-external').onclick=()=>window.open(tab.url,'_blank','noopener');const frame=stage.querySelector('.browser-frame');frame.addEventListener('load',()=>{try{const pageTitle=frame.contentDocument?.title;if(pageTitle){tab.title=pageTitle.slice(0,60);const titleButton=target.querySelector(`[data-tab=\"${tab.id}\"] .browser-tab-select`);if(titleButton)titleButton.textContent=tab.title;}}catch{/* Le titre cross-origin reste le nom de domaine. */}});target.querySelector('#browser-back').disabled=tab.index<=0;target.querySelector('#browser-forward').disabled=tab.index>=tab.history.length-1;};
  const navigate=()=>{const tab=currentBrowserTab(),url=normalizeUrl(target.querySelector('#browser-address').value);tab.history=tab.history.slice(0,tab.index+1);tab.history.push(url);tab.index=tab.history.length-1;tab.url=url;tab.title=browserTitle(url);redraw();};
  target.querySelector('#browser-go').onclick=navigate;target.querySelector('#browser-address').onkeydown=e=>{if(e.key==='Enter')navigate();};target.querySelector('#browser-home').onclick=()=>{target.querySelector('#browser-address').value='';navigate();};target.querySelector('#browser-reload').onclick=()=>{const f=target.querySelector('.browser-frame');if(f)f.src=currentBrowserTab().url;};target.querySelector('#browser-back').onclick=()=>{const t=currentBrowserTab();if(t.index>0){t.index--;t.url=t.history[t.index];t.title=browserTitle(t.url);redraw();}};target.querySelector('#browser-forward').onclick=()=>{const t=currentBrowserTab();if(t.index<t.history.length-1){t.index++;t.url=t.history[t.index];t.title=browserTitle(t.url);redraw();}};target.querySelector('#browser-external').onclick=()=>window.open(currentBrowserTab().url,'_blank','noopener');target.querySelector('#browser-fav').onclick=()=>addBookmark(currentBrowserTab());target.querySelector('#browser-new-tab').onclick=()=>{newBrowserTab();redraw();};redraw();
}
function normalizeUrl(v){let value=v.trim();if(!value)return'https://www.google.com';if(/^https?:\/\//i.test(value))return value;if(/^[a-z][a-z0-9+.-]*:/i.test(value))return'https://www.google.com/search?q='+encodeURIComponent(value);if(value.includes('.')&&!value.includes(' '))return'https://'+value;return'https://www.google.com/search?q='+encodeURIComponent(value);}
async function addBookmark(tab=currentBrowserTab()){try{const u=tab.url;const id=btoa(unescape(encodeURIComponent(u))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=/g,'').slice(0,100);await state.fb.setDoc(state.fb.doc(state.db,'users',state.user.uid,'bookmarks',id),{url:u,title:tab.title||browserTitle(u),createdAt:state.fb.serverTimestamp()});notify('Favori ajouté',tab.title||browserTitle(u));}catch(e){notify('Favori',codeMessage(e));}}

function renderSettings(target){const user=state.user;target.innerHTML=`<div class="settings-layout"><nav class="settings-nav">${[['general','Général'],['profile','Compte'],['appearance','Apparence'],['desktop','Bureau et Dock'],['wallpaper','Fond d’écran'],['sync','Synchronisation et Drive'],['data','Données'],['about','À propos']].map(([id,label])=>`<button data-tab="${id}" class="${state.settingsTab===id?'active':''}">${label}</button>`).join('')}</nav><section class="settings-content" id="settings-content"></section></div>`;target.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{state.settingsTab=b.dataset.tab;renderSettings(target);});renderSettingsTab(target.querySelector('#settings-content'));}
function renderSettingsTab(el){const tab=state.settingsTab;const user=state.user;if(tab==='profile'){el.innerHTML=`<h2>Compte Google</h2><div class="profile-row"><img src="${escapeHtml(user.photoURL||'')}" alt=""><div><b>${escapeHtml(user.displayName||'Utilisateur')}</b><small>${escapeHtml(user.email||'')}</small></div></div><p class="muted small">Votre espace est isolé de celui des autres comptes Google.</p><button class="tool-button" id="logout">Se déconnecter</button>`;el.querySelector('#logout').onclick=logout;return;}if(tab==='appearance'){el.innerHTML=`<h2>Apparence</h2>${settingSelect('Thème','theme',[['auto','Automatique'],['light','Clair'],['dark','Sombre']])}${settingSelect('Fond d’écran','wallpaper',[['golden-gate','Golden Gate'],['golden-bay','Baie de San Francisco'],['yosemite','Yosemite'],['big-sur','Big Sur'],['fog','Brume'],['aurora','Aurore'],['dusk','Crépuscule'],['ocean','Océan'],['graphite','Graphite']])}<div class="setting-row"><span>Taille du Dock</span><input id="settings-dock" type="range" min="70" max="120" value="${state.prefs.dockSize}"></div><div class="setting-row"><span>Sons d’interface</span><input id="settings-sound" type="checkbox" ${state.prefs.sounds?'checked':''}></div><div class="setting-row"><span>Transparence Liquid Glass</span><input id="settings-glass" type="range" min="0" max="100" value="${Math.round((state.prefs.glass??.48)*100)}"></div><div class="setting-row"><span>Animations réduites</span><input id="settings-motion" type="checkbox" ${state.prefs.reducedMotion?'checked':''}></div><div class="setting-row"><span>Masquer automatiquement le Dock</span><input id="settings-autohide" type="checkbox" ${state.prefs.dockAutoHide?'checked':''}></div><div class="setting-row"><span>Couleur d’accent</span><input id="settings-accent" type="color" value="${state.prefs.accent||'#0a84ff'}"></div>`;el.querySelector('#settings-dock').oninput=e=>savePrefs({dockSize:Number(e.target.value)});el.querySelector('#settings-sound').onchange=e=>savePrefs({sounds:e.target.checked});el.querySelector('#setting-theme').onchange=e=>savePrefs({theme:e.target.value});el.querySelector('#setting-wallpaper').onchange=e=>savePrefs({wallpaper:e.target.value,wallpaperAsset:{type:'default'},wallpaperDriveFileId:null,wallpaperImage:null});el.querySelector('#settings-glass').oninput=e=>savePrefs({glass:Number(e.target.value)/100});el.querySelector('#settings-motion').onchange=e=>savePrefs({reducedMotion:e.target.checked});el.querySelector('#settings-autohide').onchange=e=>savePrefs({dockAutoHide:e.target.checked});el.querySelector('#settings-accent').oninput=e=>savePrefs({accent:e.target.value});return;}if(tab==='desktop'){el.innerHTML=`<h2>Bureau et Dock</h2><div class="setting-row"><span>Taille du Dock</span><input id="settings-dock" type="range" min="70" max="120" value="${state.prefs.dockSize||100}"></div><div class="setting-row"><span>Masquer automatiquement le Dock</span><input id="settings-autohide" type="checkbox" ${state.prefs.dockAutoHide?'checked':''}></div><div class="setting-row"><span>Réinitialiser les positions du bureau</span><button class="tool-button" id="reset-desktop">Réinitialiser</button></div><p class="muted small">Les positions des icônes et les dimensions des fenêtres sont synchronisées dans vos préférences Firestore.</p>`;el.querySelector('#settings-dock').oninput=e=>savePrefs({dockSize:Number(e.target.value)});el.querySelector('#settings-autohide').onchange=e=>savePrefs({dockAutoHide:e.target.checked});el.querySelector('#reset-desktop').onclick=async()=>{if(confirm('Réinitialiser les positions des icônes et fenêtres ?')){for(const item of state.items.filter(i=>i.desktopPosition))await updateItem(item.id,{desktopPosition:null});await savePrefs({desktopPositions:{},windowGeometry:{}});notify('Bureau','Les positions ont été réinitialisées.');}};return;}if(tab==='wallpaper'){el.innerHTML=`<h2>Fond d’écran</h2><p class="muted small">Choisissez un fond intégré ou une photo personnelle déjà importée dans Drive.</p><div class="wallpaper-settings-grid"><button data-wallpaper="golden-gate"><img src="../assets/wallpapers/thumbs/golden-gate-sunset.jpg" alt=""><span>Golden Gate</span></button><button data-wallpaper="golden-bay"><img src="../assets/wallpapers/thumbs/golden-gate-bay.jpg" alt=""><span>Baie</span></button><button data-wallpaper="yosemite"><img src="../assets/wallpapers/thumbs/yosemite-valley.jpg" alt=""><span>Yosemite</span></button><button data-wallpaper="big-sur"><img src="../assets/wallpapers/thumbs/big-sur-mcway-falls.jpg" alt=""><span>Big Sur</span></button><button data-wallpaper="fog"><img src="../assets/wallpapers/thumbs/big-sur-fog.jpg" alt=""><span>Brume</span></button></div><button class="tool-button" id="wallpaper-custom">Plus d’options…</button>`;el.querySelectorAll('[data-wallpaper]').forEach(b=>b.onclick=()=>savePrefs({wallpaper:b.dataset.wallpaper,wallpaperAsset:{type:'default'},wallpaperDriveFileId:null,wallpaperImage:null}));el.querySelector('#wallpaper-custom').onclick=()=>window.ggWallpaper?.open(el.querySelector('#wallpaper-custom'));return;}if(tab==='sync'){el.innerHTML=`<h2>Synchronisation</h2><div class="setting-row"><span>État Firestore<small>Vos notes, réglages et métadonnées sont synchronisés.</small></span><b>${state.ownerReady?'Connecté':'Non connecté'}</b></div><div class="setting-row"><span>Google Drive<small>${state.driveAccountEmail?escapeHtml(state.driveAccountEmail):'Stockage personnel de vos fichiers'}</small></span><b>${driveReady()?'Connecté':'Non connecté'}</b></div><button class="tool-button primary-button" id="drive-connect">${driveReady()?'Reconnecter Google Drive':'Connecter Google Drive'}</button><div class="setting-row"><span>Quota Drive utilisé</span><b>${state.driveQuota?.usage?formatBytes(Number(state.driveQuota.usage)):'Indisponible'}</b></div><div class="setting-row"><span>Quota Drive restant</span><b>${state.driveQuota?.limit&&state.driveQuota?.usage?formatBytes(Number(state.driveQuota.limit)-Number(state.driveQuota.usage)):'Indisponible'}</b></div><button class="tool-button" id="sync-reload">Recharger les données</button><p class="muted small">Le compte Drive doit correspondre à ${escapeHtml(user.email||'votre compte OS')}. Les jetons restent uniquement en mémoire.</p>`;el.querySelector('#drive-connect').onclick=connectDrive;el.querySelector('#sync-reload').onclick=()=>{cleanupListeners();listenWorkspace();notify('Synchronisation','Écouteurs Firestore réactivés.');};return;}if(tab==='data'){el.innerHTML=`<h2>Données personnelles</h2><p class="muted small">Exportez les métadonnées, notes et réglages au format JSON. Les fichiers binaires ne sont pas inclus.</p><button class="tool-button" id="export-json">Exporter mes données</button><div class="setting-row"><span>Réinitialiser les réglages<small>Les fichiers et notes ne seront pas supprimés.</small></span><button class="tool-button" id="reset-prefs">Réinitialiser</button></div>`;el.querySelector('#export-json').onclick=exportData;el.querySelector('#reset-prefs').onclick=async()=>{if(confirm('Réinitialiser les réglages sans supprimer les fichiers ?'))await savePrefs({theme:'dark',wallpaper:'golden-gate',dockSize:100,sounds:true,reducedMotion:false,accent:'#8d9cff'});};return;}if(tab==='about'){el.innerHTML=`<h2>À propos de Jacopo OS Portal</h2><p>Version 20.0 · macOS 27 Golden Gate</p><p class="muted small">Un bureau web personnel, multi-appareil et multi-utilisateur, propulsé par Firebase et Google Drive.</p><p><a href="privacy.html" target="_blank" rel="noopener">Politique de confidentialité</a></p>`;return;}el.innerHTML=`<h2>Général</h2><div class="setting-row"><span>Jacopo OS Portal<small>Votre bureau personnel synchronisé</small></span><b>Version 20.0</b></div><div class="setting-row"><span>Session Google</span><b>Active</b></div><div class="setting-row"><span>Éléments enregistrés</span><b>${state.items.filter(i=>!i.deleted).length}</b></div><p class="muted small">Chaque compte Google possède son propre espace Firestore, isolé par UID.</p>`;}
function settingSelect(label,key,options){return `<div class="setting-row"><span>${label}</span><select id="setting-${key}" class="tool-input">${options.map(([v,l])=>`<option value="${v}" ${state.prefs[key]===v?'selected':''}>${l}</option>`).join('')}</select></div>`;}
async function savePrefs(patch){state.prefs={...state.prefs,...patch};applyPrefs();renderDesktopIcons();try{await state.fb.setDoc(state.fb.doc(state.db,'users',state.user.uid,'settings','preferences'),state.prefs,{merge:true});return true;}catch(e){notify('Réglages non enregistrés',codeMessage(e));return false;}}
async function exportData(){const data={exportedAt:new Date().toISOString(),user:{email:state.user.email,displayName:state.user.displayName},preferences:state.prefs,items:state.items,bookmarks:state.bookmarks};const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='jacopo-os-export.json';a.click();URL.revokeObjectURL(url);}
function renderTrash(target){const deleted=state.items.filter(i=>i.deleted);target.innerHTML=`<div class="app-toolbar"><b>Corbeille</b><span class="muted tiny">${deleted.length} élément(s)</span><span style="flex:1"></span><button class="tool-button" id="trash-empty">Vider la corbeille</button></div>${deleted.length?`<div class="file-grid">${deleted.map(i=>`<div class="file-card"><span class="file-icon">${ICONS[i.type==='folder'?'folder':fileKind(i)]||ICONS.other}</span><span>${escapeHtml(i.name)}</span><button class="tool-button" data-restore="${i.id}">Restaurer</button><button class="tool-button" data-delete="${i.id}">Supprimer</button></div>`).join('')}</div>`:`<div class="empty-state"><div class="empty-icon"><span class="system-glyph trash-glyph" aria-hidden="true"></span></div><h3>La corbeille est vide</h3><p>Les éléments supprimés apparaîtront ici avant leur suppression définitive.</p></div>`}`;target.querySelector('#trash-empty').onclick=async()=>{if(confirm('Supprimer définitivement tous les éléments de la corbeille ?'))for(const i of deleted)await permanentlyDelete(i);};target.querySelectorAll('[data-restore]').forEach(b=>b.onclick=async()=>{const item=deleted.find(i=>i.id===b.dataset.restore);if(item?.driveFileId){if(!driveReady()){notify('Google Drive','Reconnectez Drive pour restaurer ce fichier.');return;}try{await driveApi(`files/${encodeURIComponent(item.driveFileId)}`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({trashed:false})});}catch(e){notify('Restauration Drive',e.message);return;}}await updateItem(b.dataset.restore,{deleted:false,deletedAt:null});});target.querySelectorAll('[data-delete]').forEach(b=>b.onclick=()=>{const i=deleted.find(x=>x.id===b.dataset.delete);if(i&&confirm(`Supprimer définitivement « ${i.name} » ?`))permanentlyDelete(i);});}
async function logout(){try{cleanupListeners();await state.fb.signOut(state.auth);showLogin();}catch(e){notify('Déconnexion',codeMessage(e));}}

function openSearch(){ $('search-panel').classList.remove('hidden');$('control-panel').classList.add('hidden');$('global-search').focus();}
function searchGlobal(q){const el=$('search-results');if(!q.trim()){el.innerHTML='<p class="muted small">Commencez à écrire pour rechercher.</p>';return;}const term=q.toLowerCase();const apps=Object.entries(APP_NAMES).filter(([id,name])=>id!=='trash'&&name.toLowerCase().includes(term)).map(([id,name])=>({label:name,sub:'Application',action:()=>openApp(id)}));const files=state.items.filter(i=>!i.deleted&&`${i.name} ${i.content||''}`.toLowerCase().includes(term)).slice(0,10).map(i=>({label:i.name,sub:i.type==='note'?'Note':'Fichier',action:()=>openItem(i.id)}));const favorites=state.bookmarks.filter(b=>`${b.title||''} ${b.url||''}`.toLowerCase().includes(term)).slice(0,6).map(b=>({label:b.title||browserTitle(b.url),sub:'Favori',action:()=>{newBrowserTab(b.url);const bw=state.windows.get('browser');if(bw)renderBrowser(bw.el.querySelector('.window-content'));else openApp('browser');}}));const results=[...apps,...files,...favorites];el.innerHTML=results.length?results.map((r,i)=>`<button data-result="${i}"><span>⌕</span><span>${escapeHtml(r.label)}<small>${escapeHtml(r.sub)}</small></span></button>`).join(''):'<p class="muted small">Aucun résultat.</p>';el.querySelectorAll('[data-result]').forEach(b=>b.onclick=()=>{results[Number(b.dataset.result)].action();$('search-panel').classList.add('hidden');});}
function showDesktopContext(e){showContext(e.clientX,e.clientY,[['Nouveau dossier',async()=>{const name=prompt('Nom du dossier :');if(name?.trim())await addItem({type:'folder',name:name.trim(),parentId:null});}],['Nouveau fichier texte',async()=>{const name=prompt('Nom du fichier :','Nouveau document.txt');if(name?.trim()){const id=await addItem({type:'note',name:name.trim(),content:'',parentId:null});openApp('notes',{itemId:id});}}],['Changer le fond d’écran',()=>{if(window.ggWallpaper)window.ggWallpaper.open(null,{x:e.clientX,y:e.clientY});else $('control-panel').classList.remove('hidden');}],['Actualiser le bureau',()=>renderDesktopIcons()]]);}

function bindEvents(){
  $('google-login').onclick=async()=>{if(!state.auth){notify('Configuration requise','Remplissez firebase-config.js pour activer Google.');return;}try{const provider=new state.fb.GoogleAuthProvider();await state.fb.signInWithPopup(state.auth,provider);}catch(e){notify('Connexion impossible',codeMessage(e));}};
  $('menu-home').onclick=()=>showDesktopContext({clientX:15,clientY:40});document.querySelectorAll('.menu-item').forEach(b=>b.onclick=()=>{const name=b.dataset.menu;if(name==='fichier')showContext(90,38,[['Nouvelle note',()=>openApp('notes')],['Nouvelle fenêtre Explorateur',()=>openApp('explorer')],['Importer des fichiers',()=>chooseFiles(null)]]);else if(name==='edition')showContext(155,38,[['Rechercher',openSearch],['Centre de contrôle',()=>$('control-panel').classList.remove('hidden')]]);else showContext(220,38,[...Array.from(state.windows.keys()).map(id=>[APP_NAMES[id],()=>{const w=state.windows.get(id);if(w){w.el.style.display='flex';w.el.classList.remove('minimized');focusWindow(w.el);}}]),['Tout fermer',()=>[...state.windows.keys()].forEach(closeWindow)]]);});$('dock').querySelectorAll('[data-app]').forEach(b=>b.onclick=()=>{const w=state.windows.get(b.dataset.app);if(w&&w.el.style.display!=='none')minimizeWindow(b.dataset.app);else openApp(b.dataset.app);});$('dock-trash').onclick=()=>openApp('trash');
  $('desktop').addEventListener('contextmenu',e=>{if(e.target.id==='desktop'||e.target.id==='desktop-icons'||e.target.closest('.desktop-icon')===null){e.preventDefault();showDesktopContext(e);}});$('desktop').addEventListener('click',e=>{if(!e.target.closest('#context-menu'))$('context-menu').classList.add('hidden');});
  $('search-open').onclick=openSearch;$('global-search').oninput=e=>searchGlobal(e.target.value);$('control-open').onclick=()=>{$('control-panel').classList.toggle('hidden');$('search-panel').classList.add('hidden');};document.querySelectorAll('[data-close-panel]').forEach(b=>b.onclick=()=>$(b.dataset.closePanel).classList.add('hidden'));
  $('theme-toggle').onclick=()=>savePrefs({theme:state.prefs.theme==='dark'?'light':'dark'});$('sound-toggle').onclick=()=>savePrefs({sounds:!state.prefs.sounds});$('dock-size').oninput=e=>savePrefs({dockSize:Number(e.target.value)});$('control-glass').oninput=e=>savePrefs({glass:Number(e.target.value)/100});$('control-drive').onclick=()=>{state.settingsTab='sync';const w=state.windows.get('settings');if(w)renderSettings(w.el.querySelector('.window-content'));else openApp('settings');};document.querySelectorAll('[data-wallpaper]').forEach(b=>b.onclick=()=>savePrefs({wallpaper:b.dataset.wallpaper,wallpaperAsset:{type:'default'},wallpaperDriveFileId:null,wallpaperImage:null}));$('account-menu').onclick=()=>openApp('settings');
  document.addEventListener('keydown',e=>{const mod=e.ctrlKey||e.metaKey;if(mod&&e.key.toLowerCase()==='k'){e.preventDefault();openSearch();}if(mod&&e.key.toLowerCase()==='n'){e.preventDefault();openApp('notes');}if(mod&&e.key.toLowerCase()==='w'){const top=[...state.windows.values()].sort((a,b)=>Number(b.el.style.zIndex)-Number(a.el.style.zIndex))[0];if(top){e.preventDefault();closeWindow(top.app);}}if(e.key==='Escape'){$('search-panel').classList.add('hidden');$('control-panel').classList.add('hidden');$('context-menu').classList.add('hidden');}});
  window.addEventListener('beforeunload',()=>{cleanupListeners();});
}

bindEvents();updateClock();setInterval(updateClock,1000);
$('boot-retry')?.addEventListener('click',()=>{ $('boot-retry').classList.add('hidden');$('boot').classList.remove('hidden');$('login-screen').classList.add('hidden');$('boot-status').textContent='Nouvelle tentative de connexion…';$('boot-progress').style.width='12%';if(state.user)initializeWorkspace();else location.reload();});
window.__jacopoBootGuard=setTimeout(()=>{if(!$('boot').classList.contains('hidden')){$('boot').classList.add('hidden');showLogin();$('login-message').textContent='Le démarrage prend plus de temps que prévu. Vérifiez votre connexion puis réessayez.';const retry=$('boot-retry');if(retry){retry.classList.remove('hidden');retry.textContent='Réessayer';$('login-screen').querySelector('.login-card').append(retry);}}},14000);
let progress=0;const bootTimer=setInterval(()=>{progress=Math.min(88,progress+Math.random()*18);$('boot-progress').style.width=progress+'%';if(progress>=88)clearInterval(bootTimer);},130);clearInterval(bootTimer);clearTimeout(window.__jacopoBootGuard);


/* ───────────────── Jacopo OS Portal 7.0 — Golden Gate interaction layer ───────────────── */
function saveWindowGeometry(app,el){if(!state.user||!state.fb)return;const wins={...(state.prefs.windowGeometry||{}),[app]:{left:Math.round(el.offsetLeft),top:Math.round(el.offsetTop),width:Math.round(el.offsetWidth),height:Math.round(el.offsetHeight)}};savePrefs({windowGeometry:wins});}
function restoreWindowGeometry(app,el){const g=state.prefs.windowGeometry?.[app];if(!g)return;const w=Math.min(g.width||el.offsetWidth,innerWidth-24),h=Math.min(g.height||el.offsetHeight,innerHeight-70);el.style.width=w+'px';el.style.height=h+'px';el.style.left=Math.max(8,Math.min(innerWidth-w-8,g.left||80))+'px';el.style.top=Math.max(38,Math.min(innerHeight-h-70,g.top||70))+'px';}
function toggleWindowZoom(el){if(!el.dataset.restoreRect){el.dataset.restoreRect=JSON.stringify({left:el.style.left,top:el.style.top,width:el.style.width,height:el.style.height});el.classList.add('maximized');el.style.left='18px';el.style.top='42px';el.style.width='calc(100vw - 36px)';el.style.height='calc(100vh - 128px)';}else{try{const r=JSON.parse(el.dataset.restoreRect);Object.assign(el.style,{left:r.left,top:r.top,width:r.width,height:r.height});}catch{}delete el.dataset.restoreRect;el.classList.remove('maximized');}saveWindowGeometry(el.dataset.app,el);}
function closeTransientUI(){['menubar-menu','search-panel','control-panel','mission-control','launchpad','context-menu'].forEach(id=>$(id)?.classList.add('hidden'));document.querySelectorAll('.menu-item[aria-expanded="true"]').forEach(b=>b.setAttribute('aria-expanded','false'));}
function activeWindow(){return [...state.windows.values()].filter(w=>w.el.style.display!=='none').sort((a,b)=>Number(b.el.style.zIndex)-Number(a.el.style.zIndex))[0]||null;}
const MENU_DEFS=[
 {label:'Jacopo OS',items:[['À propos de Jacopo OS','',()=>openApp('settings')],['Réglages…','⌘,',()=>openApp('settings')],'-',['Se déconnecter','⇧⌘Q',()=>logout()]]},
 {label:'Fichier',items:[['Nouvelle note','⌘N',()=>openApp('notes')],['Nouvelle fenêtre Explorateur','⇧⌘N',()=>openApp('explorer')],['Importer des fichiers…','⌘I',()=>chooseFiles(null)],'-',['Fermer la fenêtre','⌘W',()=>{const w=activeWindow();if(w)closeWindow(w.app);}]]},
 {label:'Édition',items:[['Rechercher…','⌘F',()=>focusAppSearch()],['Tout sélectionner','⌘A',()=>document.activeElement?.select?.()]]},
 {label:'Format',items:[['Texte en gras','⌘B',()=>{if(document.activeElement?.isContentEditable)document.execCommand('bold');else notify('Format','Le formatage riche n’est pas disponible dans les champs texte simples.');}],['Texte en italique','⌘I',()=>{if(document.activeElement?.isContentEditable)document.execCommand('italic');else notify('Format','Le formatage riche n’est pas disponible dans les champs texte simples.');}]]},
 {label:'Présentation',items:[['Spotlight','⌘ Espace',openSearch],['Mission Control','F3',openMissionControl],['Launchpad','F4',openLaunchpad],'-',['Centre de contrôle','',()=> $('control-panel').classList.remove('hidden')]]},
 {label:'Fenêtre',items:[['Réduire','⌘M',()=>{const w=activeWindow();if(w)minimizeWindow(w.app);}],['Agrandir / Restaurer','',()=>{const w=activeWindow();if(w)toggleWindowZoom(w.el);}],'-',['Tout afficher','',()=>state.windows.forEach(w=>{w.el.style.display='flex';w.el.classList.remove('minimized');})],['Fermer toutes les fenêtres','',()=>[...state.windows.keys()].forEach(closeWindow)]]},
 {label:'Aide',items:[['Aide Jacopo OS','',()=>notify('Aide','Utilisez Spotlight avec ⌘ Espace pour trouver une application ou un fichier.')],['Confidentialité','',()=>window.open('privacy.html','_blank','noopener')]]}
];
function focusAppSearch(){const w=activeWindow();const field=w?.el.querySelector('input[type="search"],input[placeholder*="Rechercher"],#browser-address');if(field)field.focus();else openSearch();}
function renderMenu(index){const host=$('menubar-menu'),def=MENU_DEFS[index],button=document.querySelectorAll('.menu-item')[index-1];host.innerHTML='';def.items.forEach(it=>{if(it==='-'){host.insertAdjacentHTML('beforeend','<div class="menu-separator"></div>');return;}const [label,key,run]=it;const b=document.createElement('button');b.className='menu-command';b.innerHTML=`<span>${escapeHtml(label)}</span><kbd>${escapeHtml(key||'')}</kbd>`;b.onclick=()=>{host.classList.add('hidden');run?.();};host.append(b);});const r=button?.getBoundingClientRect()||{left:8,bottom:34};host.style.left=Math.min(r.left,innerWidth-250)+'px';host.style.top=(r.bottom+7)+'px';host.classList.remove('hidden');document.querySelectorAll('.menu-item').forEach((b,i)=>b.setAttribute('aria-expanded',i===index-1?'true':'false'));}
function openMissionControl(){const host=$('mission-control'),grid=$('mission-windows');grid.innerHTML='';const wins=[...state.windows.values()];if(!wins.length)grid.innerHTML='<p class="overlay-empty">Aucune fenêtre ouverte.</p>';wins.forEach(w=>{const b=document.createElement('button');b.className='mission-card';b.innerHTML=`<div class="mission-preview"><div class="mission-preview-bar"><i></i><i></i><i></i><span>${escapeHtml(APP_NAMES[w.app])}</span></div><div class="mission-preview-content">${escapeHtml(APP_NAMES[w.app])}</div></div><span>${escapeHtml(APP_NAMES[w.app])}</span>`;b.onclick=()=>{w.el.style.display='flex';w.el.classList.remove('minimized');focusWindow(w.el);host.classList.add('hidden');};grid.append(b);});host.classList.remove('hidden');$('launchpad').classList.add('hidden');}
function openLaunchpad(){renderLaunchpad('');$('launchpad').classList.remove('hidden');$('mission-control').classList.add('hidden');setTimeout(()=>$('launchpad-search').focus(),40);}
function renderLaunchpad(q){const grid=$('launchpad-grid');if(!grid)return;const apps=Object.entries(APP_NAMES).filter(([id,name])=>id!=='trash'&&name.toLowerCase().includes(q.toLowerCase()));grid.innerHTML=apps.map(([id,name])=>`<button class="launch-app" data-launch="${id}"><span class="launch-icon">${iconSvg(id)}</span><span>${escapeHtml(name)}</span></button>`).join('');grid.querySelectorAll('[data-launch]').forEach(b=>{b.onclick=()=>{openApp(b.dataset.launch);$('launchpad').classList.add('hidden');};b.addEventListener('contextmenu',e=>{e.preventDefault();const app=b.dataset.launch;showContext(e.clientX,e.clientY,[['Ouvrir',()=>openApp(app)],['Ajouter au Dock',()=>{const current=state.prefs.dockApps||['explorer','notes','photos','music','browser','settings','wallet','calendar','reminders','calculator'];if(!current.includes(app)){savePrefs({dockApps:[...current,app]});setupV5DockApps();notify('Dock',`${APP_NAMES[app]} ajouté au Dock.`);}}]]);});});}
function setupDockPhysics(){const dock=$('dock');if(!dock)return;let raf=0,lastX=null;const reset=()=>{dock.querySelectorAll('.dock-app,.dock-system').forEach(b=>b.style.setProperty('--dock-scale','1'));};dock.addEventListener('pointermove',e=>{lastX=e.clientX;if(raf)return;raf=requestAnimationFrame(()=>{raf=0;const buttons=[...dock.querySelectorAll('.dock-app,.dock-system')];buttons.forEach(b=>{const r=b.getBoundingClientRect(),center=r.left+r.width/2,d=Math.abs(lastX-center),scale=1+0.38*Math.max(0,1-d/105);b.style.setProperty('--dock-scale',String(scale));});});});dock.addEventListener('pointerleave',reset);dock.querySelectorAll('button').forEach(b=>{b.addEventListener('contextmenu',e=>{e.preventDefault();const app=b.dataset.app;if(app){const win=state.windows.get(app);showContext(e.clientX,e.clientY,[['Ouvrir',()=>openApp(app)],...(win?[['Réduire',()=>minimizeWindow(app)],['Fermer',()=>closeWindow(app)]]:[])]);}else if(b.id==='dock-trash')openApp('trash');});});}
function setupDesktopSelection(){const desk=$('desktop'),icons=$('desktop-icons');let start=null,box=null;icons.addEventListener('pointerdown',e=>{if(e.target.closest('.desktop-icon')||e.button!==0)return;start={x:e.clientX,y:e.clientY};box=document.createElement('div');box.className='selection-rect';desk.append(box);});desk.addEventListener('pointermove',e=>{if(!start||!box)return;const x=Math.min(start.x,e.clientX),y=Math.min(start.y,e.clientY),w=Math.abs(e.clientX-start.x),h=Math.abs(e.clientY-start.y);Object.assign(box.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});const r=box.getBoundingClientRect();icons.querySelectorAll('.desktop-icon').forEach(b=>{const a=b.getBoundingClientRect(),hit=!(a.right<r.left||a.left>r.right||a.bottom<r.top||a.top>r.bottom);b.classList.toggle('selected',hit);});});const end=()=>{start=null;box?.remove();box=null;};desk.addEventListener('pointerup',end);desk.addEventListener('pointercancel',end);}
async function importDroppedFiles(files,parentId=null){if(!driveReady()){notify('Google Drive non connecté','Connectez Google Drive avant de déposer des fichiers. Aucun fichier n’a été importé.');return;}for(const file of files){let createdDriveId=null;try{const folderId=await ensureDriveFolder(),metadata={name:file.name,parents:[folderId],description:'Fichier personnel Jacopo OS Portal'},boundary='-------jacopo'+crypto.randomUUID().replace(/-/g,''),crlf=String.fromCharCode(13,10);const body=new Blob([`--${boundary}${crlf}Content-Type: application/json; charset=UTF-8${crlf}${crlf}${JSON.stringify(metadata)}${crlf}--${boundary}${crlf}Content-Type: ${file.type||'application/octet-stream'}${crlf}${crlf}`,file,`${crlf}--${boundary}--`]);let result;if(file.size<=5*1024*1024){result=await driveXhrUpload('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,mimeType,size,modifiedTime',{method:'POST',headers:driveHeaders({'Content-Type':`multipart/related; boundary=${boundary}`}),body,label:file.name});}else{const init=await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&fields=id,name,mimeType,size,modifiedTime',{method:'POST',headers:driveHeaders({'Content-Type':'application/json; charset=UTF-8','X-Upload-Content-Type':file.type||'application/octet-stream','X-Upload-Content-Length':String(file.size)}),body:JSON.stringify(metadata)});if(!init.ok)throw new Error(`Initialisation du transfert impossible (${init.status}).`);const uploadUrl=init.headers.get('Location');if(!uploadUrl)throw new Error('URL de transfert Drive absente.');result=await driveXhrUpload(uploadUrl,{method:'PUT',headers:{'Content-Type':file.type||'application/octet-stream'},body:file,label:file.name});}createdDriveId=result.id;let content;if((file.type.startsWith('text/')||/\.(txt|md|csv|json)$/i.test(file.name))&&file.size<=700000)content=await file.text();await addItem({type:'file',name:file.name,mime:file.type||'',size:file.size,driveFileId:result.id,driveParentId:folderId,driveModifiedTime:result.modifiedTime||null,...(content!==undefined?{content}:{}),parentId});notify('Import terminé',`${file.name} a été ajouté à votre Google Drive.`);}catch(err){if(createdDriveId){try{await driveApi(`files/${createdDriveId}`,{method:'DELETE'});}catch{}}notify('Échec de l’import',`${file.name} : ${err.message||codeMessage(err)}`);}}}
function setupDropImport(){const layer=$('window-layer');if(!layer)return;layer.addEventListener('dragover',e=>{const win=e.target.closest('.os-window[data-app="explorer"]');if(!win)return;e.preventDefault();win.classList.add('file-drop-target');});layer.addEventListener('dragleave',e=>{const win=e.target.closest('.os-window[data-app="explorer"]');if(win&&!win.contains(e.relatedTarget))win.classList.remove('file-drop-target');});layer.addEventListener('drop',async e=>{const win=e.target.closest('.os-window[data-app="explorer"]');if(!win)return;e.preventDefault();win.classList.remove('file-drop-target');const files=[...e.dataTransfer.files];if(!files.length)return;await importDroppedFiles(files,state.explorerOptions?.parentId??null);});}
function setupWallpaperSync(){if(!window.ggWallpaper){setTimeout(setupWallpaperSync,250);return;}if(window.__jacopoWallpaperStorageHook)return;window.__jacopoWallpaperStorageHook=true;const original=Storage.prototype.setItem;Storage.prototype.setItem=function(key,value){original.call(this,key,value);if(key===window.jacopoWallpaperStorageKey&&state.user){try{const choice=JSON.parse(value);if(choice.type!=='upload'&&JSON.stringify(state.prefs.wallpaperAsset)!==JSON.stringify(choice))savePrefs({wallpaperAsset:choice});}catch{}}};}
function setupMenuBar(){const buttons=[...document.querySelectorAll('.menu-item')];buttons.forEach((b,i)=>{b.onclick=e=>{e.stopPropagation();const host=$('menubar-menu');if(!host.classList.contains('hidden')&&b.getAttribute('aria-expanded')==='true'){host.classList.add('hidden');b.setAttribute('aria-expanded','false');}else renderMenu(i+1);};b.addEventListener('mouseenter',()=>{if(!$('menubar-menu').classList.contains('hidden'))renderMenu(i+1);});});$('menu-home').onclick=()=>renderMenu(0);document.addEventListener('pointerdown',e=>{if(!e.target.closest('#menubar-menu,.menubar'))$('menubar-menu').classList.add('hidden');});}
async function openQuickLook(item){if(!item)return;const win=activeWindow();if(!win)return;const panel=document.createElement('div');panel.className='quicklook-panel';panel.innerHTML=`<div class="quicklook-head"><b>${escapeHtml(item.name)}</b><button aria-label="Fermer">×</button></div><div class="quicklook-body"><p>Chargement de l’aperçu…</p></div>`;win.el.append(panel);const close=()=>{const u=panel.dataset.objectUrl;if(u)URL.revokeObjectURL(u);panel.remove();};panel.querySelector('button').onclick=close;try{let blob;if(item.content!==undefined)blob=new Blob([item.content],{type:item.mime||'text/plain'});else blob=await driveBlob(item);const body=panel.querySelector('.quicklook-body'),kind=fileKind(item),url=URL.createObjectURL(blob);panel.dataset.objectUrl=url;if(kind==='image')body.innerHTML=`<img src="${url}" alt="${escapeHtml(item.name)}">`;else if(kind==='audio')body.innerHTML=`<audio controls autoplay src="${url}"></audio>`;else if(kind==='text'){const text=await blob.text();body.innerHTML=`<pre>${escapeHtml(text.slice(0,50000))}</pre>`;}else if(item.mime==='application/pdf'||/\.pdf$/i.test(item.name)){body.innerHTML=`<iframe title="Aperçu PDF" src="${url}" style="width:100%;height:65vh;border:0;border-radius:10px"></iframe>`;}else body.innerHTML=`<p>Aucun aperçu disponible pour ce type de fichier.</p><a href="${url}" download="${escapeHtml(item.name)}">Télécharger le fichier</a>`;}catch(e){panel.querySelector('.quicklook-body').textContent=e.message||'Aperçu indisponible.';}}
function setupKeyboardV4(){document.addEventListener('keydown',e=>{const mod=e.metaKey||e.ctrlKey,k=e.key.toLowerCase();if(e.key==='Escape'){closeTransientUI();document.querySelector('.quicklook-panel')?.querySelector('button')?.click();return;}if(e.key===' '&&!mod&&!e.target.matches('input,textarea,[contenteditable="true"]')&&activeWindow()?.app==='explorer'&&state.selectedFile){e.preventDefault();openQuickLook(state.items.find(i=>i.id===state.selectedFile));return;}if(mod&&e.code==='Space'){e.preventDefault();openSearch();return;}if(mod&&k==='f'&&!e.target.matches('input,textarea,[contenteditable="true"]')){e.preventDefault();focusAppSearch();return;}if(mod&&k==='m'){e.preventDefault();const w=activeWindow();if(w)minimizeWindow(w.app);return;}if(mod&&k==='q'){e.preventDefault();const w=activeWindow();if(w)closeWindow(w.app);else notify('Jacopo OS','La session reste ouverte dans le navigateur.');return;}if(mod&&k==='n'&&!e.target.matches('input,textarea,[contenteditable="true"]')){e.preventDefault();openApp('notes');return;}if(e.key==='F3'){e.preventDefault();openMissionControl();}if(e.key==='F4'){e.preventDefault();openLaunchpad();}});}
function setupNotifications(){const area=$('notification-area');if(!area)return;const observer=new MutationObserver(()=>area.querySelectorAll('.notification').forEach(n=>{if(!n.dataset.v4){n.dataset.v4='1';n.classList.add('notification-v4');}}));observer.observe(area,{childList:true});}
function setupWindowFocus(){const layer=$('window-layer');const obs=new MutationObserver(()=>{layer.querySelectorAll('.os-window').forEach(w=>{if(!w.dataset.v4){w.dataset.v4='1';w.addEventListener('transitionend',()=>w.classList.remove('window-opening'));}});});obs.observe(layer,{childList:true});}
function setupV4(){setupMenuBar();document.addEventListener('pointerdown',e=>{if(!e.target.closest('#control-panel,#control-open'))$('control-panel')?.classList.add('hidden');if(!e.target.closest('#search-panel,#search-open'))$('search-panel')?.classList.add('hidden');});$('global-search')?.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();$('search-results').querySelector('button')?.focus();}if(e.key==='Enter')$('search-results').querySelector('button')?.click();});$('search-results')?.addEventListener('keydown',e=>{const items=[...$('search-results').querySelectorAll('button')],i=items.indexOf(document.activeElement);if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();items[Math.max(0,Math.min(items.length-1,i+(e.key==='ArrowDown'?1:-1)))]?.focus();}if(e.key==='Enter')document.activeElement.click();});matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change',()=>{if(state.prefs.theme==='auto')applyPrefs();});document.addEventListener('mousemove',e=>{if(document.body.classList.contains('dock-autohide-active'))return;const dock=$('dock');if(!dock)return;dock.classList.toggle('dock-revealed',e.clientY>innerHeight-100);});$('dock')?.addEventListener('pointerenter',()=>$('dock').classList.add('dock-revealed'));$('dock')?.addEventListener('pointerleave',()=>$('dock').classList.remove('dock-revealed'));setupDockPhysics();setupDesktopSelection();setupDropImport();setupKeyboardV4();setupNotifications();setupWindowFocus();renderLaunchpad('');$('mission-control-open')?.addEventListener('click',openMissionControl);$('launchpad-open')?.addEventListener('click',openLaunchpad);$('launchpad-search')?.addEventListener('input',e=>renderLaunchpad(e.target.value));document.querySelectorAll('[data-overlay-close]').forEach(b=>b.onclick=()=>$(b.dataset.overlayClose).classList.add('hidden'));$('control-open')?.setAttribute('title','Centre de contrôle');$('search-open')?.setAttribute('title','Spotlight · ⌘ Espace');const cp=$('control-panel');if(cp&&!cp.querySelector('[data-gg-wallpaper-trigger]')){const b=document.createElement('button');b.className='control-wallpaper-button';b.textContent='Choisir un fond d’écran…';b.setAttribute('data-gg-wallpaper-trigger','');b.addEventListener('click',()=>window.ggWallpaper?.open(b));cp.querySelector('.panel-heading')?.after(b);}setupWallpaperSync();updateDock();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setupV4,{once:true});else setupV4();
/* ─────────────────────────────────────────────────────────────────────────────────────── */


/* ═════════════════════════════════ Jacopo OS Portal 7.0 ═════════════════════════════════
   Liquid Glass réfractif, Genie Dock, interactions de dépôt et applications personnelles.
   Les données V5 résident sous users/{uid}/appData : aucun changement aux collections V4.
*/
state.appData = state.appData || [];
state.unsubAppData = null;
state.audioUnlocked = false;
state.audioContext = null;
state.pendingWallpaperFile = null;
state.draggedItemId = null;
state.stopwatch = {started:0,elapsed:0,running:false};
state.timerInterval = null;
state.clockInterval = null;
state.notificationsHistory = state.notificationsHistory || [];
state.calculator = {display:'0',stored:null,operator:null,reset:false};
state.dnd = false;

Object.assign(APP_NAMES,{
  wallet:'Portefeuille',calendar:'Calendrier',reminders:'Rappels',calculator:'Calculatrice',
  clock:'Horloge',weather:'Météo',terminal:'Terminal',notifications:'Notifications'
});
Object.assign(WINDOW_TITLES,{
  wallet:'Cartes et passes',calendar:'Calendrier',reminders:'Rappels',calculator:'Calculatrice',
  clock:'Horloge',weather:'Météo',terminal:'Terminal',notifications:'Centre de notifications'
});

const V5_ICONS={
 wallet:'<svg viewBox="0 0 64 64"><rect x="7" y="13" width="50" height="39" rx="9" fill="#287fbd"/><path d="M7 23h50" stroke="#a9dcff" stroke-width="4"/><rect x="38" y="31" width="22" height="15" rx="5" fill="#14538d"/><circle cx="45" cy="38.5" r="2" fill="#fff"/></svg>',
 calendar:'<svg viewBox="0 0 64 64"><rect x="7" y="10" width="50" height="47" rx="9" fill="#f7f8fb"/><path d="M7 21h50" stroke="#e85d5d" stroke-width="11"/><path d="M20 6v11M44 6v11" stroke="#68758b" stroke-width="4" stroke-linecap="round"/><text x="32" y="46" text-anchor="middle" font-size="24" font-weight="700" fill="#26334a">19</text></svg>',
 reminders:'<svg viewBox="0 0 64 64"><rect x="8" y="7" width="48" height="50" rx="10" fill="#fff"/><path d="M20 22h26M20 33h26M20 44h19" stroke="#7b8ba3" stroke-width="3" stroke-linecap="round"/><circle cx="14" cy="22" r="3" fill="#ee9c47"/><circle cx="14" cy="33" r="3" fill="#56a8df"/><circle cx="14" cy="44" r="3" fill="#58b98c"/></svg>',
 calculator:'<svg viewBox="0 0 64 64"><rect x="8" y="5" width="48" height="54" rx="10" fill="#596b82"/><rect x="15" y="12" width="34" height="12" rx="3" fill="#c6e4d7"/><g fill="#e9edf2"><circle cx="19" cy="33" r="4"/><circle cx="32" cy="33" r="4"/><circle cx="45" cy="33" r="4"/><circle cx="19" cy="46" r="4"/><circle cx="32" cy="46" r="4"/><circle cx="45" cy="46" r="4"/></g></svg>',
 clock:'<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" fill="#f5f7fb"/><circle cx="32" cy="32" r="22" fill="none" stroke="#9ba9bd" stroke-width="2"/><path d="M32 15v18l12 7" fill="none" stroke="#40546e" stroke-width="4" stroke-linecap="round"/></svg>',
 weather:'<svg viewBox="0 0 64 64"><circle cx="23" cy="22" r="12" fill="#ffca55"/><path d="M21 49h28a10 10 0 0 0 0-20 15 15 0 0 0-28-3 11 11 0 0 0 0 23" fill="#eaf4fb" stroke="#8ab6d3" stroke-width="2"/></svg>',
 terminal:'<svg viewBox="0 0 64 64"><rect x="5" y="8" width="54" height="48" rx="9" fill="#26364a"/><path d="m16 23 9 8-9 8M31 40h16" fill="none" stroke="#bce9d0" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 notifications:'<svg viewBox="0 0 64 64"><path d="M32 7c-11 0-17 8-17 20v11l-5 8h44l-5-8V27C49 14 43 7 32 7" fill="#e7b65a"/><path d="M25 51a7 7 0 0 0 14 0" fill="#9b7133"/></svg>'
};
const V5_ICON_FALLBACK=iconSvg;
iconSvg=function(name){return V5_ICONS[name]||V5_ICON_FALLBACK(name);};

function v5AppRef(){return state.fb.collection(state.db,'users',state.user.uid,'appData');}
async function v5Save(kind,data,id=null){
  if(!state.user||!state.fb)throw new Error('Connectez-vous pour enregistrer ces données.');
  const ref=id?state.fb.doc(v5AppRef(),id):state.fb.doc(v5AppRef());
  await state.fb.setDoc(ref,{...data,kind,updatedAt:state.fb.serverTimestamp(),createdAt:data.createdAt||state.fb.serverTimestamp()},{merge:true});
  return ref.id;
}
async function v5Delete(id){if(!state.user||!state.fb)return;await state.fb.deleteDoc(state.fb.doc(v5AppRef(),id));}
function v5Items(kind){return state.appData.filter(x=>x.kind===kind&&!x.deleted);}
const v5ListenWorkspace=listenWorkspace;
listenWorkspace=function(){
  v5ListenWorkspace();
  try{
    if(state.unsubAppData)state.unsubAppData();
    state.unsubAppData=state.fb.onSnapshot(v5AppRef(),snap=>{
      state.appData=snap.docs.map(d=>({id:d.id,...d.data()}));
      const active=activeWindow();if(active&&['wallet','calendar','reminders','notifications'].includes(active.app))active.refresh?.();
    },err=>notify('Applications personnelles',codeMessage(err)));
  }catch(err){console.warn('V5 appData listener',err);}
};
const v5CleanupListeners=cleanupListeners;
cleanupListeners=function(){v5CleanupListeners();try{state.unsubAppData?.();}catch{}state.unsubAppData=null;state.appData=[];state.pendingWallpaperFile=null;if(state.timerInterval)clearInterval(state.timerInterval);if(state.clockInterval)clearInterval(state.clockInterval);(state.localTimers||[]).forEach(clearTimeout);state.localTimers=[];};

const v5SoundMap={click:620,open:740,close:430,minimize:510,trash:260,drop:880,notify:690,error:190,success:960};
sound=function(kind='click'){
  if(!state.prefs?.sounds||!state.audioUnlocked)return;
  const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
  try{
    state.audioContext=state.audioContext||new C();
    const ctx=state.audioContext;if(ctx.state==='suspended')ctx.resume();
    const freq=typeof kind==='number'?kind:(v5SoundMap[kind]||560);
    const osc=ctx.createOscillator(),gain=ctx.createGain();osc.type='sine';osc.frequency.setValueAtTime(freq,ctx.currentTime);
    gain.gain.setValueAtTime(.0001,ctx.currentTime);gain.gain.exponentialRampToValueAtTime(.022*Math.max(.01,(state.prefs.soundVolume??55)/55),ctx.currentTime+.012);gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+.12);
    osc.connect(gain);gain.connect(ctx.destination);osc.start();osc.stop(ctx.currentTime+.13);
  }catch{}
};
function v5UnlockAudio(){if(state.audioUnlocked)return;state.audioUnlocked=true;try{state.audioContext?.resume?.();}catch{}}
document.addEventListener('pointerdown',v5UnlockAudio,{once:true,capture:true});
document.addEventListener('keydown',v5UnlockAudio,{once:true,capture:true});
function v5Haptic(){if(state.prefs?.haptics&&navigator.vibrate)navigator.vibrate(8);}

function buildLiquidLensV5Legacy(){
  const map=$('lensMap');if(!map)return;
  const supported=!!(window.CSS?.supports?.('backdrop-filter','url(#lens)')||window.CSS?.supports?.('-webkit-backdrop-filter','url(#lens)'));
  document.documentElement.classList.toggle('gg-no-lens',!supported);
  if(matchMedia('(prefers-reduced-transparency: reduce)').matches||state.prefs?.glassIntensity===0)return;
  const size=255,pad=51,full=size+pad*2,canvas=document.createElement('canvas');canvas.width=canvas.height=full;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.fillStyle='rgb(128,128,128)';ctx.fillRect(0,0,full,full);
  const image=ctx.createImageData(size,size),d=image.data;
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const i=(y*size+x)*4,nx=x/(size-1)*2-1,ny=y/(size-1)*2-1;
    const t=Math.min(Math.pow(Math.pow(Math.abs(nx),4)+Math.pow(Math.abs(ny),4),.25),1),edge=Math.pow(t,5);
    d[i]=Math.max(0,Math.min(255,128+nx*edge*127));d[i+1]=Math.max(0,Math.min(255,128+ny*edge*127));d[i+2]=128;d[i+3]=255;
  }
  ctx.putImageData(image,pad,pad);
  const url=canvas.toDataURL('image/png');map.setAttribute('href',url);map.setAttributeNS('http://www.w3.org/1999/xlink','xlink:href',url);
  const filter=document.querySelector('#lens');if(filter){filter.setAttribute('x','-20%');filter.setAttribute('y','-20%');filter.setAttribute('width','140%');filter.setAttribute('height','140%');filter.querySelector('feDisplacementMap')?.setAttribute('scale',String(state.prefs?.glassIntensity===undefined?-220:-Math.round(100+state.prefs.glassIntensity*2.2)));}
}
function setupGlassPointer(){
  const selector='.gg-glass,.glass,.app-toolbar,.finder-sidebar,.menubar-menu,.context-menu,.control-panel,.search-panel,.notification,.system-overlay';const surfaces=[...document.querySelectorAll(selector)];const addSurface=el=>{
    if(el.dataset.v5Glass)return;el.dataset.v5Glass='1';
    if(!el.querySelector(':scope > .gg-pointer-glow')){const glow=document.createElement('span');glow.className='gg-pointer-glow';el.prepend(glow);}
    if(!el.querySelector(':scope > .gg-ripple')){for(let i=0;i<6;i++){const wave=document.createElement('i');wave.className='gg-ripple';wave.style.animation='none';el.append(wave);}}
  };surfaces.forEach(addSurface);const observer=new MutationObserver(records=>records.forEach(r=>{r.addedNodes.forEach(n=>{if(n.nodeType!==1)return;if(n.matches?.(selector))addSurface(n);n.querySelectorAll?.(selector).forEach(addSurface);});r.removedNodes.forEach(n=>{if(n.nodeType!==1)return;const remove=el=>{const i=surfaces.indexOf(el);if(i>=0)surfaces.splice(i,1);};if(n.matches?.(selector))remove(n);n.querySelectorAll?.(selector).forEach(remove);});}));observer.observe(document.body,{childList:true,subtree:true});
  let raf=0,last=null;document.addEventListener('pointermove',e=>{
    last=e;if(raf)return;raf=requestAnimationFrame(()=>{raf=0;for(const el of surfaces){const r=el.getBoundingClientRect();if(e.clientX>=r.left-80&&e.clientX<=r.right+80&&e.clientY>=r.top-80&&e.clientY<=r.bottom+80){const g=el.querySelector(':scope > .gg-pointer-glow');if(g)g.style.transform=`translate3d(${e.clientX-r.left-180}px,${e.clientY-r.top-180}px,0)`;}}});
  },{passive:true});
}
function setupV5ButtonFeedback(){
  document.addEventListener('pointerdown',e=>{
    const b=e.target.closest('button');if(!b||b.disabled)return;
    if(!b.dataset.silent){sound('click');v5Haptic();}
    const glass=b.closest('.gg-glass,.glass,.app-toolbar,.finder-sidebar,.menubar-menu,.context-menu,.control-panel,.search-panel,.notification,.system-overlay');if(glass&&e.button===0){const waves=glass.querySelectorAll(':scope > .gg-ripple');if(waves.length){const index=Number(glass.dataset.waveIndex||0)%waves.length;glass.dataset.waveIndex=String(index+1);const wave=waves[index],r=glass.getBoundingClientRect();wave.style.left=(e.clientX-r.left)+'px';wave.style.top=(e.clientY-r.top)+'px';wave.style.animation='none';void wave.offsetWidth;wave.style.animation='gg-ripple .44s ease-out';}}
  },true);
  document.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&!b.disabled){b.classList.add('v5-pressed');setTimeout(()=>b.classList.remove('v5-pressed'),140);}},true);
}
function v5DockThumb(win){
  const wrap=document.createElement('button');wrap.className='dock-minimized-item';wrap.type='button';wrap.title=APP_NAMES[win.app]+' — Restaurer';wrap.dataset.restoreApp=win.app;
  const clone=win.el.cloneNode(true);clone.classList.remove('minimized','window-minimizing','window-closing');clone.removeAttribute('id');clone.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));clone.style.cssText='position:absolute!important;left:0!important;top:0!important;width:500px!important;height:350px!important;min-width:500px!important;transform:scale(.088)!important;transform-origin:top left!important;pointer-events:none!important;display:flex!important;opacity:1!important;box-shadow:none!important;';
  const frame=document.createElement('div');frame.style.cssText='position:relative;width:44px;height:34px;overflow:hidden;border-radius:6px;pointer-events:none;';frame.append(clone);wrap.append(frame);
  const label=document.createElement('span');label.textContent=APP_NAMES[win.app];wrap.append(label);wrap.onclick=()=>restoreWindowFromDock(win.app);return wrap;
}
function updateDock(){
  const dock=$('dock');if(!dock)return;
  dock.querySelectorAll('[data-app]').forEach(b=>{const app=b.dataset.app,w=state.windows.get(app);b.classList.toggle('open',!!w&&w.el.style.display!=='none');const g=b.querySelector('.app-glyph');if(g)g.innerHTML=iconSvg(app);});
  const shelf=$('dock-minimized');if(shelf){shelf.innerHTML='';for(const w of state.windows.values())if(w.el.classList.contains('minimized'))shelf.append(v5DockThumb(w));}
}
function v5GenieClone(win,fromRect,toRect,reverse=false){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||state.prefs.reducedMotion){return Promise.resolve();}
  const clone=win.el.cloneNode(true);clone.classList.remove('window-minimizing','minimized','window-closing');clone.classList.add('window-genie-clone');clone.removeAttribute('id');clone.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));
  const r=fromRect;Object.assign(clone.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px',minWidth:'0',minHeight:'0',maxWidth:'none',maxHeight:'none',display:'flex',opacity:'1',transform:'none'});
  $('window-layer').append(clone);
  const dx=toRect.left+toRect.width/2-(r.left+r.width/2),dy=toRect.top+toRect.height/2-(r.top+r.height/2),sx=Math.max(.08,toRect.width/r.width),sy=Math.max(.08,toRect.height/r.height);
  const frames=reverse?[
    {transform:'translate(0,0) scale(1,1) rotateX(0deg)',clipPath:'inset(0 0 0 0 round 7px)',opacity:1},
    {transform:`translate(${dx}px,${dy}px) scale(${sx},${sy}) rotateX(0deg)`,clipPath:'inset(0 0 0 0 round 13px)',opacity:1}
  ]:[
    {transform:'translate(0,0) scale(1,1) rotateX(0deg)',clipPath:'inset(0 0 0 0 round 13px)',opacity:1},
    {transform:`translate(${dx}px,${dy}px) scale(${sx},${sy}) rotateX(18deg)`,clipPath:'inset(65% 0 0 0 round 18px)',opacity:.18}
  ];
  if(!clone.animate){return new Promise(resolve=>setTimeout(()=>{clone.remove();resolve();},540));}return clone.animate(frames,{duration:state.prefs.genieDuration||540,easing:'cubic-bezier(.22,.82,.22,1)',fill:'forwards'}).finished.catch(()=>{}).finally(()=>clone.remove());
}
function dockTargetRect(app){
  const target=$('dock').querySelector(`[data-app="${app}"]`)||$('dock-minimized');
  const r=target?.getBoundingClientRect()||{left:innerWidth/2,bottom:innerHeight-12,width:48,height:48};
  return {left:r.left,top:r.top,width:r.width,height:r.height};
}
async function minimizeWindow(app){
  const win=state.windows.get(app);if(!win||win.el.classList.contains('minimized'))return;
  const el=win.el,from=el.getBoundingClientRect(),to=dockTargetRect(app);
  el.classList.add('window-minimizing');sound('minimize');
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||state.prefs.reducedMotion){
    el.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(.96)'}],{duration:130,fill:'forwards'});
  }else await v5GenieClone(win,from,to,false);
  el.style.display='none';el.classList.remove('window-minimizing');el.classList.add('minimized');el.style.opacity='';el.style.transform='';
  const top=activeWindow();if(top)focusWindow(top.el);else $('active-app-name').textContent='Bureau';updateDock();
}
async function restoreWindowFromDock(app){
  const win=state.windows.get(app);if(!win)return;
  const target=dockTargetRect(app),el=win.el;el.classList.remove('minimized');el.style.display='flex';el.style.opacity='0';focusWindow(el);const to=el.getBoundingClientRect();
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&!state.prefs.reducedMotion){
    el.style.opacity='0';await v5GenieClone(win,target,to,true);
  }else{el.animate([{opacity:0},{opacity:1}],{duration:120});}
  el.style.opacity='';el.classList.remove('window-minimizing');updateDock();
}
function v5DockDropTarget(e){
  const appButton=e.target.closest('#dock [data-app]');if(appButton)return {type:'app',app:appButton.dataset.app,el:appButton};
  if(e.target.closest('#dock-trash'))return {type:'trash',el:$('dock-trash')};
  if(e.target.closest('#dock-minimized .dock-minimized-item'))return {type:'restore',el:e.target.closest('.dock-minimized-item')};
  return null;
}
async function v5HandleItemDrop(itemId,target){
  const item=state.items.find(i=>i.id===itemId);if(!item)return;
  if(target.type==='trash'){await trashItem(itemId);sound('trash');notify('Corbeille',`${item.name} a été déplacé dans la corbeille.`);return;}
  if(target.type!=='app')return;
  switch(target.app){
    case 'explorer': await updateItem(itemId,{parentId:null});openApp('explorer');notify('Explorateur',`${item.name} est maintenant dans Mon espace.`);break;
    case 'photos': if(fileKind(item)==='image'){state.selectedFile=itemId;openApp('photos');setTimeout(()=>{const w=state.windows.get('photos');if(w)showPhotoViewer(w.el.querySelector('.window-content'),state.items.filter(x=>!x.deleted&&fileKind(x)==='image'),itemId);},120);}else notify('Photos','Ce fichier n’est pas une image.');break;
    case 'music': if(fileKind(item)==='audio'){const list=activeItems().filter(x=>fileKind(x)==='audio');state.musicQueue=list;state.musicIndex=list.findIndex(x=>x.id===itemId);openApp('music');playTrack(state.musicIndex);}else notify('Musique','Ce fichier n’est pas un fichier audio.');break;
    case 'notes': if(item.type==='note'){openItem(itemId);}else if(fileKind(item)==='text'){try{const content=item.content??await (await driveBlob(item)).text();const noteId=await addItem({type:'note',name:item.name,content,parentId:null});openItem(noteId);}catch(err){notify('Bloc-notes',err.message);}}else notify('Bloc-notes','Ce fichier ne peut pas être ouvert comme texte.');break;
    case 'browser': if(item.content&&/^https?:\/\//i.test(item.content.trim())){openApp('browser');const w=state.windows.get('browser');const a=w?.el.querySelector('#browser-address');if(a){a.value=item.content.trim();w.el.querySelector('[data-browser-go]')?.click();}}else notify('Navigateur','Déposez un raccourci contenant une adresse Web.');break;
    default:openApp(target.app);
  }
  sound('drop');
}
function setupV5DockDrop(){
  const dock=$('dock');if(!dock||dock.dataset.v5Drop)return;dock.dataset.v5Drop='1';
  const clear=()=>dock.querySelectorAll('.dock-drop-target,.dock-trash-drop').forEach(n=>{n.classList.remove('dock-drop-target','dock-trash-drop');delete n.dataset.v5HoverSound;});
  dock.addEventListener('dragstart',e=>{const b=e.target.closest('.dock-app[data-app]');if(!b)return;e.dataTransfer.setData('application/x-jacopo-dock-app',b.dataset.app);e.dataTransfer.effectAllowed='move';});
  dock.addEventListener('dragover',e=>{const target=v5DockDropTarget(e);if(!target)return;e.preventDefault();e.dataTransfer.dropEffect='move';dock.classList.add('dock-revealed');clear();target.el.classList.add('dock-drop-target');if(target.type==='trash'){target.el.classList.add('dock-trash-drop');if(!target.el.dataset.v5HoverSound){target.el.dataset.v5HoverSound='1';sound('trash');}}});
  dock.addEventListener('dragleave',e=>{if(!dock.contains(e.relatedTarget))clear();});
  dock.addEventListener('drop',async e=>{const target=v5DockDropTarget(e);clear();lastDropTarget=null;if(!target)return;e.preventDefault();const dockApp=e.dataTransfer.getData('application/x-jacopo-dock-app');if(dockApp&&target.type==='app'){const source=dock.querySelector(`[data-app="${dockApp}"]`);if(source&&source!==target.el){const r=target.el.getBoundingClientRect();dock.insertBefore(source,e.clientX<r.left+r.width/2?target.el:target.el.nextSibling);await savePrefs({dockApps:[...dock.querySelectorAll('.dock-app[data-app]')].map(x=>x.dataset.app)});}return;}const id=e.dataTransfer.getData('application/x-jacopo-item');if(id){await v5HandleItemDrop(id,target);return;}const files=[...e.dataTransfer.files];if(files.length){if(target.type==='trash'){notify('Corbeille','Les fichiers de votre ordinateur doivent d’abord être importés dans Drive avant de pouvoir être supprimés.');return;}await importDroppedFiles(files);if(target.type==='app')openApp(target.app);}});
  document.addEventListener('dragover',e=>{if(e.clientY>innerHeight-130)dock.classList.add('dock-revealed');},{passive:true});document.addEventListener('dragend',()=>{dock.classList.remove('dock-revealed');dock.querySelectorAll('.dock-drop-target,.dock-trash-drop').forEach(n=>n.classList.remove('dock-drop-target','dock-trash-drop'));});dock.addEventListener('pointerenter',()=>dock.classList.add('dock-revealed'));dock.addEventListener('pointerleave',()=>dock.classList.remove('dock-revealed'));
  $('desktop-icons')?.addEventListener('dragstart',e=>{const b=e.target.closest('.desktop-icon[data-kind="item"]');if(!b)return;const id=b.dataset.id;e.dataTransfer.setData('application/x-jacopo-item',id);e.dataTransfer.setData('text/plain',id);e.dataTransfer.effectAllowed='move';state.draggedItemId=id;const ghost=document.createElement('div');ghost.className='dock-file-ghost';ghost.textContent=state.items.find(i=>i.id===id)?.name||'Fichier';document.body.append(ghost);e.dataTransfer.setDragImage(ghost,35,18);setTimeout(()=>ghost.remove(),900);});
  $('window-layer')?.addEventListener('dragstart',e=>{const b=e.target.closest('.file-card[data-id]');if(!b)return;e.dataTransfer.setData('application/x-jacopo-item',b.dataset.id);e.dataTransfer.effectAllowed='move';state.draggedItemId=b.dataset.id;const ghost=document.createElement('div');ghost.className='dock-file-ghost';ghost.textContent=b.querySelector('.file-name')?.textContent||'Fichier';document.body.append(ghost);e.dataTransfer.setDragImage(ghost,35,18);setTimeout(()=>ghost.remove(),900);});
  $('desktop-icons')?.addEventListener('dragover',e=>{if(e.dataTransfer.types.includes('application/x-jacopo-item'))e.preventDefault();});
  $('desktop-icons')?.addEventListener('drop',async e=>{const target=e.target.closest('.desktop-icon[data-kind="item"]');const id=e.dataTransfer.getData('application/x-jacopo-item');if(!id||!target)return;e.preventDefault();if(target.dataset.kind==='item'&&state.items.find(i=>i.id===target.dataset.id)?.type==='folder')await updateItem(id,{parentId:target.dataset.id});});
}

function v5RenderWallet(target){
 const cards=v5Items('wallet');target.innerHTML=`<div class="app-toolbar"><b>Portefeuille</b><span class="muted tiny">${cards.length} carte(s)</span><span style="flex:1"></span><input id="wallet-search" class="tool-input" placeholder="Rechercher une carte…"><button class="tool-button" id="wallet-add">＋ Ajouter une carte</button></div><div class="v5-app-grid"><section class="v5-panel"><h3>Vos cartes et passes</h3><p class="muted small">Cartes de fidélité, billets, cartes cadeaux et passes personnels.</p><p class="muted tiny">Sécurité : ne saisissez jamais de numéro bancaire complet, CVV, code PIN, mot de passe ou code de paiement. Pour une carte bancaire, seul un repère de quatre derniers chiffres est accepté. Jacopo OS ne traite aucun paiement.</p></section>${cards.map(c=>`<article class="v5-pass" style="--pass-a:${escapeHtml(c.color||'#3266bb')};--pass-b:${escapeHtml(c.color2||'#7a4ab8')}"><small>${escapeHtml(c.type||'Carte')} · ${escapeHtml(c.issuer||'')}</small><strong>${escapeHtml(c.name)}</strong><span>${c.last4?'•••• '+escapeHtml(c.last4):'Carte personnelle'}</span>${c.code?`<code>${escapeHtml(c.code)}</code>`:''}<div class="v5-row"><button class="tool-button" data-wallet-edit="${c.id}">Modifier</button><button class="tool-button" data-wallet-delete="${c.id}">Supprimer</button></div></article>`).join('')}</div>`;
 target.querySelector('#wallet-add').onclick=()=>v5WalletForm(target);
 target.querySelector('#wallet-search').oninput=e=>target.querySelectorAll('.v5-pass').forEach(card=>card.hidden=!card.textContent.toLocaleLowerCase('fr').includes(e.target.value.toLocaleLowerCase('fr')));
 target.querySelectorAll('.v5-pass').forEach(card=>card.addEventListener('click',e=>{if(e.target.closest('button'))return;card.classList.toggle('v5-pass-expanded');}));
 target.querySelectorAll('[data-wallet-edit]').forEach(b=>b.onclick=()=>v5WalletForm(target,cards.find(c=>c.id===b.dataset.walletEdit)));
 target.querySelectorAll('[data-wallet-delete]').forEach(b=>b.onclick=async()=>{if(confirm('Supprimer cette carte ?'))await v5Delete(b.dataset.walletDelete);});
}
function v5WalletForm(target,item=null){
 const old=item||{};const panel=document.createElement('div');panel.className='v5-panel';panel.innerHTML=`<h3>${item?'Modifier':'Nouvelle carte ou pass'}</h3><form class="v5-form"><label>Nom<input name="name" required maxlength="70" value="${escapeHtml(old.name||'')}"></label><label>Type<select name="type"><option>Fidélité</option><option>Billet</option><option>Pass</option><option>Carte cadeau</option><option>Carte bancaire (repère masqué)</option><option>Autre</option></select></label><label>Organisme (facultatif)<input name="issuer" maxlength="60" value="${escapeHtml(old.issuer||'')}"></label><label>4 derniers chiffres facultatifs<input name="last4" inputmode="numeric" maxlength="4" pattern="[0-9]{0,4}" value="${escapeHtml(old.last4||'')}"></label><label>Expiration facultative<input name="expiry" type="month" value="${escapeHtml(old.expiry||'')}"></label><label>Texte code-barres / QR (facultatif)<input name="code" maxlength="180" value="${escapeHtml(old.code||'')}"></label><div class="v5-row"><button class="primary-button" type="submit">Enregistrer</button><button class="tool-button" type="button" id="wallet-cancel">Annuler</button></div></form>`;
 target.prepend(panel);panel.querySelector('[name=type]').value=old.type||'Fidélité';panel.querySelector('#wallet-cancel').onclick=()=>panel.remove();
 panel.querySelector('form').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target),last4=String(f.get('last4')||'');if(last4&&!/^\d{1,4}$/.test(last4)){notify('Portefeuille','Saisissez au maximum quatre chiffres.');return;}await v5Save('wallet',{name:String(f.get('name')).trim(),type:f.get('type'),issuer:String(f.get('issuer')||''),last4,expiry:f.get('expiry')||'',code:f.get('type')==='Carte bancaire (repère masqué)'?'':String(f.get('code')||'')},item?.id);panel.remove();notify('Portefeuille','Carte enregistrée.');};
}
function v5RenderCalendar(target){
 const now=new Date(),date=state.calendarDate||new Date(now.getFullYear(),now.getMonth(),1),year=date.getFullYear(),month=date.getMonth(),view=state.calendarView||'month',events=v5Items('event');
 const first=(new Date(year,month,1).getDay()+6)%7,days=new Date(year,month+1,0).getDate();
 let visibleDates=view==='day'?[new Date(date)]:view==='week'?Array.from({length:7},(_,i)=>{const d=new Date(date);d.setDate(d.getDate()-((d.getDay()+6)%7)+i);return d;}):Array.from({length:days},(_,i)=>new Date(year,month,i+1));
 const cells=(view==='month'?Array.from({length:first},()=>'<span></span>'):[]).concat(visibleDates.map(d=>{const key=d.toLocaleDateString('sv-SE'),today=key===new Date().toLocaleDateString('sv-SE');return `<button class="${today?'today':''}" data-date="${key}"><b>${d.getDate()}</b><small>${view==='month'?'':d.toLocaleDateString('fr-FR',{weekday:'short'})}</small>${events.filter(x=>x.date===key).map(x=>`<i class="calendar-dot" style="background:${escapeHtml(x.color||'#0a84ff')}"></i>`).join('')}</button>`;}));
 target.innerHTML=`<div class="app-toolbar"><button class="tool-button" id="cal-prev">‹</button><b>${view==='day'?date.toLocaleDateString('fr-FR',{dateStyle:'full'}):date.toLocaleDateString('fr-FR',{month:'long',year:'numeric'})}</b><button class="tool-button" id="cal-next">›</button><span style="flex:1"></span><select id="cal-view" class="tool-input"><option value="month" ${view==='month'?'selected':''}>Mois</option><option value="week" ${view==='week'?'selected':''}>Semaine</option><option value="day" ${view==='day'?'selected':''}>Jour</option></select><button class="tool-button" id="cal-add">＋ Événement</button></div><div class="v5-calendar ${view==='day'?'calendar-day':''}">${view==='month'?['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'].map(x=>`<b>${x}</b>`).join(''):''}${cells.join('')}</div><div class="v5-list">${events.sort((a,b)=>a.date.localeCompare(b.date)).map(e=>`<div class="v5-list-item"><span>${escapeHtml(e.date)} · ${escapeHtml(e.time||'')}</span><b>${escapeHtml(e.title)}</b><button class="tool-button" data-event-edit="${e.id}">Modifier</button><button class="tool-button" data-event-delete="${e.id}">Supprimer</button></div>`).join('')||'<p class="muted">Aucun événement enregistré.</p>'}</div>`;
 target.querySelector('#cal-prev').onclick=()=>{const d=new Date(date);d.setDate(d.getDate()-(view==='month'?30:view==='week'?7:1));state.calendarDate=d;v5RenderCalendar(target);};target.querySelector('#cal-next').onclick=()=>{const d=new Date(date);d.setDate(d.getDate()+(view==='month'?30:view==='week'?7:1));state.calendarDate=d;v5RenderCalendar(target);};
 target.querySelector('#cal-view').onchange=e=>{state.calendarView=e.target.value;v5RenderCalendar(target);};
 target.querySelector('#cal-add').onclick=()=>v5EventForm(target);
 target.querySelectorAll('[data-event-edit]').forEach(b=>b.onclick=()=>v5EventForm(target,'',events.find(x=>x.id===b.dataset.eventEdit)));
 target.querySelectorAll('[data-date]').forEach(b=>b.ondblclick=()=>v5EventForm(target,b.dataset.date));
 target.querySelectorAll('[data-event-delete]').forEach(b=>b.onclick=async()=>{if(confirm('Supprimer cet événement ?'))await v5Delete(b.dataset.eventDelete);});
}
function v5EventForm(target,date='',item=null){
 const panel=document.createElement('div');panel.className='v5-panel';
 panel.innerHTML=`<h3>${item?'Modifier':'Nouvel'} événement</h3><form class="v5-form">
 <label>Titre<input name="title" required maxlength="90" value="${escapeHtml(item?.title||'')}"></label>
 <label>Date<input name="date" type="date" required value="${escapeHtml(item?.date||date||new Date().toLocaleDateString('sv-SE'))}"></label>
 <label>Heure<input name="time" type="time" value="${escapeHtml(item?.time||'')}"></label>
 <label>Couleur<input name="color" type="color" value="${escapeHtml(item?.color||'#0a84ff')}"></label>
 <label>Rappel<select name="reminder"><option value="0">Aucun</option><option value="5">5 minutes avant</option><option value="15">15 minutes avant</option><option value="60">1 heure avant</option></select></label>
 <button class="primary-button">${item?'Enregistrer':'Créer l’événement'}</button></form>`;
 target.prepend(panel);panel.querySelector('[name=reminder]').value=String(item?.reminder||0);
 panel.querySelector('form').onsubmit=async e=>{
  e.preventDefault();const f=new FormData(e.target),title=String(f.get('title')),dateValue=String(f.get('date')),time=String(f.get('time')||'09:00'),minutes=Number(f.get('reminder'));
  await v5Save('event',{title,date:dateValue,time,color:f.get('color'),reminder:minutes},item?.id);
  if(minutes>0){const when=new Date(`${dateValue}T${time}:00`).getTime()-minutes*60000,delay=when-Date.now();if(delay>0&&delay<2147480000){const timer=setTimeout(()=>notify('Rappel calendrier',`${title} commence bientôt.`),delay);(state.localTimers||(state.localTimers=[])).push(timer);}}
  panel.remove();notify('Calendrier','Événement enregistré.');
 };
}
function v5RenderReminders(target){
 const items=v5Items('reminder').sort((a,b)=>(a.done===b.done?String(a.due||'').localeCompare(String(b.due||'')):a.done?1:-1));
 target.innerHTML=`<div class="app-toolbar"><b>Rappels</b><span style="flex:1"></span><button class="tool-button" id="reminder-add">＋ Nouveau rappel</button></div><div class="v5-list">${items.map(r=>`<div class="v5-list-item ${r.done?'done':''}"><input type="checkbox" data-reminder-check="${r.id}" ${r.done?'checked':''}><span class="${r.due&&r.due<new Date().toLocaleDateString('sv-SE')&&!r.done?'overdue':''}">${escapeHtml(r.due||'Sans échéance')}</span><b>${escapeHtml(r.title)}</b><small>${escapeHtml(r.priority||'Normale')}</small><button class="tool-button" data-reminder-edit="${r.id}">Modifier</button><button class="tool-button" data-reminder-delete="${r.id}">Supprimer</button></div>`).join('')||'<div class="empty-state"><h3>Aucun rappel</h3><p>Ajoutez une tâche avec une échéance.</p></div>'}</div>`;
 target.querySelector('#reminder-add').onclick=()=>v5ReminderForm(target);
 target.querySelectorAll('[data-reminder-edit]').forEach(b=>b.onclick=()=>v5ReminderForm(target,items.find(x=>x.id===b.dataset.reminderEdit)));
 target.querySelectorAll('[data-reminder-check]').forEach(b=>b.onchange=()=>v5Save('reminder',{done:b.checked},b.dataset.reminderCheck));
 target.querySelectorAll('[data-reminder-delete]').forEach(b=>b.onclick=async()=>{if(confirm('Supprimer ce rappel ?'))await v5Delete(b.dataset.reminderDelete);});
}
function v5ReminderForm(target,item=null){
 const panel=document.createElement('div');panel.className='v5-panel';
 panel.innerHTML=`<h3>${item?'Modifier':'Nouveau'} rappel</h3><form class="v5-form">
 <label>Tâche<input name="title" required maxlength="120" value="${escapeHtml(item?.title||'')}"></label>
 <label>Échéance<input name="due" type="date" value="${escapeHtml(item?.due||'')}"></label>
 <label>Priorité<select name="priority"><option>Normale</option><option>Haute</option><option>Basse</option></select></label>
 <button class="primary-button">Enregistrer</button></form>`;
 target.prepend(panel);panel.querySelector('[name=priority]').value=item?.priority||'Normale';
 panel.querySelector('form').onsubmit=async e=>{
  e.preventDefault();const f=new FormData(e.target),title=String(f.get('title')),due=String(f.get('due')||'');
  await v5Save('reminder',{title,due,priority:f.get('priority'),done:item?.done||false},item?.id);
  if(due){const when=new Date(`${due}T09:00:00`).getTime(),delay=when-Date.now();if(delay>0&&delay<2147480000){const timer=setTimeout(()=>notify('Rappel',`À faire aujourd’hui : ${title}`),delay);(state.localTimers||(state.localTimers=[])).push(timer);}}
  panel.remove();
 };
}
function v5RenderCalculator(target){
 target.innerHTML=`<div class="v5-calc"><div class="muted tiny">CALCULATRICE · SCIENTIFIQUE SIMPLE</div><div class="v5-calc-display" id="calc-display">${escapeHtml(state.calculator.display)}</div><div class="v5-calc-grid">${['AC','±','%','÷','7','8','9','×','4','5','6','−','1','2','3','+','sin','0','.','√','cos','π','=','⌫'].map(k=>`<button class="${['÷','×','−','+','='].includes(k)?'operator':''}" data-calc="${k}">${k}</button>`).join('')}</div><p class="muted tiny">Fonctions trigonométriques en degrés. Historique local à cette session.</p><div id="calc-history" class="v5-list"></div></div>`;
 target.querySelectorAll('[data-calc]').forEach(b=>b.onclick=()=>v5Calc(b.dataset.calc,target));
}
function v5Calc(k,target){
 const c=state.calculator,d=Number(c.display);
 if(k==='AC'){c.display='0';c.stored=null;c.operator=null;}
 else if(k==='⌫'){c.display=c.display.length>1?c.display.slice(0,-1):'0';}
 else if(k==='π'){c.display=String(Math.PI);}
 else if(k==='sin'||k==='cos'||k==='√'){const v=k==='sin'?Math.sin(d*Math.PI/180):k==='cos'?Math.cos(d*Math.PI/180):Math.sqrt(d);c.display=Number.isFinite(v)?String(Number(v.toFixed(10))):'Erreur';}
 else if(k==='%'){c.display=String(d/100);}
 else if(k==='±'){c.display=String(-d);}
 else if(['÷','×','−','+'].includes(k)){c.stored=d;c.operator=k;c.reset=true;}
 else if(k==='='){if(c.operator&&c.stored!==null){const ops={'+':(a,b)=>a+b,'−':(a,b)=>a-b,'×':(a,b)=>a*b,'÷':(a,b)=>a/b};const result=ops[c.operator](c.stored,d);const safe=Number.isFinite(result)?String(Number(result.toFixed(10))):'Erreur';const hist=target.querySelector('#calc-history');hist?.insertAdjacentHTML('afterbegin',`<div class="v5-list-item">${escapeHtml(c.stored)} ${c.operator} ${escapeHtml(c.display)} = <b>${escapeHtml(safe)}</b></div>`);c.display=safe;c.operator=null;c.stored=null;}}
 else if(/^\d$/.test(k)){c.display=c.reset?k:c.display==='0'?k:c.display+k;c.reset=false;}
 else if(k==='.'&&!c.display.includes('.'))c.display+='.';
 target.querySelector('#calc-display').textContent=c.display;
}
function v5RenderClock(target){
 target.innerHTML=`<div class="v5-app-grid"><section class="v5-panel"><h3>Horloge mondiale</h3><div id="world-clocks" class="v5-list"></div></section><section class="v5-panel"><h3>Chronomètre</h3><div id="stopwatch-display" class="v5-calc-display">00:00.0</div><div class="v5-row"><button class="primary-button" id="sw-toggle">Démarrer</button><button class="tool-button" id="sw-reset">Réinitialiser</button></div></section><section class="v5-panel"><h3>Minuteur</h3><div class="v5-row"><input id="timer-min" type="number" min="0" max="999" value="5" style="width:90px"><span>minutes</span><button class="primary-button" id="timer-start">Démarrer</button><button class="tool-button" id="timer-stop">Arrêter</button></div><b id="timer-display">05:00</b></section><section class="v5-panel"><h3>Alarmes locales</h3><p class="muted small">Les alarmes fonctionnent tant que cet onglet reste ouvert.</p><input type="time" id="alarm-time"><button class="tool-button" id="alarm-add">Ajouter</button><div id="alarm-list"></div></section></div>`;
 const renderWorld=()=>{const cities=[['Paris','Europe/Paris'],['Londres','Europe/London'],['New York','America/New_York'],['Tokyo','Asia/Tokyo'],['Sydney','Australia/Sydney']];$('world-clocks').innerHTML=cities.map(([n,tz])=>`<div class="v5-list-item"><b>${n}</b><span style="margin-left:auto">${new Intl.DateTimeFormat('fr-FR',{timeZone:tz,hour:'2-digit',minute:'2-digit',second:'2-digit'}).format(new Date())}</span></div>`).join('');};
 renderWorld();if(state.clockInterval)clearInterval(state.clockInterval);state.clockInterval=setInterval(()=>{renderWorld();sw();},1000);
 const sw=()=>{const v=state.stopwatch.elapsed+(state.stopwatch.running?Date.now()-state.stopwatch.started:0);$('stopwatch-display').textContent=`${String(Math.floor(v/60000)).padStart(2,'0')}:${String(Math.floor(v/1000)%60).padStart(2,'0')}.${Math.floor(v%1000/100)}`;};sw();
 target.querySelector('#sw-toggle').onclick=()=>{if(state.stopwatch.running){state.stopwatch.elapsed+=Date.now()-state.stopwatch.started;state.stopwatch.running=false;}else{state.stopwatch.started=Date.now();state.stopwatch.running=true;}target.querySelector('#sw-toggle').textContent=state.stopwatch.running?'Pause':'Reprendre';};
 target.querySelector('#sw-reset').onclick=()=>{state.stopwatch={started:0,elapsed:0,running:false};target.querySelector('#sw-toggle').textContent='Démarrer';sw();};
 const timer=target.querySelector('#timer-display');target.querySelector('#timer-start').onclick=()=>{if(state.timerInterval)clearInterval(state.timerInterval);let left=Math.max(1,Number(target.querySelector('#timer-min').value)*60);const tick=()=>{timer.textContent=`${String(Math.floor(left/60)).padStart(2,'0')}:${String(left%60).padStart(2,'0')}`;if(left--<=0){clearInterval(state.timerInterval);sound('notify');notify('Minuteur','Le temps est écoulé.');}};tick();state.timerInterval=setInterval(tick,1000);};
 target.querySelector('#timer-stop').onclick=()=>{clearInterval(state.timerInterval);state.timerInterval=null;};
 const alarms=[];target.querySelector('#alarm-add').onclick=()=>{const t=target.querySelector('#alarm-time').value;if(!t)return;const [hh,mm]=t.split(':').map(Number),now=new Date(),when=new Date();when.setHours(hh,mm,0,0);if(when<=now)when.setDate(when.getDate()+1);const delay=when-now;const id=setTimeout(()=>{sound('notify');notify('Alarme',`Il est ${t}.`);},delay);alarms.push({t,id});target.querySelector('#alarm-list').textContent='Alarmes locales : '+alarms.map(a=>a.t).join(', ');notify('Horloge',`Alarme locale programmée pour ${t}.`);};
}
async function v5RenderWeather(target){
 target.innerHTML=`<div class="v5-app-grid"><section class="v5-panel"><h3>Météo</h3><form id="weather-form" class="v5-row"><input id="weather-city" placeholder="Rechercher une ville" required><button class="primary-button">Rechercher</button><button type="button" class="tool-button" id="weather-location">Ma position</button></form><div id="weather-result"><p class="muted">Recherchez une ville pour afficher la météo.</p></div></section></div>`;
 const load=async(q)=>{const out=$('weather-result');out.textContent='Chargement…';try{let lat,lon,name;if(q==='__geo'){const pos=await new Promise((res,rej)=>navigator.geolocation.getCurrentPosition(res,rej,{timeout:8000}));lat=pos.coords.latitude;lon=pos.coords.longitude;name='Votre position';}else{const g=await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=1&language=fr&format=json`);if(!g.ok)throw new Error('Service de géocodage indisponible.');const j=await g.json(),place=j.results?.[0];if(!place)throw new Error('Ville introuvable.');lat=place.latitude;lon=place.longitude;name=[place.name,place.country].filter(Boolean).join(', ');}
 const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&hourly=temperature_2m,precipitation_probability&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=7&timezone=auto`);if(!r.ok)throw new Error('Prévisions momentanément indisponibles.');const j=await r.json();out.innerHTML=`<div class="v5-weather-hero"><small>${escapeHtml(name)}</small><h2>${Math.round(j.current.temperature_2m)} °C</h2><p>Ressenti ${Math.round(j.current.apparent_temperature)} °C · Vent ${Math.round(j.current.wind_speed_10m)} km/h</p></div><h3>Prochaines heures</h3><div class="v5-list">${j.hourly.time.slice(0,12).map((t,i)=>`<div class="v5-list-item"><b>${new Date(t).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})}</b><span style="margin-left:auto">${Math.round(j.hourly.temperature_2m[i])} °C · ${j.hourly.precipitation_probability[i]} % pluie</span></div>`).join('')}</div><h3>Prévisions sur 7 jours</h3><div class="v5-list">${j.daily.time.map((d,i)=>`<div class="v5-list-item"><b>${new Date(d+'T12:00:00').toLocaleDateString('fr-FR',{weekday:'long',day:'numeric'})}</b><span style="margin-left:auto">${Math.round(j.daily.temperature_2m_min[i])}° / ${Math.round(j.daily.temperature_2m_max[i])}°</span></div>`).join('')}</div>`;}catch(e){out.innerHTML=`<p class="error-message">${escapeHtml(e.message||'Erreur réseau.')}</p>`;}};
 target.querySelector('#weather-form').onsubmit=e=>{e.preventDefault();load(target.querySelector('#weather-city').value.trim());};target.querySelector('#weather-location').onclick=()=>load('__geo');
}
function v5RenderTerminal(target){
 target.innerHTML=`<div class="v5-terminal" id="terminal-output">Jacopo OS Terminal 5.0
Environnement local sécurisé — aucune commande système réelle.
Tapez <b>help</b> pour la liste des commandes.</div><form id="terminal-form" class="v5-row"><span>jacopo@portal:~$</span><input id="terminal-input" autocomplete="off" spellcheck="false" aria-label="Commande terminal"></form>`;
 const output=target.querySelector('#terminal-output'),form=target.querySelector('#terminal-form'),input=target.querySelector('#terminal-input');
 const commands={
  help:()=>`Commandes : help, ls, cd, open [application], echo [texte], date, clear, whoami, neofetch`,
  ls:()=>state.items.filter(i=>!i.deleted).map(i=>`${i.type==='folder'?'d':'-'}  ${i.name}`).join(String.fromCharCode(10))||'Espace vide',
  cd:()=>`Répertoire virtuel : /${state.explorerOptions?.parentId||'Mon espace'}`,
  open:(a)=>{const id=Object.keys(APP_NAMES).find(k=>k===a||APP_NAMES[k].toLowerCase()===a);if(id)openApp(id);return id?`Ouverture de ${APP_NAMES[id]}`:'Application inconnue.';},
  echo:(...a)=>a.join(' '),date:()=>new Date().toLocaleString('fr-FR'),clear:()=>{output.textContent='';return '';},
  whoami:()=>state.user?.email||'invité',
  neofetch:()=>`  JACOPO OS PORTAL 5.0
  Session : ${state.user?.displayName||'Utilisateur'}
  Stockage : Google Drive personnel
  Base : Firestore temps réel
  Terminal : bac à sable sécurisé`
 };
 form.onsubmit=e=>{e.preventDefault();const raw=input.value.trim();if(!raw)return;const [cmd,...args]=raw.split(/\s+/);let result=commands[cmd]?.(...args);if(!commands[cmd])result='Commande inconnue. Tapez help.';if(cmd==='clear'){input.value='';return;}output.insertAdjacentText('beforeend',String.fromCharCode(10,10)+'$ '+raw+String.fromCharCode(10)+String(result??''));output.scrollTop=output.scrollHeight;input.value='';};
}
function v5RenderNotifications(target){
 const all=state.appData.filter(x=>x.kind==='notification').sort((a,b)=>String(b.createdAt||'').localeCompare(String(a.createdAt||'')));
 target.innerHTML=`<div class="app-toolbar"><b>Centre de notifications</b><span style="flex:1"></span><button class="tool-button" id="notif-dnd">${state.dnd?'Désactiver Ne pas déranger':'Ne pas déranger'}</button><button class="tool-button" id="notif-clear">Effacer l’historique</button></div><div class="v5-list">${all.map(n=>`<div class="v5-list-item"><div><b>${escapeHtml(n.title)}</b><p class="muted small">${escapeHtml(n.message)}</p></div><small>${escapeHtml(n.when||'')}</small><button class="tool-button" data-notif-delete="${n.id}">×</button></div>`).join('')||'<p class="muted">Aucune notification enregistrée.</p>'}</div>`;
 target.querySelector('#notif-dnd').onclick=()=>{state.dnd=!state.dnd;notify('Ne pas déranger',state.dnd?'Activé':'Désactivé');v5RenderNotifications(target);};
 target.querySelector('#notif-clear').onclick=async()=>{if(confirm('Effacer tout l’historique ?'))for(const n of all)await v5Delete(n.id);};
 target.querySelectorAll('[data-notif-delete]').forEach(b=>b.onclick=()=>v5Delete(b.dataset.notifDelete));
}
const v5RenderAppBase=renderApp;
renderApp=function(app,extra={}){
 const target=$('content-'+app);if(!target)return;const win=state.windows.get(app);
 if(app==='wallet')v5RenderWallet(target);else if(app==='calendar')v5RenderCalendar(target);else if(app==='reminders')v5RenderReminders(target);else if(app==='calculator')v5RenderCalculator(target);else if(app==='clock')v5RenderClock(target);else if(app==='weather')v5RenderWeather(target);else if(app==='terminal')v5RenderTerminal(target);else if(app==='notifications')v5RenderNotifications(target);else v5RenderAppBase(app,extra);
 if(app==='notes'){const bar=target.querySelector('.app-toolbar');if(bar&&!bar.querySelector('[data-v5-copy-note]')){const copy=document.createElement('button');copy.className='tool-button';copy.dataset.v5CopyNote='1';copy.textContent='Copier le texte';copy.onclick=async()=>{const note=state.items.find(i=>i.id===state.activeNote);if(!note)return notify('Bloc-notes','Aucune note sélectionnée.');try{await navigator.clipboard.writeText(note.content||'');notify('Presse-papiers','Texte de la note copié.','success');}catch{notify('Presse-papiers','Le navigateur a refusé l’accès au presse-papiers.','error');}};const share=document.createElement('button');share.className='tool-button';share.textContent='Partager';share.onclick=async()=>{const note=state.items.find(i=>i.id===state.activeNote);if(!note)return;if(navigator.share){try{await navigator.share({title:note.name,text:note.content||''});}catch{}}else{try{await navigator.clipboard.writeText(note.content||'');notify('Partager','Partage non disponible : texte copié.');}catch{notify('Partager','Partage indisponible sur ce navigateur.');}}};bar.append(copy,share);}}
 if(win)win.refresh=(args)=>renderApp(app,args||{});
};
const v5NotifyBase=notify;
notify=function(title,message,kind='info'){
 if(state.dnd&&title!=='Ne pas déranger')return;
 v5NotifyBase(title,message,kind);
 if(state.user&&state.fb&&!state.dnd&&title!=='Bienvenue'){
   const doc={title:String(title).slice(0,90),message:String(message).slice(0,300),when:new Date().toLocaleString('fr-FR')};
   v5Save('notification',doc).catch(()=>{});
 }
 sound(kind==='error'?'error':kind==='success'?'success':'notify');
};

async function v5UploadWallpaper(file){
 if(!file||!file.type.startsWith('image/')){notify('Fond d’écran','Choisissez un fichier image valide.','error');return;}
 state.pendingWallpaperFile=file;
 const preview=URL.createObjectURL(file);
 const img=$('wallpaper-v5-preview');if(img){img.src=preview;img.classList.remove('hidden');}
 if(!driveReady()){
   notify('Google Drive nécessaire','Votre image est conservée temporairement. Connectez Google Drive pour la synchroniser.');
   const area=$('wallpaper-v5-actions');if(area)area.innerHTML='<button class="primary-button" id="wallpaper-connect-drive">Connecter Google Drive et enregistrer</button>';
   $('wallpaper-connect-drive')?.addEventListener('click',async()=>{await connectDrive();if(driveReady())await v5UploadWallpaper(state.pendingWallpaperFile);});
   return;
 }
 try{
   const folder=await ensureDriveFolder(),meta={name:`Fond d’écran — ${file.name}`,parents:[folder],mimeType:file.type,description:'Fond d’écran personnel Jacopo OS Portal'};
   const init=await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&fields=id,name,mimeType,size,modifiedTime',{method:'POST',headers:driveHeaders({'Content-Type':'application/json; charset=UTF-8','X-Upload-Content-Type':file.type,'X-Upload-Content-Length':String(file.size)}),body:JSON.stringify(meta)});
   if(!init.ok)throw new Error(`Drive (${init.status}) : initialisation impossible.`);
   const url=init.headers.get('Location');if(!url)throw new Error('URL de transfert Drive indisponible.');
   const result=await driveXhrUpload(url,{method:'PUT',headers:{'Content-Type':file.type},body:file,label:file.name});
   await savePrefs({wallpaper:'photo',wallpaperDriveFileId:result.id,wallpaperImage:null,wallpaperFit:$('wallpaper-fit')?.value||'cover'});
   state.pendingWallpaperFile=null;await loadWallpaperFromDrive();notify('Fond d’écran','Votre image a été enregistrée dans votre Drive personnel.','success');
 }catch(e){notify('Import du fond impossible',e.message||'Erreur Drive.','error');}
}
function v5AddWallpaperControls(target){
 const picker=$('wallpaper-picker-v5');
 target.innerHTML=`<h2>Fond d’écran</h2><p class="muted small">Importez une image personnelle, choisissez une photo Drive, une URL ou un fond intégré.</p><div class="wallpaper-settings-grid"><button data-wallpaper="golden-gate"><img src="../assets/wallpapers/thumbs/golden-gate-sunset.jpg" alt=""><span>Golden Gate</span></button><button data-wallpaper="golden-bay"><img src="../assets/wallpapers/thumbs/golden-gate-bay.jpg" alt=""><span>Baie</span></button><button data-wallpaper="yosemite"><img src="../assets/wallpapers/thumbs/yosemite-valley.jpg" alt=""><span>Yosemite</span></button><button data-wallpaper="big-sur"><img src="../assets/wallpapers/thumbs/big-sur-mcway-falls.jpg" alt=""><span>Big Sur</span></button><button data-wallpaper="fog"><img src="../assets/wallpapers/thumbs/big-sur-fog.jpg" alt=""><span>Brume</span></button></div><div class="v5-panel"><div class="v5-row"><button class="primary-button" id="wallpaper-import">Importer une image…</button><input id="wallpaper-url-v5" placeholder="https://exemple.com/image.jpg"><button class="tool-button" id="wallpaper-url-apply">Utiliser l’URL</button></div><div class="v5-row"><select id="wallpaper-existing-photo" class="tool-input"><option value="">Choisir une photo déjà dans Drive…</option>${state.items.filter(x=>!x.deleted&&fileKind(x)==='image'&&x.driveFileId).map(x=>`<option value="${x.id}">${escapeHtml(x.name)}</option>`).join('')}</select><button class="tool-button" id="wallpaper-use-existing">Utiliser cette photo</button></div><label class="setting-row">Mode d’affichage <select id="wallpaper-fit"><option value="cover">Remplir</option><option value="contain">Centrer / Ajuster</option><option value="100% 100%">Étirer</option></select></label><img id="wallpaper-v5-preview" class="wallpaper-import-preview hidden" alt="Aperçu du fond d’écran"><div id="wallpaper-v5-actions"></div></div>`;
 target.querySelectorAll('[data-wallpaper]').forEach(b=>b.onclick=()=>savePrefs({wallpaper:b.dataset.wallpaper,wallpaperAsset:{type:'default'},wallpaperDriveFileId:null,wallpaperImage:null}));
 target.querySelector('#wallpaper-import').onclick=()=>picker.click();
 target.querySelector('#wallpaper-use-existing').onclick=()=>{const item=state.items.find(x=>x.id===target.querySelector('#wallpaper-existing-photo').value);if(!item?.driveFileId){notify('Fond d’écran','Choisissez une photo disponible dans Drive.');return;}savePrefs({wallpaper:'photo',wallpaperDriveFileId:item.driveFileId,wallpaperImage:null,wallpaperFit:target.querySelector('#wallpaper-fit').value});loadWallpaperFromDrive();notify('Fond d’écran','Photo Drive appliquée.');};
 target.querySelector('#wallpaper-url-apply').onclick=()=>{const url=target.querySelector('#wallpaper-url-v5').value.trim();try{const u=new URL(url);if(!['http:','https:'].includes(u.protocol))throw 0;savePrefs({wallpaper:'photo',wallpaperImage:u.href,wallpaperDriveFileId:null,wallpaperFit:target.querySelector('#wallpaper-fit').value});$('desktop').style.setProperty('--photo-wallpaper',`url("${u.href}")`);notify('Fond d’écran','URL appliquée. La disponibilité dépend du serveur distant.');}catch{notify('URL invalide','Saisissez une URL HTTP ou HTTPS valide.','error');}};
 target.querySelector('#wallpaper-fit').value=state.prefs.wallpaperFit||'cover';
 picker.onchange=()=>{const file=picker.files?.[0];if(file)v5UploadWallpaper(file);picker.value='';};
}
const v5RenderSettingsTab=renderSettingsTab;
renderSettingsTab=function(el){
 if(state.settingsTab==='wallpaper'){v5AddWallpaperControls(el);return;}
 if(state.settingsTab==='about'){v5RenderSettingsTab(el);const row=document.createElement('div');row.className='v5-row';row.innerHTML='<button class="tool-button" id="v5-copy-portal">Copier le lien du portail</button><button class="tool-button" id="v5-share-portal">Partager le portail</button>';el.append(row);row.querySelector('#v5-copy-portal').onclick=async()=>{try{await navigator.clipboard.writeText(location.href);notify('Presse-papiers','Lien du portail copié.','success');}catch{notify('Presse-papiers','Impossible de copier le lien.','error');}};row.querySelector('#v5-share-portal').onclick=async()=>{if(navigator.share){try{await navigator.share({title:'Jacopo OS Portal',url:location.href});}catch{}}else notify('Partager','Le partage système n’est pas disponible dans ce navigateur.');};return;}
 if(state.settingsTab==='appearance'){
   v5RenderSettingsTab(el);
   const area=el.querySelector('.setting-row:last-of-type')||el;
   const extra=document.createElement('div');extra.innerHTML=`<div class="setting-row"><span>Intensité de la réfraction</span><input id="v5-glass-intensity" type="range" min="0" max="100" value="${state.prefs.glassIntensity??55}"></div><div class="setting-row"><span>Volume des sons</span><input id="v5-sound-volume" type="range" min="0" max="100" value="${state.prefs.soundVolume??55}"></div><div class="setting-row"><span>Retour haptique (si disponible)</span><input id="v5-haptics" type="checkbox" ${state.prefs.haptics?'checked':''}></div>`;
   el.append(extra);el.querySelector('#v5-glass-intensity').oninput=e=>{savePrefs({glassIntensity:Number(e.target.value)});buildLiquidLens();};
   el.querySelector('#v5-sound-volume').oninput=e=>savePrefs({soundVolume:Number(e.target.value)});
   el.querySelector('#v5-haptics').onchange=e=>savePrefs({haptics:e.target.checked});return;
 }
 v5RenderSettingsTab(el);
};
const v5ApplyPrefsBase=applyPrefs;
applyPrefs=function(){
 v5ApplyPrefsBase();
 document.documentElement.style.setProperty('--lqg-disp',String((state.prefs.glassIntensity??55)/100*.5));
 const f=$('lens')?.querySelector('feDisplacementMap');if(f)f.setAttribute('scale',String(-100-Math.round((state.prefs.glassIntensity??55)*2.2)));
 if(state.prefs.wallpaperFit)$('desktop')?.style.setProperty('--wallpaper-fit',state.prefs.wallpaperFit);
};
const v5SetupDropImportBase=setupDropImport;
setupDropImport=function(){
 v5SetupDropImportBase();
 const layer=$('window-layer');if(!layer||layer.dataset.v5FileDrop)return;layer.dataset.v5FileDrop='1';
 layer.addEventListener('dragover',e=>{if(e.dataTransfer.types.includes('application/x-jacopo-item')){const folder=e.target.closest('.file-card[data-id]');if(folder&&state.items.find(i=>i.id===folder.dataset.id)?.type==='folder'){e.preventDefault();folder.classList.add('dock-drop-target');}}});
 layer.addEventListener('dragleave',e=>e.target.closest('.file-card')?.classList.remove('dock-drop-target'));
 layer.addEventListener('drop',async e=>{const folder=e.target.closest('.file-card[data-id]');const id=e.dataTransfer.getData('application/x-jacopo-item');if(!id||!folder||id===folder.dataset.id)return;const dest=state.items.find(i=>i.id===folder.dataset.id);if(dest?.type==='folder'){e.preventDefault();folder.classList.remove('dock-drop-target');await updateItem(id,{parentId:dest.id});notify('Explorateur','Élément déplacé.');}});
};
const v5OpenAppBase=openApp;
openApp=function(app,extra={}){
 v5OpenAppBase(app,extra);
 const win=state.windows.get(app);if(win){
   const traffic=win.el.querySelector('.traffic');
   if(traffic&&!traffic.dataset.v5Symbols){traffic.dataset.v5Symbols='1';}const max=win.el.querySelector('.traffic .max');if(max&&!max.dataset.v5Full){max.dataset.v5Full='1';max.onclick=e=>{if(e.altKey){toggleWindowZoom(win.el);}else toggleFullscreenWindow(win.el);};}
 }
 updateDock();
};
function setupV5DockApps(){
 const dock=$('dock');if(!dock)return;
 if(!dock.dataset.v5ContextMenu){dock.dataset.v5ContextMenu='1';dock.addEventListener('contextmenu',e=>{const b=e.target.closest('.dock-app[data-app]');if(!b)return;e.preventDefault();e.stopImmediatePropagation();const app=b.dataset.app,win=state.windows.get(app);showContext(e.clientX,e.clientY,[['Ouvrir',()=>openApp(app)],...(win?[['Réduire',()=>minimizeWindow(app)],['Fermer',()=>closeWindow(app)]]:[]),['Retirer du Dock',()=>{b.remove();savePrefs({dockApps:[...dock.querySelectorAll('.dock-app[data-app]')].map(x=>x.dataset.app)}); }]]);},true);}
 const dockApps=(state.prefs.dockApps||['explorer','notes','photos','music','browser','settings','wallet','calendar','reminders','calculator']).filter(app=>app!=='terminal');
 dock.querySelectorAll('.dock-app[data-app]').forEach(b=>{if(!dockApps.includes(b.dataset.app))b.remove();});
 for(const app of dockApps){if(!APP_NAMES[app]||dock.querySelector(`[data-app="${app}"]`))continue;const b=document.createElement('button');b.className='dock-app';b.dataset.app=app;b.draggable=true;b.title=APP_NAMES[app];b.innerHTML=`<span class="app-glyph">${iconSvg(app)}</span>`;b.onclick=()=>{const w=state.windows.get(app);if(w&&w.el.style.display!=='none')minimizeWindow(app);else if(w)restoreWindowFromDock(app);else openApp(app);};dock.insertBefore(b,$('dock-minimized'));}
 const systemAnchor=dock.querySelector('.dock-system');if(systemAnchor){const fragment=document.createDocumentFragment();dockApps.forEach(app=>{const button=dock.querySelector(`.dock-app[data-app="${app}"]`);if(button)fragment.append(button);});dock.insertBefore(fragment,systemAnchor);}
 dock.querySelectorAll('.dock-app[data-app]').forEach(b=>{b.draggable=true;if(b.dataset.v5Click)return;b.dataset.v5Click='1';b.onclick=()=>{const app=b.dataset.app,w=state.windows.get(app);if(w&&w.el.style.display!=='none')minimizeWindow(app);else if(w)restoreWindowFromDock(app);else openApp(app);};});
}
const v5CloseWindowBase=closeWindow;
closeWindow=function(app){
 if(app==='clock'&&state.clockInterval){clearInterval(state.clockInterval);state.clockInterval=null;}
 sound('close');return v5CloseWindowBase(app);
};
function toggleFullscreenWindow(el){
 if(!el)return;
 if(el.classList.contains('window-fullscreen')){const r=JSON.parse(el.dataset.fullscreenRect||'{}');Object.assign(el.style,{left:r.left||'80px',top:r.top||'60px',width:r.width||'720px',height:r.height||'520px'});el.classList.remove('window-fullscreen');delete el.dataset.fullscreenRect;}
 else{el.dataset.fullscreenRect=JSON.stringify({left:el.style.left,top:el.style.top,width:el.style.width,height:el.style.height});el.classList.add('window-fullscreen');Object.assign(el.style,{left:'0px',top:'36px',width:'100vw',height:'calc(100vh - 112px)'});}
}
function setupV5(){
 buildLiquidLens();setupGlassPointer();setupV5ButtonFeedback();setupV5DockDrop();setupV5DockApps();
 const picker=$('wallpaper-picker-v5');if(picker)picker.onchange=()=>{const f=picker.files?.[0];if(f)v5UploadWallpaper(f);};
 document.querySelectorAll('#dock .dock-app').forEach(b=>{b.addEventListener('contextmenu',e=>{e.preventDefault();const app=b.dataset.app,win=state.windows.get(app);showContext(e.clientX,e.clientY,[['Ouvrir',()=>openApp(app)],...(win?[['Réduire',()=>minimizeWindow(app)],['Fermer',()=>closeWindow(app)]]:[]),['Retirer du Dock',()=>b.remove()]]);});});
 // Open the new applications from Spotlight / Launchpad / desktop menu.
 renderLaunchpadV5('');
}
function renderLaunchpadV5(q=''){
 const grid=$('launchpad-grid');if(!grid)return;
 const apps=Object.entries(APP_NAMES).filter(([id,name])=>name.toLowerCase().includes(q.toLowerCase()));
 grid.innerHTML=apps.map(([id,name])=>`<button class="launch-app" data-launch="${id}"><span class="launch-icon">${iconSvg(id)}</span><span>${escapeHtml(name)}</span></button>`).join('');
 grid.querySelectorAll('[data-launch]').forEach(b=>{b.onclick=()=>{openApp(b.dataset.launch);$('launchpad').classList.add('hidden');};b.addEventListener('contextmenu',e=>{e.preventDefault();const app=b.dataset.launch;showContext(e.clientX,e.clientY,[['Ouvrir',()=>openApp(app)],['Ajouter au Dock',()=>{const current=state.prefs.dockApps||['explorer','notes','photos','music','browser','settings','wallet','calendar','reminders','calculator'];if(!current.includes(app)){savePrefs({dockApps:[...current,app]});setupV5DockApps();notify('Dock',`${APP_NAMES[app]} ajouté au Dock.`);}}]]);});});
}
const v5OpenLaunchpadBase=openLaunchpad;
openLaunchpad=function(){renderLaunchpadV5('');$('launchpad').classList.remove('hidden');$('mission-control').classList.add('hidden');setTimeout(()=>$('launchpad-search').focus(),40);};
$('launchpad-search')?.addEventListener('input',e=>renderLaunchpadV5(e.target.value));
const v5SearchGlobalBase=searchGlobal;
searchGlobal=function(q){
 v5SearchGlobalBase(q);
 if(!q)return;
 const host=$('search-results'),extra=[];
 Object.entries(APP_NAMES).filter(([id,n])=>n.toLowerCase().includes(q.toLowerCase())&&!host.querySelector(`[data-app="${id}"]`)).forEach(([id,n])=>extra.push({id,n}));
 extra.forEach(({id,n})=>{const b=document.createElement('button');b.className='search-result';b.dataset.app=id;b.innerHTML=`<span class="search-result-icon">${iconSvg(id)}</span><span>${escapeHtml(n)}</span>`;b.onclick=()=>{openApp(id);$('search-panel').classList.add('hidden');};host.append(b);});
}
const v5SavePrefsBase=savePrefs;
savePrefs=async function(patch){await v5SavePrefsBase(patch);applyPrefs();};
function v5AddNotificationHistory(title,message){
 if(!state.user||!state.fb||state.dnd)return;
 v5Save('notification',{title:String(title).slice(0,90),message:String(message).slice(0,300),when:new Date().toLocaleString('fr-FR')}).catch(()=>{});
}
function v5SetupMenuExtensions(){
 const menus=document.querySelectorAll('.menu-item');
 menus.forEach(b=>{if(b.dataset.v5Menus)return;b.dataset.v5Menus='1';});
}
setupV5();
setTimeout(()=>{if(state.user){setupV5DockApps();buildLiquidLens();}},800);


/* ───────────────── Jacopo OS Portal V6 — Réglages, Shop et Pack ───────────────── */
Object.assign(APP_NAMES,{shop:'Shop Jacopo', 'jacopo-text':'Jacopo Texte','jacopo-sheet':'Jacopo Tableur','jacopo-slides':'Jacopo Présentation','jacopo-pdf':'Jacopo PDF'});
Object.assign(WINDOW_TITLES,{shop:'Shop Jacopo','jacopo-text':'Jacopo Texte','jacopo-sheet':'Jacopo Tableur','jacopo-slides':'Jacopo Présentation','jacopo-pdf':'Jacopo PDF'});
state.installedApps=state.installedApps||[];
state.v6SessionStart=Date.now();
state.v6DocTimers=state.v6DocTimers||new Map();
state.v6Libs=state.v6Libs||new Map();
state.v6OpenDocuments=state.v6OpenDocuments||new Map();
state.v6DefaultApps=state.v6DefaultApps||state.prefs.defaultApps||{};
state.v6SettingsSection='general';
Object.assign(state.prefs,{glassIntensity:state.prefs.glassIntensity??Math.round((state.prefs.glass??.48)*100),soundVolume:state.prefs.soundVolume??55,textScale:state.prefs.textScale??100,dockMagnification:state.prefs.dockMagnification??38,dockPosition:'bottom',notificationsEnabled:state.prefs.notificationsEnabled??true});
state.v6ShopCategory='Tout';
state.v6ShopQuery='';
state.v6PendingFile=null;

const V6_SYSTEM_APPS=['explorer','notes','photos','music','browser','settings','trash','shop'];
const V6_PACK_APPS=['jacopo-text','jacopo-sheet','jacopo-slides','jacopo-pdf'];
const v6IconSvgBase=iconSvg;
iconSvg=function(name){return name==='shop'||V6_PACK_APPS.includes(name)?v6Icon(name):v6IconSvgBase(name);};
const V6_APP_INFO={
 'jacopo-text':{name:'Jacopo Texte',short:'Texte',tag:'DOC',description:'Rédigez des documents, structurez vos idées et exportez en DOCX ou PDF.',category:'Productivité',version:'7.0.0',size:'~1,2 Mo + bibliothèque à la demande',permissions:'Fichiers choisis, Google Drive personnel',color:'#3978d8',new:true},
 'jacopo-sheet':{name:'Jacopo Tableur',short:'Tableur',tag:'XLS',description:'Organisez vos données, utilisez des formules et créez des graphiques simples.',category:'Productivité',version:'7.0.0',size:'~2,5 Mo + bibliothèque à la demande',permissions:'Fichiers choisis, Google Drive personnel',color:'#27865b',new:true},
 'jacopo-slides':{name:'Jacopo Présentation',short:'Présentation',tag:'PRE',description:'Créez des diapositives claires, ajoutez des visuels et présentez en plein écran.',category:'Productivité',version:'7.0.0',size:'~1,8 Mo + bibliothèque à la demande',permissions:'Fichiers choisis, Google Drive personnel',color:'#d16b42',new:true},
 'jacopo-pdf':{name:'Jacopo PDF',short:'PDF',tag:'PDF',description:'Lisez vos PDF, annotez-les, ajoutez une signature et exportez une copie.',category:'Productivité',version:'7.0.0',size:'~3 Mo + bibliothèque à la demande',permissions:'Fichiers PDF choisis, Google Drive personnel',color:'#c34d55',new:true}
};
const V6_CATALOG=[
 {id:'jacopo-pack',name:'Pack Jacopo OS',subtitle:'Texte · Tableur · Présentation · PDF',description:'Les quatre outils essentiels de création et de lecture de documents, conçus pour fonctionner ensemble dans Jacopo OS.',category:'Productivité',version:'7.0.0',size:'~8,5 Mo au total, chargement à la demande',permissions:'Fichiers sélectionnés et Google Drive personnel',new:true,bundle:V6_PACK_APPS,featured:true,color:'#536fbd'},
 ...V6_PACK_APPS.map(id=>({id,...V6_APP_INFO[id]}))
];
const V6_LIB_URLS={
 xlsx:'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/+esm',
 mammoth:'https://cdn.jsdelivr.net/npm/mammoth@1.8.0/+esm',
 docx:'https://cdn.jsdelivr.net/npm/docx@8.5.0/+esm',
 pptxgen:'https://cdn.jsdelivr.net/npm/pptxgenjs@3.12.0/+esm',
 pdfjs:'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs',
 pdflib:'https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/+esm'
};
async function v6LoadLib(name){
 if(state.v6Libs.has(name))return state.v6Libs.get(name);
 const url=V6_LIB_URLS[name];if(!url)throw new Error('Bibliothèque non référencée.');
 const promise=import(url);state.v6Libs.set(name,promise);
 try{const m=await promise;return m.default&&typeof m.default==='object'?{...m.default,...m}:m;}catch(e){state.v6Libs.delete(name);throw new Error(`La bibliothèque ${name} n’a pas pu être chargée. Vérifiez la connexion ou le CDN puis réessayez.`);}
}
function v6IsInstalled(id){return V6_SYSTEM_APPS.includes(id)||state.installedApps.includes(id);}
const V6_LOGO_COLORS={shop:['#667eea','#344b91'],explorer:['#f5c45b','#d58a32'],notes:['#f3d56b','#b58b32'],photos:['#ee8b7b','#8b65cf'],music:['#aa91ed','#5d4cb5'],browser:['#64c3df','#3177bb'],settings:['#aebbd0','#586a88'],trash:['#a8b5c5','#637187'],wallet:['#58b4d8','#236d9b'],calendar:['#ed8d82','#b84c60'],reminders:['#8cc6a0','#428a6a'],calculator:['#9caec7','#4b617e'],clock:['#7fb4d5','#426a9a'],weather:['#f3c76e','#5598cb'],terminal:['#65748a','#202b3d'],notifications:['#d6a5ca','#77558e'],'jacopo-text':['#5d9af0','#244caa'],'jacopo-sheet':['#56b989','#176a4a'],'jacopo-slides':['#ef9868','#a94736'],'jacopo-pdf':['#e87983','#922f48']};
const V6_LOGO_SHAPES={
 shop:'<path d="M18 22h28l-3 25H21z" fill="#fff"/><path d="M24 22v-5a8 8 0 0 1 16 0v5" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M25 33h14" stroke="#667eea" stroke-width="3" stroke-linecap="round"/>',
 explorer:'<path d="M9 22a5 5 0 0 1 5-5h14l6 6h16a5 5 0 0 1 5 5v17a5 5 0 0 1-5 5H14a5 5 0 0 1-5-5z" fill="#fff"/><path d="M10 30h44l-4 14a5 5 0 0 1-5 4H15a5 5 0 0 1-5-4z" fill="#d9eaff"/>',
 notes:'<rect x="17" y="11" width="30" height="42" rx="5" fill="#fff"/><path d="M23 23h18M23 31h18M23 39h13" stroke="#d1a13d" stroke-width="3" stroke-linecap="round"/><path d="M17 18h30" stroke="#ed8b72" stroke-width="4"/>',
 photos:'<circle cx="32" cy="32" r="19" fill="none" stroke="#fff" stroke-width="8"/><path d="M32 13v19l16-10M51 32H32l10 17M32 51V32L16 42M13 32h19L22 15" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>',
 music:'<path d="M39 13v27a8 8 0 1 1-6-7.7V21l17-4v20a8 8 0 1 1-6-7.7V13z" fill="#fff"/>',
 browser:'<circle cx="32" cy="32" r="20" fill="none" stroke="#fff" stroke-width="4"/><path d="M12 32h40M32 12c10 10 10 30 0 40M32 12c-10 10-10 30 0 40" fill="none" stroke="#fff" stroke-width="3"/>',
 settings:'<path d="m28 10 8 0 2 7 6 3 6-3 5 8-5 5v6l5 5-5 8-6-3-6 3-2 7h-8l-2-7-6-3-6 3-5-8 5-5v-6l-5-5 5-8 6 3 6-3z" fill="#fff"/><circle cx="32" cy="32" r="7" fill="#64748b"/>',
 trash:'<path d="M17 21h30l-3 31H20z" fill="#fff"/><path d="M14 17h36M25 13h14" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M26 27v18M38 27v18" stroke="#8293a8" stroke-width="3"/>',
 wallet:'<rect x="11" y="17" width="42" height="31" rx="6" fill="#fff"/><path d="M11 25h42" stroke="#bcecff" stroke-width="4"/><rect x="34" y="30" width="19" height="11" rx="4" fill="#d9f4ff"/><circle cx="40" cy="35.5" r="2" fill="#236d9b"/>',
 calendar:'<rect x="12" y="15" width="40" height="36" rx="6" fill="#fff"/><path d="M12 25h40M23 11v9M41 11v9" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M22 33h6v6h-6zM35 33h6v6h-6z" fill="#d66b72"/>',
 reminders:'<path d="M32 12 51 47H13z" fill="#fff"/><path d="M32 24v11M32 41v1" stroke="#428a6a" stroke-width="4" stroke-linecap="round"/>',
 calculator:'<rect x="14" y="10" width="36" height="44" rx="7" fill="#fff"/><rect x="20" y="16" width="24" height="9" rx="2" fill="#d7e3f2"/><path d="M22 33h4m-2-2v4M34 33h7M34 43h7M22 43h4" stroke="#60758f" stroke-width="3" stroke-linecap="round"/>',
 clock:'<circle cx="32" cy="32" r="20" fill="none" stroke="#fff" stroke-width="5"/><path d="M32 19v14l10 6" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>',
 weather:'<circle cx="24" cy="25" r="10" fill="#ffe59a"/><path d="M22 46h25a9 9 0 0 0 0-18 14 14 0 0 0-26-2 10 10 0 0 0 1 20z" fill="#fff"/>',
 terminal:'<rect x="10" y="14" width="44" height="36" rx="6" fill="#fff"/><path d="m19 26 7 6-7 6M31 39h13" stroke="#34465f" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
 notifications:'<path d="M18 43h28l-4-6V27a10 10 0 0 0-20 0v10z" fill="#fff"/><path d="M27 48a5 5 0 0 0 10 0" fill="none" stroke="#fff" stroke-width="3"/>',
 'jacopo-text':'<path d="M17 10h22l10 10v34H17z" fill="#fff"/><path d="M39 10v12h10M24 30h18M24 38h18M24 46h13" stroke="#3978d8" stroke-width="3" fill="none" stroke-linecap="round"/>',
 'jacopo-sheet':'<rect x="12" y="12" width="40" height="40" rx="5" fill="#fff"/><path d="M12 25h40M12 38h40M25 12v40M38 12v40" stroke="#27865b" stroke-width="2.5"/><path d="m19 19 3 3 4-5" fill="none" stroke="#27865b" stroke-width="2"/>',
 'jacopo-slides':'<rect x="10" y="14" width="44" height="32" rx="5" fill="#fff"/><path d="M32 46v8M22 54h20" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M18 22h28M18 29h17" stroke="#d16b42" stroke-width="3" stroke-linecap="round"/><path d="m37 34 8 5-8 5z" fill="#d16b42"/>',
 'jacopo-pdf':'<path d="M17 9h22l10 10v36H17z" fill="#fff"/><path d="M39 9v12h10M23 33h18M23 40h14" stroke="#c34d55" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M23 26h17" stroke="#c34d55" stroke-width="4"/>'
};
function v6Logo(id){
 const colors=V6_LOGO_COLORS[id]||['#8294ad','#43536d'],shape=V6_LOGO_SHAPES[id]||'<circle cx="32" cy="32" r="15" fill="none" stroke="#fff" stroke-width="5"/>';
 return `<svg class="jacopo-app-logo" viewBox="0 0 64 64" role="img" aria-label="${escapeHtml(v6AppLabel(id))}"><defs><linearGradient id="jacopo-logo-${id}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${colors[0]}"/><stop offset="1" stop-color="${colors[1]}"/></linearGradient></defs><rect x="2" y="2" width="60" height="60" rx="17" fill="url(#jacopo-logo-${id})"/><path d="M8 14Q8 8 16 8h32q8 0 8 8v10H8z" fill="#fff" opacity=".12"/>${shape}<circle cx="51" cy="12" r="2" fill="#fff" opacity=".55"/></svg>`;
}
function v6Icon(id){return v6Logo(id);}
const v6IconSvgOriginal=iconSvg;
iconSvg=function(name){
 if(V6_LOGO_COLORS[name])return v6Logo(name);
 return v6IconSvgOriginal(name);
};
function v6ApplyAllAppLogos(){
 document.querySelectorAll('.desktop-icon[data-app],#dock .dock-app[data-app]').forEach(button=>{
  const id=button.dataset.app,host=button.querySelector('.app-glyph');if(host&&V6_LOGO_COLORS[id])host.innerHTML=v6Logo(id);
 });
 document.querySelectorAll('.launch-app[data-launch]').forEach(button=>{
  const id=button.dataset.launch,host=button.querySelector('.launch-icon');if(host&&V6_LOGO_COLORS[id])host.innerHTML=v6Logo(id);
 });
 document.querySelectorAll('.os-window[data-app]').forEach(win=>{
  const id=win.dataset.app,title=win.querySelector('.window-title');
  if(title&&V6_LOGO_COLORS[id]&&!title.querySelector('.jacopo-app-logo'))title.insertAdjacentHTML('afterbegin',v6Logo(id));
 });
}

function v6AppLabel(id){return V6_APP_INFO[id]?.name||APP_NAMES[id]||id;}
function v6UpdateAppsInUI(){
 for(const id of V6_PACK_APPS){if(!v6IsInstalled(id)){const win=state.windows.get(id);if(win)closeWindow(id);}}
 if(typeof setupV5DockApps==='function')setupV5DockApps();
 renderLaunchpadV6($('launchpad-search')?.value||'');
}
async function v6LoadUserData(){
 if(!state.user||!state.fb)return;
 try{
  const ref=state.fb.doc(state.db,'users',state.user.uid);
  const snap=await state.fb.getDoc(ref);
  const data=snap.exists()?snap.data():{};
  state.installedApps=Array.isArray(data.installedApps)?data.installedApps.filter(id=>V6_PACK_APPS.includes(id)): [];
  if(!snap.exists())await state.fb.setDoc(ref,{installedApps:state.installedApps},{merge:true});
  state.unsubInstalledApps?.();state.unsubInstalledApps=state.fb.onSnapshot(ref,docSnap=>{const remote=docSnap.exists()?docSnap.data().installedApps:[];state.installedApps=Array.isArray(remote)?remote.filter(id=>V6_PACK_APPS.includes(id)):[];v6UpdateAppsInUI();},err=>console.warn('Synchronisation des applications installées indisponible',err));
  const prefRef=state.fb.doc(state.db,'users',state.user.uid,'settings','preferences'),prefSnap=await state.fb.getDoc(prefRef);
  if(prefSnap.exists())state.prefs={...state.prefs,...prefSnap.data()};
  state.v6DefaultApps=state.prefs.defaultApps||{};
  const dockApps=[...(state.prefs.dockApps||['explorer','notes','photos','music','browser','settings'])];
  if(!dockApps.includes('shop'))dockApps.push('shop');
  state.installedApps.forEach(id=>{if(!dockApps.includes(id))dockApps.push(id);});
  if(!Array.isArray(state.prefs.dockApps)||dockApps.length!==(state.prefs.dockApps||[]).length)await savePrefs({dockApps});
  v6UpdateAppsInUI();
 }catch(e){console.warn('Chargement du catalogue installé impossible',e);state.installedApps=[];v6UpdateAppsInUI();}
}
async function v6PersistInstalled(){
 if(!state.user||!state.fb)throw new Error('Connectez-vous pour synchroniser vos applications.');
 const ref=state.fb.doc(state.db,'users',state.user.uid);
 await state.fb.setDoc(ref,{installedApps:state.installedApps,installedAppsUpdatedAt:state.fb.serverTimestamp()},{merge:true});
}
async function v6Install(id){
 const entry=V6_CATALOG.find(x=>x.id===id);if(!entry)throw new Error('Cette application ne fait pas partie du catalogue officiel.');
 const ids=entry.bundle||[id];const before=[...state.installedApps];
 ids.forEach(app=>{if(V6_PACK_APPS.includes(app)&&!state.installedApps.includes(app))state.installedApps.push(app);});
 try{await v6PersistInstalled();}catch(e){state.installedApps=before;throw e;}
 const dockApps=[...(state.prefs.dockApps||['explorer','notes','photos','music','browser','settings','shop'])];
 ids.forEach(app=>{if(!dockApps.includes(app))dockApps.push(app);});
 await savePrefs({dockApps});
 v6UpdateAppsInUI();
}
async function v6Uninstall(id){
 if(!V6_PACK_APPS.includes(id))throw new Error('Cette application système ne peut pas être désinstallée.');
 if(!confirm(`Désinstaller ${v6AppLabel(id)} ? Vos documents personnels seront conservés.`))return;
 state.installedApps=state.installedApps.filter(x=>x!==id);
 await v6PersistInstalled();
 const dockApps=(state.prefs.dockApps||[]).filter(x=>x!==id);
 await savePrefs({dockApps});
 const win=state.windows.get(id);if(win)closeWindow(id);
 v6UpdateAppsInUI();
}
function renderLaunchpadV6(q=''){
 const grid=$('launchpad-grid');if(!grid)return;
 const ids=[...V6_SYSTEM_APPS,...state.installedApps].filter((id,i,a)=>a.indexOf(id)===i);
 const visible=ids.filter(id=>v6AppLabel(id).toLocaleLowerCase('fr').includes(q.toLocaleLowerCase('fr')));
 grid.innerHTML=visible.map(id=>`<button class="launch-app v6-launch-app" data-launch="${id}"><span class="launch-icon">${V6_APP_INFO[id]?v6Icon(id):iconSvg(id)}</span><span>${escapeHtml(v6AppLabel(id))}</span></button>`).join('');
 grid.querySelectorAll('[data-launch]').forEach(b=>{b.onclick=()=>{openApp(b.dataset.launch);$('launchpad').classList.add('hidden');};b.addEventListener('contextmenu',e=>{e.preventDefault();const app=b.dataset.launch;showContext(e.clientX,e.clientY,[['Ouvrir',()=>openApp(app)],['Ajouter au Dock',()=>{const current=[...(state.prefs.dockApps||[])];if(!current.includes(app)){current.push(app);savePrefs({dockApps:current}).then(()=>{v6UpdateAppsInUI();notify('Dock',`${v6AppLabel(app)} ajouté au Dock.`);});}}]]);});});
}
renderLaunchpadV5=renderLaunchpadV6;
renderLaunchpadV6('');
if($('launchpad-search'))$('launchpad-search').oninput=e=>renderLaunchpadV6(e.target.value);

const v6OpenAppBase=openApp;
openApp=function(app,extra={}){
 if(V6_PACK_APPS.includes(app)&&!v6IsInstalled(app)){
  state.v6PendingFile=extra.itemId?{itemId:extra.itemId,app}:null;
  openApp('shop',{detail:app});
  notify('Application non installée',`Installez ${v6AppLabel(app)} depuis le Shop pour ouvrir ce document.`);
  return;
 }
 return v6OpenAppBase(app,extra);
};
const v6RenderAppBase=renderApp;
renderApp=function(app,extra={}){
 if(V6_PACK_APPS.includes(app)){const target=$('content-'+app);if(target){v6RenderPackApp(app,target,extra);const win=state.windows.get(app);if(win)win.refresh=(args)=>renderApp(app,args||{});return;}}
 if(app==='shop'){const target=$('content-shop');if(target){v6RenderShop(target,extra);const win=state.windows.get(app);if(win)win.refresh=(args)=>renderApp(app,args||{});return;}}
 return v6RenderAppBase(app,extra);
};
const v6OpenItemBase=openItem;
openItem=function(id){
 const item=state.items.find(i=>i.id===id);if(!item)return v6OpenItemBase(id);
 const ext=(item.name||'').split('.').pop().toLowerCase();
 const app=({docx:'jacopo-text',txt:'jacopo-text',md:'jacopo-text',rtf:'jacopo-text',xlsx:'jacopo-sheet',xls:'jacopo-sheet',csv:'jacopo-sheet',pptx:'jacopo-slides',pdf:'jacopo-pdf'})[ext];
 if(app){if(!v6IsInstalled(app)){state.v6PendingFile={itemId:id,app};openApp('shop',{detail:app});notify('Installer pour ouvrir',`Installez ${v6AppLabel(app)} pour ouvrir ${item.name}.`);return;}openApp(app,{itemId:id});return;}
 return v6OpenItemBase(id);
};
const v6DropBase=v5HandleItemDrop;
v5HandleItemDrop=async function(itemId,target){
 if(target?.type==='app'&&V6_PACK_APPS.includes(target.app)){
  const item=state.items.find(x=>x.id===itemId);if(!item)return;
  const ext=(item.name||'').split('.').pop().toLowerCase();
  const valid=target.app==='jacopo-text'?['docx','txt','md','rtf'].includes(ext):target.app==='jacopo-sheet'?['xlsx','xls','csv'].includes(ext):target.app==='jacopo-slides'?['pptx'].includes(ext):['pdf'].includes(ext);
  if(!valid){notify('Type de fichier incompatible',`${item.name} ne peut pas être ouvert dans ${v6AppLabel(target.app)}.`);return;}
  if(!v6IsInstalled(target.app)){state.v6PendingFile={itemId,app:target.app};openApp('shop',{detail:target.app});return;}
  openApp(target.app,{itemId});return;
 }
 return v6DropBase(itemId,target);
};

function v6RenderShop(target,extra={}){
 const q=state.v6ShopQuery||'',category=state.v6ShopCategory||'Tout';
 const entries=V6_CATALOG.filter(x=>(category==='Tout'||x.category===category)&&`${x.name} ${x.description} ${x.category}`.toLocaleLowerCase('fr').includes(q.toLocaleLowerCase('fr')));
 target.innerHTML=`<div class="v6-shop-head"><div><span class="v6-eyebrow">CATALOGUE OFFICIEL</span><h2>Shop Jacopo</h2><p>Des applications conçues pour votre bureau personnel.</p></div><div class="v6-shop-search"><input id="v6-shop-search" class="tool-input" placeholder="Rechercher une application…" value="${escapeHtml(q)}"></div></div>
 <div class="v6-categories">${['Tout','Productivité'].map(c=>`<button class="${category===c?'active':''}" data-category="${c}">${c}</button>`).join('')}</div>
 <div class="v6-shop-grid">${entries.map((x,index)=>{const installed=x.bundle?x.bundle.every(v6IsInstalled):v6IsInstalled(x.id);return `<article class="v6-store-card ${x.featured?'featured':''}">${x.featured?'<div class="v6-featured-label">CHOIX DE GABRIEL · EN VEDETTE</div>':''}<div class="v6-card-icon">${x.bundle?'<div class="v6-pack-icons">'+x.bundle.map(v6Icon).join('')+'</div>':v6Icon(x.id)}</div><div class="v6-card-title"><div><h3>${escapeHtml(x.name)}</h3><span>${escapeHtml(x.subtitle||x.category)}</span></div>${x.new?'<b class="v6-new">NOUVEAU</b>':''}</div><p>${escapeHtml(x.description)}</p><div class="v6-card-meta"><span>Version ${x.version}</span><span>${escapeHtml(x.size)}</span></div><div class="v6-card-actions"><button class="tool-button" data-detail="${x.id}">Détails</button>${installed?`<button class="primary-button" data-open="${x.id}">Ouvrir</button>${x.bundle?'':`<button class="tool-button" data-uninstall="${x.id}">Désinstaller</button>`}`:`<button class="primary-button" data-install="${x.id}">Installer</button>`}</div></article>`;}).join('')||'<p class="muted">Aucune application trouvée.</p>'}</div>
 <section class="v6-system-apps"><h3>Applications incluses dans Jacopo OS</h3><div>${V6_SYSTEM_APPS.filter(id=>id!=='shop').map(id=>`<div class="v6-system-app-row"><span class="v6-system-app-icon">${iconSvg(id)}</span><b>${escapeHtml(v6AppLabel(id))}</b><span>Application système · non désinstallable</span></div>`).join('')}</div></section><div class="v6-shop-foot"><b>Catalogue géré par Gabriel et Jacopo</b><span>Les applications installées sont enregistrées dans votre espace Firestore personnel. Aucun code externe n’est installé.</span></div>`;
 target.querySelector('#v6-shop-search').oninput=e=>{state.v6ShopQuery=e.target.value;v6RenderShop(target,extra);const input=target.querySelector('#v6-shop-search');input.focus();input.setSelectionRange(input.value.length,input.value.length);};
 target.querySelectorAll('[data-category]').forEach(b=>b.onclick=()=>{state.v6ShopCategory=b.dataset.category;v6RenderShop(target,extra);});
 target.querySelectorAll('[data-detail]').forEach(b=>b.onclick=()=>v6ShopDetail(target,b.dataset.detail));
 target.querySelectorAll('[data-install]').forEach(b=>b.onclick=()=>v6InstallFlow(target,b.dataset.install));
 target.querySelectorAll('[data-uninstall]').forEach(b=>b.onclick=async()=>{try{await v6Uninstall(b.dataset.uninstall);v6RenderShop(target,extra);}catch(e){notify('Désinstallation',e.message,'error');}});
 target.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>{const id=b.dataset.open;if(id==='jacopo-pack')openApp('jacopo-text');else openApp(id);});
 if(extra.detail)v6ShopDetail(target,extra.detail);
}
function v6ShopDetail(target,id){
 const x=V6_CATALOG.find(v=>v.id===id);if(!x)return;
 const installed=x.bundle?x.bundle.every(v6IsInstalled):v6IsInstalled(id);
 const detail=document.createElement('section');detail.className='v6-detail-panel';
 detail.innerHTML=`<button class="tool-button" id="v6-back">← Retour au Shop</button><div class="v6-detail-hero"><div class="v6-detail-icon">${x.bundle?'<div class="v6-pack-icons">'+x.bundle.map(v6Icon).join('')+'</div>':v6Icon(x.id)}</div><div><span class="v6-eyebrow">JACOPO OS · ${escapeHtml(x.category)}</span><h2>${escapeHtml(x.name)}</h2><p>${escapeHtml(x.description)}</p><b>Version ${x.version}</b></div></div><h3>Dans cette application</h3><p>${x.bundle?'Quatre outils : Jacopo Texte, Jacopo Tableur, Jacopo Présentation et Jacopo PDF. Chaque application peut aussi être installée séparément.':escapeHtml(x.description)}</p><div class="v6-permissions"><b>Permissions</b><p>${escapeHtml(x.permissions)}</p><b>Taille indicative</b><p>${escapeHtml(x.size)}</p><b>Confidentialité</b><p>Aucun code arbitraire. Vos fichiers restent dans votre espace Google Drive personnel.</p></div><div class="v6-card-actions">${installed?'<b>Installé</b>':`<button class="primary-button" id="v6-detail-install">Installer ${escapeHtml(x.name)}</button>`}</div>`;
 target.innerHTML='';target.append(detail);
 detail.querySelector('#v6-back').onclick=()=>v6RenderShop(target);
 detail.querySelector('#v6-detail-install')?.addEventListener('click',()=>v6InstallFlow(target,id));
}
async function v6InstallFlow(target,id){
 const button=target.querySelector(`[data-install="${id}"],#v6-detail-install`);if(button){button.disabled=true;button.textContent='Installation…';}
 const progress=document.createElement('div');progress.className='v6-install-progress';progress.innerHTML='<span></span>';target.append(progress);
 try{await new Promise(r=>setTimeout(r,450));await v6Install(id);progress.querySelector('span').style.width='100%';await new Promise(r=>setTimeout(r,180));notify('Installation terminée',`${V6_CATALOG.find(x=>x.id===id)?.name||id} est disponible.`,'success');v6RenderShop(target);if(state.v6PendingFile){const p=state.v6PendingFile;state.v6PendingFile=null;setTimeout(()=>openApp(p.app,{itemId:p.itemId}),100);}if(state.v6PendingLocalFiles?.length){const files=state.v6PendingLocalFiles,app=state.v6PendingLocalApp;state.v6PendingLocalFiles=null;state.v6PendingLocalApp=null;state.v6ImportedFiles=[];await importDroppedFiles(files);await new Promise(r=>setTimeout(r,700));const imported=state.items.find(x=>state.v6ImportedFiles.includes(x.id));if(imported)openApp(app,{itemId:imported.id});}}
 catch(e){progress.remove();if(button){button.disabled=false;button.textContent='Réessayer';}notify('Installation impossible',e.message,'error');}
}

function v6ToolButton(label,action,attrs=''){return `<button class="tool-button" data-v6-action="${action}" ${attrs}>${label}</button>`;}
function v6DocumentHeader(title,extra=''){return `<div class="v6-doc-toolbar"><div><span class="v6-eyebrow">PACK JACOPO OS</span><b>${title}</b></div><span class="v6-save-state" data-save-state>Prêt</span><span class="v6-toolbar-spacer"></span>${extra}</div>`;}
function v6GetItemBlob(item){return item.driveFileId?driveBlob(item):Promise.resolve(new Blob([item.content||''],{type:item.mime||'text/plain'}));}
async function v6DriveSave(name,blob,mime,existingId=null){
 if(!driveReady())throw new Error('Connectez Google Drive dans Réglages > Compte Google pour enregistrer dans votre Drive personnel.');
 const folderId=await ensureDriveFolder();let result;
 if(existingId){
  const response=await fetch(`https://www.googleapis.com/upload/drive/v3/files/${encodeURIComponent(existingId)}?uploadType=media`,{method:'PATCH',headers:driveHeaders({'Content-Type':mime}),body:blob});
  if(!response.ok)throw new Error(`Enregistrement Drive impossible (${response.status}).`);
  result=await driveApi(`files/${encodeURIComponent(existingId)}?fields=id,name,mimeType,size,modifiedTime`);
 }else{
  const boundary='----jacopo-v6-'+crypto.randomUUID().replace(/-/g,''),crlf=String.fromCharCode(13,10);
  const metadata={name,parents:[folderId],description:'Document créé avec le Pack Jacopo OS'};
  const body=new Blob([`--${boundary}${crlf}Content-Type: application/json; charset=UTF-8${crlf}${crlf}${JSON.stringify(metadata)}${crlf}--${boundary}${crlf}Content-Type: ${mime}${crlf}${crlf}`,blob,`${crlf}--${boundary}--`]);
  result=await driveXhrUpload('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,mimeType,size,modifiedTime',{method:'POST',headers:driveHeaders({'Content-Type':`multipart/related; boundary=${boundary}`}),body,label:name});
 }
 const found=state.items.find(x=>x.driveFileId===result.id);
 if(found)await updateItem(found.id,{name,mime,size:blob.size,updatedAt:state.fb.serverTimestamp()});
 else await addItem({type:'file',name,mime,size:blob.size,driveFileId:result.id,driveParentId:folderId,parentId:null});
 return result.id;
}
function v6Download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1200);}
function v6FileName(extra,ext){const item=extra.itemId?state.items.find(x=>x.id===extra.itemId):null;return item?.name||`Sans titre.${ext}`;}
function v6EditorToolbar(){return `<div class="v6-formatbar"><select data-format="formatBlock" aria-label="Style"><option value="p">Paragraphe</option><option value="h1">Titre 1</option><option value="h2">Titre 2</option><option value="h3">Titre 3</option></select><button data-cmd="bold"><b>G</b></button><button data-cmd="italic"><i>I</i></button><button data-cmd="underline"><u>S</u></button><button data-cmd="insertUnorderedList">Liste</button><button data-cmd="justifyLeft">Gauche</button><button data-cmd="justifyCenter">Centrer</button><button data-cmd="justifyRight">Droite</button><button data-v6-insert-table>Tableau</button><button data-v6-link>Lien</button><button data-v6-find>Rechercher</button><button data-v6-image>Image URL</button><button data-v6-photo>Photo Drive</button></div>`;}
function v6SanitizeHtml(html){
 const doc=new DOMParser().parseFromString(String(html),'text/html');
 const allowed=new Set(['P','DIV','H1','H2','H3','STRONG','B','EM','I','U','UL','OL','LI','TABLE','TBODY','THEAD','TR','TD','TH','BR','A','IMG','BLOCKQUOTE']);
 const walk=node=>{[...node.children].forEach(child=>{
  if(!allowed.has(child.tagName)){child.replaceWith(...child.childNodes);return;}
  for(const attr of [...child.attributes]){
   const value=attr.value,tag=child.tagName;
   const safeLink=tag==='A'&&attr.name==='href'&&/^(https?:|mailto:)/i.test(value);
   const safeImage=tag==='IMG'&&attr.name==='src'&&(/^(https?:\/\/|data:image\/(?:png|jpeg|gif|webp);base64,)/i.test(value));
   const safeMeta=['alt','title','colspan','rowspan'].includes(attr.name);
   if(!(safeLink||safeImage||safeMeta))child.removeAttribute(attr.name);
  }
  walk(child);
 });};
 walk(doc.body);return doc.body.innerHTML;
}
async function v6BuildDocxBlob(d,editor){
 const children=[];
 for(const node of [...editor.children]){
  const tag=node.tagName.toLowerCase(),text=node.innerText||'';
  if(tag==='table'){
   const rows=[...node.querySelectorAll('tr')].map(tr=>new d.TableRow({children:[...tr.children].map(td=>new d.TableCell({children:[new d.Paragraph(td.innerText||'')]}))}));
   children.push(new d.Table({rows,width:{size:100,type:d.WidthType.PERCENTAGE}}));continue;
  }
  if(tag==='ul'||tag==='ol'){[...node.querySelectorAll(':scope > li')].forEach(li=>children.push(new d.Paragraph({text:li.innerText,bullet:{indent:360}})));continue;}
  const heading=tag==='h1'?d.HeadingLevel.HEADING_1:tag==='h2'?d.HeadingLevel.HEADING_2:tag==='h3'?d.HeadingLevel.HEADING_3:undefined;
  const run=new d.TextRun({text,bold:!!node.querySelector('b,strong'),italics:!!node.querySelector('i,em'),underline:node.querySelector('u')?{}:undefined});
  children.push(new d.Paragraph({children:[run],heading}));
 }
 if(!children.length)children.push(new d.Paragraph(''));
 return d.Packer.toBlob(new d.Document({sections:[{children}]}));
}
async function v6RenderText(target,extra={}){
 target.innerHTML=`${v6DocumentHeader('Jacopo Texte',`${v6ToolButton('Nouveau','new')}${v6ToolButton('Ouvrir','open')}${v6ToolButton('Enregistrer','save')}<button class="tool-button" data-v6-copy-doc>Copier</button>${v6ToolButton('DOCX','docx')}${v6ToolButton('PDF','print')}`)}${v6EditorToolbar()}<div class="v6-doc-meta"><input data-doc-name value="${escapeHtml(v6FileName(extra,'docx'))}" aria-label="Nom du document"><span data-word-count>0 mots</span></div><article class="v6-rich-editor" contenteditable="true" spellcheck="true" data-editor><h1>Bienvenue dans Jacopo Texte</h1><p>Commencez à rédiger votre document…</p></article><input type="file" data-local-file accept=".docx,.txt,.md" hidden><div class="v6-doc-foot">Enregistrement dans Google Drive personnel · export PDF via impression</div>`;
 const editor=target.querySelector('[data-editor]'),name=target.querySelector('[data-doc-name]'),status=target.querySelector('[data-save-state]'),count=target.querySelector('[data-word-count]');
 const item=extra.itemId?state.items.find(x=>x.id===extra.itemId):null;let savedDriveId=item?.driveFileId||null;
 if(item){try{const blob=extra.blob||await v6GetItemBlob(item);if(/\.docx$/i.test(item.name)){const mammothModule=await v6LoadLib('mammoth'),mammoth=mammothModule.default||mammothModule;const out=await mammoth.convertToHtml({arrayBuffer:await blob.arrayBuffer()});editor.innerHTML=v6SanitizeHtml(out.value||'<p></p>');}else{const txt=await blob.text();editor.innerHTML=escapeHtml(txt).replace(/\r?\x0a/g,'<br>');}name.value=item.name;}catch(e){status.textContent='Ouverture impossible';editor.innerHTML=`<p>${escapeHtml(e.message)}</p>`;}}
 const updateCount=()=>{count.textContent=`${editor.innerText.trim()?editor.innerText.trim().split(/\s+/).length:0} mots`;};
 const save=async()=>{const ext=(name.value.split('.').pop()||'docx').toLowerCase();const text=editor.innerText;const html=editor.innerHTML;status.textContent='Enregistrement…';try{let blob,mime;if(ext==='txt'||ext==='md'){blob=new Blob([text],{type:'text/plain;charset=utf-8'});mime='text/plain';}else{const d=await v6LoadLib('docx');blob=await v6BuildDocxBlob(d,editor);mime='application/vnd.openxmlformats-officedocument.wordprocessingml.document';}savedDriveId=await v6DriveSave(name.value||'Document.docx',blob,mime,savedDriveId);status.textContent='Enregistré dans Drive';notify('Jacopo Texte','Document enregistré.','success');}catch(e){status.textContent='Non enregistré';notify('Jacopo Texte',e.message,'error');}};
 const schedule=()=>{updateCount();status.textContent='Modifications non enregistrées';clearTimeout(state.v6DocTimers.get('text'));state.v6DocTimers.set('text',setTimeout(save,1800));};
 editor.addEventListener('input',schedule);name.addEventListener('change',schedule);
 target.querySelectorAll('[data-cmd]').forEach(b=>b.onclick=()=>{editor.focus();document.execCommand(b.dataset.cmd,false,null);schedule();});
 target.querySelector('[data-format]').onchange=e=>{editor.focus();document.execCommand('formatBlock',false,e.target.value);schedule();};
 target.querySelector('[data-v6-insert-table]').onclick=()=>{const rows=Number(prompt('Nombre de lignes ?', '3'))||3,cols=Number(prompt('Nombre de colonnes ?', '3'))||3;let html='<table border="1"><tbody>'+Array.from({length:Math.min(rows,12)},()=>'<tr>'+Array.from({length:Math.min(cols,8)},()=>'<td>&nbsp;</td>').join('')+'</tr>').join('')+'</tbody></table>';editor.focus();document.execCommand('insertHTML',false,html);schedule();};
 target.querySelector('[data-v6-link]').onclick=()=>{const url=prompt('Adresse du lien (https://…)');if(url&&/^https?:\/\//i.test(url)){editor.focus();document.execCommand('createLink',false,url);schedule();}};
 target.querySelector('[data-v6-find]').onclick=()=>{const term=prompt('Texte à rechercher');if(term){const replacement=prompt('Remplacer par (laisser vide pour ne pas remplacer)');if(replacement!==null&&replacement!==''){editor.innerHTML=editor.innerHTML.split(escapeHtml(term)).join(escapeHtml(replacement));schedule();}else{const range=document.createRange(),walker=document.createTreeWalker(editor,NodeFilter.SHOW_TEXT);let n,found=false;while(n=walker.nextNode()){const at=n.textContent.toLowerCase().indexOf(term.toLowerCase());if(at>=0){range.setStart(n,at);range.setEnd(n,at+term.length);const sel=getSelection();sel.removeAllRanges();sel.addRange(range);found=true;break;}}if(!found)notify('Recherche','Texte introuvable.');}}};
 target.querySelector('[data-v6-image]').onclick=()=>{const url=prompt('URL de l’image (https://…)');if(url&&/^https?:\/\//i.test(url)){editor.focus();document.execCommand('insertImage',false,url);schedule();}};
 target.querySelector('[data-v6-photo]').onclick=async()=>{const photos=state.items.filter(x=>!x.deleted&&fileKind(x)==='image'&&x.driveFileId);if(!photos.length){notify('Photos','Aucune image disponible dans votre Drive.');return;}const pick=prompt('Photo à insérer :'+String.fromCharCode(10)+photos.map((x,i)=>`${i+1}. ${x.name}`).join(String.fromCharCode(10)),'1');const photo=photos[Number(pick)-1];if(!photo)return;try{const url=URL.createObjectURL(await driveBlob(photo));editor.focus();document.execCommand('insertImage',false,url);schedule();}catch(e){notify('Photos',e.message,'error');}};
 target.querySelector('[data-v6-action="new"]').onclick=()=>{if(confirm('Créer un nouveau document ?')){name.value='Sans titre.docx';editor.innerHTML='<h1>Nouveau document</h1><p></p>';schedule();}};
 target.querySelector('[data-v6-action="open"]').onclick=()=>target.querySelector('[data-local-file]').click();
 target.querySelector('[data-local-file]').onchange=async e=>{const f=e.target.files?.[0];if(f){name.value=f.name;if(/\.docx$/i.test(f.name)){try{const mm=await v6LoadLib('mammoth'),m=mm.default||mm;editor.innerHTML=v6SanitizeHtml((await m.convertToHtml({arrayBuffer:await f.arrayBuffer()})).value);}catch(err){notify('DOCX',err.message,'error');}}else editor.innerText=await f.text();updateCount();}};
 target.querySelector('[data-v6-action="save"]').onclick=save;
 target.querySelector('[data-v6-copy-doc]').onclick=async()=>{const copyName=prompt('Nom de la copie',name.value.replace(/\.[^.]+$/,'')+' - copie.docx');if(copyName){name.value=copyName;savedDriveId=null;await save();}};
 target.querySelector('[data-v6-action="docx"]').onclick=async()=>{try{const d=await v6LoadLib('docx');const blob=await v6BuildDocxBlob(d,editor);v6Download(blob,name.value.replace(/\.[^.]+$/,'')+'.docx');}catch(e){notify('Export DOCX',e.message,'error');}};
 target.querySelector('[data-v6-action="print"]').onclick=()=>{const w=window.open('','_blank');if(!w){notify('PDF','Autorisez les fenêtres pop-up pour imprimer.');return;}w.document.write(`<html><head><title>${escapeHtml(name.value)}</title></head><body>${editor.innerHTML}</body></html>`);w.document.close();w.focus();w.print();};
 updateCount();
}
function v6ExcelFormula(value){return String(value).slice(1).replace(/SOMME\(/gi,'SUM(').replace(/MOYENNE\(/gi,'AVERAGE(').replace(/SI\(/gi,'IF(').replace(/;/g,',');}
function v6EvalFormula(input,grid,depth=0){
 if(depth>12)return '#CYCLE!';
 const src=String(input).trim();if(!src.startsWith('='))return src;
 const expr=src.slice(1).toUpperCase();
 const cell=(ref)=>{const m=/^([A-Z]+)(\d+)$/.exec(ref);if(!m)return 0;let col=0;for(const c of m[1])col=col*26+c.charCodeAt(0)-64;const value=grid[Number(m[2])-1]?.[col-1]??0;return typeof value==='string'&&value.startsWith('=')?Number(v6EvalFormula(value,grid,depth+1))||0:Number(value)||0;};
 const range=(a,b)=>{const parse=x=>{const m=/^([A-Z]+)(\d+)$/.exec(x);let c=0;for(const k of m[1])c=c*26+k.charCodeAt(0)-64;return [Number(m[2])-1,c-1];};const [r1,c1]=parse(a),[r2,c2]=parse(b);const out=[];for(let r=Math.min(r1,r2);r<=Math.max(r1,r2);r++)for(let c=Math.min(c1,c2);c<=Math.max(c1,c2);c++)out.push(cell(String.fromCharCode(64+c+1)+(r+1)));return out;};
 const call=/^(SOMME|SUM|MOYENNE|AVERAGE|MIN|MAX)\((.*)\)$/i.exec(expr);
 if(call){const args=call[2].split(';').flatMap(x=>x.split(',')).map(x=>x.includes(':')?range(...x.split(':')):(/^([A-Z]+\d+)$/.test(x)?[cell(x)]:[Number(x)||0])).flat();const nums=args.map(Number);if(/^(SOMME|SUM)$/.test(call[1]))return nums.reduce((a,b)=>a+b,0);if(/^(MOYENNE|AVERAGE)$/.test(call[1]))return nums.length?nums.reduce((a,b)=>a+b,0)/nums.length:0;if(call[1]==='MIN')return Math.min(...nums);return Math.max(...nums);}
 const si=/^SI\(([^;]+);([^;]+);(.+)\)$/.exec(expr);if(si){const left=si[1].trim(),m=/^([A-Z]+\d+)(>=|<=|<>|=|>|<)(-?\d+(?:\.\d+)?)$/.exec(left);if(m){const v=cell(m[1]),n=Number(m[3]),ok=m[2]==='>'?v>n:m[2]==='<'?v<n:m[2]==='>='?v>=n:m[2]==='<='?v<=n:m[2]==='<>'?v!==n:v===n;return ok?Number(si[2])||si[2].replace(/^"|"$/g,''):Number(si[3])||si[3].replace(/^"|"$/g,'');}}
 if(/^[A-Z]+\d+$/.test(expr))return cell(expr);
 if(!/^[A-Z\d\s()+\-*/.,]+$/.test(expr))return '#FORMULE?';
 try{
  const tokens=expr.match(/[A-Z]+\d+|\d+(?:\.\d+)?|[()+*/-]/g)||[];let pos=0;
  const parsePrimary=()=>{const t=tokens[pos++];if(t==='('){const v=parseAdd();if(tokens[pos++]!==')')throw new Error();return v;}if(/^[A-Z]+\d+$/.test(t||''))return cell(t);const n=Number(t);if(!Number.isFinite(n))throw new Error();return n;};
  const parseUnary=()=>tokens[pos]==='-'?(pos++, -parseUnary()):tokens[pos]==='+'?(pos++,parseUnary()):parsePrimary();
  const parseMul=()=>{let v=parseUnary();while(tokens[pos]==='*'||tokens[pos]==='/'){const op=tokens[pos++],r=parseUnary();v=op==='*'?v*r:v/r;}return v;};
  const parseAdd=()=>{let v=parseMul();while(tokens[pos]==='+'||tokens[pos]==='-'){const op=tokens[pos++],r=parseMul();v=op==='+'?v+r:v-r;}return v;};
  const result=parseAdd();if(pos!==tokens.length||!Number.isFinite(result))throw new Error();return result;
 }catch{return '#ERREUR';}
}
async function v6RenderSheet(target,extra={}){
 target.innerHTML=`${v6DocumentHeader('Jacopo Tableur',`<input class="v6-inline-name" data-doc-name value="${escapeHtml(v6FileName(extra,'xlsx'))}" aria-label="Nom du classeur">${v6ToolButton('Nouveau','new')}${v6ToolButton('Ouvrir','open')}${v6ToolButton('Enregistrer','save')}<button class="tool-button" data-sheet-copy-file>Copier</button>${v6ToolButton('XLSX','xlsx')}${v6ToolButton('CSV','csv')}${v6ToolButton('PDF','print')}`)}<div class="v6-sheet-tools"><span>Feuille 1</span><button class="tool-button" data-sheet-chart>Créer un graphique</button><button class="tool-button" data-sheet-copy>Copier le tableau</button><select class="tool-input" data-sheet-format><option value="text">Texte</option><option value="number">Nombre</option><option value="currency">Devise</option><option value="percent">Pourcentage</option><option value="date">Date</option></select><input type="color" data-sheet-color value="#dceaff" title="Couleur de cellule"><button class="tool-button" data-sheet-border>Cadre cellule</button><button class="tool-button" data-sheet-sort>Trier la colonne A</button><input data-sheet-filter placeholder="Filtrer les lignes…"></div><div class="v6-sheet-wrap"><table class="v6-sheet-grid" data-sheet-grid></table></div><div class="v6-doc-foot">Formules : SOMME · MOYENNE · MIN · MAX · SI · références A1</div><input type="file" data-sheet-file accept=".xlsx,.xls,.csv" hidden>`;
 let grid=Array.from({length:20},()=>Array(10).fill(''));let cellStyles={};let selectedCell='0:0';let name=v6FileName(extra,'xlsx');const item=extra.itemId?state.items.find(x=>x.id===extra.itemId):null;let savedDriveId=item?.driveFileId||null;const status=target.querySelector('[data-save-state]');
 const draw=()=>{const table=target.querySelector('[data-sheet-grid]');table.innerHTML='<thead><tr><th></th>'+Array.from({length:10},(_,i)=>`<th>${String.fromCharCode(65+i)}</th>`).join('')+'</tr></thead><tbody>'+grid.map((row,r)=>`<tr><th>${r+1}</th>${row.map((v,c)=>`<td data-cell="${r}:${c}" style="${cellStyles[`${r}:${c}`]?.style||''}"><input data-r="${r}" data-c="${c}" value="${escapeHtml(v)}" aria-label="${String.fromCharCode(65+c)}${r+1}"></td>`).join('')}</tr>`).join('')+'</tbody>';table.querySelectorAll('input').forEach(inp=>{inp.onfocus=()=>{selectedCell=`${inp.dataset.r}:${inp.dataset.c}`;};inp.onchange=()=>{grid[Number(inp.dataset.r)][Number(inp.dataset.c)]=inp.value;const val=v6EvalFormula(inp.value,grid);inp.title=`Résultat : ${val}`;inp.dataset.result=String(val);inp.closest('td').dataset.result=String(val);table.querySelectorAll('input').forEach(other=>{if(other.value.startsWith('=')){const result=v6EvalFormula(other.value,grid);other.title=`Résultat : ${result}`;other.closest('td').dataset.result=String(result);}});status.textContent='Modifications non enregistrées';autosave();};});};
 if(item){try{const blob=extra.blob||await v6GetItemBlob(item);name=item.name;const x=await v6LoadLib('xlsx');const wb=x.read(await blob.arrayBuffer(),{type:'array'});const sheet=wb.Sheets[wb.SheetNames[0]];const data=x.utils.sheet_to_json(sheet,{header:1,defval:''});grid=Array.from({length:Math.max(20,data.length)},(_,r)=>Array.from({length:10},(_,c)=>data[r]?.[c]??''));}catch(e){status.textContent='Ouverture impossible';notify('Jacopo Tableur',e.message,'error');}}
 const file=target.querySelector('[data-sheet-file]'),nameInput=target.querySelector('[data-doc-name]');nameInput.onchange=()=>{name=nameInput.value||'Sans titre.xlsx';};
 target.querySelector('[data-v6-action="new"]').onclick=()=>{grid=Array.from({length:20},()=>Array(10).fill(''));name='Sans titre.xlsx';nameInput.value=name;draw();};
 target.querySelector('[data-v6-action="open"]').onclick=()=>file.click();
 file.onchange=async e=>{const f=e.target.files?.[0];if(!f)return;name=f.name;nameInput.value=name;try{if(/\.csv$/i.test(f.name)){const text=await f.text();grid=text.split(/\r?\x0a/).map(line=>line.split(','));}else{const x=await v6LoadLib('xlsx'),wb=x.read(await f.arrayBuffer(),{type:'array'});grid=x.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,defval:''});}draw();}catch(err){notify('Ouverture tableur',err.message,'error');}};
 target.querySelector('[data-v6-action="save"]').onclick=async()=>{try{const x=await v6LoadLib('xlsx'),wb=x.utils.book_new(),ws=x.utils.aoa_to_sheet(grid);grid.forEach((row,r)=>row.forEach((v,c)=>{if(typeof v==='string'&&v.startsWith('=')){const addr=x.utils.encode_cell({r,c});ws[addr]={t:'n',f:jacopoFormulaToExcelV34(v).replace(/^=/,'')};}}));x.utils.book_append_sheet(wb,ws,'Feuille 1');const out=x.write(wb,{bookType:'xlsx',type:'array'});const blob=new Blob([out],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});savedDriveId=await v6DriveSave(name,blob,blob.type,savedDriveId);status.textContent='Enregistré dans Drive';notify('Jacopo Tableur','Classeur enregistré.','success');}catch(e){status.textContent='Non enregistré';notify('Jacopo Tableur',e.message,'error');}};
 target.querySelector('[data-sheet-copy-file]').onclick=()=>{const copyName=prompt('Nom de la copie',name.replace(/\.[^.]+$/,'')+' - copie.xlsx');if(copyName){name=copyName;nameInput.value=name;savedDriveId=null;target.querySelector('[data-v6-action="save"]').click();}};
 target.querySelector('[data-v6-action="xlsx"]').onclick=async()=>{try{const x=await v6LoadLib('xlsx'),wb=x.utils.book_new(),ws=x.utils.aoa_to_sheet(grid);grid.forEach((row,r)=>row.forEach((v,c)=>{if(typeof v==='string'&&v.startsWith('=')){const addr=x.utils.encode_cell({r,c});ws[addr]={t:'n',f:jacopoFormulaToExcelV34(v)};}}));x.utils.book_append_sheet(wb,ws,'Feuille 1');v6Download(new Blob([x.write(wb,{bookType:'xlsx',type:'array'})]),name.replace(/\.[^.]+$/,'')+'.xlsx');}catch(e){notify('Export XLSX',e.message,'error');}};
 target.querySelector('[data-v6-action="csv"]').onclick=()=>v6Download(new Blob([grid.map(r=>r.join(';')).join(String.fromCharCode(13,10))],{type:'text/csv;charset=utf-8'}),name.replace(/\.[^.]+$/,'')+'.csv');
 target.querySelector('[data-v6-action="print"]').onclick=()=>{const w=window.open('','_blank');if(!w)return;w.document.write(`<html><head><title>${escapeHtml(name)}</title><style>table{border-collapse:collapse}td,th{border:1px solid #888;padding:6px;min-width:80px}</style></head><body>${target.querySelector('[data-sheet-grid]').outerHTML}</body></html>`);w.document.close();w.print();};
 target.querySelector('[data-sheet-copy]').onclick=async()=>{try{await navigator.clipboard.writeText(grid.map(r=>r.join(String.fromCharCode(9))).join(String.fromCharCode(10)));notify('Tableur','Tableau copié. Collez-le dans Jacopo Texte.','success');}catch{notify('Tableur','Presse-papiers non autorisé par le navigateur.');}};
 target.querySelector('[data-sheet-format]').onchange=e=>{const [r,c]=selectedCell.split(':').map(Number),td=target.querySelector(`[data-cell="${selectedCell}"]`);if(!td)return;const format=e.target.value;td.dataset.format=format;const raw=grid[r]?.[c],val=Number(raw);const display=format==='currency'?new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR'}).format(val):format==='percent'?new Intl.NumberFormat('fr-FR',{style:'percent'}).format(val):format==='number'?new Intl.NumberFormat('fr-FR').format(val):format==='date'&&!Number.isNaN(Date.parse(raw))?new Date(raw).toLocaleDateString('fr-FR'):String(raw??'');td.dataset.display=display;td.title=display;};
 target.querySelector('[data-sheet-color]').onchange=e=>{const td=target.querySelector(`[data-cell="${selectedCell}"]`);if(td){cellStyles[selectedCell]={style:`background:${e.target.value}`};td.style.background=e.target.value;}};
 target.querySelector('[data-sheet-border]').onclick=()=>{const td=target.querySelector(`[data-cell="${selectedCell}"]`);if(td){const bordered=!td.dataset.bordered;td.dataset.bordered=bordered?'1':'';td.style.outline=bordered?'2px solid var(--gg-accent)':'';cellStyles[selectedCell]={...(cellStyles[selectedCell]||{}),style:`${cellStyles[selectedCell]?.style||''};${bordered?'outline:2px solid var(--gg-accent)':''}`};}};
 const autosave=()=>{status.textContent='Modifications non enregistrées';clearTimeout(state.v6DocTimers.get('sheet'));state.v6DocTimers.set('sheet',setTimeout(async()=>{try{const x=await v6LoadLib('xlsx'),wb=x.utils.book_new(),ws=x.utils.aoa_to_sheet(grid);grid.forEach((row,r)=>row.forEach((v,c)=>{if(typeof v==='string'&&v.startsWith('=')){const addr=x.utils.encode_cell({r,c});ws[addr]={t:'n',f:jacopoFormulaToExcelV34(v)};}}));x.utils.book_append_sheet(wb,ws,'Feuille 1');const blob=new Blob([x.write(wb,{bookType:'xlsx',type:'array'})],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});savedDriveId=await v6DriveSave(name,blob,blob.type,savedDriveId);status.textContent='Enregistré automatiquement';}catch(e){status.textContent='En attente de connexion Drive';}},2200));};
 
 target.querySelector('[data-sheet-sort]').onclick=()=>{grid=grid.slice().sort((a,b)=>String(a[0]).localeCompare(String(b[0]),'fr'));draw();};
 target.querySelector('[data-sheet-filter]').oninput=e=>target.querySelectorAll('[data-sheet-grid] tbody tr').forEach(tr=>tr.hidden=!tr.textContent.toLowerCase().includes(e.target.value.toLowerCase()));
 target.querySelector('[data-sheet-chart]').onclick=()=>{const labels=grid.slice(1).map(r=>r[0]).filter(Boolean),values=grid.slice(1).map(r=>Number(r[1])||0);const canvas=document.createElement('canvas');canvas.width=640;canvas.height=260;const ctx=canvas.getContext('2d');ctx.fillStyle='#477dc5';const max=Math.max(1,...values);values.forEach((v,i)=>ctx.fillRect(45+i*40,220-v/max*180,24,v/max*180));const w=window.open('','_blank');if(w){w.document.write(`<img src="${canvas.toDataURL()}" style="max-width:100%">`);w.document.close();}};
 draw();
}
function v6BlobDataUrl(blob){return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(new Error('Lecture de l’image impossible.'));reader.readAsDataURL(blob);});}
async function v6RenderSlides(target,extra={}){
 target.innerHTML=`${v6DocumentHeader('Jacopo Présentation',`<input class="v6-inline-name" data-slide-name value="${escapeHtml(v6FileName(extra,'pptx'))}" aria-label="Nom de la présentation"><button class="tool-button" data-slide-new>Nouvelle</button>${v6ToolButton('Ajouter une diapositive','add')}<button class="tool-button" data-slide-image>Image URL</button><button class="tool-button" data-slide-photo>Photo Drive</button><button class="tool-button" data-slide-shape>Forme</button>${v6ToolButton('Ouvrir','open')}${v6ToolButton('Enregistrer','save')}<button class="tool-button" data-slide-copy>Copier</button>${v6ToolButton('PPTX','pptx')}<button class="tool-button" data-slide-pdf>PDF</button>${v6ToolButton('Présenter','present')}`)}<div class="v6-slide-layout"><aside data-slide-list></aside><section class="v6-slide-stage"><div class="v6-slide" data-slide><input data-slide-title value="Titre de la présentation"><textarea data-slide-body placeholder="Votre contenu…"></textarea><img data-slide-preview hidden alt="Visuel de la diapositive"></div></section></div><input type="file" data-slide-file accept=".pptx" hidden><p class="v6-doc-foot">L’import et l’édition de PPTX existants ne sont pas pris en charge ; création et export sont disponibles.</p>`;
 let slides=[{title:'Bienvenue',body:'Votre présentation Jacopo OS',image:null,shape:false}],active=0,name=v6FileName(extra,'pptx');const item=extra.itemId?state.items.find(x=>x.id===extra.itemId):null;let savedDriveId=item?.driveFileId||null;const status=target.querySelector('[data-save-state]');
 const title=target.querySelector('[data-slide-title]'),body=target.querySelector('[data-slide-body]'),nameInput=target.querySelector('[data-slide-name]');nameInput.onchange=()=>{name=nameInput.value||'Sans titre.pptx';};
 if(item){status.textContent='Import PPTX non pris en charge';notify('Jacopo Présentation','La V6 peut créer et exporter des PPTX, mais ne sait pas encore ouvrir un PPTX existant.');}
 const sync=()=>{slides[active]={...slides[active],title:title.value,body:body.value};drawList();status.textContent='Modifications non enregistrées';};
 const updatePreview=()=>{const img=target.querySelector('[data-slide-preview]');img.src=slides[active].image||'';img.hidden=!slides[active].image;target.querySelector('[data-slide]').classList.toggle('has-shape',!!slides[active].shape);};
 const select=i=>{sync();active=i;title.value=slides[i].title;body.value=slides[i].body;drawList();updatePreview();};
 const drawList=()=>{target.querySelector('[data-slide-list]').innerHTML=slides.map((s,i)=>`<button class="${i===active?'active':''}" data-slide-index="${i}">${i+1}. ${escapeHtml(s.title||'Sans titre')}</button><div class="v6-slide-order"><button data-up="${i}">↑</button><button data-down="${i}">↓</button></div>`).join('');target.querySelectorAll('[data-slide-index]').forEach(b=>b.onclick=()=>select(Number(b.dataset.slideIndex)));target.querySelectorAll('[data-up]').forEach(b=>b.onclick=()=>{const i=Number(b.dataset.up);if(i>0){sync();[slides[i-1],slides[i]]=[slides[i],slides[i-1]];active=i-1;title.value=slides[active].title;body.value=slides[active].body;drawList();updatePreview();autosaveSlides();}});target.querySelectorAll('[data-down]').forEach(b=>b.onclick=()=>{const i=Number(b.dataset.down);if(i<slides.length-1){sync();[slides[i+1],slides[i]]=[slides[i],slides[i+1]];active=i+1;title.value=slides[active].title;body.value=slides[active].body;drawList();updatePreview();autosaveSlides();}});};
 const autosaveSlides=()=>{sync();clearTimeout(state.v6DocTimers.get('slides'));state.v6DocTimers.set('slides',setTimeout(async()=>{try{const P=await v6LoadLib('pptxgen'),Pptx=P.default||P,pptx=new Pptx();pptx.layout='LAYOUT_WIDE';slides.forEach(slide=>{const sl=pptx.addSlide();sl.addText(slide.title,{x:.6,y:.5,w:11,h:.8,fontSize:28,bold:true});sl.addText(slide.body,{x:.8,y:1.6,w:10.4,h:4.8,fontSize:18});if(slide.image){if(slide.image.startsWith('data:'))sl.addImage({data:slide.image,x:7.8,y:1.8,w:3.2,h:2.4});else sl.addImage({path:slide.image,x:7.8,y:1.8,w:3.2,h:2.4});}if(slide.shape)sl.addShape('rect',{x:.8,y:5.7,w:2,h:.7,line:{color:'536fbd'},fill:{color:'e5edff'}});});const blob=await pptx.write({outputType:'blob'});savedDriveId=await v6DriveSave(name,blob,'application/vnd.openxmlformats-officedocument.presentationml.presentation',savedDriveId);status.textContent='Enregistré automatiquement';}catch(e){status.textContent='En attente de connexion Drive';}},2400));};title.oninput=autosaveSlides;body.oninput=autosaveSlides;
 target.querySelector('[data-slide-new]').onclick=()=>{slides=[{title:'Bienvenue',body:'Votre présentation Jacopo OS',image:null,shape:false}];active=0;name='Sans titre.pptx';nameInput.value=name;title.value=slides[0].title;body.value=slides[0].body;updatePreview();drawList();status.textContent='Nouvelle présentation';};
 target.querySelector('[data-v6-action="add"]').onclick=()=>{sync();slides.push({title:'Nouvelle diapositive',body:''});select(slides.length-1);};
 target.querySelector('[data-v6-action="open"]').onclick=()=>target.querySelector('[data-slide-file]').click();
 target.querySelector('[data-slide-image]').onclick=()=>{const url=prompt('URL publique de l’image (https://…)');if(url&&/^https?:\/\//i.test(url)){sync();slides[active].image=url;updatePreview();notify('Présentation','Image associée à la diapositive.');autosaveSlides();}};
 target.querySelector('[data-slide-photo]').onclick=async()=>{const photos=state.items.filter(x=>!x.deleted&&fileKind(x)==='image'&&x.driveFileId);if(!photos.length){notify('Photos','Aucune image disponible dans votre Drive.');return;}const pick=prompt('Photo Drive à ajouter :'+String.fromCharCode(10)+photos.map((x,i)=>`${i+1}. ${x.name}`).join(String.fromCharCode(10)),'1'),photo=photos[Number(pick)-1];if(!photo)return;try{slides[active].image=await v6BlobDataUrl(await driveBlob(photo));updatePreview();notify('Présentation','Photo ajoutée à la diapositive.','success');autosaveSlides();}catch(e){notify('Présentation',e.message,'error');}};
 target.querySelector('[data-slide-shape]').onclick=()=>{sync();slides[active].shape=!slides[active].shape;updatePreview();notify('Présentation',slides[active].shape?'Rectangle activé pour cette diapositive.':'Forme retirée.');autosaveSlides();};
 target.querySelector('[data-slide-file]').onchange=e=>{const f=e.target.files?.[0];if(f){notify('Présentation','L’import PPTX existant n’est pas encore pris en charge. Vous pouvez créer une nouvelle présentation et exporter en PPTX.');}};
 target.querySelector('[data-v6-action="save"]').onclick=async()=>{try{const P=await v6LoadLib('pptxgen'),Pptx=P.default||P;const pptx=new Pptx();pptx.layout='LAYOUT_WIDE';sync();slides.forEach(s=>{const sl=pptx.addSlide();sl.addText(s.title,{x:.6,y:.5,w:11,h:.8,fontSize:28,bold:true,color:'233B62'});sl.addText(s.body,{x:.8,y:1.6,w:10.4,h:4.8,fontSize:18,color:'35445B'});if(s.image){if(s.image.startsWith('data:'))sl.addImage({data:s.image,x:7.8,y:1.8,w:3.2,h:2.4});else sl.addImage({path:s.image,x:7.8,y:1.8,w:3.2,h:2.4});}if(s.shape)sl.addShape('rect',{x:.8,y:5.7,w:2,h:.7,line:{color:'536fbd'},fill:{color:'e5edff'}});});const blob=await pptx.write({outputType:'blob'});savedDriveId=await v6DriveSave(name,blob,'application/vnd.openxmlformats-officedocument.presentationml.presentation',savedDriveId);status.textContent='Enregistré dans Drive';notify('Jacopo Présentation','Présentation enregistrée.','success');}catch(e){status.textContent='Non enregistré';notify('Présentation',e.message,'error');}};
 target.querySelector('[data-slide-copy]').onclick=()=>{const copyName=prompt('Nom de la copie',name.replace(/\.[^.]+$/,'')+' - copie.pptx');if(copyName){name=copyName;nameInput.value=name;savedDriveId=null;target.querySelector('[data-v6-action="save"]').click();}};
 target.querySelector('[data-v6-action="pptx"]').onclick=async()=>{try{const P=await v6LoadLib('pptxgen'),Pptx=P.default||P,pptx=new Pptx();pptx.layout='LAYOUT_WIDE';sync();slides.forEach(s=>{const sl=pptx.addSlide();sl.addText(s.title,{x:.6,y:.5,w:11,h:.8,fontSize:28,bold:true});sl.addText(s.body,{x:.8,y:1.6,w:10.4,h:4.8,fontSize:18});if(s.image){if(s.image.startsWith('data:'))sl.addImage({data:s.image,x:7.8,y:1.8,w:3.2,h:2.4});else sl.addImage({path:s.image,x:7.8,y:1.8,w:3.2,h:2.4});}if(s.shape)sl.addShape('rect',{x:.8,y:5.7,w:2,h:.7,line:{color:'536fbd'},fill:{color:'e5edff'}});});const blob=await pptx.write({outputType:'blob'});v6Download(blob,name);}catch(e){notify('Export PPTX',e.message,'error');}};
 target.querySelector('[data-slide-pdf]').onclick=()=>{sync();const w=window.open('','_blank');if(!w)return;w.document.write(`<html><head><title>${escapeHtml(name)}</title></head><body>${slides.map(s=>`<section style="height:90vh;padding:5vw;page-break-after:always;font-family:Arial"><h1>${escapeHtml(s.title)}</h1><p>${escapeHtml(s.body).replace(/\x0a/g,'<br>')}</p>${s.image?`<img src="${s.image}" style="max-width:35%;max-height:28vh">`:''}${s.shape?'<div style="width:180px;height:55px;border:2px solid #536fbd"></div>':''}</section>`).join('')}</body></html>`);w.document.close();w.print();};
 target.querySelector('[data-v6-action="present"]').onclick=()=>{sync();const w=window.open('','_blank');if(!w)return;w.document.write(`<html><body style="font:24px Arial;background:#101b30;color:white">${slides.map(s=>`<section style="height:90vh;padding:5vw;page-break-after:always"><h1>${escapeHtml(s.title)}</h1><p>${escapeHtml(s.body).replace(/\x0a/g,'<br>')}</p>${s.image?`<img src="${s.image}" style="max-width:35%;max-height:28vh">`:''}${s.shape?'<div style="width:180px;height:55px;border:2px solid #536fbd"></div>':''}</section>`).join('')}</body></html>`);w.document.close();w.document.documentElement.requestFullscreen?.();};
 drawList();updatePreview();
}
async function v6RenderPdf(target,extra={}){
 target.innerHTML=`${v6DocumentHeader('Jacopo PDF',`${v6ToolButton('Ouvrir un PDF','open')}${v6ToolButton('Exporter annoté','export')}<button class="tool-button" data-pdf-copy>Copier vers Drive</button><button class="tool-button" data-pdf-search>Rechercher</button>`)}<div class="v6-pdf-tools"><button class="tool-button" data-zoom="-1">−</button><span data-zoom-value>100 %</span><button class="tool-button" data-zoom="1">＋</button><button class="tool-button" data-page="-1">Page −</button><span data-page-value>1 / 1</span><button class="tool-button" data-page="1">Page +</button><button class="tool-button" data-annotate="text">Ajouter un texte</button><button class="tool-button" data-annotate="highlight">Surligner</button><button class="tool-button" data-sign>Signature</button></div><div class="v11-pdf-layout"><aside class="v11-pdf-thumbs" data-v11-pdf-thumbs aria-label="Miniatures des pages"></aside><div class="v6-pdf-view"><canvas data-pdf-canvas></canvas><div class="v6-pdf-empty">Ouvrez un fichier PDF pour commencer.</div></div></div><input type="file" data-pdf-file accept="application/pdf" hidden><textarea data-pdf-notes placeholder="Notes et annotations associées au document…"></textarea>`;
 let pdf=null,page=1,scale=1,bytes=null,annotations=[],thumbObserver=null;const canvas=target.querySelector('[data-pdf-canvas]'),ctx=canvas.getContext('2d'),status=target.querySelector('[data-save-state]'),empty=target.querySelector('.v6-pdf-empty'),thumbsHost=target.querySelector('[data-v11-pdf-thumbs]');
 const draw=async()=>{if(!pdf)return;const p=await pdf.getPage(page),vp=p.getViewport({scale});canvas.width=vp.width;canvas.height=vp.height;await p.render({canvasContext:ctx,viewport:vp}).promise;target.querySelector('[data-page-value]').textContent=`${page} / ${pdf.numPages}`;target.querySelector('[data-zoom-value]').textContent=Math.round(scale*100)+' %';empty.hidden=true;thumbsHost?.querySelectorAll('[data-v11-pdf-page]').forEach(b=>b.classList.toggle('active',Number(b.dataset.v11PdfPage)===page));};
 const buildThumbnails=()=>{if(!pdf||!thumbsHost)return;thumbObserver?.disconnect();thumbsHost.innerHTML='';const limit=Math.min(pdf.numPages,250);for(let n=1;n<=limit;n++){const button=document.createElement('button');button.type='button';button.className='v11-pdf-thumb';button.dataset.v11PdfPage=String(n);button.innerHTML=`<canvas width="96" height="124" aria-hidden="true"></canvas><span>Page ${n}</span>`;button.onclick=()=>{page=n;draw();};thumbsHost.append(button);}if(pdf.numPages>limit){const note=document.createElement('p');note.className='v8-hint';note.textContent=`Miniatures limitées aux ${limit} premières pages ; la navigation reste disponible sur les ${pdf.numPages} pages.`;thumbsHost.append(note);}const renderThumb=async button=>{if(button.dataset.rendered==='1')return;button.dataset.rendered='1';try{const n=Number(button.dataset.v11PdfPage),p=await pdf.getPage(n),base=p.getViewport({scale:1}),vp=p.getViewport({scale:Math.min(96/base.width,124/base.height)}),c=button.querySelector('canvas'),cx=c.getContext('2d');c.width=Math.ceil(vp.width);c.height=Math.ceil(vp.height);await p.render({canvasContext:cx,viewport:vp}).promise;}catch(e){button.dataset.rendered='error';}};if('IntersectionObserver'in window){thumbObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){renderThumb(entry.target);thumbObserver.unobserve(entry.target);}}),{root:thumbsHost,rootMargin:'100px'});thumbsHost.querySelectorAll('[data-v11-pdf-page]').forEach(b=>thumbObserver.observe(b));}else thumbsHost.querySelectorAll('[data-v11-pdf-page]').forEach((b,i)=>{if(i<20)renderThumb(b);});};
 const load=async(blob)=>{try{thumbObserver?.disconnect();const libModule=await v6LoadLib('pdfjs'),lib=libModule.default||libModule;lib.GlobalWorkerOptions.workerSrc='https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs';bytes=await blob.arrayBuffer();pdf=await lib.getDocument({data:bytes}).promise;page=1;await draw();buildThumbnails();status.textContent='PDF ouvert';}catch(e){status.textContent='Erreur PDF';empty.hidden=false;empty.textContent=e.message;}};
 const item=extra.itemId?state.items.find(x=>x.id===extra.itemId):null;if(item)load(extra.blob||await v6GetItemBlob(item));
 target.querySelector('[data-v6-action="open"]').onclick=()=>target.querySelector('[data-pdf-file]').click();
 target.querySelector('[data-pdf-copy]').onclick=async()=>{if(!bytes){notify('PDF','Ouvrez d’abord un PDF.');return;}const copyName=prompt('Nom de la copie','Copie.pdf');if(!copyName)return;try{await v6DriveSave(copyName,new Blob([bytes],{type:'application/pdf'}),'application/pdf');notify('PDF','Copie enregistrée dans Drive.','success');}catch(e){notify('PDF',e.message,'error');}};
 target.querySelector('[data-pdf-search]').onclick=async()=>{if(!pdf){notify('Recherche PDF','Ouvrez un PDF avant de rechercher.');return;}const term=prompt('Texte à rechercher dans le PDF');if(!term)return;try{const hits=[];for(let i=1;i<=pdf.numPages;i++){const pg=await pdf.getPage(i),content=await pg.getTextContent(),txt=content.items.map(x=>x.str).join(' ');if(txt.toLocaleLowerCase().includes(term.toLocaleLowerCase()))hits.push(i);}notify('Recherche PDF',hits.length?`Texte trouvé aux pages : ${hits.join(', ')}.`:'Aucun résultat.');if(hits.length){page=hits[0];await draw();}}catch(e){notify('Recherche PDF',e.message,'error');}};
 target.querySelector('[data-pdf-file]').onchange=e=>{const f=e.target.files?.[0];if(f)load(f);};
 target.querySelectorAll('[data-zoom]').forEach(b=>b.onclick=()=>{scale=Math.max(.5,Math.min(2.5,scale+Number(b.dataset.zoom)*.15));draw();});
 target.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>{if(pdf){page=Math.max(1,Math.min(pdf.numPages,page+Number(b.dataset.page)));draw();}});
 target.querySelector('[data-annotate="text"]').onclick=()=>{const text=prompt('Texte à ajouter');if(text){annotations.push({page,type:'text',text,x:.12,y:.16});status.textContent='Annotations en attente';}};
 target.querySelector('[data-annotate="highlight"]').onclick=()=>{annotations.push({page,type:'highlight',x:.1,y:.15,w:.6,h:.04});status.textContent='Annotations en attente';};
 target.querySelector('[data-sign]').onclick=()=>{const signature=prompt('Nom à afficher comme signature');if(signature){annotations.push({page,type:'signature',text:signature,x:.12,y:.82});status.textContent='Signature en attente';}};
 target.querySelector('[data-v6-action="export"]').onclick=async()=>{if(!bytes){notify('PDF','Ouvrez d’abord un PDF.');return;}try{const pdfLibModule=await v6LoadLib('pdflib'),p=pdfLibModule.default||pdfLibModule,doc=await p.PDFDocument.load(bytes),font=await doc.embedFont(p.StandardFonts.Helvetica);for(const a of annotations){const pg=doc.getPage(a.page-1),size=pg.getSize();if(a.type==='highlight')pg.drawRectangle({x:size.width*a.x,y:size.height*(1-a.y),width:size.width*a.w,height:size.height*a.h,color:p.rgb(1,.9,.2),opacity:.35});else pg.drawText(a.text,{x:size.width*a.x,y:size.height*(1-a.y),size:a.type==='signature'?18:12,font,color:p.rgb(.1,.2,.4)});}const out=await doc.save(),blob=new Blob([out],{type:'application/pdf'});v6Download(blob,'document-annote.pdf');status.textContent='PDF annoté exporté';}catch(e){notify('Export PDF annoté',e.message,'error');}};
 target.querySelector('[data-pdf-notes]').onchange=e=>{annotations.push({page,type:'note',text:e.target.value});status.textContent='Notes associées (exportées séparément)';};
}
async function v6RenderPackApp(app,target,extra={}){
 try{
  if(app==='jacopo-text')await v6RenderText(target,extra);
  if(app==='jacopo-sheet')await v6RenderSheet(target,extra);
  if(app==='jacopo-slides')await v6RenderSlides(target,extra);
  if(app==='jacopo-pdf')await v6RenderPdf(target,extra);
 }catch(e){target.innerHTML=`<div class="v6-app-error"><h2>Impossible de charger ${escapeHtml(v6AppLabel(app))}</h2><p>${escapeHtml(e.message)}</p><button class="primary-button" data-v6-retry>Réessayer</button></div>`;target.querySelector('[data-v6-retry]').onclick=()=>renderApp(app,extra);}
}

const V6_SETTINGS=[
 ['account','Compte Google','account-circle'],['network','Réseau','wifi'],['bluetooth','Bluetooth','bluetooth'],['notifications','Notifications','bell'],['sounds','Sons','volume-2'],['focus','Concentration','moon'],['screentime','Temps d’écran','clock'],['general','Général','settings'],['appearance','Apparence','sun-moon'],['accessibility','Accessibilité','accessibility'],['wallpaper','Fond d’écran','image'],['screensaver','Économiseur d’écran','monitor'],['dock','Bureau et Dock','panels-top-left'],['displays','Écrans','monitor'],['keyboard','Clavier','keyboard'],['mouse','Souris et trackpad','mouse'],['language','Langue et région','languages'],['datetime','Date et heure','calendar-clock'],['privacy','Confidentialité et sécurité','shield-check'],['storage','Stockage','hard-drive'],['backup','Sauvegarde et export','archive'],['updates','Mises à jour','refresh-cw'],['about','À propos','info']
];
const V6_SETTINGS_COPY={
 account:'Votre identité Google et les connexions aux services.',
 network:'État réseau du navigateur. Les réglages Wi-Fi matériels restent gérés par votre système.',
 bluetooth:'Détection de disponibilité Bluetooth si le navigateur expose cette API.',
 notifications:'Choisissez les notifications affichées par Jacopo OS.',
 sounds:'Sons et volume de l’interface.',
 focus:'Mode Concentration et notifications.',
 screentime:'Temps passé dans cette session Jacopo OS.',
 general:'Comportement général, applications par défaut et raccourcis.',
 appearance:'Thème, accent et rendu visuel.',
 accessibility:'Options de lisibilité et de mouvement.',
 wallpaper:'Fonds intégrés et image personnelle.',
 screensaver:'Économiseur d’écran du portail, actif lorsque le bureau est inactif.',
 dock:'Taille, magnification et masquage du Dock, toujours en bas.',
 displays:'Informations d’affichage détectées par le navigateur.',
 keyboard:'Raccourcis modifiables pour les actions principales.',
 mouse:'Options de pointeur prises en charge dans le portail.',
 language:'Langue des principaux libellés de Jacopo OS.',
 datetime:'Format d’affichage des dates et heures.',
 privacy:'Données et autorisations utilisées par le portail.',
 storage:'Informations disponibles sur Drive et Firestore.',
 backup:'Export JSON et réinitialisations ciblées.',
 updates:'Version du portail et état des mises à jour.',
 about:'Informations sur cette version de Jacopo OS.'
};
function v6SettingsControl(label,key,type='checkbox',opts=[]){
 const value=state.prefs[key]??(key==='notificationsEnabled'||key.startsWith('notify_')?true:undefined);
 if(type==='select')return `<label class="v6-setting-row"><span>${label}</span><select data-pref="${key}">${opts.map(([v,t])=>`<option value="${v}" ${String(value)===String(v)?'selected':''}>${t}</option>`).join('')}</select></label>`;
 if(type==='range')return `<label class="v6-setting-row"><span>${label}<small>${value??''}</small></span><input type="range" min="${opts[0]??0}" max="${opts[1]??100}" value="${value??opts[0]??0}" data-pref="${key}"></label>`;
 if(type==='color')return `<label class="v6-setting-row"><span>${label}</span><input type="color" value="${value||'#0a84ff'}" data-pref="${key}"></label>`;
 if(type==='text')return `<label class="v6-setting-row"><span>${label}</span><input type="text" value="${escapeHtml(value||'')}" data-pref="${key}"></label>`;
 return `<label class="v6-setting-row"><span>${label}</span><input type="checkbox" data-pref="${key}" ${value?'checked':''}></label>`;
}
function v6SettingsContent(id){
 const p=state.prefs;
 if(id==='account')return `<div class="profile-row"><img src="${escapeHtml(state.user?.photoURL||'')}" alt=""><div><b>${escapeHtml(state.user?.displayName||'Utilisateur')}</b><small>${escapeHtml(state.user?.email||'')}</small></div></div><p>Firebase : ${state.ownerReady?'Connecté':'Non connecté'} · Google Drive : ${driveReady()?'Connecté':'Non connecté'}</p><button class="primary-button" id="v6-drive-connect">Connecter Google Drive</button><button class="tool-button" id="v6-logout">Se déconnecter</button>`;
 if(id==='network')return `<div class="v6-status-card"><b>${navigator.onLine?'Connexion réseau détectée':'Hors ligne'}</b><p>${navigator.onLine?'Le navigateur accède au réseau.':'Le navigateur signale une absence de réseau.'}</p></div><p>Le navigateur ne permet pas de choisir le réseau Wi-Fi ni de lire de façon fiable le nom du réseau connecté. Gérez le Wi-Fi dans les réglages de votre ordinateur.</p>`;
 if(id==='bluetooth')return `<div class="v6-status-card"><b data-bluetooth-status>Vérification de la disponibilité…</b><p>Le portail ne peut pas activer ou désactiver le Bluetooth système. Le navigateur peut uniquement signaler sa disponibilité ou proposer un sélecteur d’appareil.</p></div><button class="tool-button" id="v6-bluetooth-check">Vérifier</button>`;
 if(id==='notifications')return `${v6SettingsControl('Afficher les notifications','notificationsEnabled')}${['shop','settings','explorer','notes','photos','music','browser',...V6_PACK_APPS].map(id=>v6SettingsControl(v6AppLabel(id),`notify_${id}`)).join('')}`;
 if(id==='sounds')return `${v6SettingsControl('Sons d’interface','sounds')}${v6SettingsControl('Volume','soundVolume','range',[0,100])}`;
 if(id==='focus')return `${v6SettingsControl('Ne pas déranger','dnd')}${v6SettingsControl('Autoriser les notifications importantes','focusAllowImportant')}`;
 if(id==='screentime')return `<div class="v6-status-card"><b>${Math.floor((Date.now()-state.v6SessionStart)/60000)} minute(s) dans cette session</b><p>Mesure locale à cet onglet, non assimilable au Temps d’écran du système.</p></div><button class="tool-button" id="v6-reset-session">Réinitialiser le compteur local</button>`;
 if(id==='general')return `${v6SettingsControl('Application par défaut pour les documents','defaultTextApp','select',[['jacopo-text','Jacopo Texte'],['notes','Bloc-notes']])}${v6SettingsControl('Application par défaut pour les tableurs','defaultSheetApp','select',[['jacopo-sheet','Jacopo Tableur'],['explorer','Explorateur']])}${v6SettingsControl('Application par défaut pour les présentations','defaultSlidesApp','select',[['jacopo-slides','Jacopo Présentation'],['explorer','Explorateur']])}${v6SettingsControl('Application par défaut pour les PDF','defaultPdfApp','select',[['jacopo-pdf','Jacopo PDF'],['explorer','Explorateur']])}<p>Les raccourcis peuvent être modifiés dans la section Clavier.</p>`;
 if(id==='appearance')return `${v6SettingsControl('Thème','theme','select',[['auto','Automatique'],['light','Clair'],['dark','Sombre']])}${v6SettingsControl('Couleur d’accent','accent','color')}${v6SettingsControl('Intensité Liquid Glass','glassIntensity','range',[0,100])}${v6SettingsControl('Taille du texte','textScale','range',[85,125])}`;
 if(id==='accessibility')return `${v6SettingsControl('Réduire les animations','reducedMotion')}${v6SettingsControl('Réduire la transparence','reduceTransparency')}${v6SettingsControl('Contraste renforcé','highContrast')}${v6SettingsControl('Taille du texte','textScale','range',[85,125])}`;
 if(id==='wallpaper')return `<div class="wallpaper-settings-grid"><button data-v6-wall="golden-gate"><img src="../assets/wallpapers/thumbs/golden-gate-sunset.jpg"><span>Golden Gate</span></button><button data-v6-wall="golden-bay"><img src="../assets/wallpapers/thumbs/golden-gate-bay.jpg"><span>Baie</span></button><button data-v6-wall="yosemite"><img src="../assets/wallpapers/thumbs/yosemite-valley.jpg"><span>Yosemite</span></button><button data-v6-wall="big-sur"><img src="../assets/wallpapers/thumbs/big-sur-mcway-falls.jpg"><span>Big Sur</span></button><button data-v6-wall="fog"><img src="../assets/wallpapers/thumbs/big-sur-fog.jpg"><span>Brume</span></button></div><button class="primary-button" id="v6-wall-import">Importer une image</button><input type="file" id="v6-wall-file" accept="image/*" hidden>`;
 if(id==='screensaver')return `${v6SettingsControl('Activer l’économiseur','screensaverEnabled')}${v6SettingsControl('Délai avant activation (minutes)','screensaverDelay','select',[[1,'1 minute'],[2,'2 minutes'],[5,'5 minutes'],[10,'10 minutes'],[15,'15 minutes']])}<button class="tool-button" id="v6-saver-preview">Aperçu</button>`;
 if(id==='dock')return `${v6SettingsControl('Taille du Dock','dockSize','range',[70,130])}${v6SettingsControl('Magnification','dockMagnification','range',[0,70])}${v6SettingsControl('Masquer automatiquement','dockAutoHide')}`;
 if(id==='displays')return `<div class="v6-status-card"><b>${screen.width} × ${screen.height}</b><p>Fenêtre : ${innerWidth} × ${innerHeight} · Échelle : ${devicePixelRatio}×</p></div><p>La luminosité matérielle et la fréquence de rafraîchissement ne sont pas modifiables par une page web.</p>`;
 if(id==='keyboard')return `<p>Choisissez un raccourci simple. Les combinaisons Ctrl/⌘ + lettre sont prises en charge hors des champs de saisie.</p>${[['spotlight','Spotlight'],['launchpad','Launchpad'],['explorer','Explorateur'],['shop','Shop'],['settings','Réglages']].map(([key,label])=>`<label class="v6-setting-row"><span>${label}</span><select data-shortcut="${key}">${['Space','KeyE','KeyJ','KeyK','KeyL','KeyO','KeyS','KeyT'].map(v=>`<option value="${v}" ${(p.shortcuts?.[key]||({spotlight:'Space',launchpad:'KeyL',explorer:'KeyE',shop:'KeyJ',settings:'KeyS'}[key]))===v?'selected':''}>${v.replace('Key','')}</option>`).join('')}</select></label>`).join('')}`;
 if(id==='mouse')return `<div class="v6-status-card"><b>Contrôles du pointeur gérés par votre système</b><p>Le navigateur ne permet pas de modifier la vitesse matérielle de la souris ou du trackpad. Les clics, le glisser-déposer et la magnification du Dock restent disponibles dans Jacopo OS.</p></div>`;
 if(id==='language')return `${v6SettingsControl('Langue principale','language','select',[['fr','Français'],['en','English']])}<p>Les principaux libellés des applications et du Shop suivent ce choix. Les contenus et certains détails restent en français.</p>`;
 if(id==='datetime')return `${v6SettingsControl('Format de date','dateFormat','select',[['fr-FR','31/12/2026'],['en-GB','31/12/2026'],['en-US','12/31/2026']])}${v6SettingsControl('Format de l’heure','timeFormat','select',[['24','24 heures'],['12','12 heures']])}<p>Le fuseau horaire utilisé est celui du navigateur : ${escapeHtml(Intl.DateTimeFormat().resolvedOptions().timeZone||'inconnu')}.</p>`;
 if(id==='privacy')return `<div class="v6-status-card"><b>Confidentialité par compte</b><p>Les données Firestore restent sous users/{uid}. Les fichiers sont stockés dans le Drive personnel avec le scope drive.file. Aucun paiement, aucun secret embarqué.</p></div><a href="privacy.html" target="_blank" rel="noopener">Lire la politique de confidentialité</a>`;
 if(id==='storage')return `<div class="v6-status-card"><b>Google Drive</b><p>${driveReady()?'Connecté':'Non connecté'} · ${state.driveQuota?.usage?formatBytes(Number(state.driveQuota.usage))+' utilisés':'Quota indisponible'} / ${state.driveQuota?.limit?formatBytes(Number(state.driveQuota.limit)):'—'}</p></div><div class="v6-status-card"><b>Firestore</b><p>${state.items.length} éléments synchronisés. Firebase ne fournit pas de quota utilisateur exact depuis ce client ; aucune valeur fictive n’est affichée.</p></div>`;
 if(id==='backup')return `<button class="primary-button" id="v6-export">Exporter mes données JSON</button><button class="tool-button" id="v6-reset-prefs">Réinitialiser les préférences</button><button class="tool-button" id="v6-reset-apps">Réinitialiser les applications installées</button><p>Les fichiers Drive et les documents personnels ne sont pas supprimés par ces réinitialisations.</p>`;
 if(id==='updates')return `<div class="v6-status-card"><b>Jacopo OS Portal V7.0</b><p>Version statique. Les mises à jour sont publiées par Gabriel/Jacopo sur GitHub Pages.</p></div><button class="tool-button" id="v6-check-updates">Vérifier la version chargée</button>`;
 return `<h3>Jacopo OS Portal V7.0</h3><p>Un bureau web personnel, multi-utilisateur, propulsé par Firebase et Google Drive.</p><p>${state.items.filter(i=>!i.deleted).length} éléments · ${state.installedApps.length} application(s) installée(s).</p><p><a href="privacy.html" target="_blank" rel="noopener">Confidentialité</a></p>`;
}
function v6RenderSettings(target){
 const q=state.v6SettingsQuery||'',sections=V6_SETTINGS.filter(([id,label])=>`${label} ${V6_SETTINGS_COPY[id]}`.toLocaleLowerCase('fr').includes(q.toLocaleLowerCase('fr')));
 target.innerHTML=`<div class="v6-settings-layout"><aside class="v6-settings-sidebar"><div class="v6-settings-brand"><div class="v6-settings-mark">J</div><div><b>Réglages</b><small>Jacopo OS Portal</small></div></div><input class="tool-input" id="v6-settings-search" placeholder="Rechercher un réglage…" value="${escapeHtml(q)}"><nav>${sections.map(([id,label])=>`<button data-section="${id}" class="${state.v6SettingsSection===id?'active':''}"><span>${label}</span></button>`).join('')}</nav></aside><section class="v6-settings-main" id="v6-settings-main"></section></div>`;
 const main=target.querySelector('#v6-settings-main');
 const draw=()=>{const item=V6_SETTINGS.find(x=>x[0]===state.v6SettingsSection)||V6_SETTINGS[7];main.innerHTML=`<span class="v6-eyebrow">RÉGLAGES SYSTÈME</span><h2>${item[1]}</h2><p class="v6-settings-desc">${V6_SETTINGS_COPY[item[0]]}</p><div class="v6-settings-panel">${v6SettingsContent(item[0])}</div>`;v6BindSettings(main,item[0]);};
 target.querySelectorAll('[data-section]').forEach(b=>b.onclick=()=>{state.v6SettingsSection=b.dataset.section;target.querySelectorAll('[data-section]').forEach(x=>x.classList.toggle('active',x===b));draw();});
 target.querySelector('#v6-settings-search').oninput=e=>{state.v6SettingsQuery=e.target.value;const current=state.v6SettingsSection;const filtered=V6_SETTINGS.filter(([id,label])=>`${label} ${V6_SETTINGS_COPY[id]}`.toLowerCase().includes(e.target.value.toLowerCase()));target.querySelector('nav').innerHTML=filtered.map(([id,label])=>`<button data-section="${id}" class="${current===id?'active':''}">${label}</button>`).join('');target.querySelectorAll('[data-section]').forEach(b=>b.onclick=()=>{state.v6SettingsSection=b.dataset.section;draw();});};
 draw();
}
function v6BindSettings(el,id){
 el.querySelectorAll('[data-pref]').forEach(input=>{
  const key=input.dataset.pref,read=()=>input.type==='checkbox'?input.checked:input.type==='range'?Number(input.value):input.value;
  input.addEventListener(input.type==='range'?'input':'change',()=>{const value=read();savePrefs({[key]:value});if(key==='dnd')state.dnd=value;if(key==='screensaverEnabled'||key==='screensaverDelay')v6ResetSaver();});
 });
 el.querySelector('#v6-drive-connect')?.addEventListener('click',connectDrive);
 el.querySelector('#v6-logout')?.addEventListener('click',logout);
 el.querySelector('#v6-bluetooth-check')?.addEventListener('click',async()=>{const status=el.querySelector('[data-bluetooth-status]');try{const ok=await navigator.bluetooth?.getAvailability?.();status.textContent=ok?'Bluetooth disponible selon le navigateur':'Bluetooth non disponible ou non exposé';}catch{status.textContent='État Bluetooth non détectable dans ce navigateur';}});
 el.querySelector('#v6-reset-session')?.addEventListener('click',()=>{state.v6SessionStart=Date.now();v6RenderSettings(el.closest('.window-content'));});
 el.querySelector('#v6-wall-import')?.addEventListener('click',()=>el.querySelector('#v6-wall-file').click());
 el.querySelectorAll('[data-v6-wall]').forEach(b=>b.onclick=()=>savePrefs({wallpaper:b.dataset.v6Wall,wallpaperDriveFileId:null,wallpaperImage:null}));
 el.querySelector('#v6-wall-file')?.addEventListener('change',async e=>{const f=e.target.files?.[0];if(f){if(!driveReady()){notify('Fond d’écran','Connectez Google Drive avant l’import.');return;}try{const id=await v6DriveSave(f.name,f,f.type);await savePrefs({wallpaper:'photo',wallpaperDriveFileId:id,wallpaperImage:null});notify('Fond d’écran','Image enregistrée dans Drive.','success');}catch(err){notify('Fond d’écran',err.message,'error');}}});
 el.querySelector('#v6-saver-preview')?.addEventListener('click',()=>v6ShowSaver(true));
 el.querySelector('#v6-export')?.addEventListener('click',exportData);
 el.querySelector('#v6-reset-prefs')?.addEventListener('click',async()=>{if(confirm('Réinitialiser toutes les préférences ?'))await savePrefs({theme:'auto',accent:'#0a84ff',glassIntensity:48,dockSize:100,dockAutoHide:false,reducedMotion:false,reduceTransparency:false,highContrast:false,textScale:100,dockPosition:'bottom'});});
 el.querySelector('#v6-reset-apps')?.addEventListener('click',async()=>{if(confirm('Désinstaller toutes les applications du Pack ? Les documents seront conservés.')){state.installedApps=[];await v6PersistInstalled();v6UpdateAppsInUI();}});
 el.querySelector('#v6-check-updates')?.addEventListener('click',()=>notify('Mises à jour','Vous utilisez Jacopo OS Portal V7.0.'));
 el.querySelectorAll('[data-shortcut]').forEach(s=>s.onchange=()=>savePrefs({shortcuts:{...(state.prefs.shortcuts||{}),[s.dataset.shortcut]:s.value}}));
}
const v6RenderSettingsBase=renderSettings;
renderSettings=function(target){v6RenderSettings(target);};
const v6ApplyPrefsBase=applyPrefs;
applyPrefs=function(){
 v6ApplyPrefsBase();
 const p=state.prefs;
 document.documentElement.style.setProperty('--v6-text-scale',String((p.textScale||100)/100));
 document.documentElement.style.setProperty('--v6-dock-magnify',String(1+(p.dockMagnification||38)/100));
 document.documentElement.classList.toggle('v6-reduced-transparency',!!p.reduceTransparency);
 document.documentElement.classList.toggle('v6-high-contrast',!!p.highContrast);
 $('dock')?.classList.remove('v6-dock-left','v6-dock-right');
 $('dock')?.style.setProperty('--v6-dock-magnify',String(1+(p.dockMagnification||38)/100));
 if(p.language==='en')document.documentElement.lang='en';else document.documentElement.lang='fr';
 const locale=p.dateFormat|| (p.language==='en'?'en-GB':'fr-FR'),now=new Date();if($('menu-time'))$('menu-time').textContent=now.toLocaleTimeString(locale,{hour:'2-digit',minute:'2-digit',hour12:p.timeFormat==='12'});if($('menu-date'))$('menu-date').textContent=now.toLocaleDateString(locale,{weekday:'short',day:'numeric',month:'short'});
};
function v6ResetSaver(){
 clearTimeout(state.v6SaverTimer);
 if(!state.prefs.screensaverEnabled)return;
 state.v6SaverTimer=setTimeout(()=>v6ShowSaver(false),Math.max(1,Number(state.prefs.screensaverDelay)||5)*60000);
}
function v6ShowSaver(preview){
 let overlay=$('v6-screensaver');if(!overlay){overlay=document.createElement('div');overlay.id='v6-screensaver';overlay.className='v6-screensaver';overlay.innerHTML='<div class="v6-saver-content"><div class="v6-saver-mark">J</div><div class="v6-saver-time"></div><small>Jacopo OS Portal</small><p>Cliquez ou appuyez sur Échap pour revenir</p></div>';document.body.append(overlay);}
 overlay.classList.add('visible');const clock=overlay.querySelector('.v6-saver-time');const update=()=>clock.textContent=new Date().toLocaleTimeString(state.prefs.language==='en'?'en-GB':'fr-FR');update();
 const close=()=>{overlay.classList.remove('visible');if(!preview)v6ResetSaver();};overlay.onpointerdown=close;overlay.onkeydown=close;overlay.tabIndex=0;overlay.focus();setTimeout(()=>{if(preview)overlay.classList.remove('visible');},preview?5000:0);
}
['pointerdown','keydown','mousemove'].forEach(ev=>document.addEventListener(ev,()=>{if($('v6-screensaver')?.classList.contains('visible'))$('v6-screensaver').classList.remove('visible');v6ResetSaver();},{passive:true}));
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){$('v6-screensaver')?.classList.remove('visible');return;}
 if(e.target.matches('input,textarea,select,[contenteditable=true]'))return;
 const map=state.prefs.shortcuts||{},key=e.code,cmd=e.metaKey||e.ctrlKey;if(!cmd)return;
 const actions={spotlight:map.spotlight||'Space',launchpad:map.launchpad||'KeyL',explorer:map.explorer||'KeyE',shop:map.shop||'KeyJ',settings:map.settings||'KeyS'};
 const found=Object.entries(actions).find(([,v])=>v===key);if(!found)return;e.preventDefault();
 if(found[0]==='spotlight')openSearch();else if(found[0]==='launchpad')openLaunchpad();else openApp(found[0]);
});
window.addEventListener('online',()=>{if(state.v6SettingsSection==='network')refreshSettingsIfOpen();});
window.addEventListener('offline',()=>{if(state.v6SettingsSection==='network')refreshSettingsIfOpen();});

const v6FocusWindowBase=focusWindow;
focusWindow=function(el){if(el)state.activeApp=el.dataset?.app||el.closest?.('.os-window')?.dataset.app||state.activeApp;return v6FocusWindowBase(el);};
const v6NotifyBase=notify;
notify=function(title,message,kind='info'){
 if(state.prefs.notificationsEnabled===false)return;
 const app=state.activeApp||'';
 if(app&&state.prefs[`notify_${app}`]===false)return;
 if(state.prefs.dnd&&kind!=='error')return;
 return v6NotifyBase(title,message,kind);
};
function v6UpdateClock(){const d=new Date(),locale=state.prefs.dateFormat||(state.prefs.language==='en'?'en-GB':'fr-FR'),hour12=state.prefs.timeFormat==='12';if($('menu-time'))$('menu-time').textContent=d.toLocaleTimeString(locale,{hour:'2-digit',minute:'2-digit',hour12});if($('menu-date'))$('menu-date').textContent=d.toLocaleDateString(locale,{weekday:'short',day:'numeric',month:'short'});if($('login-clock'))$('login-clock').textContent=d.toLocaleTimeString(locale,{hour:'2-digit',minute:'2-digit',hour12});if($('login-date'))$('login-date').textContent=d.toLocaleDateString(locale,{weekday:'long',day:'numeric',month:'long'});}
setInterval(v6UpdateClock,1000);
function v6Start(){
 v6ResetSaver();
 // Screen-reader-friendly, safe defaults for application catalog.
 if(!state.prefs.shortcuts)state.prefs.shortcuts={spotlight:'Space',launchpad:'KeyL',explorer:'KeyE',shop:'KeyJ',settings:'KeyS'};
}
const v6CleanupBase=cleanupListeners;
cleanupListeners=function(){state.unsubInstalledApps?.();state.unsubInstalledApps=null;return v6CleanupBase();};
const v6InitializeBase=initializeWorkspace;
initializeWorkspace=async function(){await v6InitializeBase();await v6LoadUserData();v6Start();};
searchGlobal=function(q){
 const host=$('search-results');if(!q.trim()){host.innerHTML='<p class="muted small">Commencez à écrire pour rechercher.</p>';return;}
 const term=q.toLocaleLowerCase('fr');
 const apps=[...V6_SYSTEM_APPS,...state.installedApps].filter(id=>v6AppLabel(id).toLocaleLowerCase('fr').includes(term)).map(id=>({label:v6AppLabel(id),sub:'Application',action:()=>openApp(id)}));
 const files=state.items.filter(i=>!i.deleted&&`${i.name} ${i.content||''}`.toLocaleLowerCase('fr').includes(term)).slice(0,10).map(i=>({label:i.name,sub:i.type==='note'?'Note':'Fichier',action:()=>openItem(i.id)}));
 const results=[...apps,...files];host.innerHTML=results.length?results.map((r,i)=>`<button data-result="${i}"><span>⌕</span><span>${escapeHtml(r.label)}<small>${escapeHtml(r.sub)}</small></span></button>`).join(''):'<p class="muted small">Aucun résultat.</p>';
 host.querySelectorAll('[data-result]').forEach(b=>b.onclick=()=>{results[Number(b.dataset.result)].action();$('search-panel').classList.add('hidden');});
};
function v6InstallCheck(){}
v6Start();

/* V6 preference adapters */
const v6SavePrefsBase=savePrefs;
savePrefs=async function(patch){
 const next={...patch};
 if(Object.prototype.hasOwnProperty.call(next,'glassIntensity'))next.glass=Number(next.glassIntensity)/100;
 await v6SavePrefsBase(next);
};
openItem=function(id){
 const item=state.items.find(i=>i.id===id);if(!item)return v6OpenItemBase(id);
 const ext=(item.name||'').split('.').pop().toLowerCase();
 const key=({docx:'defaultTextApp',txt:'defaultTextApp',md:'defaultTextApp',rtf:'defaultTextApp',xlsx:'defaultSheetApp',xls:'defaultSheetApp',csv:'defaultSheetApp',pptx:'defaultSlidesApp',pdf:'defaultPdfApp'})[ext];
 const fallback=({docx:'jacopo-text',txt:'jacopo-text',md:'jacopo-text',rtf:'jacopo-text',xlsx:'jacopo-sheet',xls:'jacopo-sheet',csv:'jacopo-sheet',pptx:'jacopo-slides',pdf:'jacopo-pdf'})[ext];
 const app=key?(state.prefs[key]||fallback):null;
 if(V6_PACK_APPS.includes(app)){if(!v6IsInstalled(app)){state.v6PendingFile={itemId:id,app};openApp('shop',{detail:app});notify('Installer pour ouvrir',`Installez ${v6AppLabel(app)} pour ouvrir ${item.name}.`);return;}openApp(app,{itemId:id});return;}
 if(app==='explorer'){openApp('explorer',{parentId:item.parentId});return;}
 return v6OpenItemBase(id);
};
const v6AppLabelFr=v6AppLabel;
function v6TranslateName(id){
 if(state.prefs.language!=='en')return v6AppLabelFr(id);
 const map={shop:'Jacopo Store','jacopo-text':'Jacopo Writer','jacopo-sheet':'Jacopo Sheets','jacopo-slides':'Jacopo Slides','jacopo-pdf':'Jacopo PDF',explorer:'Files',notes:'Notes',photos:'Photos',music:'Music',browser:'Browser',settings:'Settings',trash:'Trash'};
 return map[id]||v6AppLabelFr(id);
}
v6AppLabel=v6TranslateName;

/* External files dropped directly on a Pack app are imported then opened. */
(function v6InstallDockFileDrop(){
 const dock=$('dock');if(!dock||dock.dataset.v6FileDrop)return;dock.dataset.v6FileDrop='1';
 dock.addEventListener('drop',async e=>{
  const button=e.target.closest('#dock [data-app]');if(!button||!V6_PACK_APPS.includes(button.dataset.app)||!e.dataTransfer?.files?.length)return;
  e.preventDefault();e.stopImmediatePropagation();
  if(!v6IsInstalled(button.dataset.app)){state.v6PendingLocalFiles=[...e.dataTransfer.files];state.v6PendingLocalApp=button.dataset.app;openApp('shop',{detail:button.dataset.app});notify('Installer d’abord',`Installez ${v6AppLabel(button.dataset.app)} avant le dépôt.`);return;}
  state.v6ImportedFiles=[];
  try{await importDroppedFiles([...e.dataTransfer.files]);const ids=[...state.v6ImportedFiles];if(ids.length){const item=state.items.find(x=>x.id===ids[0]);if(item)openApp(button.dataset.app,{itemId:item.id});else setTimeout(()=>{const found=state.items.find(x=>ids.includes(x.id));if(found)openApp(button.dataset.app,{itemId:found.id});},700);}}
  catch(err){notify('Dépôt impossible',err.message,'error');}
 },true);
})();


/* ───────── V6 Jacopo OS desktop productivity features ───────── */
state.v6DesktopIndex=state.v6DesktopIndex||0;
state.v6DesktopCount=state.v6DesktopCount||Number(state.prefs.virtualDesktopCount||2);
state.v6Clipboard=state.v6Clipboard||[];
state.v6StageGroups=state.v6StageGroups||state.prefs.stageGroups||[];
state.v6HotCornerLast='';
state.v6HotCornerTimer=null;
state.v6WidgetsVisible=state.v6WidgetsVisible??true;

function v6Panel(id,title,body){
 document.querySelectorAll('.v6-feature-panel').forEach(x=>x.remove());
 const el=document.createElement('section');el.className='v6-feature-panel gg-glass';el.id=id;
 el.innerHTML=`<header><b>${escapeHtml(title)}</b><button type="button" aria-label="Fermer">×</button></header><div class="v6-feature-body">${body}</div>`;
 el.querySelector('header button').onclick=()=>el.remove();
 document.body.append(el);return el;
}
function v6PanelButton(id,label,svg){
 const b=document.createElement('button');b.type='button';b.className='status-button v6-status-extra';b.id=id;b.title=label;b.setAttribute('aria-label',label);b.innerHTML=svg;return b;
}
function v6InstallStatusTools(){
 const right=document.querySelector('#menubar .menu-right');if(!right||right.dataset.v6Tools)return;right.dataset.v6Tools='1';
 const icon=(path)=>`<svg viewBox="0 0 24 24" aria-hidden="true">${path}</svg>`;
 const tools=[
  v6PanelButton('v6-clipboard-open','Presse-papiers',icon('<rect x="7" y="5" width="13" height="15" rx="2"/><path d="M4 8v12a2 2 0 0 0 2 2h11M9 9h6M9 13h6"/>')),
  v6PanelButton('v6-widgets-open','Widgets',icon('<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="5" rx="2"/><rect x="13" y="10" width="8" height="11" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/>')),
  v6PanelButton('v6-stage-open','Stage Manager',icon('<rect x="3" y="4" width="13" height="16" rx="2"/><rect x="18" y="5" width="3" height="4" rx="1"/><rect x="18" y="11" width="3" height="4" rx="1"/>')),
  v6PanelButton('v6-desktops-open','Bureaux',icon('<rect x="3" y="5" width="18" height="13" rx="2"/><path d="M8 21h8M12 18v3"/>')),
  v6PanelButton('v6-screenshot-open','Capture',icon('<path d="M4 8V5h3M17 5h3v3M20 16v3h-3M7 19H4v-3"/><circle cx="12" cy="12" r="4"/>')),
  v6PanelButton('v6-notifications-open','Notifications',icon('<path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>'))
 ];
 const anchor=$('search-open');tools.forEach(b=>right.insertBefore(b,anchor));
 $('v6-clipboard-open').onclick=v6ShowClipboard;
 $('v6-widgets-open').onclick=v6ShowWidgets;
 $('v6-stage-open').onclick=v6ShowStageManager;
 $('v6-desktops-open').onclick=v6ShowDesktops;
 $('v6-screenshot-open').onclick=v6CaptureDesktop;
 $('v6-notifications-open').onclick=v6ShowNotificationCenter;
 v6SyncFeatureVisibility();
}
function v6ShowClipboard(){
 const items=state.v6Clipboard||[];
 const panel=v6Panel('v6-clipboard-panel','Presse-papiers',`<p class="muted tiny">Historique local à cet onglet. Le navigateur ne permet pas de lire silencieusement tout le presse-papiers du système.</p><div class="v6-clipboard-list">${items.length?items.map((x,i)=>`<button data-clip="${i}"><span>${escapeHtml(x.text.slice(0,180))}</span><small>${new Date(x.at).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})}</small></button>`).join(''):'<p class="muted">Copiez du texte dans Jacopo OS pour le retrouver ici.</p>'}</div><div class="v6-feature-actions"><button class="tool-button" id="v6-clipboard-read">Lire le presse-papiers système</button><button class="tool-button" id="v6-clipboard-clear">Effacer l’historique</button></div>`);
 panel.querySelectorAll('[data-clip]').forEach(b=>b.onclick=async()=>{const item=items[Number(b.dataset.clip)];try{await navigator.clipboard.writeText(item.text);notify('Presse-papiers','Texte copié.','success');}catch{notify('Presse-papiers','Accès refusé par le navigateur.','error');}});
 panel.querySelector('#v6-clipboard-read').onclick=async()=>{try{const text=await navigator.clipboard.readText();v6RememberClipboard(text);v6ShowClipboard();}catch{notify('Presse-papiers','Autorisez la lecture du presse-papiers dans le navigateur.','error');}};
 panel.querySelector('#v6-clipboard-clear').onclick=()=>{state.v6Clipboard=[];v6ShowClipboard();};
}
function v6RememberClipboard(text){
 text=String(text||'').trim();if(!text)return;
 if(state.v6Clipboard[0]?.text===text)return;
 state.v6Clipboard.unshift({text:text.slice(0,12000),at:Date.now()});state.v6Clipboard=state.v6Clipboard.slice(0,15);
}
document.addEventListener('copy',()=>setTimeout(()=>{const text=window.getSelection?.().toString();if(text)v6RememberClipboard(text);},0),true);
function v6ShowWidgets(){
 const notes=state.items.filter(x=>x.type==='note'&&!x.deleted).slice(0,4);
 const reminders=typeof v5Items==='function'?v5Items('reminder').filter(x=>!x.done).slice(0,4):[];
 const d=new Date();
 const panel=v6Panel('v6-widgets-panel','Widgets du bureau',`<div class="v6-widget-grid"><article><small>DATE ET HEURE</small><strong>${d.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})}</strong><span>${d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})}</span></article><article><small>SESSION</small><strong>${Math.floor((Date.now()-(state.v6SessionStart||Date.now()))/60000)} min</strong><span>Temps dans Jacopo OS</span></article><article><small>NOTES RÉCENTES</small>${notes.length?notes.map(n=>`<button data-note="${n.id}">${escapeHtml(n.name)}</button>`).join(''):'<span>Aucune note</span>'}</article><article><small>ESPACE DRIVE</small><strong>${state.driveQuota?.usage?`${(Number(state.driveQuota.usage)/1e9).toFixed(1)} Go utilisés`:'Drive'}</strong><span>${driveReady()?'Connecté':'Non connecté'}</span></article><article><small>RAPPELS</small><strong>${reminders.length}</strong><span>${reminders.map(x=>escapeHtml(x.title)).join(' · ')||'Aucun rappel en attente'}</span></article></div><div class="v6-feature-actions"><button class="tool-button" id="v6-widget-new-note">Nouvelle note</button><button class="tool-button" id="v6-widget-calendar">Calendrier</button><button class="tool-button" id="v6-widget-reminders">Rappels</button></div>`);
 panel.querySelectorAll('[data-note]').forEach(b=>b.onclick=()=>openItem(b.dataset.note));
 panel.querySelector('#v6-widget-new-note').onclick=()=>openApp('notes');
 panel.querySelector('#v6-widget-calendar').onclick=()=>openApp('calendar');
 panel.querySelector('#v6-widget-reminders').onclick=()=>openApp('reminders');
}
function v6ShowStageManager(){
 const wins=[...state.windows.values()];
 const groups=state.v6StageGroups||[];
 const panel=v6Panel('v6-stage-panel','Stage Manager',`<p class="muted tiny">Regroupez des fenêtres ouvertes pour retrouver rapidement un contexte de travail. Les groupes sont enregistrés dans vos préférences.</p><div class="v6-stage-list">${wins.map(w=>`<button data-stage-window="${w.app}"><span class="v6-stage-thumb">${v6Logo(w.app)}</span><span>${escapeHtml(APP_NAMES[w.app]||w.app)}</span></button>`).join('')||'<p class="muted">Aucune fenêtre ouverte.</p>'}</div><div class="v6-feature-actions"><button class="primary-button" id="v6-stage-save">Créer un groupe avec les fenêtres ouvertes</button>${groups.map((g,i)=>`<button class="tool-button" data-stage-group="${i}">${escapeHtml(g.name)}</button>`).join('')}</div>`);
 panel.querySelectorAll('[data-stage-window]').forEach(b=>b.onclick=()=>{const w=state.windows.get(b.dataset.stageWindow);if(w){w.el.style.display='flex';w.el.classList.remove('minimized');focusWindow(w.el);}});
 panel.querySelector('#v6-stage-save').onclick=async()=>{const name=prompt('Nom de ce groupe de fenêtres :','Projet');if(!name?.trim())return;const apps=[...state.windows.keys()];if(!apps.length)return;state.v6StageGroups.push({name:name.trim(),apps});await savePrefs({stageGroups:state.v6StageGroups});v6ShowStageManager();};
 panel.querySelectorAll('[data-stage-group]').forEach(b=>b.onclick=()=>{const g=groups[Number(b.dataset.stageGroup)];if(!g)return;state.windows.forEach((w,id)=>{w.el.style.display=g.apps.includes(id)?'flex':'none';if(g.apps.includes(id))w.el.classList.remove('minimized');});const active=g.apps.map(id=>state.windows.get(id)).filter(Boolean).at(-1);if(active)focusWindow(active.el);panel.remove();});
}
function v6SwitchDesktop(index){
 index=Math.max(0,Math.min(state.v6DesktopCount-1,index));state.v6DesktopIndex=index;
 state.windows.forEach(w=>{const assigned=Number(w.el.dataset.v6Desktop||0);w.el.style.display=assigned===index&&!w.el.classList.contains('minimized')?'flex':'none';});
 savePrefs({virtualDesktopCount:state.v6DesktopCount,lastDesktop:index});
 document.querySelectorAll('[data-v6-desktop]').forEach(b=>b.classList.toggle('active',Number(b.dataset.v6Desktop)===index));
}
function v6ShowDesktops(){
 const buttons=Array.from({length:state.v6DesktopCount},(_,i)=>`<button class="v6-desktop-tile ${i===state.v6DesktopIndex?'active':''}" data-v6-desktop="${i}"><b>Bureau ${i+1}</b><small>${[...state.windows.values()].filter(w=>Number(w.el.dataset.v6Desktop||0)===i).length} fenêtre(s)</small></button>`).join('');
 const panel=v6Panel('v6-desktops-panel','Bureaux virtuels',`<div class="v6-desktop-grid">${buttons}</div><div class="v6-feature-actions"><button class="primary-button" id="v6-desktop-add">＋ Nouveau bureau</button></div><p class="muted tiny">Les bureaux sont des espaces de fenêtres dans cet onglet, pas des bureaux système Windows/macOS.</p>`);
 panel.querySelectorAll('[data-v6-desktop]').forEach(b=>b.onclick=()=>{v6SwitchDesktop(Number(b.dataset.v6Desktop));panel.remove();});
 panel.querySelector('#v6-desktop-add').onclick=()=>{if(state.v6DesktopCount>=6)return notify('Bureaux','Maximum de six bureaux.');state.v6DesktopCount++;savePrefs({virtualDesktopCount:state.v6DesktopCount});v6ShowDesktops();};
}
function v6ShowNotificationCenter(){
 const rows=(state.notificationsHistory||[]).slice(-20).reverse();
 const panel=v6Panel('v6-notification-center','Centre de notifications',`${rows.length?rows.map(n=>`<article class="v6-notification-row"><b>${escapeHtml(n.title||'Notification')}</b><p>${escapeHtml(n.message||'')}</p><small>${new Date(n.at||Date.now()).toLocaleString('fr-FR')}</small></article>`).join(''):'<p class="muted">Aucune notification récente.</p>'}<div class="v6-feature-actions"><button class="tool-button" id="v6-notif-clear">Effacer l’historique</button><button class="tool-button" id="v6-notif-dnd">Ne pas déranger</button></div>`);
 panel.querySelector('#v6-notif-clear').onclick=()=>{state.notificationsHistory=[];v6ShowNotificationCenter();};
 panel.querySelector('#v6-notif-dnd').onclick=()=>{state.dnd=!state.dnd;notify('Concentration',state.dnd?'Ne pas déranger activé.':'Ne pas déranger désactivé.');};
}
async function v6CaptureDesktop(){
 const button=$('v6-screenshot-open');if(button)button.disabled=true;
 try{
  let mod;try{mod=await import('https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/+esm');}catch{throw new Error('La bibliothèque de capture n’est pas disponible. Réessayez lorsque le CDN est accessible.');}
  const capture=mod.default||mod.html2canvas;if(typeof capture!=='function')throw new Error('Le moteur de capture n’a pas pu être initialisé.');
  const canvas=await capture($('desktop-shell')||$('desktop'),{backgroundColor:null,scale:Math.min(2,devicePixelRatio||1),useCORS:false,logging:false});
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob)throw new Error('La capture n’a pas pu être exportée.');
  const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`Jacopo-OS-Capture-${new Date().toISOString().replace(/[:.]/g,'-')}.png`;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
  notify('Capture d’écran','Capture du bureau téléchargée.','success');
 }catch(e){notify('Capture d’écran',e.message,'error');}
 finally{if(button)button.disabled=false;}
}
function v6ShowDesktopStacks(){
 const groups={Dossiers:[],Images:[],Audio:[],Documents:[],Autres:[]};
 state.items.filter(x=>!x.deleted&&x.parentId==null&&['file','folder'].includes(x.type)).forEach(x=>{
  if(x.type==='folder')groups.Dossiers.push(x);
  else{const ext=(x.name.split('.').pop()||'').toLowerCase();const k=/^(png|jpe?g|gif|webp|heic)$/.test(ext)?'Images':/^(mp3|wav|m4a|ogg|flac)$/.test(ext)?'Audio':/^(docx?|xlsx?|csv|pptx?|pdf|txt|md)$/.test(ext)?'Documents':'Autres';groups[k].push(x);}
 });
 const panel=v6Panel('v6-stacks-panel','Piles du bureau',`<p class="muted tiny">Regroupement visuel des éléments de votre espace personnel par type. Les fichiers restent dans leurs dossiers Drive.</p><div class="v6-stack-grid">${Object.entries(groups).map(([name,items])=>`<button data-stack="${name}"><b>${name}</b><strong>${items.length}</strong><small>${items.slice(0,3).map(x=>escapeHtml(x.name)).join(' · ')||'Vide'}</small></button>`).join('')}</div>`);
 panel.querySelectorAll('[data-stack]').forEach(b=>b.onclick=()=>{const name=b.dataset.stack,items=groups[name];if(!items.length)return;openApp('explorer');setTimeout(()=>{const input=document.querySelector('#content-explorer #explorer-search');if(input){input.value='';input.dispatchEvent(new Event('input',{bubbles:true}));}const grid=document.querySelector('#content-explorer #file-grid');if(grid){grid.innerHTML=items.map(x=>`<button class="file-card" data-id="${x.id}"><span class="file-icon">${x.type==='folder'?ICONS.folder:ICONS[fileKind(x)]}</span><span class="file-name">${escapeHtml(x.name)}</span></button>`).join('');grid.querySelectorAll('[data-id]').forEach(card=>{card.onclick=()=>{state.selectedFile=card.dataset.id;grid.querySelectorAll('.selected').forEach(x=>x.classList.remove('selected'));card.classList.add('selected');};card.ondblclick=()=>openItem(card.dataset.id);});}},120);panel.remove();});
}
function v6SpotlightTools(query){
 const q=query.trim().toLocaleLowerCase('fr');if(!q)return [];
 const results=[];
 const conversion=q.match(/(-?\d+(?:[.,]\d+)?)\s*(km|mi|mile|miles|m|cm|mm|kg|g|lb|lbs|°c|c|°f|f|l|ml)\s*(?:en|to|vers)\s*(km|mi|mile|miles|m|cm|mm|kg|g|lb|lbs|°c|c|°f|f|l|ml)/i);
 if(conversion){
  const n=Number(conversion[1].replace(',','.')),from=conversion[2].toLowerCase(),to=conversion[3].toLowerCase();
  const base={km:['length',1000],mi:['length',1609.344],mile:['length',1609.344],miles:['length',1609.344],m:['length',1],cm:['length',.01],mm:['length',.001],kg:['mass',1],g:['mass',.001],lb:['mass',.45359237],lbs:['mass',.45359237],c:['temp',null],'°c':['temp',null],f:['temp',null],'°f':['temp',null],l:['volume',1],ml:['volume',.001]};
  if(base[from]?.[0]===base[to]?.[0]){
   let value;if(base[from][0]==='temp')value=from.includes('c')?(n*9/5+32):(n-32)*5/9;else value=n*base[from][1]/base[to][1];
   results.push({label:`${n} ${from} = ${Number(value.toFixed(4))} ${to}`,sub:'Conversion d’unités · résultat calculé localement',action:()=>navigator.clipboard?.writeText?.(String(Number(value.toFixed(4))))});
  }
 }
 const dict=q.match(/^(?:définition|definition|dictionnaire)\s+(.+)$/);
 if(dict){
  const words={liquide:'Qui possède un état fluide et prend la forme de son contenant.',réfraction:'Changement de direction d’une onde lorsqu’elle passe d’un milieu à un autre.',algorithme:'Suite finie d’instructions permettant de résoudre un problème.',synchronisation:'Mise en cohérence de plusieurs copies de données.',interface:'Ensemble des moyens permettant à une personne d’interagir avec un système.',browser:'Logiciel permettant de consulter des ressources sur le Web.',cloud:'Infrastructure de stockage ou de calcul accessible par réseau.'};
  const word=dict[1].trim();const definition=words[word.toLowerCase()]||'Définition locale indisponible. Vous pouvez rechercher ce terme dans un dictionnaire en ligne.';
  results.push({label:`${word} — ${definition}`,sub:'Dictionnaire local',action:()=>navigator.clipboard?.writeText?.(definition)});
 }
 return results;
}
const v6SearchGlobalEnhancedBase=searchGlobal;
searchGlobal=function(q){
 v6SearchGlobalEnhancedBase(q);
 const host=$('search-results');if(!host)return;
 host.querySelectorAll('button').forEach(button=>{
  const label=button.querySelector('span:nth-child(2)')?.childNodes?.[0]?.textContent?.trim()||'';
  const id=[...V6_SYSTEM_APPS,...V6_PACK_APPS].find(app=>v6AppLabel(app)===label);
  const icon=button.querySelector('span:first-child');if(id&&icon){icon.className='v6-spotlight-app-icon';icon.innerHTML=v6Logo(id);}
 });
 const extras=v6SpotlightTools(q);if(!extras.length)return;
 const wrap=document.createElement('div');wrap.className='v6-spotlight-tools';wrap.innerHTML=extras.map((r,i)=>`<button data-v6-extra="${i}"><span class="v6-spotlight-symbol">↗</span><span>${escapeHtml(r.label)}<small>${escapeHtml(r.sub)}</small></span></button>`).join('');host.prepend(wrap);
 wrap.querySelectorAll('[data-v6-extra]').forEach(b=>b.onclick=()=>extras[Number(b.dataset.v6Extra)].action());
};
const v6NotifyOriginal=notify;
notify=function(title,message,kind='info'){
 state.notificationsHistory=state.notificationsHistory||[];
 state.notificationsHistory.push({title:String(title),message:String(message),kind,at:Date.now()});
 state.notificationsHistory=state.notificationsHistory.slice(-40);
 return v6NotifyOriginal(title,message,kind);
};
const v6OpenAppDesktopBase=openApp;
openApp=function(app,extra={}){
 const before=state.windows.get(app);const result=v6OpenAppDesktopBase(app,extra);
 const win=state.windows.get(app);if(win&&!before)win.el.dataset.v6Desktop=String(state.v6DesktopIndex||0);
 if(win){const assigned=Number(win.el.dataset.v6Desktop||0);if(before&&assigned!==(state.v6DesktopIndex||0)){state.v6DesktopIndex=assigned;state.windows.forEach(w=>{w.el.style.display=Number(w.el.dataset.v6Desktop||0)===assigned?'flex':'none';});}else win.el.style.display='flex';}
 v6ApplyAllAppLogos();return result;
};
const v6RenderDesktopBase=renderDesktopIcons;
renderDesktopIcons=function(){const result=v6RenderDesktopBase();v6ApplyAllAppLogos();return result;};
const v6RenderLaunchpadBase=renderLaunchpadV6;
renderLaunchpadV6=function(q=''){const result=v6RenderLaunchpadBase(q);v6ApplyAllAppLogos();return result;};
const v6RenderExplorerBase=renderExplorer;
renderExplorer=function(target,opts={}){
 state.v6SelectedFiles=[];
 const result=v6RenderExplorerBase(target,opts);
 const toolbar=target.querySelector('.explorer-toolbar');
 if(toolbar&&!toolbar.querySelector('[data-v6-batch]')){
  const batch=document.createElement('button');batch.className='tool-button';batch.dataset.v6Batch='1';batch.textContent='Renommer par lot';
  const tags=document.createElement('button');tags.className='tool-button';tags.dataset.v6Tags='1';tags.textContent='Étiquettes';
  const advanced=document.createElement('button');advanced.className='tool-button';advanced.dataset.v6Advanced='1';advanced.textContent='Recherche avancée';
  const share=document.createElement('button');share.className='tool-button';share.dataset.v6Share='1';share.textContent='Partager';
  toolbar.insertBefore(batch,toolbar.querySelector('[data-action=new-folder]'));toolbar.insertBefore(tags,toolbar.querySelector('[data-action=new-folder]'));toolbar.insertBefore(advanced,toolbar.querySelector('[data-action=new-folder]'));toolbar.insertBefore(share,toolbar.querySelector('[data-action=new-folder]'));
  const selected=()=>[...target.querySelectorAll('.file-card.selected')].map(x=>x.dataset.id);
  target.querySelectorAll('.file-card[data-id]').forEach(card=>card.addEventListener('click',e=>{
   if(e.ctrlKey||e.metaKey||e.shiftKey){e.preventDefault();e.stopImmediatePropagation();card.classList.toggle('selected');state.v6SelectedFiles=selected();state.selectedFile=state.v6SelectedFiles.at(-1)||null;}
   else{state.v6SelectedFiles=[card.dataset.id];}
  },true));
  batch.onclick=async()=>{const ids=state.v6SelectedFiles||selected();if(!ids.length)return notify('Renommage','Sélectionnez plusieurs fichiers avec Ctrl/Cmd-clic.');const prefix=prompt(`Nouveau préfixe pour ${ids.length} élément(s) :`,'Document');if(!prefix?.trim())return;for(let i=0;i<ids.length;i++){const item=state.items.find(x=>x.id===ids[i]);if(!item)continue;const ext=item.type==='file'&&item.name.includes('.')?'.'+item.name.split('.').pop():'';const base=item.name.replace(/\.[^.]+$/,'');await updateItem(item.id,{name:`${prefix.trim()} ${i+1}${ext}`});}state.v6SelectedFiles=[];notify('Renommage','Éléments renommés.','success');};
  tags.onclick=async()=>{const ids=state.v6SelectedFiles||selected();if(!ids.length)return notify('Étiquettes','Sélectionnez un ou plusieurs éléments.');const tag=prompt('Nom de l’étiquette à ajouter :','Important');if(!tag?.trim())return;for(const id of ids){const item=state.items.find(x=>x.id===id);if(item){const tags=[...(item.tags||[])];if(!tags.includes(tag.trim()))tags.push(tag.trim());await updateItem(id,{tags});}}notify('Étiquettes','Étiquette ajoutée.','success');};
  advanced.onclick=()=>v6ShowAdvancedSearch(target);
  share.onclick=async()=>{const ids=state.v6SelectedFiles?.length?state.v6SelectedFiles:(state.selectedFile?[state.selectedFile]:[]);if(ids.length!==1)return notify('Partager','Sélectionnez un seul fichier.');const item=state.items.find(x=>x.id===ids[0]);if(!item)return;try{const blob=item.content!==undefined?new Blob([item.content],{type:item.mime||'text/plain'}):await driveBlob(item);const file=new File([blob],item.name,{type:item.mime||blob.type||'application/octet-stream'});if(navigator.canShare?.({files:[file]})&&navigator.share){await navigator.share({title:item.name,files:[file]});}else if(navigator.share){await navigator.share({title:item.name,text:`Fichier : ${item.name}`});}else{await navigator.clipboard.writeText(item.name);notify('Partager','Le partage système n’est pas disponible ; le nom du fichier a été copié.');}}catch(e){if(e.name!=='AbortError')notify('Partager',e.message||'Partage indisponible.','error');}};
 }
 return result;
};
function v6ShowAdvancedSearch(target){
 const panel=document.createElement('div');panel.className='v6-advanced-search v6-panel-inline';panel.innerHTML=`<b>Recherche avancée dans tous les fichiers</b><div class="v6-advanced-fields"><input class="tool-input" id="v6-adv-name" placeholder="Nom ou contenu"><select class="tool-input" id="v6-adv-type"><option value="">Tous les types</option><option value="pdf">PDF</option><option value="image">Images</option><option value="audio">Audio</option><option value="text">Texte / Office</option><option value="folder">Dossiers</option></select><input class="tool-input" id="v6-adv-tag" placeholder="Étiquette"><button class="primary-button" id="v6-adv-run">Rechercher</button></div><div id="v6-adv-results"></div>`;
 target.querySelector('.explorer-toolbar').after(panel);
 panel.querySelector('#v6-adv-run').onclick=()=>{
  const q=panel.querySelector('#v6-adv-name').value.toLocaleLowerCase('fr'),type=panel.querySelector('#v6-adv-type').value,tag=panel.querySelector('#v6-adv-tag').value.toLocaleLowerCase('fr');
  const results=state.items.filter(x=>!x.deleted&&(!q||`${x.name} ${x.content||''}`.toLocaleLowerCase('fr').includes(q))&&(!type||(type==='folder'?x.type==='folder':fileKind(x)===type))&&(!tag||(x.tags||[]).some(t=>t.toLocaleLowerCase('fr').includes(tag))));
  panel.querySelector('#v6-adv-results').innerHTML=results.length?results.map(x=>`<button class="v6-advanced-result" data-result-id="${x.id}">${escapeHtml(x.name)} <small>${escapeHtml((x.tags||[]).join(', '))}</small></button>`).join(''):'<p class="muted">Aucun résultat.</p>';
  panel.querySelectorAll('[data-result-id]').forEach(b=>b.onclick=()=>openItem(b.dataset.resultId));
 };
}
function v6HotCorners(e){
 if(!state.prefs.hotCorners||document.querySelector('.v6-feature-panel'))return;
 const edge=24,x=e.clientX,y=e.clientY,w=innerWidth,h=innerHeight;
 let corner='';if(x<edge&&y<edge)corner='tl';else if(x>w-edge&&y<edge)corner='tr';else if(x<edge&&y>h-edge)corner='bl';else if(x>w-edge&&y>h-edge)corner='br';
 if(!corner){state.v6HotCornerLast='';clearTimeout(state.v6HotCornerTimer);return;}
 if(corner===state.v6HotCornerLast)return;state.v6HotCornerLast=corner;clearTimeout(state.v6HotCornerTimer);
 state.v6HotCornerTimer=setTimeout(()=>{if(corner==='tl')openMissionControl();else if(corner==='tr')v6ShowNotificationCenter();else if(corner==='bl')openLaunchpad();else if(corner==='br')v6ShowWidgets();},650);
}
function v6InstallDesktopFeatureControls(){
 v6InstallStatusTools();
 document.addEventListener('pointermove',v6HotCorners,{passive:true});
 const desktop=$('desktop');
 if(desktop&&!desktop.dataset.v6StackControl){
  desktop.dataset.v6StackControl='1';const b=document.createElement('button');b.className='v6-stack-toggle';b.textContent='Piles';b.title='Regrouper les fichiers du bureau';b.onclick=v6ShowDesktopStacks;desktop.append(b);
 }
 const menu=$('control-panel');if(menu&&!menu.querySelector('[data-v6-notifications]')){const b=document.createElement('button');b.dataset.v6Notifications='1';b.className='tool-button';b.textContent='Centre de notifications';b.onclick=v6ShowNotificationCenter;menu.append(b);}
 v6ApplyAllAppLogos();
}
function v6SetupFeatureSettings(){
 if(!V6_SETTINGS.some(x=>x[0]==='advanced'))V6_SETTINGS.push(['advanced','Bureau avancé','panels-top-left']);
 const baseContent=v6SettingsContent;
 v6SettingsContent=function(id){if(id==='advanced')return `${v6SettingsControl('Activer les coins actifs','hotCorners')}${v6SettingsControl('Afficher le bouton Piles sur le bureau','showDesktopStacks')}${v6SettingsControl('Activer les bureaux virtuels','virtualDesktops')}${v6SettingsControl('Activer Stage Manager','stageManager')}${v6SettingsControl('Widgets de bureau','widgetsEnabled')}<p class="muted tiny">Les bureaux virtuels et groupes de fenêtres sont internes à Jacopo OS et restent dans cet onglet. Les widgets affichent des données disponibles dans votre espace.</p>`;return baseContent(id);};
 const baseBind=v6BindSettings;
 v6BindSettings=function(el,id){baseBind(el,id);if(id==='advanced')el.querySelectorAll('[data-pref]').forEach(input=>input.addEventListener('change',()=>{if(input.dataset.pref==='showDesktopStacks')document.querySelector('.v6-stack-toggle')?.classList.toggle('hidden',!input.checked);}));};
}
v6SetupFeatureSettings();
const v6LoadUserDataFeatureBase=v6LoadUserData;
v6LoadUserData=async function(){await v6LoadUserDataFeatureBase();state.v6StageGroups=Array.isArray(state.prefs.stageGroups)?state.prefs.stageGroups:[];if(state.prefs.virtualDesktopCount)state.v6DesktopCount=Math.max(2,Math.min(6,Number(state.prefs.virtualDesktopCount)));if(Number.isInteger(state.prefs.lastDesktop))state.v6DesktopIndex=Math.min(state.v6DesktopCount-1,state.prefs.lastDesktop);v6SyncFeatureVisibility();};
if(state.prefs.virtualDesktopCount)state.v6DesktopCount=Math.max(2,Math.min(6,Number(state.prefs.virtualDesktopCount)));
if(Number.isInteger(state.prefs.lastDesktop))state.v6DesktopIndex=Math.min(state.v6DesktopCount-1,state.prefs.lastDesktop);
function v6SyncFeatureVisibility(){
 const prefs=state.prefs||{};
 $('v6-widgets-open')?.classList.toggle('hidden',prefs.widgetsEnabled===false);
 $('v6-stage-open')?.classList.toggle('hidden',prefs.stageManager===false);
 $('v6-desktops-open')?.classList.toggle('hidden',prefs.virtualDesktops===false);
 $('v6-stack-open')?.classList.toggle('hidden',prefs.showDesktopStacks!==true);
 document.querySelector('.v6-stack-toggle')?.classList.toggle('hidden',prefs.showDesktopStacks!==true);
}
const v6SavePrefsFeaturesBase=savePrefs;
savePrefs=async function(patch){const result=await v6SavePrefsFeaturesBase(patch);v6SyncFeatureVisibility();return result;};
document.addEventListener('keydown',e=>{
 if(e.target.matches('input,textarea,select,[contenteditable="true"]'))return;
 const mod=e.ctrlKey||e.metaKey;
 if(mod&&e.shiftKey&&e.key.toLowerCase()==='v'){e.preventDefault();v6ShowClipboard();}
 else if(mod&&e.shiftKey&&e.key.toLowerCase()==='s'){e.preventDefault();v6CaptureDesktop();}
 else if(mod&&e.shiftKey&&e.key.toLowerCase()==='m'){e.preventDefault();v6ShowStageManager();}
 else if(mod&&e.altKey&&/^[1-6]$/.test(e.key)){e.preventDefault();v6SwitchDesktop(Number(e.key)-1);}
 else if(mod&&e.shiftKey&&e.key.toLowerCase()==='w'){e.preventDefault();v6ShowWidgets();}
},true);
v6InstallDesktopFeatureControls();
v6SyncFeatureVisibility();


/* ═════════════════════════════ Jacopo OS Portal 7.0 ═════════════════════════════
   Version centrée sur la cohérence du bureau, la fiabilité et les flux quotidiens.
*/
const V7_VERSION='7.0.0';
const V7_APP_VERSIONS={'jacopo-text':'7.0.0','jacopo-sheet':'7.0.0','jacopo-slides':'7.0.0','jacopo-pdf':'7.0.0'};
state.v7Locked=false;
state.v7FinderTabs=state.v7FinderTabs||[{name:'Mon espace',parentId:null,query:'',sort:'name',view:'grid'}];
state.v7FinderTabIndex=0;
state.v7WidgetLayout=state.v7WidgetLayout||{};
state.v7SpotlightIndex=-1;
state.v7TileTarget=null;
state.v7InstalledVersions=state.v7InstalledVersions||{};
state.v7SessionWindows=[];
state.v7LockOverlay=null;

const v7El=(tag,attrs={},children=[])=>{
 const el=document.createElement(tag);Object.entries(attrs).forEach(([k,v])=>{if(k==='class')el.className=v;else if(k==='text')el.textContent=v;else if(k==='html')el.innerHTML=v;else el.setAttribute(k,String(v));});
 children.forEach(c=>el.append(c));return el;
};
const v7SavePref=async patch=>{try{await savePrefs(patch);}catch(e){console.warn('Préférence V7 non synchronisée',e);}};
const v7SetStatus=(text,kind='info')=>{const el=document.querySelector('[data-v7-offline]');if(el){el.textContent=text;el.dataset.kind=kind;el.classList.toggle('hidden',!text);}};

function v7InstallPWA(){
 if(false){ // le bureau gère le Service Worker
  navigator.serviceWorker.register(new URL('service-worker.js?v=40.0',document.baseURI)).then(reg=>{reg.update().catch(()=>{});}).catch(err=>console.warn('Service Worker non disponible',err));
 }
 const update=()=>{if(!navigator.onLine)v7SetStatus('Hors ligne · les fichiers déjà chargés restent visibles, les services cloud sont indisponibles.','warning');else v7SetStatus('');};
 window.addEventListener('online',update);window.addEventListener('offline',update);update();
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();state.v7InstallPrompt=e;const b=$('v7-pwa-install');if(b)b.classList.remove('hidden');});
}
function v7InstallChrome(){
 const right=document.querySelector('#menubar .menu-right');if(!right)return;
 if(!$('v7-lock-button')){const b=v7El('button',{id:'v7-lock-button',class:'status-button',type:'button',title:'Verrouiller Jacopo OS', 'aria-label':'Verrouiller Jacopo OS',html:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>'});b.onclick=v7Lock;right.insertBefore(b,$('search-open'));}
 const widgetButton=$('v6-widgets-open');
 if(widgetButton){widgetButton.title='Widgets du bureau';widgetButton.setAttribute('aria-label','Widgets du bureau');widgetButton.onclick=()=>{const layer=$('v7-widget-layer');if(layer&&!layer.classList.contains('hidden'))layer.classList.add('hidden');else v7RenderWidgets();};}
 $('control-panel')?.querySelector('[data-v6-notifications]')?.remove();
 if(!$('v7-pwa-install')){const b=v7El('button',{id:'v7-pwa-install',class:'status-button hidden',type:'button',title:'Installer Jacopo OS', 'aria-label':'Installer Jacopo OS',text:'↓'});b.onclick=async()=>{if(!state.v7InstallPrompt)return;state.v7InstallPrompt.prompt();await state.v7InstallPrompt.userChoice;state.v7InstallPrompt=null;b.classList.add('hidden');};right.insertBefore(b,$('search-open'));}
 if(!$('v7-offline-banner')){const b=v7El('div',{id:'v7-offline-banner',class:'v7-offline-banner hidden','data-v7-offline':'','aria-live':'polite'});$('desktop-shell').prepend(b);}
}
function v7EnsureLockOverlay(){
 if($('v7-lock-screen'))return $('v7-lock-screen');
 const overlay=v7El('section',{id:'v7-lock-screen',class:'v7-lock-screen hidden',role:'dialog','aria-modal':'true','aria-label':'Écran de verrouillage'});
 overlay.innerHTML=`<div class="v7-lock-backdrop"></div><div class="v7-lock-content"><div class="v7-lock-top"><span class="v7-lock-brand">${iconSvg('shop')}<b>Jacopo OS</b></span><span>Votre espace personnel</span></div><div class="v7-lock-center"><img id="v7-lock-avatar" alt="" /><div class="v7-lock-time" id="v7-lock-time">--:--</div><div class="v7-lock-date" id="v7-lock-date"></div><div class="v7-lock-widgets" id="v7-lock-widgets"></div><button class="primary-button v7-unlock" id="v7-unlock">Déverrouiller le bureau <span>↗</span></button><small>Verrouillage de l’interface Jacopo OS · pas un verrouillage de sécurité de l’appareil</small></div><div class="v7-lock-bottom"><span id="v7-lock-user">Session personnelle</span><button type="button" id="v7-lock-logout">Se déconnecter</button></div></div>`;
 document.body.append(overlay);
 overlay.querySelector('#v7-unlock').onclick=v7Unlock;
 overlay.querySelector('#v7-lock-logout').onclick=()=>logout();
 overlay.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();v7Unlock();}});
 return overlay;
}
function v7UpdateLockClock(){
 const d=new Date();const time=$('v7-lock-time'),date=$('v7-lock-date');
 if(time)time.textContent=d.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'});
 if(date)date.textContent=d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});
}
function v7Lock(){
 if(state.v7Locked)return;
 state.v7Locked=true;
 const overlay=v7EnsureLockOverlay();
 const avatar=$('v7-lock-avatar');if(avatar)avatar.src=state.user?.photoURL||'../assets/icons/jacopo-mark.svg';
 $('v7-lock-user').textContent=state.user?.displayName||state.user?.email||'Session Jacopo OS';
 const items=state.items||[],events=typeof v5Items==='function'?v5Items('event').slice(0,1):[],reminders=typeof v5Items==='function'?v5Items('reminder').filter(x=>!x.done).slice(0,2):[];
 $('v7-lock-widgets').innerHTML=state.prefs.v7LockWidgets===false?'':`<div><b>${items.filter(x=>!x.deleted).length}</b><span>éléments dans votre espace</span></div><div><b>${reminders.length}</b><span>rappel(s) à suivre</span></div><div><b>${events.length}</b><span>événement(s) à venir</span></div>`;
 overlay.classList.remove('hidden','v7-unlocking');v7UpdateLockClock();$('desktop-shell').classList.add('v7-is-locked');
 $('v7-unlock').focus();
 document.querySelectorAll('.v6-feature-panel').forEach(x=>x.remove());
 ['search-panel','control-panel','launchpad','mission-control'].forEach(id=>$(id)?.classList.add('hidden'));
}
function v7Unlock(){
 if(!state.v7Locked)return;
 state.v7Locked=false;const overlay=$('v7-lock-screen');overlay?.classList.add('v7-unlocking');setTimeout(()=>{overlay?.classList.add('hidden');overlay?.classList.remove('v7-unlocking');},180);$('desktop-shell')?.classList.remove('v7-is-locked');
 const active=activeWindow?.();if(active?.el)focusWindow(active.el);
}
function v7RenderWidgets(){
 const host=$('desktop');if(!host)return;
 let layer=$('v7-widget-layer');
 if(!layer){layer=v7El('div',{id:'v7-widget-layer',class:'v7-widget-layer','aria-label':'Widgets du bureau'});host.append(layer);}
 if(state.prefs.v7WidgetsEnabled===false||state.prefs.widgetsEnabled===false){layer.classList.add('hidden');return;}
 layer.classList.remove('hidden');
 const reminders=typeof v5Items==='function'?v5Items('reminder').filter(x=>!x.done).slice(0,3):[];
 const events=typeof v5Items==='function'?v5Items('event').slice(0,2):[];
 const recent=(state.items||[]).filter(x=>!x.deleted).sort((a,b)=>dateValue(b.updatedAt||b.createdAt)-dateValue(a.updatedAt||a.createdAt)).slice(0,3);
 const drive=driveReady()?'Drive connecté':'Drive non connecté';
 const widgetData=[
  {id:'clock',title:'Aujourd’hui',body:`<strong class="v7-widget-clock">${new Date().toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})}</strong><span>${new Date().toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})}</span>`},
  {id:'calendar',title:'Calendrier',body:events.length?events.map(x=>`<button data-v7-open="calendar">${escapeHtml(x.title||x.name||'Événement')}</button>`).join(''):'<span>Aucun événement enregistré</span><button data-v7-open="calendar">Ouvrir Calendrier</button>'},
  {id:'reminders',title:'Rappels',body:reminders.length?reminders.map(x=>`<button data-v7-open="reminders">${escapeHtml(x.title||x.name||'Rappel')}</button>`).join(''):'<span>Aucun rappel en attente</span><button data-v7-open="reminders">Ouvrir Rappels</button>'},
  {id:'storage',title:'Espace personnel',body:`<strong>${escapeHtml(drive)}</strong><span>${state.driveQuota?.usage?`${(Number(state.driveQuota.usage)/1e9).toFixed(2)} Go utilisés`:'Quota Drive non communiqué'}</span><button data-v7-open="explorer">Ouvrir Finder</button>`},
  {id:'weather',title:'Météo',body:'<span>Consultez les prévisions dans l’application Météo.</span><button data-v7-open="weather">Ouvrir Météo</button>'},
  {id:'music',title:'Musique',body:'<span>Retrouvez votre lecteur et vos fichiers audio.</span><button data-v7-open="music">Ouvrir Musique</button>'},
  {id:'recent',title:'Récemment modifiés',body:recent.length?recent.map(x=>`<button data-v7-file="${x.id}">${escapeHtml(x.name)}</button>`).join(''):'<span>Aucun fichier récent</span>'}
 ];
 layer.innerHTML=widgetData.map(w=>`<article class="v7-widget" data-v7-widget="${w.id}" tabindex="0"><header><b>${w.title}</b><span class="v7-widget-grip" title="Déplacer">⠿</span></header><div>${w.body}</div></article>`).join('');
 layer.querySelectorAll('[data-v7-widget]').forEach(card=>{
  const id=card.dataset.v7Widget,pos=state.prefs.v7WidgetLayout?.[id];
  if(pos){card.style.left=pos.left+'px';card.style.top=pos.top+'px';}
  const head=card.querySelector('header');let drag=null;
  head.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;drag={x:e.clientX,y:e.clientY,left:card.offsetLeft,top:card.offsetTop};head.setPointerCapture?.(e.pointerId);});
  head.addEventListener('pointermove',e=>{if(!drag)return;card.style.left=Math.max(0,Math.min(innerWidth-card.offsetWidth,drag.left+e.clientX-drag.x))+'px';card.style.top=Math.max(48,Math.min(innerHeight-card.offsetHeight-90,drag.top+e.clientY-drag.y))+'px';});
  head.addEventListener('pointerup',async()=>{if(!drag)return;drag=null;const layout={...(state.prefs.v7WidgetLayout||{}),[id]:{left:card.offsetLeft,top:card.offsetTop}};state.prefs.v7WidgetLayout=layout;await v7SavePref({v7WidgetLayout:layout});});
 });
 layer.querySelectorAll('[data-v7-open]').forEach(b=>b.onclick=()=>openApp(b.dataset.v7Open));
 layer.querySelectorAll('[data-v7-file]').forEach(b=>b.onclick=()=>openItem(b.dataset.v7File));
 v7UpdateLockClock();
}
function v7EnhanceSettings(){
 if(!V6_SETTINGS.some(x=>x[0]==='v7desktop'))V6_SETTINGS.push(['v7desktop','Bureau et session','layout-dashboard']);
 const prior=v6SettingsContent;
 v6SettingsContent=function(id){
  if(id==='v7desktop')return `${v6SettingsControl('Afficher les widgets du bureau','v7WidgetsEnabled')}${v6SettingsControl('Restaurer les fenêtres après rechargement','v7RestoreWindows')}${v6SettingsControl('Verrouiller automatiquement au démarrage','v7LockOnStart')}${v6SettingsControl('Afficher les widgets sur l’écran verrouillé','v7LockWidgets')}<p class="muted tiny">Les widgets affichent des données locales et des informations déjà accessibles à votre session. Ils ne contrôlent pas les réglages matériels de l’appareil.</p><div class="v6-feature-actions"><button class="tool-button" id="v7-reset-widget-layout">Réinitialiser la disposition des widgets</button><button class="tool-button" id="v7-lock-now">Verrouiller maintenant</button></div>`;
  return prior(id);
 };
 const bind=v6BindSettings;
 v6BindSettings=function(el,id){bind(el,id);if(id==='v7desktop'){el.querySelector('#v7-reset-widget-layout')?.addEventListener('click',async()=>{await savePrefs({v7WidgetLayout:{}});v7RenderWidgets();});el.querySelector('#v7-lock-now')?.addEventListener('click',v7Lock);}};
}
v7EnhanceSettings();

function v7SaveWindowSession(){
 const apps=[...state.windows.entries()].filter(([id,w])=>w.el&&!w.el.classList.contains('minimized')).map(([id,w])=>({app:id,desktop:Number(w.el.dataset.v6Desktop||0)}));
 state.v7SessionWindows=apps;
 v7SavePref({v7WindowSession:apps});
}
function v7RestoreWindowSession(){
 if(state.prefs.v7RestoreWindows===false||state.v7SessionRestoreDone)return;
 const apps=Array.isArray(state.prefs.v7WindowSession)?state.prefs.v7WindowSession:[];
 state.v7SessionRestoreDone=true;
 apps.slice(0,8).forEach((record,i)=>{const id=typeof record==='string'?record:record.app,desktop=typeof record==='string'?0:Number(record.desktop||0);if(!APP_NAMES[id]||(V6_PACK_APPS.includes(id)&&!v6IsInstalled(id)))return;setTimeout(()=>{if(!state.windows.has(id))openApp(id);const win=state.windows.get(id);if(win){win.el.dataset.v6Desktop=String(desktop);win.el.style.display=desktop===(state.v6DesktopIndex||0)?'flex':'none';}},i*90);});
}
const v7OpenAppBase=openApp;
openApp=function(app,extra={}){
 const result=v7OpenAppBase(app,extra);
 setTimeout(v7SaveWindowSession,100);
 return result;
};
const v7CloseWindowBase=closeWindow;
closeWindow=function(app){const result=v7CloseWindowBase(app);setTimeout(v7SaveWindowSession,220);return result;};
window.addEventListener('beforeunload',()=>{state.prefs.v7WindowSession=[...state.windows.entries()].map(([app,w])=>({app,desktop:Number(w.el.dataset.v6Desktop||0)}));});

function v7TileWindow(win,edge){
 if(!win)return;
 const el=win.el||win;el.ggResetPosition?.();el.classList.remove('v7-tile-left','v7-tile-right','v7-tile-top','v7-tile-bottom');
 const w=innerWidth,h=innerHeight-52-90;
 if(edge==='left')Object.assign(el.style,{left:'10px',top:'58px',width:`${Math.floor(w/2-16)}px`,height:`${Math.floor(h)}px`});
 if(edge==='right')Object.assign(el.style,{left:`${Math.floor(w/2+6)}px`,top:'58px',width:`${Math.floor(w/2-16)}px`,height:`${Math.floor(h)}px`});
 if(edge==='top')Object.assign(el.style,{left:'10px',top:'58px',width:`${w-20}px`,height:`${Math.floor(h/2-8)}px`});
 if(edge==='bottom')Object.assign(el.style,{left:'10px',top:`${Math.floor(h/2+58)}px`,width:`${w-20}px`,height:`${Math.floor(h/2-8)}px`});
 el.dataset.v7Tile=edge;el.classList.add(`v7-tile-${edge}`);if(typeof saveWindowGeometry==='function')saveWindowGeometry(el.dataset.app,el);
}
function v7InstallTiling(){
 const layer=$('window-layer');if(!layer)return;
 const preview=v7El('div',{id:'v7-tile-preview',class:'v7-tile-preview hidden','aria-hidden':'true'});document.body.append(preview);
 let edge=null;
 document.addEventListener('pointermove',e=>{
  const win=e.target.closest?.('.os-window');if(!win||!(e.buttons&1)){preview.classList.add('hidden');edge=null;return;}
  const margin=18;edge=e.clientX<margin?'left':e.clientX>innerWidth-margin?'right':e.clientY<65?'top':e.clientY>innerHeight-80?'bottom':null;
  if(!edge){preview.classList.add('hidden');return;}
  Object.assign(preview.style,{left:edge==='left'?'8px':edge==='right'?'50%':'8px',top:edge==='top'?'58px':edge==='bottom'?'50%':'58px',width:edge==='left'||edge==='right'?'calc(50% - 16px)':'calc(100% - 16px)',height:edge==='top'||edge==='bottom'?'calc(50% - 75px)':'calc(100% - 148px)'});
  preview.classList.remove('hidden');
 },true);
 document.addEventListener('pointerup',e=>{
  const win=e.target.closest?.('.os-window');if(win&&edge)v7TileWindow(win,edge);
  edge=null;preview.classList.add('hidden');
 },true);
}
function v7TileActive(edge){const win=[...state.windows.values()].find(w=>w.el.classList.contains('is-active'));if(win)v7TileWindow(win,edge);}
v7InstallTiling();

function v7RenderFinderTabs(target){
 if(!target||target.dataset.v7FinderTabs==='1')return;
 target.dataset.v7FinderTabs='1';
 const layout=target.querySelector('.finder-layout');
 const host=layout?target:target;
 const bar=v7El('div',{class:'v7-finder-tabs'});
 const tabs=state.v7FinderTabs;
 bar.innerHTML=`${tabs.map((tab,i)=>`<button class="v7-finder-tab ${i===state.v7FinderTabIndex?'active':''}" data-v7-tab="${i}">${escapeHtml(tab.name||'Mon espace')}<span data-v7-tab-close="${i}" aria-label="Fermer l’onglet">×</span></button>`).join('')}<button class="v7-finder-new" title="Nouvel onglet">＋</button>`;
 if(layout)layout.before(bar);else host.prepend(bar);
 bar.querySelectorAll('[data-v7-tab]').forEach(b=>b.onclick=async e=>{
  if(e.target.closest('[data-v7-tab-close]'))return;
  state.v7FinderTabIndex=Number(b.dataset.v7Tab);const t=state.v7FinderTabs[state.v7FinderTabIndex];target.dataset.v7FinderTabs='0';renderExplorer(target,{parentId:t.parentId,query:t.query,sort:t.sort,view:t.view});
 });
 bar.querySelectorAll('[data-v7-tab-close]').forEach(b=>b.onclick=async e=>{
  e.stopPropagation();const index=Number(b.dataset.v7TabClose);if(state.v7FinderTabs.length===1){state.v7FinderTabs=[{name:'Mon espace',parentId:null,query:'',sort:'name',view:'grid'}];state.v7FinderTabIndex=0;}
  else{state.v7FinderTabs.splice(index,1);state.v7FinderTabIndex=Math.max(0,Math.min(state.v7FinderTabIndex,state.v7FinderTabs.length-1));}
  await v7SavePref({v7FinderTabs:state.v7FinderTabs});target.dataset.v7FinderTabs='0';const t=state.v7FinderTabs[state.v7FinderTabIndex];renderExplorer(target,{parentId:t.parentId,query:t.query,sort:t.sort,view:t.view});
 });
 bar.querySelector('.v7-finder-new').onclick=async()=>{const t={name:'Nouvel onglet',parentId:null,query:'',sort:'name',view:'grid'};state.v7FinderTabs.push(t);state.v7FinderTabIndex=state.v7FinderTabs.length-1;await v7SavePref({v7FinderTabs:state.v7FinderTabs});target.dataset.v7FinderTabs='0';renderExplorer(target,{parentId:null,query:'',sort:'name',view:'grid'});};
}
const v7RenderExplorerBase=renderExplorer;
renderExplorer=function(target,opts={}){
 target.dataset.v7FinderTabs='0';
 const result=v7RenderExplorerBase(target,opts);
 const view=state.explorerOptions||{},parent=view.parentId??null;
 const tab=state.v7FinderTabs[state.v7FinderTabIndex]||state.v7FinderTabs[0];
 if(tab){tab.parentId=parent;tab.query=view.query||'';tab.sort=view.sort||'name';tab.view=view.view||'grid';tab.name=parent?(state.items.find(x=>x.id===parent)?.name||'Dossier'):'Mon espace';}
 const tabSnapshot=JSON.stringify(state.v7FinderTabs);if(state.v7LastFinderTabs!==tabSnapshot){state.v7LastFinderTabs=tabSnapshot;clearTimeout(state.v7FinderSaveTimer);state.v7FinderSaveTimer=setTimeout(()=>v7SavePref({v7FinderTabs:state.v7FinderTabs}),500);}
 v7RenderFinderTabs(target);
 const toolbar=target.querySelector('.explorer-toolbar');
 if(toolbar&&!toolbar.querySelector('[data-v7-favorite]')){
  const fav=v7El('button',{class:'tool-button',type:'button','data-v7-favorite':'1',text:'☆ Favori'});
  toolbar.insertBefore(fav,toolbar.querySelector('[data-action=new-folder]'));
  fav.onclick=async()=>{const id=state.v6SelectedFiles?.at(-1)||state.selectedFile;if(!id)return notify('Favoris','Sélectionnez un fichier ou un dossier.');const item=state.items.find(x=>x.id===id);if(!item)return;await updateItem(id,{favorite:!item.favorite});notify('Favoris',item.favorite?'Retiré des favoris.':'Ajouté aux favoris.','success');};
 }
 const sidebar=target.querySelector('.finder-sidebar');
 if(sidebar&&!sidebar.querySelector('[data-v7-favorites]')){
  const head=v7El('div',{class:'finder-section',text:'Vos favoris'});head.dataset.v7Favorites='1';const favorites=(state.items||[]).filter(x=>!x.deleted&&x.favorite).slice(0,8);
  const fragment=document.createDocumentFragment();fragment.append(head);
  favorites.forEach(x=>{const b=v7El('button',{text:x.name});b.onclick=()=>openItem(x.id);fragment.append(b);});
  const emplacements=[...sidebar.querySelectorAll('.finder-section')].find(x=>x.textContent.trim()==='Emplacements');sidebar.insertBefore(fragment,emplacements||null);
 }
 return result;
};
const v7OpenQuickLookBase=openQuickLook;
document.addEventListener('keydown',e=>{
 if(e.target.matches('input,textarea,select,[contenteditable="true"]'))return;
 if(e.code==='Space'&&!e.repeat&&!e.metaKey&&!e.ctrlKey){const id=state.v6SelectedFiles?.at(-1)||state.selectedFile;const item=state.items.find(x=>x.id===id);if(item){e.preventDefault();v7OpenQuickLookBase(item);}}
});

function v7SafeCalculate(expression){
 const tokens=expression.replace(/,/g,'.').match(/\d+(?:\.\d+)?|[()+\-*/%^]/g);if(!tokens||tokens.join('')!==expression.replace(/\s+/g,'').replace(/,/g,'.'))return null;
 let i=0;
 const atom=()=>{const t=tokens[i++];if(t==='('){const v=add();if(tokens[i++]!==')')throw Error();return v;}if(t==='+')return atom();if(t==='-')return -atom();if(!/^\d/.test(t||''))throw Error();return Number(t);};
 const mul=()=>{let v=atom();while(['*','/','%','^'].includes(tokens[i])){const op=tokens[i++],n=atom();v=op==='*'?v*n:op==='/'?v/n:op==='%'?v%n:Math.pow(v,n);}return v;};
 const add=()=>{let v=mul();while(tokens[i]==='+'||tokens[i]==='-'){const op=tokens[i++],n=mul();v=op==='+'?v+n:v-n;}return v;};
 try{const value=add();return i===tokens.length&&Number.isFinite(value)?Number(value.toPrecision(10)):null;}catch{return null;}
}
function v7SpotlightExtras(query){
 const q=query.trim(),out=[];if(!q)return out;
 const calculation=v7SafeCalculate(q);
 if(calculation!==null)out.push({group:'Calculatrice',label:`${q} = ${calculation}`,sub:'Calcul local',action:()=>navigator.clipboard?.writeText?.(String(calculation))});
 const conv=q.match(/^(-?\d+(?:[.,]\d+)?)\s*(km|mi|m|cm|mm|kg|g|lb|lbs|°c|c|°f|f|l|ml)\s*(?:en|to|vers)\s*(km|mi|m|cm|mm|kg|g|lb|lbs|°c|c|°f|f|l|ml)$/i);
 if(conv){const n=Number(conv[1].replace(',','.')),from=conv[2].toLowerCase(),to=conv[3].toLowerCase(),units={km:['length',1000],mi:['length',1609.344],m:['length',1],cm:['length',.01],mm:['length',.001],kg:['mass',1],g:['mass',.001],lb:['mass',.45359237],lbs:['mass',.45359237],l:['volume',1],ml:['volume',.001],c:['temp',null],'°c':['temp',null],f:['temp',null],'°f':['temp',null]};if(units[from]?.[0]===units[to]?.[0]){const v=units[from][0]==='temp'?(from.includes('c')?n*9/5+32:(n-32)*5/9):n*units[from][1]/units[to][1];out.push({group:'Conversions',label:`${n} ${from} = ${Number(v.toFixed(4))} ${to}`,sub:'Conversion d’unités',action:()=>navigator.clipboard?.writeText?.(String(Number(v.toFixed(4))))});}}
 const def=q.match(/^(?:définition|definition|dictionnaire)\s+(.+)$/i);
 if(def){const dictionary={'jacopo':'Nom du projet de bureau web personnel Jacopo OS.','liquide':'Qui possède un état fluide et prend la forme de son contenant.','réfraction':'Changement de direction d’une onde lors du passage entre deux milieux.','algorithme':'Suite finie d’instructions permettant de résoudre un problème.','synchronisation':'Mise en cohérence de plusieurs copies de données.','interface':'Ensemble des moyens permettant d’interagir avec un système.','navigateur':'Logiciel permettant de consulter des ressources sur le Web.','cloud':'Services de stockage ou de calcul accessibles par réseau.'};const word=def[1].toLowerCase();out.push({group:'Dictionnaire',label:`${def[1]} — ${dictionary[word]||'Définition locale indisponible.'}`,sub:'Dictionnaire local',action:()=>{}});}
 const actions=[['Verrouiller Jacopo OS',()=>v7Lock()],['Ouvrir les Réglages',()=>openApp('settings')],['Ouvrir le Shop',()=>openApp('shop')],['Afficher les widgets',()=>v7RenderWidgets()]];
 actions.filter(([name])=>name.toLowerCase().includes(q.toLowerCase())).forEach(([name,action])=>out.push({group:'Actions rapides',label:name,sub:'Action Jacopo OS',action}));
 return out;
}
const v7SearchBase=searchGlobal;
searchGlobal=function(q){
 v7SearchBase(q);
 const host=$('search-results');if(!host)return;
 const baseButtons=[...host.querySelectorAll('button[data-result]')];
 if(baseButtons.length){const heading=v7El('div',{class:'v7-result-heading',text:'Applications et fichiers'});host.insertBefore(heading,baseButtons[0]);}
 const extras=v7SpotlightExtras(q);
 if(extras.length){const wrap=v7El('div',{class:'v7-spotlight-group'});let last='';extras.forEach((item,i)=>{if(item.group!==last){wrap.append(v7El('div',{class:'v7-result-heading',text:item.group}));last=item.group;}const b=v7El('button',{type:'button',class:'v7-spotlight-extra',html:`<span>${escapeHtml(item.label)}</span><small>${escapeHtml(item.sub)}</small>`});b.onclick=()=>{item.action();$('search-panel').classList.add('hidden');};wrap.append(b);});host.append(wrap);}
 state.v7SpotlightIndex=-1;
};
document.addEventListener('keydown',e=>{
 if($('search-panel')?.classList.contains('hidden'))return;
 const host=$('search-results'),buttons=[...host.querySelectorAll('button')];if(!buttons.length)return;
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(state.v7SpotlightIndex<0)state.v7SpotlightIndex=e.key==='ArrowDown'?0:buttons.length-1;else state.v7SpotlightIndex=(state.v7SpotlightIndex+(e.key==='ArrowDown'?1:-1)+buttons.length)%buttons.length;buttons.forEach((b,i)=>b.classList.toggle('v7-selected',i===state.v7SpotlightIndex));}
 if(e.key==='Enter'&&state.v7SpotlightIndex>=0){e.preventDefault();buttons[state.v7SpotlightIndex].click();}
},true);

function v7InstallShopUpdates(){
 const base=v6RenderShop;
 v6RenderShop=function(target,extra={}){
  base(target,extra);
  target.querySelectorAll('.v6-store-card').forEach(card=>{
   const title=card.querySelector('h3')?.textContent?.trim(),entry=V6_CATALOG.find(x=>x.name===title);
   if(!entry)return;
   const ids=entry.bundle||[entry.id],installed=ids.every(v6IsInstalled);if(!installed)return;
   const old=ids.some(id=>(state.v7InstalledVersions[id]||'6.0.0')!==(V7_APP_VERSIONS[id]||'10.0.0'));
   const actions=card.querySelector('.v6-card-actions');if(!actions)return;
   const badge=v7El('span',{class:`v7-version-badge ${old?'update':'current'}`,text:old?'MISE À JOUR':'À JOUR'});
   card.querySelector('.v6-card-title')?.append(badge);
   if(old){const b=v7El('button',{class:'primary-button',type:'button',text:'Mettre à jour'});b.onclick=async()=>{try{ids.forEach(id=>state.v7InstalledVersions[id]=V7_APP_VERSIONS[id]||V7_VERSION);const ref=state.fb.doc(state.db,'users',state.user.uid);await state.fb.setDoc(ref,{installedAppVersions:state.v7InstalledVersions},{merge:true});notify('Shop Jacopo',`${entry.name} est synchronisée avec la V11.`,'success');v6RenderShop(target,extra);}catch(e){notify('Mise à jour impossible',e.message,'error');}};actions.append(b);}
  });
  if(!target.querySelector('.v7-shop-extras')){
   const extraPanel=v7El('section',{class:'v7-shop-extras'});
   const history=(state.v7InstallHistory||state.prefs.v7InstallHistory||[]).slice(0,5);
   const suggestions=V6_PACK_APPS.filter(id=>!v6IsInstalled(id));
   extraPanel.innerHTML=`<div><b>À découvrir</b><div class="v7-shop-suggestions">${suggestions.map(id=>`<button type="button" data-v7-recommend="${id}">${escapeHtml(v6AppLabel(id))}</button>`).join('')||'<span>Votre Pack est complet.</span>'}</div></div><div><b>Historique</b><div class="v7-shop-history">${history.map(x=>`<span>${escapeHtml(x.action)} · ${escapeHtml(x.name)} <small>${new Date(x.at).toLocaleDateString('fr-FR')}</small></span>`).join('')||'<span>Aucune installation récente.</span>'}</div></div>`;
   target.append(extraPanel);extraPanel.querySelectorAll('[data-v7-recommend]').forEach(b=>b.onclick=()=>v6ShopDetail(target,b.dataset.v7Recommend));
  }
 };
}
v7InstallShopUpdates();
const v7InstallBase=v6Install;
v6Install=async function(id){await v7InstallBase(id);const entry=V6_CATALOG.find(x=>x.id===id),ids=entry?.bundle||[id];ids.forEach(app=>state.v7InstalledVersions[app]=V7_APP_VERSIONS[app]||V7_VERSION);if(state.user&&state.fb){const ref=state.fb.doc(state.db,'users',state.user.uid);await state.fb.setDoc(ref,{installedAppVersions:state.v7InstalledVersions},{merge:true});}state.v7InstallHistory=state.v7InstallHistory||state.prefs.v7InstallHistory||[];state.v7InstallHistory.unshift({id,name:entry?.name||id,action:'Installation',at:Date.now()});state.v7InstallHistory=state.v7InstallHistory.slice(0,20);await v7SavePref({v7InstallHistory:state.v7InstallHistory});};
const v7UninstallBase=v6Uninstall;
v6Uninstall=async function(id){const before=state.installedApps.includes(id);await v7UninstallBase(id);if(before&&!state.installedApps.includes(id)){state.v7InstallHistory=state.v7InstallHistory||state.prefs.v7InstallHistory||[];state.v7InstallHistory.unshift({id,name:v6AppLabel(id),action:'Désinstallation',at:Date.now()});state.v7InstallHistory=state.v7InstallHistory.slice(0,20);await v7SavePref({v7InstallHistory:state.v7InstallHistory});}};
const v7LoadUserDataBase=v6LoadUserData;
v6LoadUserData=async function(){
 await v7LoadUserDataBase();
 try{
  const ref=state.fb.doc(state.db,'users',state.user.uid),snap=await state.fb.getDoc(ref),data=snap.exists()?snap.data():{};
  state.v7InstalledVersions=data.installedAppVersions||{};
  state.unsubV7Versions?.();state.unsubV7Versions=state.fb.onSnapshot(ref,docSnap=>{const next=docSnap.exists()?docSnap.data().installedAppVersions||{}:{};state.v7InstalledVersions=next;const shop=state.windows.get('shop');if(shop&&shop.el.style.display!=='none')renderApp('shop');});
 }catch(e){console.warn('Versions du Shop non chargées',e);state.v7InstalledVersions={};}
};


const v7EvalFormulaBase=v6EvalFormula;
v6EvalFormula=function(input,grid,depth=0){
 const src=String(input||'').trim(),match=/^=(NB|COUNT|NBVAL|COUNTA|PRODUIT|PRODUCT|ARRONDI|ROUND)\((.*)\)$/i.exec(src);
 if(!match)return v7EvalFormulaBase(input,grid,depth);
 const name=match[1].toUpperCase(),args=match[2].split(/[;,]/).map(x=>x.trim());
 const values=[];
 for(const arg of args){
  if(arg.includes(':')){
   const [a,b]=arg.split(':'),parse=ref=>{const m=/^([A-Z]+)(\d+)$/i.exec(ref);if(!m)return [0,0];let c=0;for(const x of m[1].toUpperCase())c=c*26+x.charCodeAt(0)-64;return [Number(m[2])-1,c-1];};
   const [r1,c1]=parse(a),[r2,c2]=parse(b);
   for(let r=Math.min(r1,r2);r<=Math.max(r1,r2);r++)for(let c=Math.min(c1,c2);c<=Math.max(c1,c2);c++)values.push(grid[r]?.[c]??'');
  }else if(/^[A-Z]+\d+$/i.test(arg)){const m=/^([A-Z]+)(\d+)$/i.exec(arg);let c=0;for(const x of m[1].toUpperCase())c=c*26+x.charCodeAt(0)-64;values.push(grid[Number(m[2])-1]?.[c-1]??'');}
  else values.push(Number(arg.replace(',','.'))||0);
 }
 const nums=values.map(Number).filter(Number.isFinite);
 if(name==='NB'||name==='COUNT')return values.filter(v=>String(v).trim()!==''&&Number.isFinite(Number(v))).length;
 if(name==='NBVAL'||name==='COUNTA')return values.filter(v=>String(v).trim()!=='').length;
 if(name==='PRODUIT'||name==='PRODUCT')return nums.reduce((a,b)=>a*b,1);
 if(name==='ARRONDI'||name==='ROUND'){const value=Number(values[0])||0,digits=Math.max(-8,Math.min(8,Number(values[1])||0)),factor=Math.pow(10,digits);return Math.round(value*factor)/factor;}
 return '#FORMULE?';
};
async function v7EnhancePack(app,target){
 const toolbar=target.querySelector('.v6-doc-toolbar');if(!toolbar)return;
 if(app!=='jacopo-pdf'&&!toolbar.querySelector('[data-v7-template]')){
  const b=v7El('button',{class:'tool-button',type:'button','data-v7-template':'1',text:'Modèles'});
  toolbar.insertBefore(b,toolbar.querySelector('[data-save-state]'));
  b.onclick=()=>{
   if(app==='jacopo-text'){
    const editor=target.querySelector('[data-editor]');if(!editor)return;
    const templates=[['Compte rendu','<h1>Compte rendu</h1><p><b>Date :</b> </p><h2>Objectif</h2><p></p><h2>Points abordés</h2><ul><li></li></ul><h2>Décisions et actions</h2><p></p>'],['Cours','<h1>Titre du cours</h1><h2>Introduction</h2><p></p><h2>Notions essentielles</h2><ul><li></li></ul><h2>À retenir</h2><p></p>'],['Lettre','<p>Ville, le date</p><p>Objet : </p><p>Madame, Monsieur,</p><p></p><p>Je vous prie d’agréer, Madame, Monsieur, mes salutations distinguées.</p>']];
    const choice=prompt('Choisissez un modèle :'+String.fromCharCode(10)+'1. Compte rendu'+String.fromCharCode(10)+'2. Cours'+String.fromCharCode(10)+'3. Lettre','1');const selected=templates[Number(choice)-1];if(selected){editor.innerHTML=selected[1];editor.dispatchEvent(new Event('input',{bubbles:true}));}
   }else if(app==='jacopo-sheet'){
    const grid=target.querySelector('[data-sheet-grid]');if(!grid)return;
    const choice=prompt('Modèle de tableau :'+String.fromCharCode(10)+'1. Budget mensuel'+String.fromCharCode(10)+'2. Suivi de projet','1');
    const data=Number(choice)===2?[['Tâche','Responsable','Statut','Échéance'],['Préparation','','À faire',''],['Réalisation','','En cours',''],['Validation','','À faire','']]:[['Poste','Prévu','Réel','Écart'],['Logement',800,800,'=B2-C2'],['Transport',100,0,'=B3-C3'],['Alimentation',250,0,'=B4-C4'],['Total','=SOMME(B2:B4)','=SOMME(C2:C4)','=B5-C5']];
    const inputs=[...grid.querySelectorAll('input[data-r][data-c]')];inputs.forEach(inp=>{const r=Number(inp.dataset.r),c=Number(inp.dataset.c);inp.value=data[r]?.[c]??'';inp.dispatchEvent(new Event('change',{bubbles:true}));});
   }else if(app==='jacopo-slides'){
    const title=target.querySelector('[data-slide-title]'),body=target.querySelector('[data-slide-body]');if(title&&body){title.value='Présentation du projet';body.value=['Contexte','Objectifs','Étapes clés','Conclusion'].join(String.fromCharCode(10));title.dispatchEvent(new Event('input',{bubbles:true}));body.dispatchEvent(new Event('input',{bubbles:true}));}
   }
  };
 }
 if(app==='jacopo-sheet'){
  const chartButton=target.querySelector('[data-sheet-chart]');
  if(chartButton)chartButton.onclick=()=>{
   const table=target.querySelector('[data-sheet-grid]'),rows=[...table.querySelectorAll('tbody tr')].map(tr=>[...tr.querySelectorAll('input')].map(i=>i.value));
   const labels=rows.slice(1).map(r=>r[0]).filter(Boolean),values=rows.slice(1).filter(r=>r[0]).map(r=>Number(r[1])||0);
   if(!labels.length)return notify('Graphique','Ajoutez des libellés en colonne A et des nombres en colonne B.');
   const panel=v7El('div',{class:'v7-chart-overlay'});panel.innerHTML='<div class="v7-chart-card"><header><b>Graphique du tableau</b><button type="button" aria-label="Fermer">×</button></header><label>Type <select id="v7-chart-type"><option value="bar">Histogramme</option><option value="line">Courbe</option></select></label><canvas width="720" height="320"></canvas></div>';document.body.append(panel);panel.querySelector('header button').onclick=()=>panel.remove();
   const draw=()=>{const canvas=panel.querySelector('canvas'),ctx=canvas.getContext('2d'),type=panel.querySelector('select').value,w=canvas.width,h=canvas.height,max=Math.max(1,...values);ctx.clearRect(0,0,w,h);ctx.strokeStyle='#8794a8';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(48,20);ctx.lineTo(48,h-42);ctx.lineTo(w-16,h-42);ctx.stroke();const step=(w-85)/Math.max(1,values.length);ctx.fillStyle='#477dc5';ctx.strokeStyle='#477dc5';ctx.lineWidth=3;ctx.beginPath();values.forEach((v,i)=>{const x=55+i*step+step/2,y=h-42-v/max*(h-90);if(type==='bar')ctx.fillRect(x-step*.24,y,step*.48,h-42-y);else if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);ctx.fillStyle='#52627a';ctx.font='12px system-ui';ctx.fillText(String(labels[i]).slice(0,12),x-step*.3,h-18);});if(type==='line'){ctx.stroke();values.forEach((v,i)=>{const x=55+i*step+step/2,y=h-42-v/max*(h-90);ctx.beginPath();ctx.arc(x,y,4,0,Math.PI*2);ctx.fillStyle='#477dc5';ctx.fill();});}};panel.querySelector('select').onchange=draw;draw();
  };
 }
 const recent=(state.items||[]).filter(x=>!x.deleted&&/\.(docx|txt|md|xlsx|csv|pptx|pdf)$/i.test(x.name)).sort((a,b)=>dateValue(b.updatedAt||b.createdAt)-dateValue(a.updatedAt||a.createdAt)).slice(0,4);
 if(!target.querySelector('.v7-pack-recent')){const panel=v7El('div',{class:'v7-pack-recent'});panel.innerHTML=`<b>Documents récents</b>${recent.length?recent.map(x=>`<button data-v7-recent="${x.id}">${escapeHtml(x.name)}</button>`).join(''):'<span>Aucun document récent</span>'}`;target.append(panel);panel.querySelectorAll('[data-v7-recent]').forEach(b=>b.onclick=()=>openItem(b.dataset.v7Recent));}
 const stateLabel=target.querySelector('[data-save-state]');if(stateLabel){stateLabel.setAttribute('aria-live','polite');stateLabel.title='État de sauvegarde du document';}
}
const v7PackRenderBase=v6RenderPackApp;
v6RenderPackApp=async function(app,target,extra={}){await v7PackRenderBase(app,target,extra);await v7EnhancePack(app,target);};

function v7EnhanceShopPackCard(){
 // The Pack remains the first and featured listing. No fake store ratings or download counts.
 const card=document.querySelector('.v6-store-card.featured');if(card&&!card.querySelector('.v7-pack-note')){const note=v7El('small',{class:'v7-pack-note',text:'Pack complet · 4 applications · inclus dans Jacopo OS'});card.append(note);}
}
const v7RenderAppBase=renderApp;
renderApp=function(app,extra={}){
 const target=$('content-'+app);
 try{
  const result=v7RenderAppBase(app,extra);
  if(result&&typeof result.then==='function')return result.catch(err=>{if(target)target.innerHTML=`<div class="v6-app-error"><h2>Cette application a rencontré un problème</h2><p>${escapeHtml(err.message||'Erreur inattendue')}</p><button class="primary-button" data-v7-retry>Réessayer</button></div>`;target?.querySelector('[data-v7-retry]')?.addEventListener('click',()=>renderApp(app,extra));});
  if(app==='shop')setTimeout(v7EnhanceShopPackCard,0);
  return result;
 }catch(err){
  console.error('Erreur application',app,err);
  if(target)target.innerHTML=`<div class="v6-app-error"><h2>Cette application a rencontré un problème</h2><p>${escapeHtml(err.message||'Erreur inattendue')}</p><button class="primary-button" data-v7-retry>Réessayer</button></div>`;
  target?.querySelector('[data-v7-retry]')?.addEventListener('click',()=>renderApp(app,extra));
 }
};
window.addEventListener('unhandledrejection',e=>{
 const win=[...state.windows.values()].find(w=>w.el.classList.contains('is-active'));if(!win)return;
 const target=win.el.querySelector('.window-content');if(!target)return;
 console.error('Erreur asynchrone application',e.reason);
 if(!target.querySelector('.v7-error-toast')){const b=v7El('div',{class:'v7-error-toast',text:'Une opération a échoué. Vos autres fenêtres restent disponibles.'});target.prepend(b);setTimeout(()=>b.remove(),6000);}
});

const v7CleanupBase=cleanupListeners;
cleanupListeners=function(){
 state.unsubV7Versions?.();state.unsubV7Versions=null;
 const result=v7CleanupBase();
 state.prefs={};state.installedApps=[];state.v7InstalledVersions={};state.v7InstallHistory=[];state.v7FinderTabs=[{name:'Mon espace',parentId:null,query:'',sort:'name',view:'grid'}];state.v7FinderTabIndex=0;state.v7LastFinderTabs='';clearTimeout(state.v7FinderSaveTimer);state.v7WidgetLayout={};state.v7SessionWindows=[];state.v7SessionRestoreDone=false;state.v7Locked=false;state.v6StageGroups=[];state.v6DesktopIndex=0;state.v6DesktopCount=2;
 $('v7-lock-screen')?.classList.add('hidden');$('desktop-shell')?.classList.remove('v7-is-locked');$('v7-widget-layer')?.remove();
 return result;
};
const v7SavePrefsBase=savePrefs;
savePrefs=async function(patch){const result=await v7SavePrefsBase(patch);if(Object.prototype.hasOwnProperty.call(patch,'v7WidgetsEnabled')||Object.prototype.hasOwnProperty.call(patch,'widgetsEnabled'))$('v7-widget-layer')?.classList.toggle('hidden',patch.v7WidgetsEnabled===false||patch.widgetsEnabled===false);return result;};
const v7RefreshOpenWindowsBase=refreshOpenWindows;
refreshOpenWindows=function(){const result=v7RefreshOpenWindowsBase();if($('v7-widget-layer'))v7RenderWidgets();return result;};
function v7RestoreSessionAfterData(){
 if(state.prefs.v7WidgetsEnabled===undefined)state.prefs.v7WidgetsEnabled=state.prefs.widgetsEnabled!==false;
 if(state.prefs.v7RestoreWindows===undefined)state.prefs.v7RestoreWindows=true;
 if(state.prefs.v7LockWidgets===undefined)state.prefs.v7LockWidgets=true;
 if(state.prefs.v7FinderTabs?.length){state.v7FinderTabs=state.prefs.v7FinderTabs;state.v7FinderTabIndex=0;}
 state.v7WidgetLayout=state.prefs.v7WidgetLayout||{};
 state.v7InstallHistory=state.prefs.v7InstallHistory||[];
 v7RenderWidgets();
 v7RestoreWindowSession();
 if(state.prefs.v7LockOnStart===true)setTimeout(v7Lock,250);
}
const v7InitializeWorkspaceBase=initializeWorkspace;
initializeWorkspace=async function(){await v7InitializeWorkspaceBase();if(!state.user)return;try{applyPrefs();}catch(e){console.warn('Préférences V7',e);}v7InstallChrome();v7RestoreSessionAfterData();};
function v7SetupShortcuts(){
 document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.shiftKey&&e.key.toLowerCase()==='w'){e.preventDefault();e.stopImmediatePropagation();const layer=$('v7-widget-layer');if(layer&&!layer.classList.contains('hidden'))layer.classList.add('hidden');else v7RenderWidgets();}},true);
 document.addEventListener('keydown',e=>{
  const mod=e.ctrlKey||e.metaKey,command=mod&&e.altKey;
  if(e.target.matches('input,textarea,select,[contenteditable="true"]')&&!command&&e.key!=='Escape')return;
  if(e.key==='Escape'){document.querySelectorAll('.v6-feature-panel').forEach(x=>x.remove());document.querySelector('.v7-chart-overlay')?.remove();$('v7-tile-preview')?.classList.add('hidden');}
  if(mod&&e.altKey&&e.key.toLowerCase()==='l'){e.preventDefault();v7Lock();}
  if(mod&&e.altKey&&e.key==='ArrowLeft'){e.preventDefault();v7TileActive('left');}
  if(mod&&e.altKey&&e.key==='ArrowRight'){e.preventDefault();v7TileActive('right');}
  if(mod&&e.altKey&&e.key==='ArrowUp'){e.preventDefault();v7TileActive('top');}
  if(mod&&e.altKey&&e.key==='ArrowDown'){e.preventDefault();v7TileActive('bottom');}
 },true);
}
function v7InstallDesktopContext(){
 const desktop=$('desktop');if(!desktop||desktop.dataset.v7Context)return;desktop.dataset.v7Context='1';
 showDesktopContext=function(e){
  if(e.target?.closest?.('.os-window,.v7-widget'))return;
  showContext(e.clientX,e.clientY,[['Nouveau dossier',async()=>{const name=prompt('Nom du dossier :');if(name?.trim())await addItem({type:'folder',name:name.trim(),parentId:null});}],['Nouveau document',()=>{if(v6IsInstalled('jacopo-text'))openApp('jacopo-text');else{openApp('shop',{detail:'jacopo-text'});notify('Pack Jacopo OS','Installez Jacopo Texte pour créer un document DOCX.');}}],['Widgets du bureau',()=>v7RenderWidgets()],['Piles intelligentes',()=>v6ShowDesktopStacks()],['Finder',()=>openApp('explorer')],['Spotlight',()=>openSearch()],['Changer le fond d’écran',()=>window.ggWallpaper?.open?.(null,{x:e.clientX,y:e.clientY})],['Verrouiller',()=>v7Lock()],['Actualiser les icônes',()=>renderDesktopIcons()]]);
 };
}
v7InstallChrome();v7InstallDesktopContext();v7SetupShortcuts();v7InstallPWA();
setInterval(()=>{if(!$('v7-lock-screen')?.classList.contains('hidden'))v7UpdateLockClock();const clock=$('v7-widget-layer')?.querySelector('.v7-widget-clock');if(clock)clock.textContent=new Date().toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'});},1000);

/* ═════════════════════════════ Jacopo OS Portal V8 ═════════════════════════════
   Atelier local, réglages réorganisés, verrouillage local et matériau Liquid Glass.
   Les applications restent du code statique livré avec le portail : aucune exécution
   arbitraire, aucun binaire téléchargé et aucune donnée partagée entre comptes.
*/
const JACOPO_V8_VERSION='11.0.0';
const V8_NEW_APPS=['studio-photo','jacopo-draw','jacopo-video','translator'];
const V8_APP_DATA={
 'studio-photo':{name:'Studio Photo',short:'Photo',category:'Création',version:JACOPO_V8_VERSION,description:'Retouchez une image : recadrage, rotation, lumière, contraste, saturation, filtres, texte et formes. Export PNG ou JPG.',size:'Outils natifs du navigateur · aucun moteur à télécharger',permissions:'Image choisie sur cet appareil ou fichier sélectionné dans votre Drive personnel.',color:'#e77d72'},
 'jacopo-draw':{name:'Jacopo Dessin',short:'Dessin',category:'Création',version:JACOPO_V8_VERSION,description:'Dessinez sur une toile avec pinceau, gomme, formes, texte, couleurs et annuler/refaire. Export PNG.',size:'Toile Canvas 2D · aucune bibliothèque externe',permissions:'Enregistrement des dessins créés dans votre Drive personnel, si connecté.',color:'#7a91e8'},
 'jacopo-video':{name:'Jacopo Vidéo',short:'Vidéo',category:'Création',version:JACOPO_V8_VERSION,description:'Montez des séquences sur une timeline multi-pistes : importer, déplacer, couper, diviser, transitions, texte, filtres et export navigateur.',size:'Export selon les codecs exposés par le navigateur',permissions:'Clips, sons et images que vous importez ; traitement local dans cet onglet.',color:'#8a7bd2'},
 'translator':{name:'Traducteur',short:'Traduction',category:'Utilitaires',version:JACOPO_V8_VERSION,description:'Traduisez des textes via MyMemory, copiez le résultat, écoutez-le et retrouvez un historique synchronisé.',size:'API MyMemory sans clé · 500 octets maximum par requête',permissions:'Le texte soumis est envoyé au service de traduction MyMemory ; historique conservé dans vos préférences.',color:'#55a99b'}
};
Object.assign(APP_NAMES,Object.fromEntries(Object.entries(V8_APP_DATA).map(([id,x])=>[id,x.name])));
Object.assign(WINDOW_TITLES,Object.fromEntries(Object.entries(V8_APP_DATA).map(([id,x])=>[id,x.name])));
V6_PACK_APPS.push(...V8_NEW_APPS.filter(id=>!V6_PACK_APPS.includes(id)));
const V8_PACK_BUNDLE_ONLY=['jacopo-text','jacopo-sheet','jacopo-slides','jacopo-pdf'];
const v8PackCatalogEntry=V6_CATALOG.find(x=>x.id==='jacopo-pack');if(v8PackCatalogEntry)v8PackCatalogEntry.bundle=V8_PACK_BUNDLE_ONLY;
Object.assign(V6_APP_INFO,Object.fromEntries(V8_NEW_APPS.map(id=>[id,{...V8_APP_DATA[id],tag:V8_APP_DATA[id].short.toUpperCase(),new:true}])));
Object.assign(V7_APP_VERSIONS,Object.fromEntries([...V6_PACK_APPS,...V8_NEW_APPS].map(id=>[id,JACOPO_V8_VERSION])));
for(const id of V8_NEW_APPS){
 const c=V8_APP_DATA[id].color;V6_LOGO_COLORS[id]=[c,'#273b69'];
}
Object.assign(V6_LOGO_SHAPES,{
 'studio-photo':'<rect x="12" y="15" width="40" height="34" rx="8" fill="#fff"/><circle cx="32" cy="32" r="9" fill="none" stroke="#e77d72" stroke-width="4"/><path d="M22 15l4-5h12l4 5" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>',
 'jacopo-draw':'<path d="m17 43 25-25 8 8-25 25H17z" fill="#fff"/><path d="m42 18 5-5a4 4 0 0 1 6 6l-5 5" fill="none" stroke="#dce4ff" stroke-width="4"/><path d="M16 52h34" stroke="#fff" stroke-width="3" stroke-linecap="round"/>',
 'jacopo-video':'<rect x="10" y="15" width="44" height="34" rx="8" fill="#fff"/><path d="m27 23 14 9-14 9z" fill="#8a7bd2"/><path d="M15 54h34" stroke="#fff" stroke-width="3" stroke-linecap="round"/>',
 'translator':'<path d="M12 16h26a6 6 0 0 1 6 6v18a6 6 0 0 1-6 6H25l-9 7v-7h-4a6 6 0 0 1-6-6V22a6 6 0 0 1 6-6z" fill="#fff"/><path d="M31 17h21v22h-7" fill="none" stroke="#d9fff3" stroke-width="3"/><path d="M17 28h16M17 35h11" stroke="#55a99b" stroke-width="3" stroke-linecap="round"/>'
});
// Dock: ancienne position mémorisée dans V7.1 ignorée et normalisée à chaque sauvegarde.
const v8SavePrefsBase=savePrefs;
savePrefs=async function(patch={}){const safe={...patch};delete safe.dockPosition;delete safe.dockSide;state.prefs.dockPosition='bottom';return v8SavePrefsBase(safe);};
const v8ApplyPrefsBase=applyPrefs;
applyPrefs=function(){const r=v8ApplyPrefsBase();state.dnd=!!state.prefs.dnd;document.documentElement.style.setProperty('--v8-text-scale',String((Number(state.prefs.textScale)||100)/100));document.documentElement.classList.toggle('v8-high-contrast',!!state.prefs.highContrast);document.documentElement.classList.toggle('reduce-motion-user',!!state.prefs.reducedMotion);const dock=$('dock');if(dock){dock.style.setProperty('position','absolute','important');dock.style.setProperty('top','auto','important');dock.style.setProperty('bottom','13px','important');dock.style.setProperty('left','50%','important');dock.style.setProperty('right','auto','important');dock.style.setProperty('transform','translateX(-50%)','important');dock.classList.remove('v6-dock-left','v6-dock-right');}state.prefs.dockPosition='bottom';v8ApplyGlassIntensity();return r;};


const v8ExportDataBase=exportData;
exportData=function(){const preferences={...state.prefs};delete preferences.v8LockPassword;const data={exportedAt:new Date().toISOString(),user:{email:state.user?.email||'',displayName:state.user?.displayName||''},preferences,items:state.items,bookmarks:state.bookmarks,installedApps:[...(state.installedApps||[])],installedAppVersions:{...(state.v7InstalledVersions||{})}};const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='jacopo-os-export.json';a.click();URL.revokeObjectURL(url);};

// Mot de passe local : PBKDF2 avec SHA-256 et sel aléatoire. Jamais de texte brut.
const V8_PASSWORD_ITERATIONS=600000;
function v8BytesToBase64(bytes){let bin='';for(const b of bytes)bin+=String.fromCharCode(b);return btoa(bin);}
function v8Base64ToBytes(text){const bin=atob(text);return Uint8Array.from(bin,c=>c.charCodeAt(0));}
async function v8PasswordDigest(password,salt,iterations=V8_PASSWORD_ITERATIONS){
 const rounds=Number(iterations);if(!Number.isInteger(rounds)||rounds<100000||rounds>1000000)throw new Error('Paramètre de vérification du mot de passe invalide.');
 if(!globalThis.crypto?.subtle)throw new Error('Web Crypto n’est pas disponible. Utilisez le site en HTTPS.');
 const key=await globalThis.crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveBits']);
 const bits=await globalThis.crypto.subtle.deriveBits({name:'PBKDF2',salt,iterations:rounds,hash:'SHA-256'},key,256);
 return new Uint8Array(bits);
}
async function v8MakePasswordRecord(password){const salt=globalThis.crypto.getRandomValues(new Uint8Array(16)),hash=await v8PasswordDigest(password,salt);return {algorithm:'PBKDF2-SHA-256',iterations:V8_PASSWORD_ITERATIONS,salt:v8BytesToBase64(salt),hash:v8BytesToBase64(hash),updatedAt:Date.now()};}
async function v8CheckPassword(password,record){if(!record?.salt||!record?.hash)return false;const hash=await v8PasswordDigest(password,v8Base64ToBytes(record.salt),Number(record.iterations)||V8_PASSWORD_ITERATIONS),expected=v8Base64ToBytes(record.hash);if(hash.length!==expected.length)return false;let diff=0;for(let i=0;i<hash.length;i++)diff|=hash[i]^expected[i];return diff===0;}
function v8EnsureLockUI(){
 const overlay=v7EnsureLockOverlay(),center=overlay.querySelector('.v7-lock-center');if(!center)return overlay;
 let auth=center.querySelector('.v8-lock-auth');
 if(!auth){auth=document.createElement('div');auth.className='v8-lock-auth';auth.innerHTML='<label for="v8-lock-password">Mot de passe Jacopo OS</label><input id="v8-lock-password" type="password" autocomplete="current-password" placeholder="Saisissez votre mot de passe"/><small id="v8-lock-error" aria-live="polite"></small>';center.insertBefore(auth,center.querySelector('#v7-unlock'));}
 const input=auth.querySelector('input'),button=center.querySelector('#v7-unlock');
 const configured=!!state.prefs.v8LockPassword;
 auth.classList.toggle('hidden',!configured);if(input){input.value='';input.autocomplete='current-password';input.placeholder='Saisissez votre mot de passe';}
 button.innerHTML=configured?'Déverrouiller le bureau <span>↗</span>':'Reprendre le bureau <span>↗</span>';
 button.onclick=v8Unlock;
 if(input)input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();v8Unlock();}};
 return overlay;
}
const v8LockBase=v7Lock;
v7Lock=function(){const r=v8LockBase();if(state.v7Locked){const overlay=v8EnsureLockUI();if(state.prefs.v8LockPassword)setTimeout(()=>$('v8-lock-password')?.focus(),80);}return r;};
const v8UnlockBase=v7Unlock;
v7Unlock=async function(){
 if(!state.v7Locked)return;
 const record=state.prefs.v8LockPassword;
 if(record){const input=$('v8-lock-password'),error=$('v8-lock-error'),field=input?.closest('.v8-lock-auth'),button=$('v7-unlock');const pass=input?.value||'';button.disabled=true;
  try{const valid=await v8CheckPassword(pass,record);if(!valid){if(error)error.textContent='Mot de passe incorrect. Réessayez.';field?.classList.remove('v8-shake');void field?.offsetWidth;field?.classList.add('v8-shake');if(input){input.value='';input.focus();}sound('error');button.disabled=false;return;}}
  catch(e){if(error)error.textContent=e.message||'Vérification indisponible.';button.disabled=false;return;}
  if(error)error.textContent='';button.disabled=false;
 }
 return v8UnlockBase();
};
function v8PasswordSettingsMarkup(){
 const configured=!!state.prefs.v8LockPassword;
 return `<section class="v8-password-card"><div><b>Mot de passe de verrouillage</b><p>${configured?'Un mot de passe est enregistré pour cette interface.':'Aucun mot de passe local n’est défini.'}</p><small>Protection visuelle locale uniquement : ce n’est ni une authentification serveur ni une protection des données déjà chargées dans le navigateur. Le mot de passe n’est jamais stocké en clair ; seul un hash PBKDF2 salé est synchronisé dans les préférences Firestore.</small></div><form id="v8-password-form" class="v8-password-form">${configured?'<label>Mot de passe actuel<input name="current" type="password" autocomplete="current-password" required></label>':''}<label>Nouveau mot de passe<input name="next" type="password" autocomplete="new-password" minlength="8" required placeholder="8 caractères minimum"></label><label>Confirmation<input name="confirm" type="password" autocomplete="new-password" minlength="8" required placeholder="Confirmez le mot de passe"></label><div class="v8-form-actions"><button class="primary-button" type="submit">${configured?'Changer le mot de passe':'Définir le mot de passe'}</button>${configured?'<button class="tool-button" type="button" id="v8-remove-password">Retirer le mot de passe</button>':''}</div><p class="v8-form-message" id="v8-password-message" aria-live="polite"></p></form><label class="v8-start-lock"><input type="checkbox" data-v8-pref="v7LockOnStart" ${configured&&state.prefs.v7LockOnStart?'checked':''} ${configured?'':'disabled'}> Verrouiller automatiquement au démarrage (mot de passe requis)</label><p class="v8-hint">Le verrouillage manuel demande toujours le mot de passe lorsqu’il est défini.</p><button class="tool-button" id="v8-lock-now">Verrouiller maintenant</button></section>`;
}
async function v8PersistLockPassword(record){
 if(!state.user||!state.fb||!state.db)throw new Error('Connectez-vous à Firestore pour enregistrer ce réglage.');
 const patch={v8LockPassword:record};if(!record)patch.v7LockOnStart=false;
 await state.fb.setDoc(state.fb.doc(state.db,'users',state.user.uid,'settings','preferences'),patch,{merge:true});
 state.prefs={...state.prefs,...patch};
}
const v8Unlock=()=>v7Unlock();
async function v8BindPasswordForm(host){
 const form=host.querySelector('#v8-password-form'),msg=host.querySelector('#v8-password-message');if(!form)return;
 form.onsubmit=async e=>{e.preventDefault();const fd=new FormData(form),current=String(fd.get('current')||''),next=String(fd.get('next')||''),confirmValue=String(fd.get('confirm')||'');
  try{if(state.prefs.v8LockPassword&&!await v8CheckPassword(current,state.prefs.v8LockPassword)){msg.textContent='Le mot de passe actuel est incorrect.';return;}
   if(next.length<8){msg.textContent='Choisissez au moins 8 caractères.';return;}if(next!==confirmValue){msg.textContent='Les deux nouveaux mots de passe ne correspondent pas.';return;}
   await v8PersistLockPassword(await v8MakePasswordRecord(next));
   msg.textContent='Mot de passe enregistré dans les préférences Firestore (hash salé uniquement).';v8RenderSettings(host.closest('.window-content'));
  }catch(err){msg.textContent=err.message||'Enregistrement impossible.';}
 };
 host.querySelector('#v8-remove-password')?.addEventListener('click',async()=>{try{const current=form.elements.current.value;if(!await v8CheckPassword(current,state.prefs.v8LockPassword)){msg.textContent='Le mot de passe actuel est incorrect.';return;}if(!confirm('Retirer le mot de passe de verrouillage ?'))return;await v8PersistLockPassword(null);notify('Jacopo OS','Mot de passe local retiré.');v8RenderSettings(host.closest('.window-content'));}catch(e){msg.textContent=e.message||'Retrait impossible.';}});
 host.querySelector('#v8-lock-now')?.addEventListener('click',v7Lock);
}

// Réglages système : uniquement des catégories pertinentes pour un bureau web.
const V8_SETTINGS=[
 ['account','Compte','profile'],['appearance','Apparence','sun'],['dock','Bureau et Dock','dock'],['wallpaper','Fond d’écran','wallpaper'],['screensaver','Économiseur d’écran','screen'],['notifications','Notifications','bell'],['sounds','Sons','sound'],['focus','Concentration','focus'],['accessibility','Accessibilité','access'],['keyboard','Clavier et raccourcis','keyboard'],['language','Langue et région','language'],['datetime','Date et heure','clock'],['privacy','Confidentialité et sécurité','shield'],['storage','Stockage','storage'],['backup','Sauvegarde et export','backup'],['updates','Mises à jour','update'],['about','À propos','about'],['jacopoos','Jacopo OS','jacopo']
];
const V8_SETTING_COPY={account:'Votre identité Google et les connexions aux services.',appearance:'Thème, couleur d’accent et intensité du matériau.',dock:'Taille, agrandissement et masquage du Dock. Sa position reste fixe en bas.',wallpaper:'Choisissez un fond intégré ou une image personnelle.',screensaver:'Économiseur de l’interface pendant une période d’inactivité.',notifications:'Notifications internes au portail et par application.',sounds:'Sons courts de l’interface et leur volume.',focus:'Mettez en pause les notifications non prioritaires.',accessibility:'Mouvement, transparence, contraste et taille du texte.',keyboard:'Raccourcis du portail, sans intercepter les champs de saisie.',language:'Langue de l’interface et format régional.',datetime:'Format de date et d’heure ; fuseau de votre navigateur.',privacy:'Périmètre des données, permissions et verrouillage local.',storage:'Occupation Drive si disponible et éléments Firestore.',backup:'Exporter les données et réinitialiser des préférences ciblées.',updates:'Version de cette publication et rechargement du portail.',about:'Informations sur Jacopo OS Portal.',jacopoos:'Services connectés, verrouillage local, applications installées et données personnelles.'};
const V8_SETTING_ICONS={profile:'<circle cx="12" cy="8" r="3"/><path d="M5 20c0-4 3-6 7-6s7 2 7 6"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/>',dock:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M5 16h14M8 18v-2m4 2v-2m4 2v-2"/>',wallpaper:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="16" cy="9" r="2"/><path d="m4 17 5-5 3 3 2-2 6 5"/>',screen:'<rect x="3" y="4" width="18" height="14" rx="2"/><path d="M8 22h8m-4-4v4"/>',bell:'<path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12h4"/>',sound:'<path d="M4 10v4h4l5 4V6l-5 4zM17 9a5 5 0 0 1 0 6m2-9a9 9 0 0 1 0 12"/>',focus:'<path d="M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10z"/>',access:'<circle cx="12" cy="4" r="2"/><path d="M4 8h16m-8 0v5m0 0-5 7m5-7 5 7"/>',keyboard:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M6 9h1m3 0h1m3 0h1m3 0h1M6 13h12m-9 3h6"/>',language:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',shield:'<path d="M12 3 20 6v5c0 5-3 8-8 10-5-2-8-5-8-10V6z"/><path d="m8 12 3 3 5-6"/>',storage:'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v7c0 2 4 3 8 3s8-1 8-3V5m-16 7v7c0 2 4 3 8 3s8-1 8-3v-7"/>',backup:'<path d="M12 3v12m-4-4 4 4 4-4M4 19v2h16v-2"/>',update:'<path d="M20 7v5h-5M4 17v-5h5"/><path d="M5 9a8 8 0 0 1 13-3l2 2M4 12l2 2a8 8 0 0 0 13 3"/>',about:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9h.01"/>',jacopo:'<path d="M4 6h16M4 12h16M4 18h16"/><circle cx="7" cy="6" r="1"/><circle cx="17" cy="12" r="1"/><circle cx="10" cy="18" r="1"/>'};
function v8SettingIcon(id){const color=({account:'#638de7',appearance:'#e9a43c',dock:'#6e9ed7',wallpaper:'#55a9c1',screensaver:'#8e80c7',notifications:'#d68b79',sounds:'#6eb39b',focus:'#7d82c4',accessibility:'#4aa8a6',keyboard:'#8296b8',language:'#67a5ad',datetime:'#c28c54',privacy:'#62a188',storage:'#6798ba',backup:'#8a90a9',updates:'#63a789',about:'#8292a8',jacopo:'#798bd6'})[id]||'#7c8da8';return `<span class="v8-setting-icon" style="--setting-icon:${color}"><svg viewBox="0 0 24 24" aria-hidden="true">${V8_SETTING_ICONS[V8_SETTINGS.find(x=>x[0]===id)?.[2]]||V8_SETTING_ICONS.about}</svg></span>`;}
function v8PrefRow(label,key,type='checkbox',opts=[]){const value=state.prefs[key];if(type==='select')return `<label class="v8-pref-row"><span>${label}</span><select data-v8-pref="${key}">${opts.map(([v,t])=>`<option value="${v}" ${String(value)===String(v)?'selected':''}>${t}</option>`).join('')}</select></label>`;if(type==='range')return `<label class="v8-pref-row v8-range-row"><span>${label}<output>${value??opts[0]??0}</output></span><input type="range" min="${opts[0]??0}" max="${opts[1]??100}" value="${value??opts[0]??0}" data-v8-pref="${key}"></label>`;if(type==='color')return `<label class="v8-pref-row"><span>${label}</span><input type="color" value="${value||'#0a84ff'}" data-v8-pref="${key}"></label>`;return `<label class="v8-pref-row"><span>${label}</span><input type="checkbox" data-v8-pref="${key}" ${value?'checked':''}></label>`;}
function v8SettingsPanel(id){const p=state.prefs;
 if(id==='account')return `<div class="v8-account-card"><img src="${escapeHtml(state.user?.photoURL||'../assets/icons/jacopo-mark.svg')}" alt=""><div><b>${escapeHtml(state.user?.displayName||'Compte Google')}</b><small>${escapeHtml(state.user?.email||'')}</small></div></div><div class="v8-status-row"><span>Firebase / Firestore</span><b>${state.ownerReady?'Connecté':'Non connecté'}</b></div><div class="v8-status-row"><span>Google Drive</span><b>${driveReady()?'Connecté':'Non connecté'}</b></div><div class="v8-actions"><button class="primary-button" id="v8-drive-connect">${driveReady()?'Actualiser la connexion Drive':'Connecter Google Drive'}</button><button class="tool-button" id="v8-logout">Se déconnecter</button></div>`;
 if(id==='appearance')return `${v8PrefRow('Apparence','theme','select',[['auto','Automatique'],['light','Clair'],['dark','Sombre']])}${v8PrefRow('Couleur d’accent','accent','color')}${v8PrefRow('Intensité du Liquid Glass','glassIntensity','range',[0,100])}<p class="v8-hint">La réfraction avancée est activée dans les navigateurs Chromium compatibles. Les autres navigateurs utilisent le verre dépoli.</p>`;
 if(id==='dock')return `${v8PrefRow('Taille des icônes','dockSize','range',[70,130])}${v8PrefRow('Agrandissement au survol','dockMagnification','range',[0,70])}${v8PrefRow('Masquer automatiquement','dockAutoHide')}<div class="v8-fixed-dock"><b>Position : Bas de l’écran</b><small>La position du Dock est fixe et identique pour tous les utilisateurs. Ce réglage n’est pas modifiable.</small></div>`;
 if(id==='wallpaper')return `<div class="wallpaper-settings-grid"><button data-v6-wall="golden-gate"><img src="../assets/wallpapers/thumbs/golden-gate-sunset.jpg"><span>Golden Gate</span></button><button data-v6-wall="golden-bay"><img src="../assets/wallpapers/thumbs/golden-gate-bay.jpg"><span>Baie</span></button><button data-v6-wall="yosemite"><img src="../assets/wallpapers/thumbs/yosemite-valley.jpg"><span>Yosemite</span></button><button data-v6-wall="big-sur"><img src="../assets/wallpapers/thumbs/big-sur-mcway-falls.jpg"><span>Big Sur</span></button><button data-v6-wall="fog"><img src="../assets/wallpapers/thumbs/big-sur-fog.jpg"><span>Brume</span></button></div><button class="primary-button" id="v6-wall-import">Importer une image dans Drive</button><input type="file" id="v6-wall-file" accept="image/*" hidden><p class="v8-hint">Le fond personnel est stocké dans votre Drive lorsque le service est connecté.</p>`;
 if(id==='screensaver')return `${v8PrefRow('Activer l’économiseur','screensaverEnabled')}${v8PrefRow('Délai avant activation','screensaverDelay','select',[[1,'1 minute'],[2,'2 minutes'],[5,'5 minutes'],[10,'10 minutes'],[15,'15 minutes']])}<button class="tool-button" id="v6-saver-preview">Prévisualiser</button>`;
 if(id==='notifications')return `${v8PrefRow('Afficher les notifications','notificationsEnabled')}${['shop','settings','explorer','notes','photos','music','browser',...V6_PACK_APPS].filter((x,i,a)=>a.indexOf(x)===i).map(app=>v8PrefRow(v6AppLabel(app),`notify_${app}`)).join('')}`;
 if(id==='sounds')return `${v8PrefRow('Sons d’interface','sounds')}${v8PrefRow('Volume des sons','soundVolume','range',[0,100])}`;
 if(id==='focus')return `${v8PrefRow('Ne pas déranger','dnd')}<p class="v8-hint">Ce mode masque les notifications générées par Jacopo OS (sauf erreurs critiques). Il ne modifie pas les notifications système de votre ordinateur.</p>`;
 if(id==='accessibility')return `${v8PrefRow('Réduire les animations','reducedMotion')}${v8PrefRow('Réduire la transparence','reduceTransparency')}${v8PrefRow('Contraste renforcé','highContrast')}${v8PrefRow('Taille du texte','textScale','range',[85,125])}`;
 if(id==='keyboard')return `<p class="v8-hint">Les raccourcis modifient seulement les actions du portail. Le navigateur conserve ses propres combinaisons protégées.</p>${[['spotlight','Spotlight'],['launchpad','Launchpad'],['explorer','Finder'],['shop','Shop'],['settings','Réglages']].map(([key,label])=>`<label class="v8-pref-row"><span>${label}</span><select data-shortcut="${key}">${['Space','KeyE','KeyJ','KeyK','KeyL','KeyO','KeyS','KeyT'].map(v=>`<option value="${v}" ${(p.shortcuts?.[key]||({spotlight:'Space',launchpad:'KeyL',explorer:'KeyE',shop:'KeyJ',settings:'KeyS'}[key]))===v?'selected':''}>${v.replace('Key','')}</option>`).join('')}</select></label>`).join('')}`;
 if(id==='language')return `${v8PrefRow('Langue de référence','language','select',[['fr','Français'],['en','English (partiel)']])}<p class="v8-hint">L’interface de Jacopo OS Portal reste en français. Ce choix adapte uniquement certains formats et libellés de date/heure lorsque le navigateur le permet.</p>`;
 if(id==='datetime')return `${v8PrefRow('Format de date','dateFormat','select',[['fr-FR','JJ/MM/AAAA'],['en-GB','JJ/MM/AAAA'],['en-US','MM/JJ/AAAA']])}${v8PrefRow('Format de l’heure','timeFormat','select',[['24','24 heures'],['12','12 heures']])}<p class="v8-hint">Fuseau horaire : ${escapeHtml(Intl.DateTimeFormat().resolvedOptions().timeZone||'celui du navigateur')}.</p>`;
 if(id==='privacy')return `<div class="v8-status-row"><b>Isolation Firestore</b><span>users/{uid} · espace par compte</span></div><div class="v8-status-row"><b>Google Drive</b><span>Scope drive.file · fichiers créés ou ouverts avec l’application</span></div><p class="v8-hint">Le verrouillage local ne sécurise pas les données déjà téléchargées, ne remplace pas l’écran de verrouillage du système et ne protège pas contre une personne ayant accès aux outils développeur ou au profil du navigateur.</p><a href="privacy.html" target="_blank" rel="noopener">Lire la politique de confidentialité</a>`;
 if(id==='storage')return `<div class="v8-status-card"><b>Google Drive</b><p>${driveReady()?'Connecté':'Non connecté'} · ${state.driveQuota?.usage?formatBytes(Number(state.driveQuota.usage))+' utilisés':'Occupation inconnue'} / ${state.driveQuota?.limit?formatBytes(Number(state.driveQuota.limit)):'quota non communiqué'}</p></div><div class="v8-status-card"><b>Firestore</b><p>${(state.items||[]).length} éléments reçus dans la session. Le client ne dispose pas d’une mesure fiable de la taille facturée des données.</p></div>`;
 if(id==='backup')return `<button class="primary-button" id="v6-export">Exporter mes données JSON</button><button class="tool-button" id="v6-reset-prefs">Réinitialiser les préférences</button><button class="tool-button" id="v6-reset-apps">Désinstaller les applications du Shop</button><p class="v8-hint">Les fichiers du Drive ne sont pas supprimés. L’export concerne les éléments et préférences accessibles depuis cette session.</p>`;
 if(id==='updates')return `<div class="v8-status-card"><b>Jacopo OS Portal V27.0</b><p>Version 27.0 · publication statique GitHub Pages.</p></div><button class="primary-button" id="v8-reload">Recharger la version publiée</button><p class="v8-hint">Les applications du Shop sont incluses dans le code livré ; le Shop synchronise leur état d’installation, pas des binaires distincts.</p>`;
 if(id==='about')return `<div class="v8-about"><img src="../assets/icons/jacopo-mark.svg" alt=""><h3>Jacopo OS Portal</h3><b>Version V27.0</b><p>Un bureau web personnel, multi-utilisateur, propulsé par Firebase et Google Drive.</p><a href="privacy.html" target="_blank" rel="noopener">Confidentialité</a></div>`;
 if(id==='jacopoos')return `<div class="v8-status-row"><b>Compte Firebase</b><span>${state.user?.email?escapeHtml(state.user.email):'Non connecté'}</span></div><div class="v8-status-row"><b>Firestore users/{uid}</b><span>${state.ownerReady?'Synchronisé':'Indisponible'}</span></div><div class="v8-status-row"><b>Google Drive personnel</b><span>${driveReady()?'Connecté':'Non connecté'}</span></div><button class="primary-button" id="v8-drive-connect">${driveReady()?'Actualiser Google Drive':'Connecter Google Drive'}</button><h3>Verrouillage de Jacopo OS</h3>${v8PasswordSettingsMarkup()}<h3>Applications installées</h3><div class="v8-installed-list">${state.installedApps.length?state.installedApps.map(app=>`<div><span class="v8-app-mini">${v6Icon(app)}</span><b>${escapeHtml(v6AppLabel(app))}</b><span>V${escapeHtml(V7_APP_VERSIONS[app]||'10.0.0')}</span><button type="button" data-v8-uninstall="${app}">Désinstaller</button></div>`).join(''):'<p class="v8-hint">Aucune application du Shop installée.</p>'}</div><h3>Données personnelles</h3><p>${(state.items||[]).filter(x=>!x.deleted).length} élément(s) synchronisé(s), ${state.installedApps.length} application(s) installée(s).</p><div class="v8-actions"><button class="tool-button" id="v6-export">Exporter mes données</button><button class="tool-button" id="v8-reset-local">Réinitialiser mes préférences Jacopo OS</button></div><p class="v8-hint">La réinitialisation ne supprime pas les fichiers du Drive ni le compte Google. Pour supprimer vos données cloud, utilisez votre compte et les procédures indiquées dans la politique de confidentialité.</p>`;
 return '';
}
function v8RenderSettings(target){
 if(!target)return;const q=state.v8SettingsQuery||'',section=V8_SETTINGS.find(x=>x[0]===state.v8SettingsSection)?state.v8SettingsSection:'account';state.v8SettingsSection=section;
 const filtered=V8_SETTINGS.filter(([id,label])=>`${label} ${V8_SETTING_COPY[id]}`.toLocaleLowerCase('fr').includes(q.toLocaleLowerCase('fr')));
 target.innerHTML=`<div class="v8-settings-layout"><aside class="v8-settings-sidebar"><div class="v8-settings-brand"><img src="../assets/icons/jacopo-mark.svg" alt=""><div><b>Réglages</b><small>Préférences système</small></div></div><input id="v8-settings-search" class="tool-input" placeholder="Rechercher un réglage…" value="${escapeHtml(q)}"><nav>${filtered.map(([id,label])=>`<button type="button" data-v8-section="${id}" class="${section===id?'active':''}">${v8SettingIcon(id)}<span>${label}</span></button>`).join('')}</nav></aside><section class="v8-settings-main" id="v8-settings-main"></section></div>`;
 const main=target.querySelector('#v8-settings-main');const draw=()=>{const item=V8_SETTINGS.find(x=>x[0]===state.v8SettingsSection)||V8_SETTINGS[0];main.innerHTML=`<div class="v8-settings-eyebrow">JACOPO OS · RÉGLAGES SYSTÈME</div><h2>${item[1]}</h2><p class="v8-settings-desc">${V8_SETTING_COPY[item[0]]}</p><div class="v8-settings-panel">${v8SettingsPanel(item[0])}</div>`;v8BindSettings(main,item[0]);};
 target.querySelectorAll('[data-v8-section]').forEach(b=>b.onclick=()=>{state.v8SettingsSection=b.dataset.v8Section;target.querySelectorAll('[data-v8-section]').forEach(x=>x.classList.toggle('active',x===b));draw();});
 target.querySelector('#v8-settings-search').oninput=e=>{state.v8SettingsQuery=e.target.value;const keep=state.v8SettingsSection;const list=V8_SETTINGS.filter(([id,label])=>`${label} ${V8_SETTING_COPY[id]}`.toLowerCase().includes(e.target.value.toLowerCase()));target.querySelector('nav').innerHTML=list.map(([id,label])=>`<button type="button" data-v8-section="${id}" class="${keep===id?'active':''}">${v8SettingIcon(id)}<span>${label}</span></button>`).join('');target.querySelectorAll('[data-v8-section]').forEach(b=>b.onclick=()=>{state.v8SettingsSection=b.dataset.v8Section;draw();});};
 draw();
}
function v8BindSettings(host,id){
 host.querySelectorAll('[data-v8-pref]').forEach(input=>{const key=input.dataset.v8Pref;input.addEventListener(input.type==='range'?'input':'change',()=>{const value=input.type==='checkbox'?input.checked:input.type==='range'?Number(input.value):input.value;if(input.type==='range')input.parentElement.querySelector('output').textContent=value;savePrefs({[key]:value});if(key==='dnd')state.dnd=value;if(key==='screensaverEnabled'||key==='screensaverDelay')v6ResetSaver();});});
 host.querySelectorAll('[data-shortcut]').forEach(s=>s.onchange=()=>savePrefs({shortcuts:{...(state.prefs.shortcuts||{}),[s.dataset.shortcut]:s.value}}));
 host.querySelector('#v8-drive-connect')?.addEventListener('click',connectDrive);host.querySelector('#v8-logout')?.addEventListener('click',logout);
 host.querySelector('#v6-wall-import')?.addEventListener('click',()=>host.querySelector('#v6-wall-file').click());
 host.querySelector('#v6-wall-file')?.addEventListener('change',async e=>{const f=e.target.files?.[0];if(!f)return;if(!driveReady()){notify('Fond d’écran','Connectez Google Drive avant l’enregistrement.');return;}try{const id=await v6DriveSave(f.name,f,f.type);await savePrefs({wallpaper:'photo',wallpaperDriveFileId:id,wallpaperImage:null});notify('Fond d’écran','Image enregistrée dans Drive.','success');}catch(err){notify('Fond d’écran',err.message,'error');}});
 host.querySelectorAll('[data-v6-wall]').forEach(b=>b.onclick=()=>savePrefs({wallpaper:b.dataset.v6Wall,wallpaperDriveFileId:null,wallpaperImage:null}));host.querySelector('#v6-saver-preview')?.addEventListener('click',()=>v6ShowSaver(true));
 host.querySelector('#v6-export')?.addEventListener('click',exportData);host.querySelector('#v6-reset-prefs')?.addEventListener('click',async()=>{if(confirm('Réinitialiser les préférences ?'))await savePrefs({theme:'auto',accent:'#0a84ff',glassIntensity:48,dockSize:100,dockAutoHide:false,reducedMotion:false,reduceTransparency:false,highContrast:false,textScale:100,dockPosition:'bottom'});});
 host.querySelector('#v6-reset-apps')?.addEventListener('click',async()=>{if(confirm('Désinstaller toutes les applications du Shop ? Les documents restent conservés.')){state.installedApps=[];await v6PersistInstalled();v6UpdateAppsInUI();v8RenderSettings(host.closest('.window-content'));}});
 host.querySelector('#v8-reload')?.addEventListener('click',()=>location.reload());host.querySelector('#v8-reset-local')?.addEventListener('click',async()=>{if(!confirm('Réinitialiser les préférences Jacopo OS de ce compte ?'))return;await savePrefs({v8LockPassword:null,v7LockOnStart:false,v7WidgetLayout:{},v7FinderTabs:null,v7WindowSession:[],theme:'auto',dockSize:100,dockAutoHide:false,dockPosition:'bottom'});notify('Jacopo OS','Préférences ciblées réinitialisées.');v8RenderSettings(host.closest('.window-content'));});
 host.querySelectorAll('[data-v8-uninstall]').forEach(b=>b.onclick=async()=>{try{await v6Uninstall(b.dataset.v8Uninstall);v8RenderSettings(host.closest('.window-content'));}catch(e){notify('Désinstallation',e.message,'error');}});
 v8BindPasswordForm(host);
}
renderSettings=function(target){v8RenderSettings(target);};
v6RenderSettings=v8RenderSettings;

// Studio Photo : pipeline Canvas 2D non destructif avant validation d'une action.
function v8PhotoRender(target,extra={}){
 target.innerHTML=`<div class="v8-editor-shell"><header class="v8-editor-head"><div><span class="v8-kicker">CRÉATION · IMAGE</span><h2>Studio Photo</h2><p>Importez une photo, ajustez-la puis exportez une copie.</p></div><div class="v8-actions"><label class="v8-file-button">Ouvrir une image<input type="file" accept="image/*" data-photo-file hidden></label><button type="button" class="tool-button" data-photo-drive>Depuis Finder / Drive</button></div></header><div class="v8-editor-workspace"><aside class="v8-tool-rail"><b>Ajustements</b><label>Luminosité <input type="range" min="0" max="200" value="100" data-photo-filter="brightness"></label><label>Contraste <input type="range" min="0" max="200" value="100" data-photo-filter="contrast"></label><label>Saturation <input type="range" min="0" max="200" value="100" data-photo-filter="saturate"></label><label>Flou <input type="range" min="0" max="12" value="0" data-photo-filter="blur"></label><div class="v8-chip-row"><button data-photo-effect="grayscale(1)">N&B</button><button data-photo-effect="sepia(1)">Sépia</button><button data-photo-effect="none">Normal</button></div><b>Transformer</b><div class="v8-chip-row"><button data-photo-rotate="-90">↶ 90°</button><button data-photo-rotate="90">↷ 90°</button><button data-photo-flip="1">Miroir</button></div><b>Recadrer</b><div class="v8-crop-grid"><label>X<input type="number" min="0" value="0" data-crop="x"></label><label>Y<input type="number" min="0" value="0" data-crop="y"></label><label>Largeur<input type="number" min="1" value="100" data-crop="w"></label><label>Hauteur<input type="number" min="1" value="100" data-crop="h"></label></div><button class="tool-button" data-photo-crop>Appliquer le recadrage</button><b>Ajouter</b><input type="text" placeholder="Texte à ajouter" data-photo-text><div class="v8-chip-row"><button data-photo-add-text>Ajouter le texte</button><button data-photo-add-shape>Rectangle</button></div></aside><div class="v8-canvas-stage"><canvas data-photo-canvas width="1200" height="800"></canvas><div class="v8-canvas-empty" data-photo-empty><b>Votre image apparaîtra ici</b><span>PNG, JPG, WebP et formats lisibles par le navigateur.</span></div></div></div><footer class="v8-editor-foot"><button class="tool-button" data-photo-undo>Annuler</button><button class="tool-button" data-photo-redo>Rétablir</button><span class="v8-spacer"></span><button class="tool-button" data-photo-download="image/png">Exporter PNG</button><button class="primary-button" data-photo-download="image/jpeg">Exporter JPG</button><label class="v8-drive-format">Drive<select data-photo-drive-format><option value="image/png">PNG</option><option value="image/jpeg">JPG</option></select></label><button class="tool-button" data-photo-save>Enregistrer dans Drive</button></footer></div>`;
 const canvas=target.querySelector('[data-photo-canvas]'),ctx=canvas.getContext('2d',{willReadFrequently:true}),empty=target.querySelector('[data-photo-empty]');let history=[],future=[],source=null,baseImage=null,rotation=0,flip=false,effect='none';
 const snapshot=()=>{if(!canvas.width||!canvas.height)return;history.push(canvas.toDataURL('image/png'));if(history.length>20)history.shift();future=[];};
 const restore=url=>new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>{source=img;rotation=0;flip=false;effect='none';canvas.width=img.width;canvas.height=img.height;ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0);baseImage=ctx.getImageData(0,0,canvas.width,canvas.height);empty.classList.add('hidden');resolve();};img.onerror=reject;img.src=url;});
 const commit=()=>restore(canvas.toDataURL('image/png'));
 const paint=(image=source)=>{if(!image)return;let w=image.naturalWidth||image.width,h=image.naturalHeight||image.height;if(w>1800||h>1800){const s=Math.min(1800/w,1800/h);w=Math.round(w*s);h=Math.round(h*s);}const swap=Math.abs(rotation)%180===90;canvas.width=swap?h:w;canvas.height=swap?w:h;ctx.save();ctx.translate(canvas.width/2,canvas.height/2);ctx.rotate(rotation*Math.PI/180);ctx.scale(flip?-1:1,1);ctx.filter=effect;ctx.drawImage(image,-w/2,-h/2,w,h);ctx.restore();ctx.filter='none';baseImage=ctx.getImageData(0,0,canvas.width,canvas.height);empty.classList.add('hidden');target.querySelectorAll('[data-crop]').forEach(el=>{el.value=el.dataset.crop==='w'?canvas.width:el.dataset.crop==='h'?canvas.height:0;});};
 const loadFile=async file=>{if(!file?.type?.startsWith('image/'))throw new Error('Choisissez un fichier image.');const url=URL.createObjectURL(file),img=new Image();await new Promise((res,rej)=>{img.onload=res;img.onerror=rej;img.src=url;});snapshot();source=img;rotation=0;flip=false;effect='none';paint();URL.revokeObjectURL(url);};
 target.querySelector('[data-photo-file]').onchange=async e=>{try{await loadFile(e.target.files[0]);}catch(err){notify('Studio Photo',err.message,'error');}};
 target.querySelector('[data-photo-drive]').onclick=async()=>{const images=(state.items||[]).filter(x=>!x.deleted&&fileKind(x)==='image');if(!images.length)return notify('Drive','Aucune image disponible dans votre espace.');const choice=prompt('Choisissez le numéro de l’image :'+String.fromCharCode(10)+images.map((x,i)=>`${i+1}. ${x.name}`).join(String.fromCharCode(10)),'1');const item=images[Number(choice)-1];if(!item)return;try{const blob=await v6GetItemBlob(item);await loadFile(new File([blob],item.name,{type:blob.type||item.mime||'image/png'}));}catch(e){notify('Drive',e.message,'error');}};
 target.querySelectorAll('[data-photo-filter]').forEach(input=>input.onchange=()=>{if(!source)return;snapshot();const v=Number(input.value);const filters={brightness:`brightness(${v}%)`,contrast:`contrast(${v}%)`,saturate:`saturate(${v}%)`,blur:`blur(${v}px)`};const vals=[...target.querySelectorAll('[data-photo-filter]')].map(x=>{const n=Number(x.value);return x.dataset.photoFilter==='blur'?`blur(${n}px)`:x.dataset.photoFilter==='brightness'?`brightness(${n}%)`:x.dataset.photoFilter==='contrast'?`contrast(${n}%)`:`saturate(${n}%)`;});effect=vals.join(' ');paint();});
 target.querySelectorAll('[data-photo-effect]').forEach(b=>b.onclick=()=>{if(!source)return;snapshot();effect=b.dataset.photoEffect==='none'?'none':b.dataset.photoEffect;paint();});
 target.querySelectorAll('[data-photo-rotate]').forEach(b=>b.onclick=()=>{if(!source)return;snapshot();rotation=(rotation+Number(b.dataset.photoRotate)+360)%360;paint();});
 target.querySelector('[data-photo-flip]').onclick=()=>{if(!source)return;snapshot();flip=!flip;paint();};
 target.querySelector('[data-photo-crop]').onclick=async()=>{if(!baseImage)return;const x=Math.max(0,Math.min(canvas.width-1,Number(target.querySelector('[data-crop=x]').value)||0)),y=Math.max(0,Math.min(canvas.height-1,Number(target.querySelector('[data-crop=y]').value)||0)),w=Math.max(1,Math.min(canvas.width-x,Number(target.querySelector('[data-crop=w]').value)||canvas.width)),h=Math.max(1,Math.min(canvas.height-y,Number(target.querySelector('[data-crop=h]').value)||canvas.height));snapshot();const data=ctx.getImageData(x,y,w,h),temp=document.createElement('canvas');temp.width=w;temp.height=h;temp.getContext('2d').putImageData(data,0,0);await commitImage(temp.toDataURL('image/png'));};
 const commitImage=url=>restore(url);
 target.querySelector('[data-photo-add-text]').onclick=async()=>{const text=target.querySelector('[data-photo-text]').value;if(!text)return;if(!source)return notify('Studio Photo','Importez d’abord une image.');snapshot();ctx.save();ctx.font=`bold ${Math.max(24,canvas.width*.045)}px system-ui`;ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.65)';ctx.fillStyle='white';ctx.strokeText(text,canvas.width/2,canvas.height*.88);ctx.fillText(text,canvas.width/2,canvas.height*.88);ctx.restore();await commit();};
 target.querySelector('[data-photo-add-shape]').onclick=async()=>{if(!source)return;snapshot();ctx.save();ctx.strokeStyle='#ffcb55';ctx.lineWidth=Math.max(5,canvas.width*.008);ctx.strokeRect(canvas.width*.12,canvas.height*.12,canvas.width*.76,canvas.height*.76);ctx.restore();await commit();};
 target.querySelector('[data-photo-undo]').onclick=async()=>{if(!history.length)return;future.push(canvas.toDataURL('image/png'));await restore(history.pop());};target.querySelector('[data-photo-redo]').onclick=async()=>{if(!future.length)return;history.push(canvas.toDataURL('image/png'));await restore(future.pop());};
 const exportBlob=type=>new Promise(resolve=>canvas.toBlob(resolve,type,type==='image/jpeg'?.92:undefined));
 target.querySelectorAll('[data-photo-download]').forEach(b=>b.onclick=async()=>{if(!source)return notify('Studio Photo','Importez une image avant l’export.');const blob=await exportBlob(b.dataset.photoDownload);if(!blob)return notify('Export','Le navigateur n’a pas pu encoder cette image.','error');v6Download(blob,`Jacopo-Photo.${b.dataset.photoDownload==='image/jpeg'?'jpg':'png'}`);});
 target.querySelector('[data-photo-save]').onclick=async()=>{if(!source)return notify('Studio Photo','Aucune image à enregistrer.');if(!driveReady())return notify('Google Drive','Connectez Drive pour enregistrer dans votre espace.');try{const type=target.querySelector('[data-photo-drive-format]').value,ext=type==='image/jpeg'?'jpg':'png',blob=await exportBlob(type);if(!blob)throw new Error('Le navigateur n’a pas pu encoder cette image.');await v6DriveSave(`Studio-Photo-${Date.now()}.${ext}`,blob,type);notify('Studio Photo',`Image ${ext.toUpperCase()} enregistrée dans votre Drive.`,'success');}catch(e){notify('Enregistrement impossible',e.message,'error');}};
 if(extra.itemId){const item=(state.items||[]).find(x=>x.id===extra.itemId&&!x.deleted);if(item&&fileKind(item)==='image')v6GetItemBlob(item).then(blob=>loadFile(new File([blob],item.name,{type:blob.type||item.mime||'image/png'}))).catch(e=>notify('Studio Photo',e.message,'error'));}
}

// Jacopo Dessin : toile unique avec pinceau, gomme, formes et historique.
function v8DrawRender(target){
 target.innerHTML=`<div class="v8-editor-shell"><header class="v8-editor-head"><div><span class="v8-kicker">CRÉATION · TOILE</span><h2>Jacopo Dessin</h2><p>Une toile simple, avec les outils essentiels de dessin.</p></div><div class="v8-actions"><button class="tool-button" data-draw-clear>Effacer la toile</button></div></header><div class="v8-draw-toolbar"><label>Outil<select data-draw-tool><option value="brush">Pinceau</option><option value="eraser">Gomme</option><option value="line">Ligne</option><option value="rect">Rectangle</option><option value="circle">Cercle</option></select></label><label>Couleur<input type="color" value="#253b69" data-draw-color></label><label>Épaisseur<input type="range" min="1" max="48" value="5" data-draw-size></label><label>Texte<input type="text" placeholder="Texte à écrire" data-draw-text></label><button class="tool-button" data-draw-add-text>Ajouter texte</button></div><div class="v8-draw-canvas-wrap"><canvas data-draw-canvas width="1400" height="800"></canvas></div><footer class="v8-editor-foot"><button class="tool-button" data-draw-undo>Annuler</button><button class="tool-button" data-draw-redo>Rétablir</button><span class="v8-spacer"></span><button class="tool-button" data-draw-download>Exporter PNG</button><button class="primary-button" data-draw-save>Enregistrer dans Drive</button></footer><p class="v8-hint">V11 utilise plusieurs calques raster indépendants ; l’export PNG les aplatit.</p></div>`;
 const canvas=target.querySelector('[data-draw-canvas]'),ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);let history=[],redo=[],drawing=false,start=null,last=null,basePixels=null;
 const snap=()=>{history.push(canvas.toDataURL('image/png'));if(history.length>30)history.shift();redo=[];};const restore=url=>new Promise((res,rej)=>{const im=new Image();im.onload=()=>{ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(im,0,0);res();};im.onerror=rej;im.src=url;});
 const pos=e=>{const r=canvas.getBoundingClientRect();return {x:(e.clientX-r.left)*canvas.width/r.width,y:(e.clientY-r.top)*canvas.height/r.height};};
 canvas.addEventListener('pointerdown',e=>{snap();drawing=true;start=last=pos(e);basePixels=ctx.getImageData(0,0,canvas.width,canvas.height);canvas.setPointerCapture(e.pointerId);ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle=target.querySelector('[data-draw-color]').value;ctx.lineWidth=Number(target.querySelector('[data-draw-size]').value);ctx.globalCompositeOperation=target.querySelector('[data-draw-tool]').value==='eraser'?'destination-out':'source-over';});
 canvas.addEventListener('pointermove',e=>{if(!drawing)return;const p=pos(e),tool=target.querySelector('[data-draw-tool]').value;ctx.beginPath();if(tool==='brush'||tool==='eraser'){ctx.moveTo(last.x,last.y);ctx.lineTo(p.x,p.y);ctx.stroke();}else{ctx.putImageData(basePixels,0,0);ctx.beginPath();ctx.globalCompositeOperation='source-over';ctx.strokeStyle=target.querySelector('[data-draw-color]').value;ctx.lineWidth=Number(target.querySelector('[data-draw-size]').value);if(tool==='line'){ctx.moveTo(start.x,start.y);ctx.lineTo(p.x,p.y);ctx.stroke();}if(tool==='rect')ctx.strokeRect(start.x,start.y,p.x-start.x,p.y-start.y);if(tool==='circle'){ctx.ellipse((p.x+start.x)/2,(p.y+start.y)/2,Math.abs(p.x-start.x)/2,Math.abs(p.y-start.y)/2,0,0,Math.PI*2);ctx.stroke();}}last=p;});
 const end=()=>{if(!drawing)return;drawing=false;ctx.globalCompositeOperation='source-over';basePixels=null;};canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);
 target.querySelector('[data-draw-add-text]').onclick=()=>{const text=target.querySelector('[data-draw-text]').value;if(!text)return;snap();ctx.save();ctx.fillStyle=target.querySelector('[data-draw-color]').value;ctx.font=`${Math.max(18,Number(target.querySelector('[data-draw-size]').value)*5)}px system-ui`;ctx.fillText(text,90,120);ctx.restore();};
 target.querySelector('[data-draw-clear]').onclick=()=>{if(!confirm('Effacer toute la toile ?'))return;snap();ctx.clearRect(0,0,canvas.width,canvas.height);ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);};
 target.querySelector('[data-draw-undo]').onclick=async()=>{if(!history.length)return;redo.push(canvas.toDataURL('image/png'));await restore(history.pop());};target.querySelector('[data-draw-redo]').onclick=async()=>{if(!redo.length)return;history.push(canvas.toDataURL('image/png'));await restore(redo.pop());};
 target.querySelector('[data-draw-download]').onclick=()=>canvas.toBlob(b=>b&&v6Download(b,'Jacopo-Dessin.png'),'image/png');
 target.querySelector('[data-draw-save]').onclick=async()=>{if(!driveReady())return notify('Jacopo Dessin','Connectez Drive pour enregistrer dans votre espace.');canvas.toBlob(async blob=>{if(!blob)return;try{await v6DriveSave(`Jacopo-Dessin-${Date.now()}.png`,blob,'image/png');notify('Jacopo Dessin','Dessin enregistré dans Drive.','success');}catch(e){notify('Enregistrement',e.message,'error');}},'image/png');};
}

// Jacopo Vidéo : timeline multi-pistes et export local via MediaRecorder si disponible.
function v8VideoRender(target,extra={}){
 target.innerHTML=`<div class="v8-video-app"><header class="v8-editor-head"><div><span class="v8-kicker">CRÉATION · MONTAGE</span><h2>Jacopo Vidéo</h2><p>Montez une séquence sur plusieurs pistes, puis exportez-la avec les codecs du navigateur.</p></div><label class="v8-file-button">Importer des médias<input type="file" accept="video/*,audio/*,image/*" multiple data-video-files hidden></label></header><div class="v8-video-layout"><section class="v8-video-preview"><div class="v8-preview-screen" data-video-screen><span>Importez des clips pour commencer</span></div><div class="v8-preview-controls"><button data-video-play>Lire / Pause</button><span data-video-time>00:00</span><label>Volume <input type="range" min="0" max="100" value="100" data-video-volume></label></div><div class="v8-video-settings"><label>Texte / sous-titres<input type="text" data-video-title placeholder="Texte à afficher"></label><label>Vitesse<select data-video-speed><option value="0.5">0,5×</option><option value="1" selected>1×</option><option value="1.5">1,5×</option><option value="2">2×</option></select></label><label>Transition<select data-video-transition><option value="none">Aucune</option><option value="fade">Fondu au noir et retour</option></select></label><label>Filtre<select data-video-filter><option value="none">Normal</option><option value="grayscale(1)">Noir et blanc</option><option value="sepia(1)">Sépia</option><option value="contrast(1.25) saturate(1.15)">Contraste</option><option value="brightness(1.15) saturate(1.1)">Lumineux</option><option value="blur(1.5px)">Flou léger</option></select></label></div></section><section class="v8-timeline"><div class="v8-timeline-head"><b>Timeline</b><div><button data-video-split>Diviser le clip sélectionné</button><button data-video-left>Déplacer ←</button><button data-video-right>Déplacer →</button><button data-video-delete>Supprimer</button></div></div><div class="v8-track" data-video-track="video"><b>Vidéo / Images</b><div data-video-lane="visual"></div></div><div class="v8-track" data-video-track="audio"><b>Audio</b><div data-video-lane="audio"></div></div><div class="v8-track" data-video-track="text"><b>Texte</b><div data-video-lane="text"><span>Texte affiché sur l’aperçu et l’export.</span></div></div></section></div><footer class="v8-editor-foot"><span class="v8-video-status" data-video-status>Prêt · aucun média importé.</span><span class="v8-spacer"></span><button class="primary-button" data-video-export>Exporter la séquence</button></footer><p class="v8-hint">Limite V16.0 : l’export compose les pistes visuelles en WebM ou MP4 lorsque MediaRecorder le permet. La piste audio séparée est éditable dans la timeline mais n’est pas mixée dans l’export de cette version ; le montage avancé (multi-effets simultanés, transitions complexes, accélération matérielle) n’est pas un remplacement de logiciel vidéo natif.</p></div>`;
 const media=[],objectUrls=[],screen=target.querySelector('[data-video-screen]'),visualLane=target.querySelector('[data-video-lane=visual]'),audioLane=target.querySelector('[data-video-lane=audio]'),status=target.querySelector('[data-video-status]');let selected=-1,previewMedia=null,playTimer=null;
 const fmt=t=>{t=Math.max(0,Number(t)||0);return `${String(Math.floor(t/60)).padStart(2,'0')}:${String(Math.floor(t%60)).padStart(2,'0')}`;};
 const render=()=>{visualLane.innerHTML='';audioLane.innerHTML='';media.forEach((m,i)=>{const b=document.createElement('button');b.className='v8-clip '+(i===selected?'selected':'');b.innerHTML=`<b>${escapeHtml(m.name)}</b><small>${fmt(m.start)}–${fmt(m.end)}</small>`;b.onclick=()=>select(i);(m.type==='audio'?audioLane:visualLane).append(b);});status.textContent=`${media.length} média(s) · ${media.filter(m=>m.type!=='audio').length} clip(s) visuel(s).`;
 };
 const select=async i=>{selected=i;const m=media[i];render();if(!m){screen.innerHTML='<span>Aucun clip sélectionné</span>';return;}if(previewMedia){previewMedia.pause?.();}screen.innerHTML='';if(m.type==='image'){const img=document.createElement('img');img.src=m.url;screen.append(img);previewMedia=img;}else if(m.type==='video'){const v=document.createElement('video');v.src=m.url;v.controls=true;v.playsInline=true;v.preload='metadata';v.style.maxWidth='100%';v.style.maxHeight='100%';v.currentTime=m.start||0;v.playbackRate=Number(target.querySelector('[data-video-speed]').value);v.volume=Number(target.querySelector('[data-video-volume]').value)/100;v.style.filter=target.querySelector('[data-video-filter]').value;screen.append(v);previewMedia=v;v.addEventListener('timeupdate',()=>target.querySelector('[data-video-time]').textContent=fmt(v.currentTime));}else{const a=document.createElement('audio');a.src=m.url;a.controls=true;a.volume=Number(target.querySelector('[data-video-volume]').value)/100;screen.append(a);previewMedia=a;}const title=target.querySelector('[data-video-title]').value;if(title){const over=document.createElement('span');over.className='v8-video-title-overlay';over.textContent=title;screen.append(over);}};
 target.querySelector('[data-video-files]').onchange=e=>{for(const f of e.target.files||[]){const type=f.type.startsWith('video/')?'video':f.type.startsWith('audio/')?'audio':f.type.startsWith('image/')?'image':null;if(!type)continue;const url=URL.createObjectURL(f);objectUrls.push(url);media.push({name:f.name,type,url,start:0,end:type==='image'?4:0,file:f});}media.forEach(m=>{if(m.end===0&&m.type==='video'){const v=document.createElement('video');v.preload='metadata';v.src=m.url;v.onloadedmetadata=()=>{m.end=Number.isFinite(v.duration)?v.duration:0;render();};}});selected=media.length?0:-1;render();if(selected>=0)select(selected);};
 if(extra.itemId){const item=(state.items||[]).find(x=>x.id===extra.itemId&&!x.deleted);if(item&&['video','audio','image'].includes(fileKind(item))){v6GetItemBlob(item).then(blob=>{const file=new File([blob],item.name,{type:blob.type||item.mime||'application/octet-stream'}),type=file.type.startsWith('video/')?'video':file.type.startsWith('audio/')?'audio':file.type.startsWith('image/')?'image':null;if(!type)throw new Error('Format non pris en charge par la timeline.');const url=URL.createObjectURL(file);objectUrls.push(url);const clip={name:file.name,type,url,start:0,end:type==='image'?4:0,file};media.push(clip);if(type==='video'){const probe=document.createElement('video');probe.preload='metadata';probe.src=url;probe.onloadedmetadata=()=>{clip.end=Number.isFinite(probe.duration)?probe.duration:0;render();};}selected=media.length-1;render();select(selected);}).catch(e=>notify('Jacopo Vidéo',e.message||'Impossible de charger ce média depuis Drive.','error'));}}
 target.querySelector('[data-video-play]').onclick=()=>{if(!previewMedia)return;if(previewMedia.paused){previewMedia.play?.().catch(()=>{});}else previewMedia.pause?.();};
 target.querySelector('[data-video-volume]').oninput=e=>{if(previewMedia&&'volume'in previewMedia)previewMedia.volume=Number(e.target.value)/100;};
 target.querySelector('[data-video-speed]').onchange=e=>{if(previewMedia&&'playbackRate'in previewMedia)previewMedia.playbackRate=Number(e.target.value);};
 target.querySelector('[data-video-filter]').onchange=e=>{if(previewMedia?.tagName==='VIDEO')previewMedia.style.filter=e.target.value;};
 target.querySelector('[data-video-title]').oninput=()=>{const old=screen.querySelector('.v8-video-title-overlay');if(old)old.remove();if(target.querySelector('[data-video-title]').value){const t=document.createElement('span');t.className='v8-video-title-overlay';t.textContent=target.querySelector('[data-video-title]').value;screen.append(t);}};
 target.querySelector('[data-video-left]').onclick=()=>{if(selected<=0)return;[media[selected-1],media[selected]]=[media[selected],media[selected-1]];selected--;render();};target.querySelector('[data-video-right]').onclick=()=>{if(selected<0||selected>=media.length-1)return;[media[selected+1],media[selected]]=[media[selected],media[selected+1]];selected++;render();};target.querySelector('[data-video-delete]').onclick=()=>{if(selected<0)return;media.splice(selected,1);selected=Math.min(selected,media.length-1);render();select(selected);};
 target.querySelector('[data-video-split]').onclick=()=>{const m=media[selected];if(!m||m.type==='audio')return notify('Timeline','Sélectionnez un clip vidéo ou image.');const mid=m.type==='video'&&previewMedia?.tagName==='VIDEO'&&previewMedia.currentTime>m.start&&previewMedia.currentTime<m.end?previewMedia.currentTime:(m.start+m.end)/2;if(mid<=m.start||mid>=m.end)return notify('Diviser','La durée du clip doit être connue.');const second={...m,start:mid};m.end=mid;media.splice(selected+1,0,second);render();notify('Timeline','Clip divisé en deux segments.');};
 target.querySelector('[data-video-export]').onclick=async()=>{
  const visuals=media.filter(m=>m.type!=='audio'&&m.end>m.start);if(!visuals.length)return notify('Export vidéo','Ajoutez au moins un clip visuel dont la durée est connue.');
  if(!window.MediaRecorder||!HTMLCanvasElement.prototype.captureStream)return notify('Export non disponible','Ce navigateur ne prend pas en charge MediaRecorder et captureStream. Votre timeline reste modifiable.');
  const canvas=document.createElement('canvas');canvas.width=1280;canvas.height=720;const ctx=canvas.getContext('2d'),stream=canvas.captureStream(30);let mime='';for(const type of ['video/mp4;codecs=h264','video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm']){if(MediaRecorder.isTypeSupported(type)){mime=type;break;}}if(!mime)return notify('Export non disponible','Aucun format vidéo compatible (MP4/WebM) n’est annoncé par ce navigateur.');
  const chunks=[];let recorder;try{recorder=new MediaRecorder(stream,{mimeType:mime});}catch(e){return notify('Export impossible',e.message,'error');}recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};const stopped=new Promise(resolve=>recorder.onstop=resolve);recorder.start(250);const title=target.querySelector('[data-video-title]').value,filter=target.querySelector('[data-video-filter]').value,speed=Number(target.querySelector('[data-video-speed]').value)||1,transition=target.querySelector('[data-video-transition]').value;
  try{for(const clip of visuals){let source;if(clip.type==='image'){source=new Image();source.src=clip.url;await source.decode();}else{source=document.createElement('video');source.src=clip.url;source.muted=true;source.playsInline=true;await new Promise((res,rej)=>{source.onloadedmetadata=res;source.onerror=()=>rej(new Error('Un clip vidéo ne peut pas être décodé.'));});if(Math.abs(source.currentTime-clip.start)>.04){await new Promise((res,rej)=>{let timer;const done=()=>{clearTimeout(timer);res();};source.addEventListener('seeked',done,{once:true});timer=setTimeout(()=>{source.removeEventListener('seeked',done);rej(new Error('Le déplacement dans le clip vidéo a expiré.'));},5000);source.currentTime=clip.start;});}source.playbackRate=speed;await source.play();}
   const duration=clip.type==='image'?Math.max(1,clip.end-clip.start):Math.max(.5,Math.min(clip.end,source.duration)-clip.start)/speed;const start=performance.now();await new Promise(resolve=>{const frame=now=>{const t=(now-start)/1000;if(t>=duration){resolve();return;}const fade=transition==='none'?1:Math.max(0,Math.min(1,t/.35,(duration-t)/.35));ctx.save();ctx.globalAlpha=1;ctx.fillStyle='#101522';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.globalAlpha=fade;ctx.filter=filter;const sw=source.videoWidth||source.naturalWidth||1280,sh=source.videoHeight||source.naturalHeight||720,scale=Math.min(canvas.width/sw,canvas.height/sh),w=sw*scale,h=sh*scale;ctx.drawImage(source,(canvas.width-w)/2,(canvas.height-h)/2,w,h);ctx.filter='none';if(title){ctx.fillStyle='rgba(0,0,0,.48)';ctx.fillRect(40,canvas.height-112,canvas.width-80,68);ctx.font='bold 34px system-ui';ctx.textAlign='center';ctx.fillStyle='#fff';ctx.fillText(title,canvas.width/2,canvas.height-67,canvas.width-120);}ctx.restore();requestAnimationFrame(frame);};requestAnimationFrame(frame);});source.pause?.();}
   recorder.stop();await stopped;stream.getTracks().forEach(t=>t.stop());const blob=new Blob(chunks,{type:mime.split(';')[0]});const extension=mime.includes('mp4')?'mp4':'webm';v6Download(blob,`Jacopo-Video.${extension}`);notify('Export terminé',`Séquence exportée en ${extension.toUpperCase()} sans piste audio mixée.`,'success');
  }catch(e){try{if(recorder.state!=='inactive')recorder.stop();}catch{}stream.getTracks().forEach(t=>t.stop());notify('Export interrompu',e.message||'Le navigateur ne peut pas décoder un des clips.','error');}
 };
 target.__v8Dispose=()=>{if(previewMedia?.pause)previewMedia.pause();objectUrls.forEach(URL.revokeObjectURL);};
}

// Traducteur : MyMemory impose une langue source explicite et une requête courte.
const V8_LANGUAGES=[['fr','Français'],['en','Anglais'],['es','Espagnol'],['de','Allemand'],['it','Italien'],['pt','Portugais'],['nl','Néerlandais'],['pl','Polonais'],['ru','Russe'],['zh-CN','Chinois'],['ja','Japonais'],['ar','Arabe']];
function v8Utf8Chunks(text,max=470){const words=String(text).trim().split(/\s+/u).filter(Boolean),chunks=[];let current='';for(const word of words){if(new TextEncoder().encode(word).length>max){if(current){chunks.push(current);current='';}let segment='';for(const ch of word){if(new TextEncoder().encode(segment+ch).length>max){if(segment)chunks.push(segment);segment=ch;}else segment+=ch;}current=segment;continue;}const candidate=current?current+' '+word:word;if(new TextEncoder().encode(candidate).length<=max)current=candidate;else{if(current)chunks.push(current);current=word;}}if(current)chunks.push(current);return chunks;}
async function v8TranslateText(text,from,to){const chunks=v8Utf8Chunks(text);if(!chunks.length)throw new Error('Saisissez un texte à traduire.');const result=[];for(let i=0;i<chunks.length;i++){const url=new URL('https://api.mymemory.translated.net/get');url.searchParams.set('q',chunks[i]);url.searchParams.set('langpair',`${from}|${to}`);url.searchParams.set('mt','1');const response=await fetch(url,{headers:{Accept:'application/json'}});if(!response.ok)throw new Error(`Le service de traduction a répondu HTTP ${response.status}.`);const data=await response.json();if(data.responseStatus!==200||!data.responseData?.translatedText||data.responseData.translatedText==='PLEASE SELECT TWO DISTINCT LANGUAGES')throw new Error(data.responseDetails||'Aucune traduction fiable retournée par MyMemory.');result.push(data.responseData.translatedText);if(i<chunks.length-1)await new Promise(r=>setTimeout(r,350));}return result.join(' ');}
function v8TranslatorRender(target){
 target.innerHTML=`<div class="v8-translator"><header class="v8-editor-head"><div><span class="v8-kicker">UTILITAIRES · LANGUES</span><h2>Traducteur</h2><p>Traduction en ligne via MyMemory. Le texte saisi est transmis à ce service externe.</p></div></header><div class="v8-language-pair"><label>De<select data-translate-from>${V8_LANGUAGES.map(([v,l])=>`<option value="${v}" ${v==='fr'?'selected':''}>${l}</option>`).join('')}</select></label><button data-translate-swap aria-label="Inverser les langues">⇄</button><label>Vers<select data-translate-to>${V8_LANGUAGES.map(([v,l])=>`<option value="${v}" ${v==='en'?'selected':''}>${l}</option>`).join('')}</select></label></div><div class="v8-translation-grid"><label>Texte source<textarea data-translate-input rows="9" placeholder="Écrivez ou collez votre texte…"></textarea><small data-translate-count>0 / 500 octets par segment</small></label><label>Traduction<textarea data-translate-output rows="9" readonly placeholder="La traduction apparaîtra ici."></textarea><small data-translate-status>En attente</small></label></div><div class="v8-actions"><button class="primary-button" data-translate-run>Traduire</button><button class="tool-button" data-translate-copy>Copier la traduction</button><button class="tool-button" data-translate-speak>Écouter</button></div><section class="v8-translation-history"><b>Historique récent</b><div data-translate-history></div></section><p class="v8-hint">Détection automatique de la langue non proposée par cet endpoint : choisissez la langue source. La qualité et le quota dépendent du service tiers ; aucune traduction de secours n’est inventée.</p></div>`;
 const input=target.querySelector('[data-translate-input]'),output=target.querySelector('[data-translate-output]'),status=target.querySelector('[data-translate-status]'),count=target.querySelector('[data-translate-count]'),history=target.querySelector('[data-translate-history]');
 const drawHistory=()=>{const list=state.prefs.v8TranslationHistory||[];history.innerHTML=list.slice(0,8).map((x,i)=>`<button type="button" data-history-index="${i}"><b>${escapeHtml(x.from)} → ${escapeHtml(x.to)}</b><span>${escapeHtml(x.source.slice(0,70))}</span></button>`).join('')||'<span>Aucune traduction récente.</span>';history.querySelectorAll('[data-history-index]').forEach(b=>b.onclick=()=>{const x=list[Number(b.dataset.historyIndex)];input.value=x.source;output.value=x.result;target.querySelector('[data-translate-from]').value=x.from;target.querySelector('[data-translate-to]').value=x.to;});};
 input.oninput=()=>count.textContent=`${new TextEncoder().encode(input.value).length} octet(s) · 470 maximum par segment`;
 target.querySelector('[data-translate-swap]').onclick=()=>{const a=target.querySelector('[data-translate-from]'),b=target.querySelector('[data-translate-to]');[a.value,b.value]=[b.value,a.value];};
 target.querySelector('[data-translate-run]').onclick=async()=>{const text=input.value.trim(),from=target.querySelector('[data-translate-from]').value,to=target.querySelector('[data-translate-to]').value;if(!text)return; if(from===to){status.textContent='Choisissez deux langues différentes.';return;}const btn=target.querySelector('[data-translate-run]');btn.disabled=true;btn.textContent='Traduction…';status.textContent='Connexion à MyMemory…';output.value='';try{const translated=await v8TranslateText(text,from,to);output.value=translated;status.textContent='Traduction reçue de MyMemory.';const list=[...(state.prefs.v8TranslationHistory||[])];list.unshift({source:text,result:translated,from,to,at:Date.now()});await savePrefs({v8TranslationHistory:list.slice(0,30)});drawHistory();}catch(e){status.textContent=e.message||'Service de traduction indisponible.';}finally{btn.disabled=false;btn.textContent='Traduire';}};
 target.querySelector('[data-translate-copy]').onclick=async()=>{if(!output.value)return;try{await navigator.clipboard.writeText(output.value);notify('Traducteur','Traduction copiée.','success');}catch{output.focus();output.select();notify('Presse-papiers','Copiez le texte sélectionné avec Ctrl/⌘ + C.');}};
 target.querySelector('[data-translate-speak]').onclick=()=>{if(!('speechSynthesis'in window))return notify('Synthèse vocale','Cette API n’est pas disponible dans votre navigateur.');if(!output.value)return;const u=new SpeechSynthesisUtterance(output.value);u.lang=target.querySelector('[data-translate-to]').value;speechSynthesis.cancel();speechSynthesis.speak(u);};drawHistory();
}

// Routing des nouvelles applications, installation et mise à jour par utilisateur.
const v8RenderAppBase=renderApp;
renderApp=function(app,extra={}){if(V8_NEW_APPS.includes(app)){const target=$('content-'+app);if(target){if(app==='studio-photo')v8PhotoRender(target,extra);else if(app==='jacopo-draw')v8DrawRender(target);else if(app==='jacopo-video')v8VideoRender(target,extra);else v8TranslatorRender(target);const win=state.windows.get(app);if(win)win.refresh=(next={})=>renderApp(app,next);return;}}return v8RenderAppBase(app,extra);};
const v8OpenAppBase=openApp;
openApp=function(app,extra={}){if(V8_NEW_APPS.includes(app)&&!v6IsInstalled(app)){openApp('shop',{detail:app});notify('Application non installée',`Installez ${v6AppLabel(app)} depuis le Shop.`);return;}const result=v8OpenAppBase(app,extra);const win=state.windows.get(app);if(win){const controls=win.el.querySelector('.traffic');if(controls){controls.setAttribute('aria-label','Contrôles de fenêtre');controls.querySelector('.close')?.setAttribute('aria-label','Fermer la fenêtre');controls.querySelector('.min')?.setAttribute('aria-label','Réduire la fenêtre');controls.querySelector('.max')?.setAttribute('aria-label','Plein écran');}if(V8_NEW_APPS.includes(app)){const title=win.el.querySelector('.window-title');if(title)title.innerHTML=`<span class="window-app-mark">${v6Icon(app)}</span>${escapeHtml(v6AppLabel(app))}`;}}return result;};
// Tous les nouveaux identifiants sont ajoutés au catalogue après le Pack vedette.
for(const id of V8_NEW_APPS){if(!V6_CATALOG.some(x=>x.id===id))V6_CATALOG.push({id,...V6_APP_INFO[id],subtitle:V8_APP_DATA[id].category,featured:false});}
const v8ShopBase=v6RenderShop;
v6RenderShop=function(target,extra={}){v8ShopBase(target,extra);const categoryHost=target.querySelector('.v6-categories');if(categoryHost){categoryHost.innerHTML=['Tout','Productivité','Création','Utilitaires'].map(c=>`<button class="${(state.v6ShopCategory||'Tout')===c?'active':''}" data-category="${c}">${c}</button>`).join('');categoryHost.querySelectorAll('[data-category]').forEach(b=>b.onclick=()=>{state.v6ShopCategory=b.dataset.category;v6RenderShop(target,extra);});}target.querySelectorAll('.v6-store-card').forEach(card=>{const title=card.querySelector('h3')?.textContent?.trim(),entry=V6_CATALOG.find(x=>x.name===title);if(!entry||!V8_NEW_APPS.includes(entry.id))return;const detail=card.querySelector('p');if(detail){const note=document.createElement('small');note.className='v8-shop-permissions';note.textContent=`Permissions : ${entry.permissions}`;detail.after(note);}});};

// Icônes et applications installées : synchronisation conservée via users/{uid}.
const v8UpdateAppsBase=v6UpdateAppsInUI;
v6UpdateAppsInUI=function(){v8UpdateAppsBase();v8InstallDesktopAndDockApps();};
function v8InstallDesktopAndDockApps(){
 const ids=V8_NEW_APPS.filter(v6IsInstalled);for(const id of ids){
  const dock=$('dock');if(dock&&!dock.querySelector(`[data-app="${id}"]`)){const b=document.createElement('button');b.className='dock-app';b.dataset.app=id;b.title=v6AppLabel(id);b.innerHTML=`<span class="app-glyph">${v6Icon(id)}</span>`;b.onclick=()=>{const w=state.windows.get(id);if(w&&w.el.style.display!=='none')minimizeWindow(id);else if(w)restoreWindowFromDock(id);else openApp(id);};dock.insertBefore(b,$('dock-minimized'));}
  const desk=$('desktop-icons');if(desk&&!desk.querySelector(`[data-app="${id}"]`)){const b=document.createElement('button');b.className='desktop-icon v8-app-desktop-icon';b.dataset.app=id;b.innerHTML=`<span class="app-glyph">${v6Icon(id)}</span><span>${escapeHtml(v6AppLabel(id))}</span>`;b.style.position='relative';b.style.display='inline-flex';b.onclick=()=>openApp(id);desk.append(b);}
 }
 for(const id of V8_NEW_APPS){if(!v6IsInstalled(id)){document.querySelectorAll(`[data-app="${id}"]`).forEach(b=>{if(b.closest('#dock')||b.closest('#desktop-icons'))b.remove();});}}
 v6ApplyAllAppLogos();
}
const v8LaunchpadBase=renderLaunchpadV6;
renderLaunchpadV6=function(q=''){v8LaunchpadBase(q);const grid=$('launchpad-grid');if(!grid)return;for(const id of V8_NEW_APPS.filter(v6IsInstalled)){if(q&&!v6AppLabel(id).toLocaleLowerCase().includes(q.toLocaleLowerCase()))continue;if(grid.querySelector(`[data-launch="${id}"]`))continue;const b=document.createElement('button');b.className='launch-app v6-launch-app';b.dataset.launch=id;b.innerHTML=`<span class="launch-icon">${v6Icon(id)}</span><span>${escapeHtml(v6AppLabel(id))}</span>`;b.onclick=()=>{openApp(id);$('launchpad').classList.add('hidden');};grid.append(b);}for(const b of [...grid.querySelectorAll('[data-launch]')])if(V8_NEW_APPS.includes(b.dataset.launch)&&!v6IsInstalled(b.dataset.launch))b.remove();};
// V7 Shop updater is retained, but all V8 app versions use the current V8 marker.

// Finder: keep V7 tabs, favorites, tags and Quick Look while improving hierarchy and toolbar.
const v8ExplorerBase=renderExplorer;
renderExplorer=function(target,opts={}){const r=v8ExplorerBase(target,opts);target.classList.add('v8-finder');target.querySelector('.explorer-toolbar')?.classList.add('v8-finder-toolbar');const sidebar=target.querySelector('.finder-sidebar');if(sidebar){sidebar.classList.add('v8-finder-sidebar');const labels=[...sidebar.querySelectorAll('button')];labels.forEach((b,i)=>{b.dataset.v8Place=b.dataset.place||'';});}return r;};

// Barre de menus contrastée dans les deux thèmes ; symboles toujours lisibles.
function v8ApplyMenuContrast(){const bar=$('menubar');if(!bar)return;bar.classList.add('v8-menubar');const notifications=$('notifications-open');if(notifications){notifications.onclick=()=>openApp('notifications');notifications.setAttribute('aria-label','Ouvrir le centre de notifications');notifications.title='Notifications';}bar.querySelectorAll('button').forEach(b=>{if(!b.getAttribute('aria-label')&&!b.textContent.trim())b.setAttribute('aria-label',b.title||'Commande');});}

// Réfraction Chromium et carte de déplacement SDF arrondie, préparée une seule fois.
function buildLiquidLens(){
 const map=$('lensMap');if(!map)return;
 const surfaces=document.querySelectorAll('.gg-glass,.glass,.dock,.menubar,.menubar-menu,.context-menu,.control-panel,.search-panel,.system-overlay,.v8-pill');
 surfaces.forEach(el=>el.classList.add('v8-refractive-surface'));
 const ua=navigator.userAgent||'';
 const chromium=/Chrome\/|Chromium\/|Edg\//.test(ua)&&!/OPR\//.test(ua);
 const supported=chromium&&!!(window.CSS?.supports?.('backdrop-filter','url(#lens)')||window.CSS?.supports?.('-webkit-backdrop-filter','url(#lens)'));
 document.documentElement.classList.toggle('gg-no-lens',!supported);
 if(matchMedia('(prefers-reduced-transparency: reduce)').matches||state.prefs?.reduceTransparency||Number(state.prefs?.glassIntensity??48)===0){document.documentElement.classList.add('v8-glass-reduced');return;}
 document.documentElement.classList.remove('v8-glass-reduced');
 const size=320,canvas=document.createElement('canvas');canvas.width=size;canvas.height=size;const ctx=canvas.getContext('2d',{willReadFrequently:true}),img=ctx.createImageData(size,size),d=img.data;
 const half=size/2,rx=half-26,ry=half-26,radius=46;
 const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const px=Math.abs(x-half),py=Math.abs(y-half),qx=px-(rx-radius),qy=py-(ry-radius),outside=Math.hypot(Math.max(qx,0),Math.max(qy,0)),inside=Math.min(Math.max(qx,qy),0),sd=outside+inside-radius;
  let nx=0,ny=0;if(qx>qy){nx=Math.sign(x-half);ny=0;}else if(qy>qx){nx=0;ny=Math.sign(y-half);}else{const n=Math.hypot(qx,qy)||1;nx=Math.sign(x-half)*qx/n;ny=Math.sign(y-half)*qy/n;}
  const edge=Math.abs(sd),fall=Math.pow(1-smooth(0,31,edge),6),bend=fall*72,i=(y*size+x)*4;
  d[i]=Math.max(0,Math.min(255,128+nx*bend));d[i+1]=Math.max(0,Math.min(255,128+ny*bend));d[i+2]=128;d[i+3]=255;
 }
 ctx.putImageData(img,0,0);const url=canvas.toDataURL('image/png');map.setAttribute('href',url);map.setAttributeNS('http://www.w3.org/1999/xlink','xlink:href',url);
 const f=document.querySelector('#lens');f?.setAttribute('x','-14%');f?.setAttribute('y','-14%');f?.setAttribute('width','128%');f?.setAttribute('height','128%');const scale=-Math.round(70+(Number(state.prefs.glassIntensity??48)*1.5));f?.querySelector('feDisplacementMap')?.setAttribute('scale',String(scale));
}
function v8ApplyGlassIntensity(){const n=Math.max(0,Math.min(100,Number(state.prefs.glassIntensity??48)));document.documentElement.style.setProperty('--v8-glass-strength',String(n/100));document.documentElement.style.setProperty('--v8-glass-blur',`${Math.round(12+n*.18)}px`);if(typeof buildLiquidLens==='function')buildLiquidLens();}

// Effet Dock en cosinus, calculé sur requestAnimationFrame.
function v8DockPhysics(){const dock=$('dock');if(!dock||dock.dataset.v8Physics)return;dock.dataset.v8Physics='1';let raf=0,x=null;const reset=()=>dock.querySelectorAll('.dock-app,.dock-system').forEach(b=>b.style.setProperty('--dock-scale','1'));dock.addEventListener('pointermove',e=>{x=e.clientX;if(raf)return;raf=requestAnimationFrame(()=>{raf=0;if(state.prefs.reducedMotion||matchMedia('(prefers-reduced-motion: reduce)').matches){reset();return;}const radius=128,amp=(Number(state.prefs.dockMagnification??38)/100)*.62;dock.querySelectorAll('.dock-app,.dock-system').forEach(b=>{const r=b.getBoundingClientRect(),dist=Math.abs(x-(r.left+r.width/2))/radius,t=Math.max(0,Math.min(1,dist)),fall=(1+Math.cos(Math.PI*t))/2;b.style.setProperty('--dock-scale',String(1+amp*fall));});});},{passive:true});dock.addEventListener('pointerleave',reset);}

// Fenêtres : symboles nets, agrandissement coordonné, boutons clavier accessibles.
function v8PolishTraffic(){document.querySelectorAll('.os-window .traffic').forEach(group=>{group.querySelectorAll('button').forEach((b,i)=>{const label=['Fermer la fenêtre','Réduire la fenêtre','Plein écran'][i];b.setAttribute('aria-label',label);b.title=label;b.querySelector('span')?.setAttribute('aria-hidden','true');});});}
const v8OpenWindowsBase=refreshOpenWindows;
refreshOpenWindows=function(){const r=v8OpenWindowsBase();v8PolishTraffic();return r;};
const v8CloseBase=closeWindow;
closeWindow=function(app){const win=state.windows.get(app);win?.el.querySelector('.window-content')?.__v8Dispose?.();return v8CloseBase(app);};

// Intégration du traducteur à Spotlight : le nom d’application est trouvable après installation.
const v8SpotlightExtrasBase=v7SpotlightExtras;
v7SpotlightExtras=function(query){const out=v8SpotlightExtrasBase(query);const q=query.trim();if(/^traduire\s+/i.test(q)){const text=q.replace(/^traduire\s+/i,'');out.push({group:'Traducteur',label:`Traduire « ${text.slice(0,80)} »`,sub:'Ouvrir Traducteur avec le texte source',action:()=>{if(!v6IsInstalled('translator')){openApp('shop',{detail:'translator'});return;}openApp('translator');setTimeout(()=>{const input=document.querySelector('#content-translator [data-translate-input]');if(input)input.value=text;},200);}});}return out;};

// Démarrage / session : l’option de verrouillage automatique respecte la configuration V8.
const v8RestoreSessionBase=v7RestoreSessionAfterData;
v7RestoreSessionAfterData=function(){v8RestoreSessionBase();state.prefs.dockPosition='bottom';v8InstallDesktopAndDockApps();v8ApplyMenuContrast();v8DockPhysics();v8PolishTraffic();};
const v8InitializeWorkspaceBase=initializeWorkspace;
initializeWorkspace=async function(){const r=await v8InitializeWorkspaceBase();try{state.prefs.dockPosition='bottom';v8InstallDesktopAndDockApps();v8ApplyMenuContrast();v8DockPhysics();v8ApplyGlassIntensity();}catch(e){console.warn('Initialisation V8 partielle',e);}return r;};
// Re-appliquer le contraste et l’effet lorsque des menus/panneaux sont reconstruits.
const v8SetupChromeTimer=setInterval(()=>{if(!$('desktop-shell')||$('desktop-shell').classList.contains('hidden'))return;v8ApplyMenuContrast();v8PolishTraffic();},1200);setTimeout(()=>clearInterval(v8SetupChromeTimer),30000);
// Le verrouillage est un état local d’interface ; la session Firebase reste inchangée.
state.v8SettingsSection='account';


/* Jacopo OS Portal V9 — fiabilité, navigation et interactions */
const JACOPO_V9_VERSION='9.0.0';
const V9_WIDGETS=[
 {id:'clock',name:'Horloge',size:'small',description:'Heure et date locales.'},
 {id:'calendar',name:'Calendrier',size:'medium',description:'Événements de votre espace.'},
 {id:'reminders',name:'Rappels',size:'medium',description:'Rappels non terminés.'},
 {id:'storage',name:'Stockage',size:'medium',description:'État de Firestore et quota Drive.'},
 {id:'weather',name:'Météo',size:'medium',description:'Météo locale sur demande de géolocalisation.'},
 {id:'music',name:'Musique',size:'small',description:'Accès rapide au lecteur.'},
 {id:'recent',name:'Fichiers récents',size:'medium',description:'Derniers fichiers modifiés.'},
 {id:'photos',name:'Photos',size:'medium',description:'Accès à votre photothèque.'},
 {id:'battery',name:'Batterie',size:'small',description:'Niveau uniquement si l’API du navigateur est disponible.'}
];
const V9_SEARCH_ENGINES={google:q=>`https://www.google.com/search?q=${encodeURIComponent(q)}`,duckduckgo:q=>`https://duckduckgo.com/?q=${encodeURIComponent(q)}`,bing:q=>`https://www.bing.com/search?q=${encodeURIComponent(q)}`,ecosia:q=>`https://www.ecosia.org/search?q=${encodeURIComponent(q)}`};
const V9_DEFAULT_DOCK=['explorer','notes','photos','music','browser','settings','shop'];
const v9RandomId=()=>globalThis.crypto?.randomUUID?.()||`v9-${Date.now()}-${Math.random().toString(36).slice(2,9)}`;
const v9Escape=(s='')=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function v9SettingSearchUrl(q){const engine=state.prefs.browserSearchEngine||'google';return (V9_SEARCH_ENGINES[engine]||V9_SEARCH_ENGINES.google)(q);}
function v9ResolveAddress(raw){const value=String(raw||'').trim();if(!value)return '';if(/^https?:\/\//i.test(value))return value;if(/^[\w.-]+\.[a-z]{2,}(\/.*)?$/i.test(value)&&!/\s/.test(value))return `https://${value}`;return v9SettingSearchUrl(value);}

/* Mot de passe V8 : un seul flux de validation, aucune double propagation clavier. */
const V9_PBKDF2_ITERATIONS=600000;
let v9UnlockPending=false;
function v9Base64Bytes(value){const raw=atob(value);return Uint8Array.from(raw,c=>c.charCodeAt(0));}
function v9BytesBase64(bytes){let raw='';for(const b of bytes)raw+=String.fromCharCode(b);return btoa(raw);}
async function v9DerivePassword(password,salt,iterations=V9_PBKDF2_ITERATIONS){
 if(!globalThis.crypto?.subtle)throw new Error('Web Crypto indisponible : utilisez Jacopo OS en HTTPS.');
 const count=Number(iterations);if(!Number.isInteger(count)||count<100000||count>1000000)throw new Error('Le vérificateur de mot de passe possède un paramètre invalide.');
 const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveBits']);
 return new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',salt,iterations:count,hash:'SHA-256'},key,256));
}
async function v9MakePasswordRecord(password){const salt=crypto.getRandomValues(new Uint8Array(16));const hash=await v9DerivePassword(password,salt);return {algorithm:'PBKDF2-SHA-256',iterations:V9_PBKDF2_ITERATIONS,salt:v9BytesBase64(salt),hash:v9BytesBase64(hash),updatedAt:Date.now(),version:2};}
function v9PasswordRecordStatus(record){
 if(!record)return 'none';
 try{const salt=v9Base64Bytes(record.salt),hash=v9Base64Bytes(record.hash),iterations=Number(record.iterations||V9_PBKDF2_ITERATIONS);if(salt.length!==16||hash.length!==32||!Number.isInteger(iterations)||iterations<100000||iterations>1000000)return 'corrupt';if(record.algorithm&&record.algorithm!=='PBKDF2-SHA-256')return 'corrupt';return 'valid';}catch{return 'corrupt';}
}
async function v9VerifyPassword(password,record){
 if(v9PasswordRecordStatus(record)!=='valid')throw new Error('Le vérificateur enregistré est incomplet ou corrompu. Utilisez la récupération par Google.');
 const actual=await v9DerivePassword(password,v9Base64Bytes(record.salt),Number(record.iterations||V9_PBKDF2_ITERATIONS)),expected=v9Base64Bytes(record.hash);let diff=0;for(let i=0;i<actual.length;i++)diff|=actual[i]^expected[i];return diff===0;
}
async function v9SavePasswordRecord(record){
 if(!state.user||!state.fb||!state.db)throw new Error('Connectez-vous à Google pour synchroniser ce réglage.');
 const patch={v8LockPassword:record,v7LockOnStart:record?!!state.prefs.v7LockOnStart:false};
 await state.fb.setDoc(state.fb.doc(state.db,'users',state.user.uid,'settings','preferences'),patch,{merge:true});
 state.prefs={...state.prefs,...patch};
}
function v9LockScreenMarkup(){
 return `<div class="v7-lock-backdrop"></div><div class="v7-lock-content v9-lock-content"><div class="v7-lock-top"><span class="v7-lock-brand"><img src="../assets/icons/jacopo-mark.svg" alt=""><b>Jacopo OS</b></span><span>Votre espace personnel</span></div><div class="v7-lock-center"><img id="v7-lock-avatar" alt=""><div class="v7-lock-time" id="v7-lock-time">--:--</div><div class="v7-lock-date" id="v7-lock-date"></div><div class="v7-lock-widgets" id="v7-lock-widgets"></div><form id="v9-unlock-form" class="v9-unlock-form"><label for="v9-lock-password">Mot de passe Jacopo OS</label><input id="v9-lock-password" type="password" autocomplete="current-password" placeholder="Saisissez votre mot de passe" spellcheck="false"><small id="v9-lock-error" aria-live="polite"></small><button class="primary-button v7-unlock" id="v9-unlock-button" type="submit">Déverrouiller le bureau <span aria-hidden="true">↗</span></button></form><button class="v9-recovery-button" id="v9-google-recovery" type="button">Récupérer l’accès avec Google</button><small>Protection visuelle locale uniquement : ce verrou ne protège pas les données déjà chargées ni votre compte Google.</small></div><div class="v7-lock-bottom"><span id="v7-lock-user">Session personnelle</span><button type="button" id="v7-lock-logout">Se déconnecter</button></div></div>`;
}
function v9BuildLockScreen(){
 const old=document.getElementById('v7-lock-screen');const overlay=document.createElement('section');overlay.id='v7-lock-screen';overlay.className='v7-lock-screen';overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-label','Écran de verrouillage');overlay.innerHTML=v9LockScreenMarkup();
 old?.replaceWith(overlay);if(!old)document.body.append(overlay);
 const configured=v9PasswordRecordStatus(state.prefs.v8LockPassword)!=='none';const corrupt=v9PasswordRecordStatus(state.prefs.v8LockPassword)==='corrupt';
 const form=overlay.querySelector('#v9-unlock-form'),input=overlay.querySelector('#v9-lock-password'),err=overlay.querySelector('#v9-lock-error'),btn=overlay.querySelector('#v9-unlock-button');
 form.hidden=!configured;input.required=configured;btn.disabled=false;
 if(corrupt){err.textContent='Le vérificateur V8 est illisible. Reconnectez-vous avec Google pour réinitialiser ce verrou local.';form.hidden=true;overlay.querySelector('#v9-google-recovery').classList.remove('hidden');}
 if(!configured){form.hidden=true;overlay.querySelector('#v9-google-recovery').classList.add('hidden');const resume=document.createElement('button');resume.className='primary-button v7-unlock';resume.textContent='Reprendre le bureau';resume.onclick=()=>v9Unlock();form.after(resume);}
 form.addEventListener('submit',async e=>{e.preventDefault();e.stopPropagation();await v9Unlock();});
 input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();e.stopPropagation();form.requestSubmit();}});
 overlay.querySelector('#v9-google-recovery').onclick=v9RecoverWithGoogle;
 overlay.querySelector('#v7-lock-logout').onclick=()=>logout();
 const avatar=overlay.querySelector('#v7-lock-avatar');avatar.src=state.user?.photoURL||'../assets/icons/jacopo-mark.svg';overlay.querySelector('#v7-lock-user').textContent=state.user?.displayName||state.user?.email||'Session Jacopo OS';
 const update=()=>{const d=new Date();overlay.querySelector('#v7-lock-time').textContent=d.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'});overlay.querySelector('#v7-lock-date').textContent=d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});};update();state.v9LockClock=window.setInterval(()=>{if(!overlay.isConnected){clearInterval(state.v9LockClock);return;}update();},1000);
 const n=state.items?.filter(x=>!x.deleted).length||0;overlay.querySelector('#v7-lock-widgets').innerHTML=`<div><b>${n}</b><span>éléments dans votre espace</span></div>`;
 if(state.v9LockClock)clearInterval(state.v9LockClock);requestAnimationFrame(()=>{const target=configured?input:overlay.querySelector('.v7-unlock');target?.focus();});return overlay;
}
async function v9Unlock(){
 if(!state.v7Locked||v9UnlockPending)return;const record=state.prefs.v8LockPassword,status=v9PasswordRecordStatus(record),overlay=document.getElementById('v7-lock-screen');
 if(status==='corrupt'){const error=overlay?.querySelector('#v9-lock-error');if(error)error.textContent='Vérificateur local corrompu : le mot de passe ne peut pas être validé. Utilisez la récupération par Google.';overlay?.querySelector('#v9-google-recovery')?.focus();return;}
 if(status==='valid'){
  const input=overlay?.querySelector('#v9-lock-password'),error=overlay?.querySelector('#v9-lock-error'),button=overlay?.querySelector('#v9-unlock-button'),field=overlay?.querySelector('#v9-unlock-form');
  const password=input?.value||'';if(!password){error.textContent='Saisissez votre mot de passe.';input?.focus();return;}
  v9UnlockPending=true;if(button)button.disabled=true;
  try{
   const ok=await v9VerifyPassword(password,record);
   if(!ok){error.textContent='Mot de passe incorrect. Réessayez.';field?.classList.remove('v9-shake');void field?.offsetWidth;field?.classList.add('v9-shake');input.value='';input.focus();sound('error');return;}
   error.textContent='';
   // Migration V8 opportuniste : une panne Firestore ne doit jamais re-bloquer un mot de passe déjà validé.
   if(!record.version||!record.algorithm){try{const migrated=await v9MakePasswordRecord(password);await v9SavePasswordRecord(migrated);}catch(migrationError){console.warn('Migration du vérificateur V8 différée',migrationError);notify('Verrou local','Mot de passe valide. La migration des préférences sera réessayée ultérieurement.','warning');}}
  }catch(e){if(error)error.textContent=e.message||'La vérification a échoué. Utilisez la récupération Google.';return;}
  finally{v9UnlockPending=false;if(button)button.disabled=false;}
 }
 state.v7Locked=false;document.getElementById('desktop-shell')?.classList.remove('v7-is-locked');overlay?.classList.add('v7-unlocking');setTimeout(()=>overlay?.remove(),190);sound('success');const active=activeWindow?.();if(active?.el)focusWindow(active.el);
}
async function v9RecoverWithGoogle(triggerButton=null){
 const button=triggerButton||document.getElementById('v9-google-recovery')||document.getElementById('v9-settings-recovery'),error=document.getElementById('v9-lock-error');if(button)button.disabled=true;
 try{
  if(!state.auth||!state.fb?.GoogleAuthProvider||(!state.fb?.reauthenticateWithPopup&&!state.fb?.signInWithPopup))throw new Error('La reconnexion Google n’est pas disponible. Vérifiez Firebase Auth puis réessayez.');
  const provider=new state.fb.GoogleAuthProvider();
  const currentUser=state.auth.currentUser||state.user;
  if(!currentUser)throw new Error('Aucun compte Google actif. Reconnectez-vous depuis l’écran d’accueil.');
  const result=state.fb.reauthenticateWithPopup?await state.fb.reauthenticateWithPopup(currentUser,provider):await state.fb.signInWithPopup(state.auth,provider);
  if(!result?.user||result.user.uid!==state.user?.uid)throw new Error('Le compte Google reconnecté ne correspond pas au compte de ce bureau.');
  let cloudCleared=true;
  try{await v9SavePasswordRecord(null);}catch(syncError){cloudCleared=false;state.prefs={...state.prefs,v8LockPassword:null,v7LockOnStart:false};console.warn('Verrou réinitialisé pour la session courante ; effacement Firestore à resynchroniser.',syncError);}
  state.v7Locked=false;document.getElementById('desktop-shell')?.classList.remove('v7-is-locked');document.getElementById('v7-lock-screen')?.remove();
  if(cloudCleared)notify('Verrou local réinitialisé','Google a confirmé votre compte. Définissez un nouveau mot de passe dans Réglages > Jacopo OS.','success');
  else notify('Bureau récupéré','Google a confirmé votre compte et la session est débloquée, mais Firestore n’a pas confirmé l’effacement du vérificateur. Gardez une connexion active et réessayez la récupération avant de vous déconnecter.','warning');
  const settings=state.windows.get('settings')?.el.querySelector('.window-content');if(settings)v8RenderSettings(settings);
 }catch(e){if(error)error.textContent=e.message||codeMessage(e);else notify('Récupération Google impossible',e.message||codeMessage(e),'error');}finally{if(button)button.disabled=false;}
}
function v9LockNow(){if(state.v7Locked)return;state.v7Locked=true;const overlay=v9BuildLockScreen();overlay.classList.remove('hidden');document.getElementById('desktop-shell')?.classList.add('v7-is-locked');['search-panel','control-panel','launchpad','mission-control','menubar-menu','context-menu'].forEach(id=>document.getElementById(id)?.classList.add('hidden'));document.querySelectorAll('.v6-feature-panel').forEach(x=>x.remove());}
function v9InstallPasswordFlow(){
 v7Lock=v9LockNow;v7Unlock=v9Unlock;
 // A previously stored V8 hash remains accepted; an invalid record gets a Google recovery path instead of a dead-end lock.
 if(state.prefs.v8LockPassword&&v9PasswordRecordStatus(state.prefs.v8LockPassword)==='corrupt')console.warn('V9: vérificateur local à récupérer via Google.');
}
v9InstallPasswordFlow();

/* Réglages : moteur de recherche et flux de mot de passe V9. */
const v9BrowserSetting=['browser','Navigateur','browser'];
if(Array.isArray(V8_SETTINGS)&&!V8_SETTINGS.some(x=>x[0]==='browser'))V8_SETTINGS.splice(Math.max(0,V8_SETTINGS.findIndex(x=>x[0]==='about')),0,v9BrowserSetting);
V8_SETTING_COPY.browser='Moteur de recherche utilisé par la barre d’adresse du Navigateur.';
const v9SettingsPanelBase=v8SettingsPanel;
v8SettingsPanel=function(id){if(id==='browser')return `<label class="v8-pref-row"><span>Moteur de recherche</span><select data-v9-search-engine><option value="google" ${(state.prefs.browserSearchEngine||'google')==='google'?'selected':''}>Google</option><option value="duckduckgo" ${state.prefs.browserSearchEngine==='duckduckgo'?'selected':''}>DuckDuckGo</option><option value="bing" ${state.prefs.browserSearchEngine==='bing'?'selected':''}>Bing</option><option value="ecosia" ${state.prefs.browserSearchEngine==='ecosia'?'selected':''}>Ecosia</option></select></label><p class="v8-hint">Les moteurs ouvrent leurs résultats dans l’onglet intégré lorsqu’ils l’autorisent. Certains bloquent l’affichage embarqué : utilisez alors « Ouvrir dans le navigateur ».</p>`;return v9SettingsPanelBase(id);};
const v9BindSettingsBase=v8BindSettings;
v8BindSettings=function(host,id){v9BindSettingsBase(host,id);host.querySelector('[data-v9-search-engine]')?.addEventListener('change',e=>savePrefs({browserSearchEngine:e.target.value}));};
const v9PasswordMarkupBase=v8PasswordSettingsMarkup;
v8PasswordSettingsMarkup=function(){if(v9PasswordRecordStatus(state.prefs.v8LockPassword)==='corrupt')return `<section class=\"v8-password-card\"><div><b>Vérificateur local endommagé</b><p>Le mot de passe ne peut pas être validé avec les données actuellement enregistrées.</p><small>La reconnexion Google sur le même compte permet de retirer ce verrou local et d'en définir un nouveau.</small></div><button type=\"button\" class=\"primary-button\" id=\"v9-settings-recovery\">Récupérer l'accès avec Google</button></section>`;const markup=v9PasswordMarkupBase();return markup.replace('Le verrouillage manuel demande toujours le mot de passe lorsqu’il est défini.','Les vérificateurs V8 compatibles sont migrés après une validation réussie. En cas de données corrompues, la reconnexion Google permet de récupérer l’accès.');};
const v9BindPasswordFormBase=v8BindPasswordForm;
v8BindPasswordForm=function(host){
 const recovery=host.querySelector('#v9-settings-recovery');if(recovery&&!recovery.dataset.v9Bound){recovery.dataset.v9Bound='1';recovery.addEventListener('click',()=>v9RecoverWithGoogle(recovery));}
 const form=host.querySelector('#v8-password-form'),msg=host.querySelector('#v8-password-message');if(!form||form.dataset.v9Bound)return;form.dataset.v9Bound='1';
 form.onsubmit=async e=>{e.preventDefault();const fd=new FormData(form),current=String(fd.get('current')||''),next=String(fd.get('next')||''),confirmValue=String(fd.get('confirm')||'');
  try{if(state.prefs.v8LockPassword){const ok=await v9VerifyPassword(current,state.prefs.v8LockPassword);if(!ok){msg.textContent='Le mot de passe actuel est incorrect.';return;}}
   if(next.length<8){msg.textContent='Choisissez au moins 8 caractères.';return;}if(next!==confirmValue){msg.textContent='Les deux nouveaux mots de passe ne correspondent pas.';return;}
   const record=await v9MakePasswordRecord(next);await v9SavePasswordRecord(record);msg.textContent='Mot de passe enregistré. Hash PBKDF2 salé synchronisé dans Firestore.';notify('Jacopo OS','Mot de passe de verrouillage mis à jour.','success');v8RenderSettings(host.closest('.window-content'));
  }catch(err){msg.textContent=err.message||'Enregistrement impossible.';}
 };
 host.querySelector('#v8-remove-password')?.addEventListener('click',async()=>{try{const current=form.elements.current?.value||'';if(!await v9VerifyPassword(current,state.prefs.v8LockPassword)){msg.textContent='Le mot de passe actuel est incorrect.';return;}if(!confirm('Retirer le mot de passe de verrouillage ?'))return;await v9SavePasswordRecord(null);notify('Jacopo OS','Mot de passe local retiré.','success');v8RenderSettings(host.closest('.window-content'));}catch(e){msg.textContent=e.message||'Retrait impossible.';}});
 host.querySelector('#v8-lock-now')?.addEventListener('click',v9LockNow);
};

/* Galerie de widgets : choix, tailles, déplacement et synchro Firestore. */
function v9WidgetConfig(){
 const existing=Array.isArray(state.prefs.v9Widgets)?state.prefs.v9Widgets:null;
 if(existing)return existing.filter(x=>V9_WIDGETS.some(w=>w.id===x.id)).map(x=>({id:x.id,size:['small','medium','large'].includes(x.size)?x.size:'medium',x:Number.isFinite(x.x)?x.x:null,y:Number.isFinite(x.y)?x.y:null}));
 return ['clock','calendar','reminders','storage','weather','music','recent'].map(id=>({id,size:V9_WIDGETS.find(w=>w.id===id)?.size||'medium',x:null,y:null}));
}
function v9WidgetBody(id){
 const reminders=typeof v5Items==='function'?v5Items('reminder').filter(x=>!x.done).slice(0,4):[];
 const events=typeof v5Items==='function'?v5Items('event').slice(0,4):[];
 const recent=(state.items||[]).filter(x=>!x.deleted).sort((a,b)=>dateValue(b.updatedAt||b.createdAt)-dateValue(a.updatedAt||a.createdAt)).slice(0,4);
 const imgs=(state.items||[]).filter(x=>!x.deleted&&fileKind(x)==='image');
 if(id==='clock')return `<strong class="v7-widget-clock">${new Date().toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})}</strong><span>${new Date().toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})}</span>`;
 if(id==='calendar')return `${events.length?events.map(x=>`<button data-v9-open="calendar">${v9Escape(x.title||x.name||'Événement')}</button>`).join(''):'<span>Aucun événement enregistré</span>'}<button data-v9-open="calendar">Ouvrir Calendrier</button>`;
 if(id==='reminders')return `${reminders.length?reminders.map(x=>`<button data-v9-open="reminders">${v9Escape(x.title||x.name||'Rappel')}</button>`).join(''):'<span>Aucun rappel en attente</span>'}<button data-v9-open="reminders">Ouvrir Rappels</button>`;
 if(id==='storage')return `<strong>${driveReady()?'Drive connecté':'Drive non connecté'}</strong><span>${state.driveQuota?.usage?`${(Number(state.driveQuota.usage)/1e9).toFixed(2)} Go utilisés`:'Quota Drive indisponible'}</span><button data-v9-open="explorer">Ouvrir Finder</button>`;
 if(id==='weather')return `<span data-v9-weather>Prévisions disponibles après autorisation de localisation.</span><button type="button" data-v9-weather-refresh>Actualiser la météo</button>`;
 if(id==='music')return `<span>Votre bibliothèque audio personnelle.</span><button data-v9-open="music">Ouvrir Musique</button>`;
 if(id==='recent')return `${recent.length?recent.map(x=>`<button data-v9-file="${v9Escape(x.id)}">${v9Escape(x.name)}</button>`).join(''):'<span>Aucun fichier récent</span>'}`;
 if(id==='photos')return `<strong>${imgs.length} photo(s)</strong><span>Images présentes dans votre espace.</span><button data-v9-open="photos">Ouvrir Photos</button>`;
 if(id==='battery')return `<span data-v9-battery>Vérification de la prise en charge…</span><button data-v9-battery-refresh>Actualiser</button>`;
 return '<span>Widget indisponible.</span>';
}
async function v9RefreshWeather(card){const output=card?.querySelector('[data-v9-weather]');if(!output)return;if(!navigator.geolocation){output.textContent='La géolocalisation n’est pas disponible dans ce navigateur.';return;}output.textContent='Demande de localisation…';navigator.geolocation.getCurrentPosition(async pos=>{try{const {latitude,longitude}=pos.coords;const url=`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code&timezone=auto`;const response=await fetch(url);if(!response.ok)throw new Error('Service météo indisponible.');const data=await response.json(),current=data.current;const labels={0:'ciel dégagé',1:'principalement dégagé',2:'partiellement nuageux',3:'couvert',45:'brouillard',48:'brouillard givrant',51:'bruine',53:'bruine',55:'bruine dense',61:'pluie',63:'pluie',65:'forte pluie',71:'neige',73:'neige',75:'forte neige',80:'averses',81:'averses',82:'fortes averses',95:'orage'};output.textContent=`${Math.round(current.temperature_2m)} °C · ${labels[current.weather_code]||'conditions météo'} · Open-Meteo`; }catch(e){output.textContent='Météo indisponible. Vérifiez votre connexion.';}},{enableHighAccuracy:false,timeout:9000,maximumAge:900000},()=>{output.textContent='Localisation refusée ou indisponible.';});}
async function v9RefreshBattery(card){const out=card?.querySelector('[data-v9-battery]');if(!out)return;if(!navigator.getBattery){out.textContent='Niveau de batterie non exposé par ce navigateur.';return;}try{const battery=await navigator.getBattery();const draw=()=>out.textContent=`${Math.round(battery.level*100)} % · ${battery.charging?'en charge':'sur batterie'}`;draw();battery.addEventListener('levelchange',draw);battery.addEventListener('chargingchange',draw);}catch{out.textContent='État de batterie non accessible.';}}
async function v9SaveWidgetLayout(config){state.prefs.v9Widgets=config;await savePrefs({v9Widgets:config});}
function v9EnsureWidgetEditor(){
 const desktop=document.getElementById('desktop');if(!desktop)return;
 let button=document.getElementById('v9-edit-widgets');if(!button){button=document.createElement('button');button.id='v9-edit-widgets';button.className='v9-widget-editor-trigger';button.type='button';button.textContent='Modifier les widgets';desktop.append(button);}
 button.onclick=v9OpenWidgetGallery;
 let panel=document.getElementById('v9-widget-gallery');if(!panel){panel=document.createElement('aside');panel.id='v9-widget-gallery';panel.className='v9-widget-gallery hidden gg-glass';panel.innerHTML=`<header><div><b>Widgets</b><small>Ajoutez et organisez votre bureau</small></div><button type="button" data-v9-widget-close aria-label="Fermer">×</button></header><div class="v9-widget-gallery-list"></div><p>Les choix, tailles et positions sont synchronisés avec votre compte Firestore.</p>`;desktop.append(panel);panel.querySelector('[data-v9-widget-close]').onclick=()=>panel.classList.add('hidden');}
 return panel;
}
function v9OpenWidgetGallery(){const panel=v9EnsureWidgetEditor();const list=panel.querySelector('.v9-widget-gallery-list'),current=v9WidgetConfig();list.innerHTML=V9_WIDGETS.map(w=>{const added=current.some(x=>x.id===w.id);return `<div class="v9-widget-choice"><span><b>${w.name}</b><small>${w.description}</small></span><button type="button" data-v9-toggle-widget="${w.id}">${added?'Retirer':'Ajouter'}</button></div>`;}).join('');list.querySelectorAll('[data-v9-toggle-widget]').forEach(b=>b.onclick=async()=>{const id=b.dataset.v9ToggleWidget,config=v9WidgetConfig();const next=config.some(x=>x.id===id)?config.filter(x=>x.id!==id):[...config,{id,size:V9_WIDGETS.find(w=>w.id===id)?.size||'medium',x:null,y:null}];await v9SaveWidgetLayout(next);v9RenderWidgets();v9OpenWidgetGallery();});panel.classList.remove('hidden');}
function v9RenderWidgets(){
 const host=document.getElementById('desktop');if(!host)return;
 let layer=document.getElementById('v7-widget-layer');if(!layer){layer=document.createElement('div');layer.id='v7-widget-layer';layer.className='v7-widget-layer';host.append(layer);}layer.classList.remove('hidden');layer.innerHTML='';
 if(state.v9WidgetClockTimer)clearInterval(state.v9WidgetClockTimer);
 const updateWidgetClock=()=>{const now=new Date();document.querySelectorAll('#v7-widget-layer [data-v9-widget="clock"]').forEach(card=>{const time=card.querySelector('.v7-widget-clock'),date=card.querySelector('.v7-widget-clock+span');if(time)time.textContent=now.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'});if(date)date.textContent=now.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});});};
 const config=v9WidgetConfig();config.forEach((entry,index)=>{const meta=V9_WIDGETS.find(x=>x.id===entry.id);if(!meta)return;const card=document.createElement('article');card.className=`v7-widget v9-widget v9-widget-${entry.size}`;card.dataset.v9Widget=entry.id;card.innerHTML=`<header><b>${meta.name}</b><span class="v9-widget-actions"><select aria-label="Taille ${meta.name}" data-v9-size><option value="small" ${entry.size==='small'?'selected':''}>Petit</option><option value="medium" ${entry.size==='medium'?'selected':''}>Moyen</option><option value="large" ${entry.size==='large'?'selected':''}>Grand</option></select><button type="button" data-v9-remove aria-label="Retirer ${meta.name}">×</button><span class="v7-widget-grip" aria-hidden="true">⠿</span></span></header><div>${v9WidgetBody(entry.id)}</div>`;
  if(entry.x!==null&&entry.y!==null){card.style.left=`${entry.x}px`;card.style.top=`${entry.y}px`;}else{card.style.left=`${Math.max(14,innerWidth-270)}px`;card.style.top=`${20+index*112}px`;}
  layer.append(card);
  card.querySelector('[data-v9-size]').onchange=async e=>{const next=v9WidgetConfig().map(x=>x.id===entry.id?{...x,size:e.target.value}:x);await v9SaveWidgetLayout(next);v9RenderWidgets();};
  card.querySelector('[data-v9-remove]').onclick=async()=>{await v9SaveWidgetLayout(v9WidgetConfig().filter(x=>x.id!==entry.id));v9RenderWidgets();};
  const head=card.querySelector('header');let drag=null;head.addEventListener('pointerdown',e=>{if(e.target.closest('button,select'))return;drag={x:e.clientX,y:e.clientY,left:card.offsetLeft,top:card.offsetTop};head.setPointerCapture?.(e.pointerId);});head.addEventListener('pointermove',e=>{if(!drag)return;card.style.left=`${Math.max(0,Math.min(innerWidth-card.offsetWidth,drag.left+e.clientX-drag.x))}px`;card.style.top=`${Math.max(44,Math.min(innerHeight-card.offsetHeight-82,drag.top+e.clientY-drag.y))}px`;});head.addEventListener('pointerup',async()=>{if(!drag)return;drag=null;const next=v9WidgetConfig().map(x=>x.id===entry.id?{...x,x:card.offsetLeft,y:card.offsetTop}:x);await v9SaveWidgetLayout(next);});
  card.querySelectorAll('[data-v9-open]').forEach(b=>b.onclick=()=>openApp(b.dataset.v9Open));card.querySelectorAll('[data-v9-file]').forEach(b=>b.onclick=()=>openItem(b.dataset.v9File));card.querySelector('[data-v9-weather-refresh]')?.addEventListener('click',()=>v9RefreshWeather(card));card.querySelector('[data-v9-battery-refresh]')?.addEventListener('click',()=>v9RefreshBattery(card));
  if(entry.id==='battery')v9RefreshBattery(card);
 });
 updateWidgetClock();state.v9WidgetClockTimer=window.setInterval(updateWidgetClock,15000);
 v9EnsureWidgetEditor();
}
const v9RenderWidgetsBase=v7RenderWidgets;v7RenderWidgets=v9RenderWidgets;
const v9RestoreSessionBase=v7RestoreSessionAfterData;
v7RestoreSessionAfterData=function(){v9RestoreSessionBase();v9RenderWidgets();v9EnsureWidgetEditor();};
const v9RefreshWindowsBase=refreshOpenWindows;
refreshOpenWindows=function(){const result=v9RefreshWindowsBase();if(document.getElementById('v7-widget-layer'))v9RenderWidgets();return result;};

/* Navigateur : moteur de recherche réglable, historique, favoris, onglets et repli explicite. */
function v9BrowserTitle(url){try{return new URL(url).hostname.replace(/^www\./,'')||'Nouvel onglet';}catch{return 'Recherche';}}
function v9NewBrowserTab(url=''){const tab={id:v9RandomId(),url,title:url?v9BrowserTitle(url):'Nouvel onglet',history:url?[url]:[],index:url?0:-1};state.browserTabs.push(tab);state.activeBrowserTab=tab.id;return tab;}
function v9CurrentBrowserTab(){let tab=state.browserTabs.find(x=>x.id===state.activeBrowserTab);if(!tab)tab=state.browserTabs[0];if(!tab)tab=v9NewBrowserTab();return tab;}
function v9PersistHistory(url,title){const history=[{url,title,at:Date.now()},...(state.prefs.v9BrowserHistory||[]).filter(x=>x.url!==url)].slice(0,100);state.prefs.v9BrowserHistory=history;savePrefs({v9BrowserHistory:history});}
function renderBrowserV9(target){
 if(!state.browserTabs.length)v9NewBrowserTab('');
 target.innerHTML=`<div class="v9-browser"><div class="v9-browser-tabs" data-v9-browser-tabs></div><div class="v9-browser-toolbar"><button class="tool-button" data-v9-back title="Retour" aria-label="Retour">←</button><button class="tool-button" data-v9-forward title="Avance" aria-label="Avance">→</button><button class="tool-button" data-v9-reload title="Recharger" aria-label="Recharger">↻</button><button class="tool-button" data-v9-home title="Accueil" aria-label="Accueil">⌂</button><form data-v9-address-form><input class="v9-browser-address" data-v9-address type="text" autocomplete="url" spellcheck="false" placeholder="Rechercher ou saisir une adresse Web"><button class="primary-button" type="submit">Aller</button></form><button class="tool-button" data-v9-fav title="Ajouter aux favoris">☆</button><button class="tool-button" data-v9-history title="Historique">◷</button><button class="tool-button" data-v9-external title="Ouvrir dans le navigateur">↗</button><button class="tool-button" data-v9-new-tab title="Nouvel onglet">＋</button></div><div class="v9-browser-bookmarks" data-v9-bookmarks></div><div class="v9-browser-state" data-v9-browser-state role="status">Prêt</div><div class="v9-browser-stage" data-v9-browser-stage><div class="v9-browser-home"><img src="../assets/icons/jacopo-mark.svg" alt=""><h2>Bienvenue dans le Navigateur</h2><p>Une barre pour rechercher sur le Web ou ouvrir un site.</p><div class="v9-browser-shortcuts"><button data-v9-shortcut="https://www.google.com/">Google</button><button data-v9-shortcut="https://www.wikipedia.org/">Wikipédia</button><button data-v9-shortcut="https://www.youtube.com/">YouTube</button></div><small>Les sites qui bloquent l’intégration peuvent être ouverts dans le navigateur externe.</small></div></div><aside class="v9-browser-history hidden" data-v9-history-panel><header><b>Historique récent</b><button type="button" data-v9-history-close aria-label="Fermer">×</button></header><div data-v9-history-list></div></aside></div>`;
 const tabs=target.querySelector('[data-v9-browser-tabs]'),address=target.querySelector('[data-v9-address]'),stage=target.querySelector('[data-v9-browser-stage]'),status=target.querySelector('[data-v9-browser-state]');let loadTimer=null;
 const updateNav=()=>{const tab=v9CurrentBrowserTab();target.querySelector('[data-v9-back]').disabled=tab.index<=0;target.querySelector('[data-v9-forward]').disabled=tab.index<0||tab.index>=tab.history.length-1;address.value=tab.url||'';tabs.innerHTML=state.browserTabs.map(t=>`<div class="v9-browser-tab ${t.id===tab.id?'active':''}" data-v9-tab="${t.id}"><button type="button" data-v9-select-tab="${t.id}">${v9Escape(t.title||'Nouvel onglet')}</button><button type="button" data-v9-close-tab="${t.id}" aria-label="Fermer ${v9Escape(t.title||'onglet')}">×</button></div>`).join('');tabs.querySelectorAll('[data-v9-select-tab]').forEach(b=>b.onclick=()=>{state.activeBrowserTab=b.dataset.v9SelectTab;renderBrowserV9(target);});tabs.querySelectorAll('[data-v9-close-tab]').forEach(b=>b.onclick=()=>{const id=b.dataset.v9CloseTab;state.browserTabs=state.browserTabs.filter(t=>t.id!==id);if(!state.browserTabs.length)v9NewBrowserTab('');else if(state.activeBrowserTab===id)state.activeBrowserTab=state.browserTabs[state.browserTabs.length-1].id;renderBrowserV9(target);});};
 const openUrl=(url,push=true)=>{const tab=v9CurrentBrowserTab();tab.url=url;tab.title=v9BrowserTitle(url);if(push){tab.history=tab.history.slice(0,tab.index+1);tab.history.push(url);tab.index=tab.history.length-1;}updateNav();stage.innerHTML=`<div class="v9-browser-loading"><span class="v9-loading-pulse"></span> Chargement de ${v9Escape(tab.title)}…</div><iframe class="v9-browser-frame" title="Page web intégrée" referrerpolicy="strict-origin-when-cross-origin" sandbox="allow-forms allow-scripts allow-popups allow-popups-to-escape-sandbox" src="${v9Escape(url)}"></iframe><div class="v9-browser-external-note"><span>Certains sites interdisent l’affichage dans une fenêtre intégrée. Les liens fonctionnent dans l’onglet lorsque le site l’autorise.</span><button type="button" class="tool-button" data-v9-open-external>Ouvrir dans le navigateur ↗</button></div>`;
  status.textContent='Chargement…';const frame=stage.querySelector('iframe');loadTimer=setTimeout(()=>{if(status.isConnected)status.textContent='Le site peut être chargé ou avoir refusé l’intégration ; le navigateur ne peut pas lire les erreurs cross-origin.';},15000);frame.addEventListener('load',()=>{clearTimeout(loadTimer);status.textContent='Contenu chargé ou réponse du site reçue. Les pages externes restent isolées.';try{const title=frame.contentDocument?.title;if(title){tab.title=title.slice(0,70);updateNav();}}catch{};});stage.querySelector('[data-v9-open-external]').onclick=()=>window.open(tab.url,'_blank','noopener,noreferrer');v9PersistHistory(url,tab.title);};
 const navigate=()=>{const url=v9ResolveAddress(address.value);openUrl(url,true);};
 target.querySelector('[data-v9-address-form]').onsubmit=e=>{e.preventDefault();navigate();};
 target.querySelector('[data-v9-back]').onclick=()=>{const tab=v9CurrentBrowserTab();if(tab.index>0){tab.index--;openUrl(tab.history[tab.index],false);}};
 target.querySelector('[data-v9-forward]').onclick=()=>{const tab=v9CurrentBrowserTab();if(tab.index<tab.history.length-1){tab.index++;openUrl(tab.history[tab.index],false);}};
 target.querySelector('[data-v9-reload]').onclick=()=>{const tab=v9CurrentBrowserTab();if(tab.url)openUrl(tab.url,false);else navigate();};
 target.querySelector('[data-v9-home]').onclick=()=>{const tab=v9CurrentBrowserTab();tab.url='';tab.title='Nouvel onglet';tab.history=[];tab.index=-1;updateNav();stage.innerHTML=`<div class="v9-browser-home"><img src="../assets/icons/jacopo-mark.svg" alt=""><h2>Bienvenue dans le Navigateur</h2><p>Une barre pour rechercher sur le Web ou ouvrir un site.</p><div class="v9-browser-shortcuts"><button data-v9-shortcut="https://www.google.com/">Google</button><button data-v9-shortcut="https://www.wikipedia.org/">Wikipédia</button><button data-v9-shortcut="https://www.youtube.com/">YouTube</button></div><small>Les sites qui bloquent l’intégration peuvent être ouverts dans le navigateur externe.</small></div>`;stage.querySelectorAll('[data-v9-shortcut]').forEach(b=>{b.onclick=()=>{address.value=b.dataset.v9Shortcut;navigate();};});status.textContent='Nouvel onglet';};
 target.querySelector('[data-v9-fav]').onclick=()=>{const tab=v9CurrentBrowserTab();if(!tab.url)return notify('Favoris','Ouvrez une page avant de l’ajouter aux favoris.');addBookmark(tab);};
 target.querySelector('[data-v9-external]').onclick=()=>{const url=v9CurrentBrowserTab().url;if(url)window.open(url,'_blank','noopener,noreferrer');else notify('Navigateur','Saisissez une adresse ou une recherche.');};
 target.querySelector('[data-v9-new-tab]').onclick=()=>{v9NewBrowserTab('');renderBrowserV9(target);};
 target.querySelector('[data-v9-history]').onclick=()=>{const panel=target.querySelector('[data-v9-history-panel]'),list=panel.querySelector('[data-v9-history-list]'),history=state.prefs.v9BrowserHistory||[];list.innerHTML=history.length?history.map((h,i)=>`<button data-v9-history-item="${i}"><b>${v9Escape(h.title||v9BrowserTitle(h.url))}</b><small>${v9Escape(h.url)}</small></button>`).join(''):'<p>Aucune page récente.</p>';list.querySelectorAll('[data-v9-history-item]').forEach(b=>b.onclick=()=>{address.value=history[Number(b.dataset.v9HistoryItem)].url;navigate();panel.classList.add('hidden');});panel.classList.remove('hidden');};
 target.querySelector('[data-v9-history-close]').onclick=()=>target.querySelector('[data-v9-history-panel]').classList.add('hidden');
 const favorites=target.querySelector('[data-v9-bookmarks]');favorites.innerHTML=(state.bookmarks||[]).slice(0,12).map(x=>`<button type="button" data-v9-bookmark="${v9Escape(x.id)}">${v9Escape(x.title||v9BrowserTitle(x.url))}</button>`).join('');favorites.querySelectorAll('[data-v9-bookmark]').forEach(b=>b.onclick=()=>{const fav=state.bookmarks.find(x=>x.id===b.dataset.v9Bookmark);if(fav){address.value=fav.url;navigate();}});
 updateNav();const tab=v9CurrentBrowserTab();if(tab.url)openUrl(tab.url,false);else{stage.querySelectorAll('[data-v9-shortcut]').forEach(b=>b.onclick=()=>{address.value=b.dataset.v9Shortcut;navigate();});}
 address.addEventListener('keydown',e=>{if(e.key==='Escape')address.blur();});
 target.__v8Dispose=()=>clearTimeout(loadTimer);
}
const v9RenderBrowserLegacy=renderBrowser;renderBrowser=function(target){return renderBrowserV9(target);};

/* Icônes SVG physiques par application : même dessin Jacopo que le catalogue V8. */
function v9IconSvgAsset(id){const colors=V6_LOGO_COLORS[id]||['#8294ad','#43536d'];const shape=V6_LOGO_SHAPES[id]||'<circle cx="32" cy="32" r="15" fill="none" stroke="#fff" stroke-width="5"/>';return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${colors[0]}"/><stop offset="1" stop-color="${colors[1]}"/></linearGradient></defs><rect x="2" y="2" width="60" height="60" rx="17" fill="url(#bg)"/><path d="M8 14Q8 8 16 8h32q8 0 8 8v10H8z" fill="#fff" opacity=".12"/>${shape}<circle cx="51" cy="12" r="2" fill="#fff" opacity=".55"/></svg>`;}
const v9AssetNames=[...Object.keys(V6_LOGO_COLORS),'studio-photo','jacopo-draw','jacopo-video','translator'];
function v9PhysicalIcon(id){if(!v9AssetNames.includes(id))return v6Logo(id);const src=`../assets/icons/apps/${id}.svg`;return `<img class="jacopo-app-logo" src="${src}" alt="${v9Escape(v6AppLabel(id))}" loading="lazy" decoding="async">`;}
v6Logo=v9PhysicalIcon;v6Icon=v9PhysicalIcon;
const v9IconSvgLegacy=iconSvg;iconSvg=function(name){return v9AssetNames.includes(name)?v9PhysicalIcon(name):v9IconSvgLegacy(name);};
function v9RefreshLogos(){v6ApplyAllAppLogos();document.querySelectorAll('.os-window[data-app]').forEach(win=>{const id=win.dataset.app,title=win.querySelector('.window-title');if(title&&v9AssetNames.includes(id)){title.querySelector('.jacopo-app-logo')?.remove();title.insertAdjacentHTML('afterbegin',v9PhysicalIcon(id));}});}

/* Dépôt depuis Finder/Bureau vers les applications V9 : ouverture du fichier réellement déposé. */
const v9DropItemBase=v5HandleItemDrop;
v5HandleItemDrop=async function(itemId,target){
 const item=(state.items||[]).find(x=>x.id===itemId&&!x.deleted);if(!item||target?.type!=='app')return v9DropItemBase(itemId,target);
 const app=target.app;
 if(['studio-photo','jacopo-video','translator'].includes(app)){
  if(!v6IsInstalled(app)){state.v6PendingFile={itemId,app};openApp('shop',{detail:app});notify('Application non installée',`Installez ${v6AppLabel(app)} depuis le Shop.`);return;}
  if(app==='studio-photo'){if(fileKind(item)!=='image')return notify('Studio Photo','Déposez une image pour l’ouvrir dans Studio Photo.');openApp(app,{itemId});return;}
  if(app==='jacopo-video'){if(!['video','audio','image'].includes(fileKind(item)))return notify('Jacopo Vidéo','Déposez un fichier vidéo, audio ou image.');openApp(app,{itemId});return;}
  if(app==='translator'){if(!['text','note'].includes(item.type)&&!(/\.(txt|md|csv|json)$/i.test(item.name||'')))return notify('Traducteur','Déposez un fichier texte pour le charger dans le Traducteur.');try{const text=item.content??await(await v6GetItemBlob(item)).text();openApp(app);const win=state.windows.get(app);const input=win?.el.querySelector('[data-translate-input]');if(input)input.value=text;else notify('Traducteur','Le fichier est chargé ; sélectionnez le champ texte pour le coller.');}catch(e){notify('Traducteur',e.message,'error');}return;}
 }
 if(app==='browser'){const url=String(item.content||'').trim();if(/^https?:\/\//i.test(url)){openApp('browser');const win=state.windows.get('browser'),address=win?.el.querySelector('[data-v9-address]'),form=win?.el.querySelector('[data-v9-address-form]');if(address&&form){address.value=url;form.requestSubmit();return;}notify('Navigateur','La fenêtre Web est ouverte, mais la barre d’adresse n’est pas disponible.');return;}notify('Navigateur','Ce fichier ne contient pas une adresse HTTP/HTTPS reconnue.');return;}
 return v9DropItemBase(itemId,target);
};

/* Dock : ordre synchronisé et menus contextuels cohérents. */
function v9DockPersistOrder(){const apps=[...document.querySelectorAll('#dock .dock-app[data-app]')].map(x=>x.dataset.app);return savePrefs({dockApps:apps});}
function v9DockContext(e){const b=e.target.closest('#dock .dock-app[data-app]');if(!b)return;e.preventDefault();e.stopPropagation();const app=b.dataset.app,win=state.windows.get(app);const actions=[['Ouvrir',()=>openApp(app)]];if(win)actions.push(['Réduire',()=>minimizeWindow(app)],['Fermer',()=>closeWindow(app)]);actions.push(['Retirer du Dock',async()=>{b.remove();await v9DockPersistOrder();}]);if(!b.closest('#dock'))actions.push(['Ajouter au Dock',async()=>{const dock=$('dock');dock.insertBefore(b,dock.querySelector('.dock-system'));await v9DockPersistOrder();}]);showContext(e.clientX,e.clientY,actions);}
document.addEventListener('contextmenu',e=>{if(e.target.closest('#dock .dock-app[data-app]')){e.stopImmediatePropagation();v9DockContext(e);}},true);
function v9DockPhysics(){const dock=$('dock');if(!dock||dock.dataset.v9Physics)return;dock.dataset.v9Physics='1';let raf=0,pointerX=null,centres=[];const measure=()=>{centres=[...dock.querySelectorAll('.dock-app,.dock-system')].map(b=>({el:b,x:(b.getBoundingClientRect().left+b.getBoundingClientRect().right)/2}));};const reset=()=>{centres.forEach(x=>x.el.style.setProperty('--dock-scale','1'));};dock.addEventListener('pointerenter',measure);dock.addEventListener('pointermove',e=>{pointerX=e.clientX;if(raf)return;raf=requestAnimationFrame(()=>{raf=0;if(state.prefs.reducedMotion||matchMedia('(prefers-reduced-motion: reduce)').matches){reset();return;}const amp=Math.min(.65,Math.max(0,Number(state.prefs.dockMagnification??42)/100*.8));const writes=[];for(const item of centres){const t=Math.max(0,Math.min(1,Math.abs(pointerX-item.x)/132)),fall=(1+Math.cos(Math.PI*t))/2;writes.push([item.el,1+amp*fall]);}for(const [el,scale] of writes)el.style.setProperty('--dock-scale',scale.toFixed(3));});},{passive:true});dock.addEventListener('pointerleave',reset);window.addEventListener('resize',measure,{passive:true});}
function v9InstallDock(){
 const dock=$('dock');if(!dock)return;
 dock.addEventListener('dragend',v9DockPersistOrder);
 dock.addEventListener('drop',()=>setTimeout(v9DockPersistOrder,0));
 document.querySelectorAll('.launch-app[data-launch]').forEach(b=>{if(b.dataset.v9DockDrag)return;b.dataset.v9DockDrag='1';b.addEventListener('contextmenu',e=>{e.preventDefault();e.stopPropagation();const id=b.dataset.launch;showContext(e.clientX,e.clientY,[['Ouvrir',()=>openApp(id)],['Ajouter au Dock',async()=>{if(!dock.querySelector(`[data-app="${CSS.escape(id)}"]`)){const item=document.createElement('button');item.className='dock-app';item.dataset.app=id;item.title=v6AppLabel(id);item.innerHTML=`<span class="app-glyph">${v9PhysicalIcon(id)}</span>`;item.onclick=()=>openApp(id);dock.insertBefore(item,dock.querySelector('.dock-system'));await v9DockPersistOrder();}}]]);});});
 v9DockPhysics();
}

/* Transitions depuis l’origine réelle des menus, popovers et contrôles. */
const v9ShowContextBase=showContext;showContext=function(x,y,actions){const r=v9ShowContextBase(x,y,actions),menu=$('context-menu');if(menu){menu.style.transformOrigin=`${Math.max(0,Math.min(100,x/innerWidth*100))}% ${Math.max(0,Math.min(100,y/innerHeight*100))}%`;menu.classList.remove('v9-menu-visible');requestAnimationFrame(()=>menu.classList.add('v9-menu-visible'));}return r;};
const v9RenderMenuBase=renderMenu;renderMenu=function(index){const result=v9RenderMenuBase(index),host=$('menubar-menu'),button=index===0?$('menu-home'):document.querySelectorAll('.menu-item')[index-1];if(host&&button){const r=button.getBoundingClientRect();host.style.transformOrigin=`${Math.max(0,Math.min(100,(r.left+r.width/2-host.getBoundingClientRect().left)/Math.max(1,host.offsetWidth)*100))}% 0%`;host.classList.remove('v9-menu-visible');requestAnimationFrame(()=>host.classList.add('v9-menu-visible'));}return result;};
function v9ChromePolish(){
 const bar=$('menubar');bar?.classList.add('v9-menubar-contrast');
 bar?.querySelectorAll('button').forEach(b=>{b.style.setProperty('color','var(--v9-menubar-fg)');if(!b.getAttribute('aria-label')&&!b.textContent.trim())b.setAttribute('aria-label',b.title||'Commande');});
 document.querySelectorAll('.os-window .traffic button').forEach((b,i)=>{const labels=['Fermer la fenêtre','Réduire la fenêtre','Agrandir ou rétablir la fenêtre'];b.setAttribute('aria-label',labels[i]);b.title=labels[i];});
}
const v9MenuContrastBase=v8ApplyMenuContrast;v8ApplyMenuContrast=function(){v9MenuContrastBase();v9ChromePolish();};

/* Préférences et démarrage : migration douce des widgets V8, Dock toujours en bas. */
const v9InitializeBase=initializeWorkspace;
initializeWorkspace=async function(){const result=await v9InitializeBase();try{state.prefs.dockPosition='bottom';if(!Array.isArray(state.prefs.v9Widgets)){const legacy=v9WidgetConfig();await savePrefs({v9Widgets:legacy});}v9InstallPasswordFlow();v9RenderWidgets();v9EnsureWidgetEditor();v9RefreshLogos();v9InstallDock();v9ChromePolish();}catch(e){console.warn('Initialisation V9 partielle',e);}return result;};
const v9RestoreBase=v7RestoreSessionAfterData;
v7RestoreSessionAfterData=function(){v9RestoreBase();v9RenderWidgets();v9EnsureWidgetEditor();v9InstallDock();v9ChromePolish();};
const v9ApplyPrefsBase=applyPrefs;applyPrefs=function(){const result=v9ApplyPrefsBase();document.getElementById('dock')?.style.setProperty('bottom','13px','important');document.getElementById('dock')?.style.setProperty('top','auto','important');return result;};

// Une notification n'ouvre pas une fenêtre fantôme : elle montre le véritable centre de notifications.
$('notifications-open')?.addEventListener('click',()=>{if(typeof v6ShowNotificationCenter==='function')v6ShowNotificationCenter();else notify('Notifications','Aucun panneau de notifications externe n’est disponible.');});

// Délégation pour les réactions visuelles des boutons et la réduction des animations.
document.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;b.classList.add('v9-pressed');},{passive:true});
document.addEventListener('pointerup',e=>e.target.closest('button')?.classList.remove('v9-pressed'),{passive:true});
document.addEventListener('pointercancel',e=>e.target.closest('button')?.classList.remove('v9-pressed'),{passive:true});

// Rendre les préférences persistantes des onglets et du moteur de recherche accessibles depuis les menus.
if(!state.prefs.browserSearchEngine)state.prefs.browserSearchEngine='google';
if(typeof v8ApplyMenuContrast==='function')v8ApplyMenuContrast();
setTimeout(()=>{try{v9RefreshLogos();v9InstallDock();v9ChromePolish();}catch(e){console.warn('Polish V9',e);}},100);



/* Jacopo OS Portal V10 — couche Golden Gate et suite de création */
const JACOPO_V10_VERSION='12.0';
const V10_APP_LABELS={
 explorer:'Finder',notes:'Notes',photos:'Photos',music:'Musique',browser:'Navigateur',settings:'Réglages',trash:'Corbeille',shop:'Shop',wallet:'Portefeuille',calendar:'Calendrier',reminders:'Rappels',calculator:'Calculatrice',clock:'Horloge',weather:'Météo',notifications:'Notifications',terminal:'Terminal',
 'jacopo-text':'Jacopo Texte','jacopo-sheet':'Jacopo Tableur','jacopo-slides':'Jacopo Présentation','jacopo-pdf':'Jacopo PDF','studio-photo':'Studio Photo','jacopo-draw':'Jacopo Dessin','jacopo-video':'Jacopo Vidéo',translator:'Traducteur'
};
Object.assign(APP_NAMES,V10_APP_LABELS);
Object.assign(WINDOW_TITLES,V10_APP_LABELS);
if(!V6_LOGO_COLORS['jacopo-pack'])V6_LOGO_COLORS['jacopo-pack']=['#657fc7','#243b76'];
if(!V6_LOGO_SHAPES['jacopo-pack'])V6_LOGO_SHAPES['jacopo-pack']='<rect x="12" y="12" width="40" height="40" rx="8" fill="#fff"/><path d="M32 12v40M12 32h40" stroke="#657fc7" stroke-width="4"/><path d="M20 20h8v8h-8zM36 20h8v8h-8zM20 36h8v8h-8zM36 36h8v8h-8z" fill="#dce6ff"/>';
const v10AppIds=Object.keys(V10_APP_LABELS);
const v10PackEntry=V6_CATALOG.find(x=>x.id==='jacopo-pack');if(v10PackEntry)v10PackEntry.version='11.0.0';
function v10AppIcon(id){
 if(id==='jacopo-pack')return '<img class="jacopo-app-logo" src="../assets/icons/apps/jacopo-pack.svg" alt="Pack Jacopo OS" loading="lazy" decoding="async">';
 const filename=id==='explorer'?'explorer':id;
 if(v10AppIds.includes(id))return `<img class="jacopo-app-logo" src="../assets/icons/apps/${filename}.svg" alt="${escapeHtml(V10_APP_LABELS[id]||id)}" loading="lazy" decoding="async">`;
 return iconSvg(id);
}
function v10RefreshAppIcons(){
 document.querySelectorAll('#desktop-icons .desktop-icon[data-app],#dock .dock-app[data-app],.launch-app[data-launch]').forEach(button=>{
  const id=button.dataset.app||button.dataset.launch;const host=button.querySelector('.app-glyph,.launch-icon');if(host&&v10AppIds.includes(id))host.innerHTML=v10AppIcon(id);
  if(V10_APP_LABELS[id]){button.title=V10_APP_LABELS[id];const label=button.querySelector(':scope > span:last-child');if(label&&button.classList.contains('desktop-icon')||label&&button.classList.contains('launch-app'))label.textContent=V10_APP_LABELS[id];}
 });
 document.querySelectorAll('.os-window[data-app]').forEach(win=>{const id=win.dataset.app,title=win.querySelector('.window-title');if(title&&v10AppIds.includes(id)){const old=title.querySelector('.window-app-mark');if(old)old.innerHTML=v10AppIcon(id);else title.insertAdjacentHTML('afterbegin',`<span class="window-app-mark">${v10AppIcon(id)}</span>`);}});
 document.querySelectorAll('.v6-store-card').forEach(card=>{const h=card.querySelector('h3')?.textContent?.trim();const entry=V6_CATALOG.find(x=>x.name===h);if(entry){const host=card.querySelector('.v6-card-icon');if(host)host.innerHTML=v10AppIcon(entry.id);}});
}
function v10ColumnName(n){let out='';for(n++;n>0;n=Math.floor((n-1)/26))out=String.fromCharCode(65+(n-1)%26)+out;return out;}
function v10Clone(value){return JSON.parse(JSON.stringify(value));}
function v10SafeFileBase(name,ext){const base=String(name||'Sans titre').replace(/\.[^.]+$/,'').replace(/[\\/:*?"<>|]+/g,'-').trim()||'Sans titre';return `${base}.${ext}`;}
function v10DownloadText(text,name,mime='text/plain;charset=utf-8'){v6Download(new Blob([text],{type:mime}),name);}

/* Tableur : vrai classeur multi-feuilles, barre de formule, navigation clavier et historique. */
function josCellCss(s){const f=[s.bold&&'font-weight:700',s.italic&&'font-style:italic',(s.underline||s.strike)&&`text-decoration:${[s.underline&&'underline',s.strike&&'line-through'].filter(Boolean).join(' ')}`,s.background&&`background:${s.background}`,(s.color||s.background)&&`color:${s.color||'#1d1f23'}`,s.size&&`font-size:${s.size}pt`,s.font&&`font-family:'${s.font}'`,s.align&&`text-align:${s.align}`,s.border&&'--bd:1px solid #333'].filter(Boolean);return escapeHtml(f.join(';'));}
/* Styles visibles dans Excel : version de SheetJS qui sait les écrire (xlsx-js-style, Apache-2.0). Repli sur la bibliothèque habituelle. */
let josStyledXlsx=null;
function josLoadStyled(){return josStyledXlsx||=new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/xlsx-js-style@1.2.0/dist/xlsx.min.js';s.onload=()=>window.XLSX?.utils?ok(window.XLSX):no(new Error('xlsx'));s.onerror=()=>no(new Error('xlsx'));document.head.append(s);}).catch(()=>{josStyledXlsx=null;return v6LoadLib('xlsx');});}
function josXlsxStyle(s){const hex=c=>c.slice(1).toUpperCase(),o={},font={};if(s.bold)font.bold=true;if(s.italic)font.italic=true;if(s.underline)font.underline=true;if(s.strike)font.strike=true;if(s.color)font.color={rgb:hex(s.color)};if(s.size)font.sz=s.size;if(s.font)font.name=s.font;if(Object.keys(font).length)o.font={name:'Calibri',sz:11,...font};if(s.background)o.fill={patternType:'solid',fgColor:{rgb:hex(s.background)}};if(s.align||s.wrap)o.alignment={...(s.align?{horizontal:s.align}:{}),...(s.wrap?{wrapText:true}:{})};if(s.border){const b={style:'thin',color:{rgb:'333333'}};o.border={top:b,bottom:b,left:b,right:b};}return Object.keys(o).length?o:null;}
async function v10RenderSheet(target,extra={}){
 let sheets=[{name:'Feuille 1',data:Array.from({length:40},()=>Array(16).fill(''))}],active=0,selected={r:0,c:0},cellStyles={},undo=[],redo=[],filter='',rowPage=0,columnPage=0,columnFiltersBySheet={};
 const rowsPerPage=100,columnsPerPage=26;
 const item=extra.itemId?state.items.find(x=>x.id===extra.itemId):null;let name=item?.name||v6FileName(extra,'xlsx'),savedDriveId=item?.driveFileId||null;
 target.innerHTML=`${v6DocumentHeader('Jacopo Tableur',`<input class="v6-inline-name" data-v10-book-name value="${escapeHtml(name)}" aria-label="Nom du classeur">${v6ToolButton('Nouveau','new')}${v6ToolButton('Ouvrir','open')}${v6ToolButton('Enregistrer','save')}<button class="tool-button" data-v10-xlsx>Exporter XLSX</button><button class="tool-button" data-v10-csv>CSV</button><button class="tool-button" data-v10-print>Imprimer</button>`)}
 <div class="v10-sheet-ribbon"><div class="v10-sheet-group"><b>Accueil</b><button type="button" data-v10-undo title="Annuler (⌘Z)">↶</button><button type="button" data-v10-redo title="Rétablir (⇧⌘Z)">↷</button><button type="button" data-v10-add-row>+ Ligne</button><button type="button" data-v10-add-col>+ Colonne</button><button type="button" data-v20-formula-help aria-haspopup="dialog">Guide formules</button></div><div class="v10-sheet-group"><label>Format<select data-v10-format><option value="general">Général</option><option value="number">Nombre</option><option value="currency">Devise (€)</option><option value="percent">Pourcentage</option><option value="date">Date</option></select></label><label>Fond<input type="color" data-v10-cell-color value="#e4efff" aria-label="Couleur de cellule"></label><button type="button" data-v10-bold><b>G</b></button><button type="button" data-v10-clear-format>Effacer format</button></div><div class="v10-sheet-group"><button type="button" data-v10-chart>Graphique</button><button type="button" data-v10-sort>Trier</button><input type="search" data-v10-filter placeholder="Filtrer les lignes…" aria-label="Filtrer les lignes"></div></div>
 <div class="v10-formula-row"><input data-v10-cell-name value="A1" aria-label="Adresse de cellule"><span>fx</span><input data-v10-formula aria-label="Contenu ou formule de la cellule" placeholder="Valeur ou formule, ex. =SOMME(B2:B8)"><span data-v10-result></span></div>
 <nav class="v18-sheet-paging" data-v18-paging aria-label="Navigation dans la feuille"><div class="v18-page-group"><button type="button" data-v18-row-prev aria-label="Page de lignes précédente">← Lignes</button><span data-v18-row-status aria-live="polite">Lignes 1–100</span><button type="button" data-v18-row-next aria-label="Page de lignes suivante">Lignes →</button></div><div class="v18-page-group"><button type="button" data-v18-column-prev aria-label="Page de colonnes précédente">← Colonnes</button><span data-v18-column-status aria-live="polite">Colonnes A–Z</span><button type="button" data-v18-column-next aria-label="Page de colonnes suivante">Colonnes →</button></div></nav>
 <div class="v10-sheet-scroll"><table class="v10-sheet-grid" data-v10-grid aria-label="Grille du classeur"></table></div><div class="v10-sheet-tabs" data-v10-tabs></div><div class="v6-doc-foot">Formules prises en charge : SOMME, MOYENNE, MIN, MAX, NB, NBVAL, PRODUIT, ARRONDI, SI, NB.SI, SOMME.SI, MOYENNE.SI, CONCATENER, GAUCHE, DROITE, STXT, NBCAR, MAJUSCULE, MINUSCULE, RACINE, PUISSANCE, ET, OU, NON, NB.VIDE, MEDIANE, SIERREUR, ARRONDI.SUP, ARRONDI.INF, ENT, MOD, JOINDRE.TEXTE, SOMMEPROD, PI, RECHERCHEV, RECHERCHEH, INDEX, EQUIV, NOMPROPRE, EXACT, REMPLACER, REPETER, EPURAGE, CAR, CODE, SIGNE, TRONQUE, FACT, COMBIN, PGCD, PPCM, DEGRES, RADIANS, SIN, COS, TAN, ASIN, ACOS, ATAN, ATAN2 et LOG10. Fonctions avancées : VPM, VA, VC, NPM, TAUX, VAN, TRI, ECARTYPE.P, ECARTYPE.STANDARD, VAR.P, VAR.S, QUARTILE.INCLURE, CENTILE.INCLURE, MODE.SIMPLE, MOYENNE.GEOMETRIQUE, MOYENNE.HARMONIQUE, CORREL, PEARSON, PENTE, ORDONNEE.ORIGINE, RSQ, COVARIANCE.P, COVARIANCE.S, PREVISION.LINEAIRE, GRANDE.VALEUR, PETITE.VALEUR, RANG.EQ, RANG.MOYEN, MOYENNE.REDUITE, NB.SI.ENS, SOMME.SI.ENS et MOYENNE.SI.ENS. Les fonctions trigonométriques utilisent des radians. RECHERCHEV/RECHERCHEH et EQUIV prennent en charge la recherche exacte ou approximative ; les plages de recherche sont bornées à 250 000 cellules. Les macros ne sont pas exécutées. Fonctions de dates V30 : FIN.MOIS, MOIS.DECALER, NB.JOURS.OUVRES et JOUR.OUVRE ; les week-ends sont le samedi et le dimanche, avec jours fériés facultatifs. Fonctions logiques V31 : ESTNUM, ESTTEXTE, ESTVIDE, ESTERREUR, ESTNA, ESTLOGIQUE, ESTPAIR et ESTIMPAIR. Logique avancée V32 : SI à évaluation paresseuse, SI.CONDITIONS, SI.MULTIPLE, CHOISIR, SI.NON.DISP et OU.EXCLUSIF ; les branches non sélectionnées ne sont pas exécutées.</div><input type="file" data-v10-sheet-file accept=".xlsx,.xls,.xlsm,.csv,.tsv" hidden>`;
 const status=target.querySelector('[data-save-state]'),gridHost=target.querySelector('[data-v10-grid]'),formula=target.querySelector('[data-v10-formula]'),cellName=target.querySelector('[data-v10-cell-name]'),result=target.querySelector('[data-v10-result]'),tabsHost=target.querySelector('[data-v10-tabs]');
 const current=()=>sheets[active];
 const ensureSize=(r,c)=>{if(r<0||c<0||r>=V18_SHEET_MAX_ROWS||c>=V18_SHEET_MAX_COLUMNS)throw new RangeError('La feuille est limitée à 10 000 lignes et 200 colonnes.');const g=current().data;while(g.length<=r)g.push(Array(Math.max(16,c+1)).fill(''));for(const row of g)while(row.length<=c)row.push('');};
 const formulaValue=(v)=>typeof v==='string'&&v.startsWith('=')?evaluateJacopoFormulaV34(v,current().data):v;
 const displayValue=(v,r,c)=>{const value=formulaValue(v);if(value===null||value===undefined||value==='')return '';const format=cellStyles[`${active}:${r}:${c}`]?.format;const numeric=Number(value);if(Number.isFinite(numeric)){if(format==='currency')return new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR'}).format(numeric);if(format==='percent')return new Intl.NumberFormat('fr-FR',{style:'percent',maximumFractionDigits:2}).format(numeric);if(format==='number')return new Intl.NumberFormat('fr-FR',{maximumFractionDigits:4}).format(numeric);if(format==='date'){if(!(value instanceof Date)&&Number.isFinite(numeric)&&numeric>=0&&numeric<=2958465){const formatted=formatJacopoDateSerialV30(numeric);if(formatted)return formatted;}const date=value instanceof Date?value:new Date(value);if(!Number.isNaN(date.getTime()))return new Intl.DateTimeFormat('fr-FR').format(date);}}return String(value);};
 const activeColumnFilters=()=>columnFiltersBySheet[active]||{filters:[],logic:'and',hasHeader:true};
 const visibleSheetRowIndexes=()=>{const data=current().data,advanced=filterMatrixRowsV38(data,activeColumnFilters(),displayValue);if(advanced.error)return data.map((row,index)=>index);return advanced.visibleRows.filter(index=>!filter||data[index].some(value=>String(value??'').toLocaleLowerCase('fr').includes(filter)));};
 const restoreMeta=metaSnapshot=>{const meta=target.__v12SheetMeta||(target.__v12SheetMeta={}),saved=v10Clone(metaSnapshot||{}),validations=meta.validations||(meta.validations={}),conditions=meta.conditions||(meta.conditions={});Object.keys(meta).filter(key=>key!=='validations'&&key!=='conditions').forEach(key=>delete meta[key]);Object.keys(validations).forEach(key=>delete validations[key]);Object.assign(validations,saved.validations||{});Object.keys(conditions).forEach(key=>delete conditions[key]);Object.assign(conditions,saved.conditions||{});Object.assign(meta,saved);meta.validations=validations;meta.conditions=conditions;target.__v12SheetMeta=meta;};
 const snapshot=()=>{undo.push({sheets:v10Clone(sheets),active,selected:{...selected},cellStyles:v10Clone(cellStyles),sheetMeta:v10Clone(target.__v12SheetMeta||{})});if(undo.length>60)undo.shift();redo=[];};
 let josForeign=false; // classeur fait ailleurs : pas d'enregistrement automatique par-dessus
 const markDirty=()=>{status.textContent='Modifications non enregistrées';clearTimeout(state.v10SheetTimer);if(josForeign)return;state.v10SheetTimer=setTimeout(()=>save(true),2600);};
 const selectCell=(r,c,focus=true,ensurePage=true)=>{r=Math.max(0,Math.min(V18_SHEET_MAX_ROWS-1,Math.trunc(Number(r)||0)));c=Math.max(0,Math.min(V18_SHEET_MAX_COLUMNS-1,Math.trunc(Number(c)||0)));ensureSize(r,c);if(ensurePage){let filtered=visibleSheetRowIndexes();if(filter&&!filtered.includes(r)){filter='';const filterInput=target.querySelector('[data-v10-filter]');if(filterInput)filterInput.value='';filtered=visibleSheetRowIndexes();}if(!filtered.includes(r)&&activeColumnFilters().filters.length)r=filtered[0]??0;const rowPosition=Math.max(0,filtered.indexOf(r)),nextPage=getSheetPageForCellV18(rowPosition,c,{rowsPerPage,columnsPerPage}),nextRowPage=nextPage.rowPage,nextColumnPage=nextPage.columnPage;if(nextRowPage!==rowPage||nextColumnPage!==columnPage){rowPage=nextRowPage;columnPage=nextColumnPage;selected={r,c};draw();if(focus)gridHost.querySelector(`[data-v10-cell="${r}:${c}"] input`)?.focus();return;}}selected={r,c};const raw=current().data[r][c]??'';cellName.value=`${v10ColumnName(c)}${r+1}`;formula.value=raw;result.textContent=displayValue(raw,r,c);gridHost.querySelectorAll('.v10-cell-selected').forEach(x=>x.classList.remove('v10-cell-selected'));const td=gridHost.querySelector(`[data-v10-cell="${r}:${c}"]`);td?.classList.add('v10-cell-selected');const input=td?.querySelector('input');if(input&&focus)input.focus();};
 const renderTabs=()=>{tabsHost.innerHTML=sheets.map((s,i)=>`<button type="button" class="${i===active?'active':''}" data-v10-sheet-tab="${i}" title="Double-cliquez pour renommer">${escapeHtml(s.name)}</button>`).join('')+`<button type="button" data-v10-sheet-add aria-label="Ajouter une feuille">＋</button>`;tabsHost.querySelectorAll('[data-v10-sheet-tab]').forEach(b=>{b.onclick=()=>{active=Number(b.dataset.v10SheetTab);selected={r:0,c:0};rowPage=0;columnPage=0;draw();};b.ondblclick=()=>{const s=current(),next=prompt('Nom de la feuille',s.name);if(next?.trim()){s.name=next.trim().slice(0,31);renderTabs();markDirty();}};});tabsHost.querySelector('[data-v10-sheet-add]').onclick=()=>{snapshot();sheets.push({name:`Feuille ${sheets.length+1}`,data:Array.from({length:40},()=>Array(16).fill(''))});active=sheets.length-1;selected={r:0,c:0};draw();markDirty();};};
 const draw=()=>{
  const g=current().data;while(g.length<50)g.push(Array(16).fill(''));
  const rowIndexes=visibleSheetRowIndexes();
  const totalColumns=Math.min(V18_SHEET_MAX_COLUMNS,Math.max(26,g.reduce((m,row)=>Math.max(m,row.length),0)));
  const viewport=getSheetViewportV18(rowIndexes.length,totalColumns,rowPage,columnPage,{rowsPerPage,columnsPerPage});
  rowPage=viewport.rowPage;columnPage=viewport.columnPage;
  const visibleRows=rowIndexes.slice(viewport.rowStart,viewport.rowEnd);
  const visibleColumns=Array.from({length:viewport.visibleColumns},(_,index)=>viewport.columnStart+index);
  let html=`<thead><tr><th class="v10-corner"></th>${visibleColumns.map(c=>`<th>${sheetColumnLabelV18(c)}</th>`).join('')}</tr></thead><tbody>`;
  for(const r of visibleRows){const row=g[r]||[];html+=`<tr><th>${r+1}</th>`;for(const c of visibleColumns){const key=`${active}:${r}:${c}`,raw=row[c]??'',style=cellStyles[key]||{};const displayed=displayValue(raw,r,c);html+=`<td data-v10-cell="${r}:${c}" style="${josCellCss(style)}"><input data-v10-r="${r}" data-v10-c="${c}" value="${escapeHtml(displayed)}" aria-label="${v10ColumnName(c)}${r+1}" title="${escapeHtml(String(raw))}" data-raw="${escapeHtml(String(raw))}"></td>`;}html+='</tr>';}
  gridHost.innerHTML=html+'</tbody>';
  const rowStatus=target.querySelector('[data-v18-row-status]'),columnStatus=target.querySelector('[data-v18-column-status]');
  if(rowStatus)rowStatus.textContent=(filter||activeColumnFilters().filters.length)?`Résultats ${rowIndexes.length?viewport.rowStart+1:0}–${viewport.rowEnd} / ${rowIndexes.length}`:`Lignes ${rowIndexes.length?viewport.rowStart+1:0}–${viewport.rowEnd} / ${rowIndexes.length}`;
  if(columnStatus)columnStatus.textContent=viewport.columns?`Colonnes ${sheetColumnLabelV18(viewport.columnStart)}–${sheetColumnLabelV18(viewport.columnEnd-1)} / ${viewport.columns}`:'Aucune colonne';
  const rowPrev=target.querySelector('[data-v18-row-prev]'),rowNext=target.querySelector('[data-v18-row-next]'),columnPrev=target.querySelector('[data-v18-column-prev]'),columnNext=target.querySelector('[data-v18-column-next]');
  if(rowPrev)rowPrev.disabled=viewport.rowPage===0;if(rowNext)rowNext.disabled=viewport.rowPage>=viewport.rowPages-1;if(columnPrev)columnPrev.disabled=viewport.columnPage===0;if(columnNext)columnNext.disabled=viewport.columnPage>=viewport.columnPages-1;
  gridHost.querySelectorAll('input[data-v10-r]').forEach(inp=>{
   inp.onfocus=()=>{const r=Number(inp.dataset.v10R),c=Number(inp.dataset.v10C);selectCell(r,c,false);inp.value=String(current().data[r]?.[c]??'');delete inp.dataset.v10Snap;};
   inp.onbeforeinput=()=>{if(!inp.dataset.v10Snap){snapshot();inp.dataset.v10Snap='1';}};
   inp.oninput=()=>{const r=Number(inp.dataset.v10R),c=Number(inp.dataset.v10C);ensureSize(r,c);current().data[r][c]=inp.value;formula.value=inp.value;result.textContent=String(formulaValue(inp.value)??'');status.textContent='Modification…';};
   inp.onchange=()=>{markDirty();const r=Number(inp.dataset.v10R),c=Number(inp.dataset.v10C);inp.dataset.raw=current().data[r][c];inp.title=`Résultat : ${displayValue(inp.value,r,c)}`;if(activeColumnFilters().filters.length&&!visibleSheetRowIndexes().includes(r)){const visible=visibleSheetRowIndexes();selected.r=visible[0]??0;draw();}};
   inp.onblur=()=>{const r=Number(inp.dataset.v10R),c=Number(inp.dataset.v10C),raw=current().data[r]?.[c]??'';inp.value=displayValue(raw,r,c);inp.dataset.raw=String(raw);delete inp.dataset.v10Snap;};
   inp.onkeydown=e=>{const r=Number(inp.dataset.v10R),c=Number(inp.dataset.v10C);if(e.key==='Enter'||e.key==='Tab'||['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();snapshot();const nextR=r+(e.key==='Enter'||e.key==='ArrowDown'?1:e.key==='ArrowUp'?-1:0),nextC=c+(e.key==='Tab'||e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0);current().data[r][c]=inp.value;selectCell(Math.max(0,nextR),Math.max(0,nextC));}else if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='s'){e.preventDefault();save();}}
   inp.onpaste=e=>{const data=e.clipboardData?.getData('text');if(!data)return;e.preventDefault();snapshot();const matrix=data.replace(/\r/g,'').split('\n').filter((x,i,a)=>i<a.length-1||x!=='').map(line=>line.split('\t'));matrix.forEach((row,ri)=>row.forEach((value,ci)=>{ensureSize(Number(inp.dataset.v10R)+ri,Number(inp.dataset.v10C)+ci);current().data[Number(inp.dataset.v10R)+ri][Number(inp.dataset.v10C)+ci]=value;}));draw();selectCell(Number(inp.dataset.v10R),Number(inp.dataset.v10C),false);markDirty();};
  });
  selectCell(selected.r,selected.c,false,false);renderTabs();try{v38EnhanceSheet(target);}catch(error){console.warn('Actualisation des filtres V38 partielle',error);}
 };
 const buildWorkbook=async()=>{
  const x=await josLoadStyled(),wb=x.utils.book_new();wb.Props={Author:'Jacopo OS',Title:name};
  sheets.forEach((s,i)=>{
   const ws=x.utils.aoa_to_sheet(s.data.map(row=>row.map(v=>v===''?null:typeof v==='string'&&/^-?(?:0|[1-9]\d{0,14})(?:[.,]\d+)?$/.test(v.trim())?Number(v.trim().replace(',','.')):v)));
   for(const [key,style] of Object.entries(cellStyles)){const [si,r,c]=key.split(':').map(Number);if(si!==i)continue;const css=josXlsxStyle(style);if(!css)continue;const a=x.utils.encode_cell({r,c});if(!ws[a]){ws[a]={t:'s',v:''};const g=x.utils.decode_range(ws['!ref']||'A1');g.e.r=Math.max(g.e.r,r);g.e.c=Math.max(g.e.c,c);ws['!ref']=x.utils.encode_range(g);}ws[a].s=css;}
   if(s.cols){ws['!cols']=[];Object.entries(s.cols).forEach(([c,w])=>{ws['!cols'][Number(c)]={wpx:w};});}
   s.data.forEach((row,r)=>row.forEach((v,c)=>{
    const addr=x.utils.encode_cell({r,c}),style=cellStyles[`${i}:${r}:${c}`];
    if(typeof v==='string'&&v.startsWith('=')){const q=evaluateJacopoFormulaV34(v,s.data),num=typeof q==='number'&&Number.isFinite(q);ws[addr]={...(ws[addr]?.s?{s:ws[addr].s}:{}),t:num?'n':'str',v:num?q:String(q??''),f:jacopoFormulaToExcelV34(v).replace(/^=/,'')};}
    if(style?.format&&ws[addr]){const formats={number:'#,##0.####',currency:'[$€-fr-FR] #,##0.00',percent:'0.00%',date:'dd/mm/yyyy'};if(formats[style.format])ws[addr].z=formats[style.format];}
   }));
   x.utils.book_append_sheet(wb,ws,(s.name||`Feuille ${i+1}`).slice(0,31));
  });
  const meta=target.__v12SheetMeta||{},metaPayload={version:3,validations:meta.validations||{},conditions:meta.conditions||{},cellStyles:cellStyles||{},frozenColumns:meta.frozenColumns||0,frozenRows:meta.frozenRows||0,frozenColumnsBySheet:meta.frozenColumnsBySheet||[],frozenRowsBySheet:meta.frozenRowsBySheet||[],v15ConditionalRulesBySheet:meta.v15ConditionalRulesBySheet||[]};
  const json=encodeJacopoSheetMetadataV15(metaPayload,sheets.length);
  if(Object.keys(metaPayload.validations).length||Object.keys(metaPayload.conditions).length||Object.keys(metaPayload.cellStyles).length||metaPayload.frozenColumns||metaPayload.frozenRows||metaPayload.frozenColumnsBySheet.some(Boolean)||metaPayload.frozenRowsBySheet.some(Boolean)||(metaPayload.v15ConditionalRulesBySheet||[]).some(list=>Array.isArray(list)&&list.length)){
   const metaWs=x.utils.aoa_to_sheet([['JACOPO_OS_PORTAL_V15'],[json]]);
   x.utils.book_append_sheet(wb,metaWs,JACOPO_META_SHEET);
   wb.Workbook=wb.Workbook||{};wb.Workbook.Sheets=Array.isArray(wb.Workbook.Sheets)?wb.Workbook.Sheets:[];
   const metaIndex=wb.SheetNames.indexOf(JACOPO_META_SHEET);
   for(let i=0;i<wb.SheetNames.length;i++){
    const entry=wb.Workbook.Sheets[i]||{};
    wb.Workbook.Sheets[i]={...entry,name:entry.name||wb.SheetNames[i],sheetId:entry.sheetId||i+1,Hidden:i===metaIndex?1:(entry.Hidden||0)};
   }
  }
  return {x,wb};
 };
 async function save(silent=false){if(!silent)josForeign=false;try{if(!driveReady())throw new Error('Connectez Google Drive pour enregistrer le classeur.');const {x,wb}=await buildWorkbook(),out=x.write(wb,{bookType:'xlsx',type:'array'}),blob=new Blob([out],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});savedDriveId=await v6DriveSave(v10SafeFileBase(name,'xlsx'),blob,blob.type,savedDriveId);status.textContent='Enregistré dans Google Drive';if(!silent)notify('Jacopo Tableur','Classeur enregistré avec ses feuilles.','success');return true;}catch(e){status.textContent='En attente d’enregistrement';if(!silent)notify('Jacopo Tableur',e.message,'error');return false;}}
 async function loadWorkbook(blob,fileName){
  if(/\.(csv|tsv)$/i.test(fileName||'')){
   const raw=await blob.text(),tab=/\.tsv$/i.test(fileName||''),delimiter=tab?'\t':detectDelimitedTextV14(raw,[',',';']);
   const rows=parseDelimitedTextV14(raw,delimiter,{maxRows:10000,maxColumns:200});
   sheets=[{name:String(fileName||'Import').replace(/\.(csv|tsv)$/i,'').slice(0,31)||'Feuille 1',data:rows.length?rows:[['']]}];
   columnFiltersBySheet={};active=0;selected={r:0,c:0};rowPage=0;columnPage=0;cellStyles={};target.__v12SheetMeta=decodeJacopoSheetMetadataV15('',1);
   if(fileName)name=fileName;target.querySelector('[data-v10-book-name]').value=name;draw();status.textContent=`${tab?'TSV':'CSV'} importé · enregistrement requis`;return;
  }
  const x=await v6LoadLib('xlsx'),wb=x.read(await blob.arrayBuffer(),{type:'array',cellFormula:true});
  const metaName=JACOPO_META_SHEET;
  const metaWs=wb.Sheets[metaName],metaRows=metaWs?x.utils.sheet_to_json(metaWs,{header:1,defval:'',raw:true}):[];
  const visibleNames=wb.SheetNames.filter(sheetName=>sheetName!==metaName);
  const meta=decodeJacopoSheetMetadataV15(metaRows?.[1]?.[0]||'',Math.max(1,visibleNames.length));
  if(metaWs&&!metaRows?.[1]?.[0])console.warn('Métadonnées Jacopo vides : aucune règle restaurée.');
  target.__v12SheetMeta=meta;cellStyles={};josForeign=wb.Props?.Author!=='Jacopo OS'&&!metaWs;
  sheets=visibleNames.map((sheetName,sheetIndex)=>{
   const ws=wb.Sheets[sheetName],data=x.utils.sheet_to_json(ws,{header:1,defval:'',raw:true});if(data.length>V18_SHEET_MAX_ROWS||data.some(row=>row.length>V18_SHEET_MAX_COLUMNS))throw new RangeError('Ce classeur dépasse la limite Jacopo de 10 000 lignes ou 200 colonnes par feuille.');const rows=data.map(row=>[...row]);
   Object.keys(ws).forEach(address=>{
    if(address[0]==='!')return;
    const cell=x.utils.decode_cell(address),format=String(ws[address]?.z||'');
    if(format){let kind=null;if(format.includes('%'))kind='percent';else if(/[€$£]/.test(format))kind='currency';else if(x.SSF?.is_date?.(format))kind='date';else if(/0|#/.test(format))kind='number';if(kind)cellStyles[`${sheetIndex}:${cell.r}:${cell.c}`]={format:kind};}
    if(ws[address]?.f){while(rows.length<=cell.r)rows.push([]);rows[cell.r][cell.c]='='+ws[address].f.replace(/^=/,'');}
   });
   const cols={};(ws['!cols']||[]).forEach((c,n)=>{if(c?.wpx)cols[n]=Math.round(c.wpx);});return {name:sheetName,data:rows.length?rows:[['']],...(Object.keys(cols).length?{cols}:{})};
  });
  if(!sheets.length)sheets=[{name:'Feuille 1',data:[['']]}];
  Object.assign(cellStyles,meta.cellStyles||{});columnFiltersBySheet={};active=0;selected={r:0,c:0};rowPage=0;columnPage=0;if(fileName)name=fileName;target.querySelector('[data-v10-book-name]').value=name;draw();status.textContent=`${sheets.length} feuille(s) importée(s)${Object.keys(meta.validations).length||Object.keys(meta.conditions).length?' · règles Jacopo restaurées':''}${Object.keys(meta.cellStyles||{}).length?' · styles restaurés':''}`;
 }
 if(item){try{await loadWorkbook(extra.blob||await v6GetItemBlob(item),item.name);}catch(e){status.textContent='Ouverture impossible';notify('Jacopo Tableur',e.message,'error');}}
 const nameInput=target.querySelector('[data-v10-book-name]');nameInput.onchange=()=>{name=nameInput.value||'Sans titre.xlsx';markDirty();};
 target.querySelector('[data-v6-action="new"]').onclick=()=>{if(!confirm('Créer un nouveau classeur ?'))return;snapshot();sheets=[{name:'Feuille 1',data:Array.from({length:40},()=>Array(16).fill(''))}];columnFiltersBySheet={};active=0;name='Sans titre.xlsx';nameInput.value=name;selected={r:0,c:0};rowPage=0;columnPage=0;draw();status.textContent='Nouveau classeur';};
 target.querySelector('[data-v6-action="open"]').onclick=()=>target.querySelector('[data-v10-sheet-file]').click();
 target.querySelector('[data-v10-sheet-file]').onchange=async e=>{const file=e.target.files?.[0];if(!file)return;try{await loadWorkbook(file,file.name);savedDriveId=null;}catch(err){notify('Import Tableur',err.message,'error');}};
 const changeRowPage=delta=>{const filtered=visibleSheetRowIndexes();const next=Math.max(0,Math.min(Math.ceil(filtered.length/rowsPerPage)-1,rowPage+delta));if(next===rowPage)return;rowPage=next;selected.r=filtered[next*rowsPerPage]??selected.r;selected.c=Math.max(columnPage*columnsPerPage,Math.min(selected.c,(columnPage+1)*columnsPerPage-1));draw();};
 const changeColumnPage=delta=>{const total=Math.min(V18_SHEET_MAX_COLUMNS,Math.max(12,current().data.reduce((max,row)=>Math.max(max,row.length),0))),next=Math.max(0,Math.min(Math.ceil(total/columnsPerPage)-1,columnPage+delta));if(next===columnPage)return;columnPage=next;selected.c=columnPage*columnsPerPage;draw();};
 target.querySelector('[data-v18-row-prev]').onclick=()=>changeRowPage(-1);target.querySelector('[data-v18-row-next]').onclick=()=>changeRowPage(1);target.querySelector('[data-v18-column-prev]').onclick=()=>changeColumnPage(-1);target.querySelector('[data-v18-column-next]').onclick=()=>changeColumnPage(1);
 target.querySelector('[data-v6-action="save"]').onclick=()=>save();
 target.querySelector('[data-v10-xlsx]').onclick=async()=>{try{const {x,wb}=await buildWorkbook();v6Download(new Blob([x.write(wb,{bookType:'xlsx',type:'array'})],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),v10SafeFileBase(name,'xlsx'));}catch(e){notify('Export XLSX',e.message,'error');}};
 target.querySelector('[data-v10-csv]').onclick=()=>{const values=current().data.map(row=>row.map(value=>typeof value==='string'&&value.startsWith('=')?formulaValue(value):value));const csv=serializeDelimitedTextV14(values,';',{bom:true,safeForSpreadsheet:true});v6Download(new Blob([csv],{type:'text/csv;charset=utf-8'}),v10SafeFileBase(name,'csv'));notify('Export CSV','Export UTF-8 avec valeurs calculées et protection des cellules interprétables comme formules.','success');};
 target.querySelector('[data-v10-print]').onclick=()=>{const w=window.open('','_blank');if(!w)return notify('Impression','Autorisez les fenêtres pop-up pour imprimer.');const rows=current().data.map((row,r)=>`<tr>${row.map((v,c)=>`<td>${escapeHtml(displayValue(v,r,c))}</td>`).join('')}</tr>`).join('');w.document.write(`<html lang="fr"><meta charset="utf-8"><title>${escapeHtml(name)}</title><style>body{font:12px system-ui}table{border-collapse:collapse;width:100%}td{border:1px solid #999;padding:5px}</style><h1>${escapeHtml(current().name)}</h1><table>${rows}</table></html>`);w.document.close();w.print();};
 target.querySelector('[data-v10-undo]').onclick=()=>{if(!undo.length)return;redo.push({sheets:v10Clone(sheets),active,selected:{...selected},cellStyles:v10Clone(cellStyles),sheetMeta:v10Clone(target.__v12SheetMeta||{})});const prev=undo.pop();sheets=prev.sheets;active=prev.active;selected=prev.selected;cellStyles=prev.cellStyles;if(prev.sheetMeta)restoreMeta(prev.sheetMeta);draw();markDirty();};
 target.querySelector('[data-v10-redo]').onclick=()=>{if(!redo.length)return;undo.push({sheets:v10Clone(sheets),active,selected:{...selected},cellStyles:v10Clone(cellStyles),sheetMeta:v10Clone(target.__v12SheetMeta||{})});const next=redo.pop();sheets=next.sheets;active=next.active;selected=next.selected;cellStyles=next.cellStyles;if(next.sheetMeta)restoreMeta(next.sheetMeta);draw();markDirty();};
 target.querySelector('[data-v10-add-row]').onclick=()=>{if(current().data.length>=V18_SHEET_MAX_ROWS)return notify('Tableur','La limite de 10 000 lignes par feuille est atteinte.','error');snapshot();current().data.push(Array(Math.max(16,current().data.reduce((m,r)=>Math.max(m,r.length),0))).fill(''));rowPage=Math.floor((current().data.length-1)/rowsPerPage);selected.r=current().data.length-1;draw();markDirty();};
 target.querySelector('[data-v10-add-col]').onclick=()=>{const count=current().data.reduce((m,r)=>Math.max(m,r.length),0);if(count>=V18_SHEET_MAX_COLUMNS)return notify('Tableur','La limite de 200 colonnes par feuille est atteinte.','error');snapshot();current().data.forEach(r=>r.push(''));columnPage=Math.floor(count/columnsPerPage);selected.c=count;draw();markDirty();};
 target.querySelector('[data-v10-formula]').onchange=()=>{snapshot();ensureSize(selected.r,selected.c);current().data[selected.r][selected.c]=formula.value;draw();selectCell(selected.r,selected.c,false);markDirty();};
 cellName.onchange=()=>{const m=/^([A-Z]+)(\d+)$/i.exec(cellName.value.trim());if(!m){cellName.value=`${v10ColumnName(selected.c)}${selected.r+1}`;return;}let c=0;for(const letter of m[1].toUpperCase())c=c*26+letter.charCodeAt(0)-64;selectCell(Math.max(0,Number(m[2])-1),Math.max(0,c-1));};
 target.querySelector('[data-v10-format]').onchange=e=>{const key=`${active}:${selected.r}:${selected.c}`;cellStyles[key]={...(cellStyles[key]||{}),format:e.target.value};const input=gridHost.querySelector('.v10-cell-selected input');if(input){const raw=current().data[selected.r][selected.c];input.value=displayValue(raw,selected.r,selected.c);}markDirty();};
 target.querySelector('[data-v10-cell-color]').onchange=e=>{cellStyles[`${active}:${selected.r}:${selected.c}`]={...(cellStyles[`${active}:${selected.r}:${selected.c}`]||{}),background:e.target.value};draw();markDirty();};
 target.querySelector('[data-v10-bold]').onclick=()=>{const key=`${active}:${selected.r}:${selected.c}`;cellStyles[key]={...(cellStyles[key]||{}),bold:!cellStyles[key]?.bold};draw();markDirty();};
 target.querySelector('[data-v10-clear-format]').onclick=()=>{delete cellStyles[`${active}:${selected.r}:${selected.c}`];draw();markDirty();};
 target.querySelector('[data-v10-sort]').onclick=()=>{snapshot();const col=selected.c,header=current().data[0],rest=current().data.slice(1).sort((a,b)=>String(a[col]??'').localeCompare(String(b[col]??''),'fr',{numeric:true}));current().data=[header,...rest];rowPage=0;selected.r=0;draw();markDirty();};
 target.querySelector('[data-v10-filter]').oninput=e=>{filter=e.target.value.toLocaleLowerCase('fr');rowPage=0;const matches=visibleSheetRowIndexes();if(matches.length&&!matches.includes(selected.r))selected.r=matches[0];draw();};
 target.querySelector('[data-v10-chart]').onclick=()=>{const rows=current().data.slice(1).filter(r=>r[0]!==''&&Number.isFinite(Number(r[1])));if(!rows.length)return notify('Graphique','Ajoutez les libellés en colonne A et les valeurs numériques en colonne B.');const overlay=document.createElement('div');overlay.className='v10-chart-overlay';overlay.innerHTML='<section><header><b>Graphique du classeur</b><button type="button" aria-label="Fermer">×</button></header><label>Type <select><option value="bar">Histogramme</option><option value="line">Courbe</option></select></label><canvas width="860" height="420"></canvas><button type="button" data-v10-chart-download>Exporter PNG</button></section>';document.body.append(overlay);const canvas=overlay.querySelector('canvas'),ctx=canvas.getContext('2d');const paint=()=>{ctx.clearRect(0,0,canvas.width,canvas.height);const max=Math.max(1,rows.reduce((m,r)=>Math.max(m,Number(r[1])||0),0)),type=overlay.querySelector('select').value,step=760/rows.length;ctx.strokeStyle='#8c98a9';ctx.beginPath();ctx.moveTo(55,20);ctx.lineTo(55,360);ctx.lineTo(835,360);ctx.stroke();ctx.font='13px system-ui';rows.forEach((r,i)=>{const x=65+i*step+step/2,y=340-Number(r[1])/max*290;ctx.fillStyle='#477dc5';if(type==='bar')ctx.fillRect(x-step*.24,y,step*.48,340-y);else{if(i===0)ctx.beginPath(),ctx.moveTo(x,y);else ctx.lineTo(x,y);if(i===rows.length-1)ctx.stroke();ctx.beginPath();ctx.arc(x,y,4,0,Math.PI*2);ctx.fill();}ctx.fillStyle='#64748b';ctx.fillText(String(r[0]).slice(0,12),x-step*.3,386);});};overlay.querySelector('select').onchange=paint;paint();overlay.querySelector('header button').onclick=()=>overlay.remove();overlay.querySelector('[data-v10-chart-download]').onclick=()=>canvas.toBlob(blob=>{if(blob)v6Download(blob,'graphique.png');else notify('Graphique','Impossible de créer l’image PNG dans ce navigateur.','error');},'image/png');};

 const josEach=(g,f)=>{for(let r=g.r1;r<=g.r2;r++)for(let c=g.c1;c<=g.c2;c++)f(r,c,`${active}:${r}:${c}`);};
 const josBig=g=>{if((g.r2-g.r1+1)*(g.c2-g.c1+1)>40000){notify('Tableur','Sélection trop grande : 40 000 cellules au maximum.','error');return true;}ensureSize(g.r2,g.c2);return false;};
 /* Interface utilisée par le ruban : plages, styles, largeurs. */
 target.__jos={
  get sel(){return {...selected};},get sheet(){return active;},get data(){return current().data;},value:(r,c)=>formulaValue(current().data[r]?.[c]??''),shown:(r,c)=>displayValue(current().data[r]?.[c]??'',r,c),styleOf:(r,c)=>cellStyles[`${active}:${r}:${c}`]||{},select:(r,c)=>selectCell(r,c),get undo(){return undo.length;},
  style(g,p){if(josBig(g))return;snapshot();josEach(g,(r,c,k)=>{const n={...(cellStyles[k]||{}),...(typeof p==='function'?p(r,c,cellStyles[k]||{}):p)};for(const q of Object.keys(n))if(n[q]===null||n[q]===undefined||n[q]===false||n[q]==='')delete n[q];if(Object.keys(n).length)cellStyles[k]=n;else delete cellStyles[k];});draw();markDirty();},
  fill(g,f){if(josBig(g))return;snapshot();josEach(g,(r,c)=>{current().data[r][c]=f(r,c,current().data[r][c]);});draw();markDirty();},
  insertRow(at,n=1){snapshot();const w=Math.max(16,...current().data.slice(0,50).map(r=>r.length));for(let i=0;i<n;i++)current().data.splice(at,0,Array(w).fill(''));shiftKeys((r,c)=>[r>=at?r+n:r,c]);shiftRefs('r',at,n);draw();markDirty();},
  removeRow(at,n=1){snapshot();current().data.splice(at,n);if(!current().data.length)current().data.push(Array(16).fill(''));shiftKeys((r,c)=>r>=at&&r<at+n?null:[r>=at+n?r-n:r,c]);shiftRefs('r',at,-n);selected.r=Math.min(selected.r,current().data.length-1);draw();markDirty();},
  insertCol(at,n=1){snapshot();for(const row of current().data){while(row.length<at)row.push('');row.splice(at,0,...Array(n).fill(''));}shiftKeys((r,c)=>[r,c>=at?c+n:c]);shiftRefs('c',at,n);draw();markDirty();},
  removeCol(at,n=1){snapshot();for(const row of current().data)row.splice(at,n);shiftKeys((r,c)=>c>=at&&c<at+n?null:[r,c>=at+n?c-n:c]);shiftRefs('c',at,-n);draw();markDirty();},
  width(c,w){const s=current();s.cols={...(s.cols||{}),[c]:Math.max(24,Math.min(600,Math.round(w)))};markDirty();},widths:()=>current().cols||{},
  sort(g,col,dir){snapshot();const d=current().data,rows=d.slice(g.r1,g.r2+1).map((row,i)=>({i:g.r1+i,row:row.slice(g.c1,g.c2+1),st:Array.from({length:g.c2-g.c1+1},(_,j)=>cellStyles[`${active}:${g.r1+i}:${g.c1+j}`]),v:formulaValue(row[col])}));const n=v=>v===''||v===null||v===undefined?null:Number.isFinite(Number(v))?Number(v):String(v);rows.sort((a,b)=>{const x=n(a.v),y=n(b.v);if(x===null||y===null)return x===y?0:x===null?1:-1;return dir*(typeof x==='number'&&typeof y==='number'?x-y:typeof x==='number'?-1:typeof y==='number'?1:x.localeCompare(y,'fr',{numeric:true}));});rows.forEach((o,i)=>o.row.forEach((v,j)=>{d[g.r1+i][g.c1+j]=typeof v==='string'&&v[0]==='='?translateFormulaReferencesV16(v,g.r1+i-o.i,0):v;const k=`${active}:${g.r1+i}:${g.c1+j}`;if(o.st[j])cellStyles[k]=o.st[j];else delete cellStyles[k];}));draw();markDirty();},
  save:()=>save(),get dirty(){return /non enregistr|Modification|attente/i.test(status.textContent);},get drive(){return josForeign?null:savedDriveId;},get name(){return name;},rename(n){name=n;target.querySelector('[data-v10-book-name]').value=n;markDirty();},
  removeSheet(){if(sheets.length<2)return false;snapshot();const a=active;sheets.splice(a,1);const m={};for(const [k,v] of Object.entries(cellStyles)){const [s,r,c]=k.split(':').map(Number);if(s!==a)m[`${s>a?s-1:s}:${r}:${c}`]=v;}cellStyles=m;active=Math.max(0,a-1);selected={r:0,c:0};draw();markDirty();return true;}
 };
/* Lignes ou colonnes insérées ou supprimées : les formules de la feuille suivent. */
 const shiftRefs=(axis,at,n)=>{const col=t=>[...t.toUpperCase()].reduce((a,k)=>a*26+k.charCodeAt(0)-64,0)-1,move=(v,end)=>{if(n>0)return v>=at?v+n:v;const z=at-n;if(v>=z)return v+n;if(v<at)return v;return end==='a'?at:end==='b'?at-1:null;},one=(x,C,y,R,end)=>{let c=col(C),r=Number(R)-1;if(axis==='r')r=move(r,end);else c=move(c,end);return r===null||c===null||r<0||c<0?'#REF!':`${x}${v10ColumnName(c)}${y}${r+1}`;};
  for(const row of current().data)for(let i=0;i<row.length;i++){const v=row[i];if(typeof v!=='string'||v[0]!=='=')continue;row[i]=v.replace(/"[^"]*"|(\$?)([A-Z]{1,3})(\$?)(\d{1,5}):(\$?)([A-Z]{1,3})(\$?)(\d{1,5})(?!\d)|(?<![A-Z\d.])(\$?)([A-Z]{1,3})(\$?)(\d{1,5})(?![\d(A-Z_.])/gi,(m,x,C,y,R,x2,C2,y2,R2,a,B,c,D)=>m[0]==='"'?m:C?`${one(x,C,y,R,'a')}:${one(x2,C2,y2,R2,'b')}`:one(a,B,c,D));}};
 const shiftKeys=f=>{const m={};for(const [k,v] of Object.entries(cellStyles)){const [s,r,c]=k.split(':').map(Number);if(s!==active){m[k]=v;continue;}const n=f(r,c);if(n)m[`${s}:${n[0]}:${n[1]}`]=v;}cellStyles=m;};
 target.__v13WorkbookApi={
  getProject:()=>normalizeJacopoWorkbookProjectV14({format:'jacopo-workbook',version:2,name,sheets:v10Clone(sheets),activeSheet:active,metadata:{validations:target.__v12SheetMeta?.validations||{},conditions:target.__v12SheetMeta?.conditions||{},cellStyles:v10Clone(cellStyles),frozenColumns:target.__v12SheetMeta?.frozenColumns||0,frozenRows:target.__v12SheetMeta?.frozenRows||0,frozenColumnsBySheet:target.__v12SheetMeta?.frozenColumnsBySheet||[],frozenRowsBySheet:target.__v12SheetMeta?.frozenRowsBySheet||[]}}),
  importProject:project=>{const clean=normalizeJacopoWorkbookProjectV14(project);if(!confirm('Remplacer le classeur actuellement ouvert par ce projet Jacopo ?'))return false;sheets=clean.sheets.map(s=>({name:s.name,data:s.data}));columnFiltersBySheet={};active=clean.activeSheet;selected={r:0,c:0};cellStyles=v10Clone(clean.metadata.cellStyles||{});const meta=target.__v12SheetMeta||{validations:{},conditions:{}};meta.validations=meta.validations||{};meta.conditions=meta.conditions||{};Object.keys(meta.validations).forEach(key=>delete meta.validations[key]);Object.assign(meta.validations,clean.metadata.validations||{});Object.keys(meta.conditions).forEach(key=>delete meta.conditions[key]);Object.assign(meta.conditions,clean.metadata.conditions||{});meta.cellStyles=v10Clone(clean.metadata.cellStyles||{});meta.frozenColumns=clean.metadata.frozenColumns||0;meta.frozenRows=clean.metadata.frozenRows||0;meta.frozenColumnsBySheet=clean.metadata.frozenColumnsBySheet||clean.sheetMetadata.map(x=>x.frozenColumns||0);meta.frozenRowsBySheet=clean.metadata.frozenRowsBySheet||clean.sheetMetadata.map(x=>x.frozenRows||0);target.__v12SheetMeta=meta;name=clean.name.endsWith('.xlsx')?clean.name:`${clean.name}.xlsx`;target.querySelector('[data-v10-book-name]').value=name;draw();const freezeOn=Number(meta.frozenColumnsBySheet?.[active]??(active===0?meta.frozenColumns:0))===1;const freezeRowOn=Number(meta.frozenRowsBySheet?.[active]??(active===0?meta.frozenRows:0))>0;target.querySelector('[data-v10-grid]')?.classList.toggle('v11-freeze-first-col',freezeOn);target.querySelector('[data-v10-grid]')?.classList.toggle('v14-freeze-header-row',freezeRowOn);const freezeButton=target.querySelector('[data-v11-freeze]');if(freezeButton){freezeButton.setAttribute('aria-pressed',String(freezeOn));freezeButton.textContent=freezeOn?'Libérer la colonne':'Geler la première colonne';}target.querySelector('[data-v10-sheet-tab].active')?.click();markDirty();status.textContent='Projet Jacopo V14 importé · enregistrement requis';return true;},
  setFrozenColumns:value=>{target.__v12SheetMeta=target.__v12SheetMeta||{validations:{},conditions:{}};target.__v12SheetMeta.frozenColumns=value?1:0;const table=target.querySelector('[data-v10-grid]');table?.classList.toggle('v11-freeze-first-col',!!value);const button=target.querySelector('[data-v11-freeze]');if(button){button.setAttribute('aria-pressed',String(!!value));button.textContent=value?'Libérer la colonne':'Geler la première colonne';}},
  getActiveSelection:()=>({...selected}),
  fillRange:(endAddress,direction='down')=>{
   const end=parseCellAddressV16(endAddress);if(!end)return false;
   const start={row:selected.r,column:selected.c};
   if(direction==='down'&&(end.column!==start.column||end.row<=start.row))return false;
   if(direction==='right'&&(end.row!==start.row||end.column<=start.column))return false;
   if(!['down','right'].includes(direction))return false;
   const source=current().data[start.row]?.[start.column]??'';snapshot();
   const rowEnd=direction==='down'?end.row:start.row,columnEnd=direction==='right'?end.column:start.column;
   for(let row=start.row;row<=rowEnd;row++)for(let column=start.column;column<=columnEnd;column++){
    const rowOffset=row-start.row,columnOffset=column-start.column;
    ensureSize(row,column);
    current().data[row][column]=typeof source==='string'&&source.startsWith('=')?translateFormulaReferencesV16(source,rowOffset,columnOffset):source;
   }
   draw();selectCell(start.row,start.column,false);markDirty();return (rowEnd-start.row+1)*(columnEnd-start.column+1)-1;
  },
  pasteMatrix:(startRow,startColumn,matrix)=>{
   const row=Number(startRow),column=Number(startColumn);
   if(!Number.isInteger(row)||!Number.isInteger(column)||row<0||column<0||row>=10000||column>=200||!Array.isArray(matrix))return false;
   const rows=matrix.slice(0,10000-row);let count=0;
   if(rows.reduce((total,cells)=>total+(Array.isArray(cells)?Math.min(cells.length,200-column):0),0)>200000)throw new RangeError('Le collage dépasse 200 000 cellules.');
   snapshot();
   rows.forEach((cells,rowOffset)=>{if(!Array.isArray(cells))return;cells.slice(0,200-column).forEach((value,columnOffset)=>{ensureSize(row+rowOffset,column+columnOffset);current().data[row+rowOffset][column+columnOffset]=String(value??'');count++;});});
   draw();selectCell(row,column,false);markDirty();return count;
  },
  sortRowsV36:(options={})=>{
   const sorted=sortMatrixRowsV36(current().data,options,(value,row,column)=>displayValue(value,row,column));
   if(sorted.error)return sorted;
   if(!sorted.changed)return {...sorted,updated:false};
   snapshot();
   const destinations=new Map(sorted.sourceRows.map((sourceRow,offset)=>[sourceRow,sorted.startRow+offset]));
   const remapKeyedRows=source=>{
    const output={...source};
    const moves=[];
    for(const [key,value] of Object.entries(source||{})){
     const match=/^(\d+):(\d+):(\d+)$/.exec(key);
     if(!match||Number(match[1])!==active)continue;
     const destination=destinations.get(Number(match[2]));
     if(destination===undefined)continue;
     moves.push([key,`${active}:${destination}:${match[3]}`,value]);
    }
    moves.forEach(([from])=>delete output[from]);
    moves.forEach(([,to,value])=>{output[to]=value;});
    return output;
   };
   current().data=remapSortedFormulaReferencesV36(sorted.matrix,sorted.sourceRows,sorted.startRow,translateFormulaReferencesV16);
   cellStyles=remapKeyedRows(cellStyles);
   if(target.__v12SheetMeta){
    const validations=target.__v12SheetMeta.validations||(target.__v12SheetMeta.validations={}),remappedValidations=remapKeyedRows(validations);
    Object.keys(validations).forEach(key=>delete validations[key]);
    Object.assign(validations,remappedValidations);
    target.__v12SheetMeta.cellStyles=v10Clone(cellStyles);
   }
   if(destinations.has(selected.r))selected.r=destinations.get(selected.r);
   rowPage=0;
   draw();
   markDirty();
   return {...sorted,updated:true};
  },
  sortRowsV37:(options={})=>{
   const sorted=sortMatrixRowsV37(current().data,options,(value,row,column)=>displayValue(value,row,column));
   if(sorted.error)return sorted;
   if(!sorted.changed)return {...sorted,updated:false};
   snapshot();
   const destinations=new Map(sorted.sourceRows.map((sourceRow,offset)=>[sourceRow,sorted.startRow+offset]));
   const remapKeyedRows=source=>{
    const output={...source};
    const moves=[];
    for(const [key,value] of Object.entries(source||{})){
     const match=/^(\d+):(\d+):(\d+)$/.exec(key);
     if(!match||Number(match[1])!==active)continue;
     const destination=destinations.get(Number(match[2]));
     if(destination===undefined)continue;
     moves.push([key,`${active}:${destination}:${match[3]}`,value]);
    }
    moves.forEach(([from])=>delete output[from]);
    moves.forEach(([,to,value])=>{output[to]=value;});
    return output;
   };
   current().data=remapSortedFormulaReferencesV36(sorted.matrix,sorted.sourceRows,sorted.startRow,translateFormulaReferencesV16);
   cellStyles=remapKeyedRows(cellStyles);
   if(target.__v12SheetMeta){
    const validations=target.__v12SheetMeta.validations||(target.__v12SheetMeta.validations={}),remappedValidations=remapKeyedRows(validations);
    Object.keys(validations).forEach(key=>delete validations[key]);
    Object.assign(validations,remappedValidations);
    target.__v12SheetMeta.cellStyles=v10Clone(cellStyles);
   }
   if(destinations.has(selected.r))selected.r=destinations.get(selected.r);
   rowPage=0;
   draw();
   markDirty();
   return {...sorted,updated:true};
  },
  getName:()=>name,
  getCurrentData:()=>v10Clone(current().data),
  getFiltersV38:()=>v10Clone(activeColumnFilters()),
  previewFiltersV38:options=>filterMatrixRowsV38(current().data,options,(value,row,column)=>displayValue(value,row,column)),
  setFiltersV38:options=>{
   const countColumns=Math.max(1,current().data.reduce((max,row)=>Math.max(max,Array.isArray(row)?row.length:0),0));
   const normalized=normalizeFilterConfigV38(options,countColumns);if(normalized.error)return normalized;
   const result=filterMatrixRowsV38(current().data,normalized,(value,row,column)=>displayValue(value,row,column));if(result.error)return result;
   columnFiltersBySheet[active]=normalized;rowPage=0;
   if(!result.visibleRows.includes(selected.r))selected.r=result.visibleRows[0]??0;
   draw();return {...result,updated:true};
  }
 };
 draw();
 const openFormulaGuide=()=>{
  const existing=document.getElementById('v20-formula-guide');if(existing){existing.remove();return;}
  const returnFocus=target.querySelector('[data-v20-formula-help]');
  const backdrop=document.createElement('div');backdrop.className='v20-formula-backdrop';backdrop.id='v20-formula-guide';
  const dialog=document.createElement('section');dialog.className='v20-formula-dialog';dialog.setAttribute('role','dialog');dialog.setAttribute('aria-modal','true');dialog.setAttribute('aria-labelledby','v20-formula-title');
  const header=document.createElement('header');header.className='v20-formula-heading';
  const heading=document.createElement('div');const title=document.createElement('strong');title.id='v20-formula-title';title.textContent='Guide des formules V34';const subtitle=document.createElement('small');subtitle.textContent='Calculs, statistiques, recherches, dates, heures, texte, contrôles et logique avancée · exemples prêts à insérer';heading.append(title,subtitle);
  const close=document.createElement('button');close.type='button';close.className='v20-formula-close';close.textContent='×';close.setAttribute('aria-label','Fermer le guide');
  header.append(heading,close);
  const search=document.createElement('input');search.type='search';search.className='v20-formula-search';search.placeholder='Rechercher une fonction…';search.setAttribute('aria-label','Rechercher une fonction');
  const list=document.createElement('div');list.className='v20-formula-list';list.setAttribute('role','list');
  const note=document.createElement('p');note.className='v20-formula-note';note.textContent='Les arguments sont séparés par des points-virgules ; les décimales utilisent un point. Les taux financiers sont exprimés par période. VAN actualise les flux à partir de la première période ; TRI peut avoir plusieurs solutions. ECARTYPE.P et VAR.P décrivent une population, tandis que les variantes .STANDARD et .S utilisent un échantillon. QUARTILE.INCLURE et CENTILE.INCLURE utilisent l’interpolation inclusive ; les moyennes géométrique et harmonique exigent des valeurs strictement positives. Les fonctions de régression appairent les valeurs numériques correspondantes ; les lignes où l’une des deux valeurs est vide ou textuelle sont ignorées. CORREL et RSQ nécessitent une variation dans les deux séries ; PENTE nécessite une variation de x. NB.SI.ENS, SOMME.SI.ENS et MOYENNE.SI.ENS combinent plusieurs critères ; NB.SI, SOMME.SI et MOYENNE.SI appliquent un critère unique. Les critères texte prennent en charge les opérateurs et jokers * et ? (préfixe ~ pour les échapper). SOMMEPROD multiplie des plages de mêmes dimensions et traite les cellules non numériques comme zéro. MAX.SI.ENS et MIN.SI.ENS retournent les extrêmes des valeurs qui satisfont tous les critères ; les erreurs de la plage cible ne sont propagées que pour les lignes sélectionnées. NBVAL compte aussi les cellules contenant une formule renvoyant un texte vide ; NB.VIDE compte les cellules réellement vides et les formules renvoyant un texte vide. RECHERCHEX recherche dans une ligne ou une colonne ; les modes de correspondance -1, 0, 1 et 2 sont pris en charge, ainsi que la recherche inversée -1. Les modes de recherche binaires 2 et -2 ne sont pas pris en charge. TEXTEAVANT et TEXTEAPRES prennent en charge les occurrences positives ou négatives, le mode insensible à la casse et match_end ; JOINDRE.TEXTE peut ignorer les éléments vides ; CONCAT et JOINDRE.TEXTE aplatissent les plages dans l’ordre des lignes. Les textes résultants sont limités à 32 767 caractères. FIN.MOIS et MOIS.DECALER utilisent les dates sérielles du classeur ; NB.JOURS.OUVRES et JOUR.OUVRE excluent les samedis et dimanches, et acceptent une plage facultative de jours fériés. ESTNUM, ESTTEXTE, ESTVIDE, ESTERREUR, ESTNA et ESTLOGIQUE contrôlent le type ou l’état d’une valeur ; ESTPAIR et ESTIMPAIR vérifient la parité après troncature vers zéro. ESTVIDE exige une référence directe et ne considère pas une formule renvoyant une chaîne vide comme une cellule vide. V32 ajoute SI, SI.CONDITIONS, SI.MULTIPLE et CHOISIR avec évaluation paresseuse : seules les conditions nécessaires et la branche sélectionnée sont calculées. SI.NON.DISP remplace uniquement #N/A ; les autres erreurs restent visibles. OU.EXCLUSIF accepte des arguments logiques ou numériques scalaires et renvoie VRAI si leur nombre de résultats vrais est impair. SI.MULTIPLE compare les textes sans distinction de casse, tout en distinguant nombres et textes. SI.CONDITIONS renvoie #N/A si aucune condition ne correspond. V33 ajoute TEMPS, HEURE, MINUTE, SECONDE, JOURS, NO.SEMAINE.ISO, DATEVAL et TEMPSVAL ; V34 ajoute MAJUSCULE, MINUSCULE, SUPPRESPACE, NBCAR, GAUCHE, DROITE, STXT, CHERCHE, TROUVE et SUBSTITUE ; les heures sont des fractions de journée, les dates acceptent les formes ISO et JJ/MM/AAAA, et les dates calculées utilisent le calendrier UTC du classeur. Les dates textuelles autres que ces formats ne sont pas interprétées automatiquement. Ces fonctions sont exécutées localement dans le navigateur.';
  const render=()=>{
   const query=search.value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('fr-FR').trim();
   const entries=JACOPO_V34_FORMULA_GUIDE.filter(item=>`${item.name} ${item.excel} ${item.category} ${item.description}`.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('fr-FR').includes(query));
   list.replaceChildren();
   if(!entries.length){const empty=document.createElement('p');empty.className='v20-formula-empty';empty.textContent='Aucune fonction correspondante.';list.append(empty);return;}
   entries.forEach(item=>{
    const row=document.createElement('article');row.className='v20-formula-row';row.dataset.category=item.category;row.setAttribute('role','listitem');
    const meta=document.createElement('div');meta.className='v20-formula-meta';
    const name=document.createElement('strong');name.textContent=item.name;
    const category=document.createElement('small');category.textContent=`${item.category} · Excel : ${item.excel}`;if(item.category==='Finance')category.className='v21-finance-category';if(item.category==='Logique et contrôle')category.className='v31-logic-category';if(item.category==='Logique avancée')category.className='v32-logic-advanced-category';if(item.category==='Statistiques')category.className='v22-statistics-category';if(item.category==='Régression')category.className='v23-regression-category';if(item.category==='Classement')category.className='v24-ranking-category';if(item.category==='Critères multiples')category.className='v25-criteria-category';if(item.category==='Critères simples')category.className='v26-simple-criteria-category';if(item.category==='Calcul matriciel')category.className='v26-array-category';if(item.category==='Agrégats conditionnels')category.className='v27-conditional-aggregate-category';if(item.category==='Comptage')category.className='v27-count-category';if(item.category==='Recherche moderne')category.className='v28-lookup-category';if(item.category==='Texte moderne')category.className='v29-text-category';if(item.category==='Dates et jours ouvrés')category.className='v30-date-category';if(item.category==='Dates et heures')category.className='v33-date-time-category';if(item.category==='Texte')category.className='v34-text-category';if(item.category==='Texte avancé')category.className='v34-text-advanced-category';
    const description=document.createElement('p');description.textContent=item.description;
    const syntax=document.createElement('code');syntax.textContent=item.syntax;
    meta.append(name,category,description,syntax);
    const example=document.createElement('button');example.type='button';example.className='v20-formula-use';example.textContent='Insérer';
    example.setAttribute('aria-label',`Insérer l’exemple ${item.example}`);
    example.addEventListener('click',()=>{
     snapshot();ensureSize(selected.r,selected.c);current().data[selected.r][selected.c]=item.example;backdrop.remove();draw();selectCell(selected.r,selected.c,false);markDirty();formula.focus();
    });
    row.append(meta,example);list.append(row);
   });
  };
  const closeDialog=()=>{backdrop.remove();returnFocus?.focus?.();};
  close.addEventListener('click',closeDialog);backdrop.addEventListener('pointerdown',event=>{if(event.target===backdrop)closeDialog();});
 dialog.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();closeDialog();return;}if(event.key==='Tab'){const controls=[close,end,...actions.querySelectorAll('button')].filter(el=>el.isConnected&&!el.disabled);if(event.shiftKey&&document.activeElement===controls[0]){event.preventDefault();controls.at(-1)?.focus();}else if(!event.shiftKey&&document.activeElement===controls.at(-1)){event.preventDefault();controls[0]?.focus();}}});
  backdrop.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();closeDialog();return;}if(event.key==='Tab'){const controls=[close,search,...list.querySelectorAll('button')].filter(el=>el.isConnected&&!el.disabled);if(event.shiftKey&&document.activeElement===controls[0]){event.preventDefault();controls.at(-1)?.focus();}else if(!event.shiftKey&&document.activeElement===controls.at(-1)){event.preventDefault();controls[0]?.focus();}}});
  search.addEventListener('input',render);dialog.append(header,search,list,note);backdrop.append(dialog);document.body.append(backdrop);render();search.focus();
 };
 target.querySelector('[data-v20-formula-help]').addEventListener('click',openFormulaGuide);
}

/* Présentation : projet Jacopo éditable, export PPTX et mode diaporama. */
async function v10RenderSlides(target,extra={}){
 let slides=[{title:'Bienvenue',body:'Votre présentation Jacopo OS',image:null,background:'#ffffff',notes:'',transition:'fade'}],active=0,name='Sans titre.pptx',projectDriveId=null,pptxDriveId=null;
 const item=extra.itemId?state.items.find(x=>x.id===extra.itemId):null;if(item)name=item.name.replace(/\.jdeck\.json$/i,'.pptx');
 target.innerHTML=`${v6DocumentHeader('Jacopo Présentation',`<input class="v6-inline-name" data-v10-deck-name value="${escapeHtml(name)}" aria-label="Nom de la présentation"><button class="tool-button" data-v10-slide-new>Nouveau</button><button class="tool-button" data-v10-slide-add>＋ Diapositive</button><button class="tool-button" data-v10-slide-duplicate>Dupliquer</button><button class="tool-button" data-v10-slide-delete>Supprimer</button><button class="tool-button" data-v10-project-save>Enregistrer Drive</button><button class="tool-button" data-v10-project-export>Projet Jacopo</button><button class="tool-button" data-v10-project-open>Ouvrir projet</button><button class="tool-button" data-v10-slide-up>Monter</button><button class="tool-button" data-v10-slide-down>Descendre</button><button class="tool-button" data-v10-pptx-export>Exporter PPTX</button><button class="tool-button" data-v10-pdf-export>PDF / Imprimer</button><button class="primary-button" data-v10-present>Présenter</button>`)}
 <div class="v10-slides-workspace"><aside class="v10-slides-rail"><div class="v10-slides-rail-head"><b>Diapositives</b><span data-v10-slide-count>1</span></div><div data-v10-slide-list></div><button type="button" class="tool-button" data-v10-slide-rail-add>＋ Ajouter</button></aside><main class="v10-slide-workarea"><div class="v10-slide-stage"><article class="v10-slide-canvas" data-v10-slide-canvas><input data-v10-slide-title value="Bienvenue" aria-label="Titre de la diapositive"><textarea data-v10-slide-body aria-label="Contenu de la diapositive">Votre présentation Jacopo OS</textarea><img data-v10-slide-image alt="Visuel de la diapositive" hidden></article></div><div class="v10-slide-notes"><label>Notes du présentateur<textarea data-v10-slide-notes rows="2" placeholder="Notes privées pour accompagner cette diapositive…"></textarea></label></div></main><aside class="v10-slide-inspector"><b>Inspecteur</b><label>Thème<select data-v10-slide-theme><option value="light">Clair</option><option value="dark">Sombre</option><option value="blue">Bleu</option><option value="sand">Sable</option></select></label><label>Transition<select data-v11-slide-transition><option value="none">Aucune</option><option value="fade" selected>Fondu</option><option value="slide">Glissement</option><option value="zoom">Zoom doux</option></select></label><label>Disposition<select data-v10-slide-layout><option value="title">Titre et texte</option><option value="title-only">Titre seul</option><option value="quote">Citation</option></select></label><label>Couleur de fond<input type="color" data-v10-slide-color value="#ffffff"></label><label class="v10-file-action">Ajouter une image<input type="file" data-v10-slide-image-file accept="image/*" hidden></label><button type="button" class="tool-button" data-v10-slide-remove-image>Retirer l’image</button><p class="v8-hint">Le projet Jacopo (.jdeck.json) conserve titres, contenus, images intégrées, thèmes, notes et transitions. Le fichier PPTX est un export de présentation.</p></aside></div><input type="file" data-v10-project-file accept=".jdeck.json,.json" hidden><div class="v6-doc-foot">Les projets Jacopo sont modifiables. L’ouverture et l’édition de PPTX tiers ne sont pas encore prises en charge ; les exports PPTX sont compatibles avec PowerPoint et les logiciels de présentation qui lisent ce format.</div>`;
 const status=target.querySelector('[data-save-state]'),title=target.querySelector('[data-v10-slide-title]'),body=target.querySelector('[data-v10-slide-body]'),notes=target.querySelector('[data-v10-slide-notes]'),nameInput=target.querySelector('[data-v10-deck-name]'),canvas=target.querySelector('[data-v10-slide-canvas]');
 const sync=()=>{if(!slides[active])return;slides[active]={...slides[active],title:title.value,body:body.value,notes:notes.value,background:target.querySelector('[data-v10-slide-color]').value,theme:target.querySelector('[data-v10-slide-theme]').value,layout:target.querySelector('[data-v10-slide-layout]').value,transition:target.querySelector('[data-v11-slide-transition]')?.value||slides[active].transition||'fade'};};
 const drawList=()=>{target.querySelector('[data-v10-slide-list]').innerHTML=slides.map((s,i)=>`<button type="button" class="v10-slide-thumb ${i===active?'active':''}" data-v10-slide-index="${i}"><span>${i+1}</span><b>${escapeHtml(s.title||'Sans titre')}</b><small>${escapeHtml((s.body||'').slice(0,45))}</small></button>`).join('');target.querySelector('[data-v10-slide-count]').textContent=String(slides.length);target.querySelectorAll('[data-v10-slide-index]').forEach(b=>b.onclick=()=>select(Number(b.dataset.v10SlideIndex)));};
 const updateCanvas=()=>{const s=slides[active];canvas.dataset.theme=s.theme||'light';canvas.dataset.layout=s.layout||'title';canvas.dataset.transition=s.transition||'fade';canvas.style.background=s.background||'#fff';title.value=s.title||'';body.value=s.body||'';notes.value=s.notes||'';target.querySelector('[data-v10-slide-theme]').value=s.theme||'light';target.querySelector('[data-v10-slide-layout]').value=s.layout||'title';target.querySelector('[data-v10-slide-color]').value=s.background||'#fff';const img=target.querySelector('[data-v10-slide-image]');img.src=s.image||'';img.hidden=!s.image;body.hidden=(s.layout==='title-only');};
 const select=i=>{sync();active=Math.max(0,Math.min(slides.length-1,i));updateCanvas();drawList();};
 const dirty=()=>{status.textContent='Modifications non enregistrées';clearTimeout(state.v10SlidesTimer);state.v10SlidesTimer=setTimeout(()=>saveProject(true),3500);};
 async function saveProject(silent=false){sync();try{if(!driveReady())throw new Error('Connectez Google Drive pour enregistrer le projet.');const base=name.replace(/\.pptx$/i,'').replace(/\.jdeck\.json$/i,'');const payload=normalizeJacopoDeckProjectV15({format:'jacopo-deck',version:4,name:base,updatedAt:new Date().toISOString(),slides});const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});projectDriveId=await v6DriveSave(`${base}.jdeck.json`,blob,'application/json',projectDriveId);status.textContent='Projet enregistré dans Drive';if(!silent)notify('Jacopo Présentation','Projet Jacopo enregistré.','success');return true;}catch(e){status.textContent='Projet non synchronisé';if(!silent)notify('Présentation',e.message,'error');return false;}}
 async function exportPptx(download=true){sync();try{const P=await v6LoadLib('pptxgen'),Pptx=P.default||P,pptx=new Pptx();pptx.layout='LAYOUT_WIDE';pptx.author=state.user?.displayName||'Jacopo OS';pptx.subject='Présentation créée avec Jacopo OS';pptx.title=name;slides.forEach(s=>{const sl=pptx.addSlide();sl.background={color:String(s.background||'#ffffff').replace('#','').toUpperCase()};const dark=s.theme==='dark';const color=dark?'FFFFFF':'23324A';if(s.layout!=='title-only')sl.addText(s.title||'',{x:.65,y:.45,w:11.8,h:1.0,fontSize:30,bold:true,color,margin:.04,breakLine:false});else sl.addText(s.title||'',{x:.8,y:2.2,w:11.2,h:1.4,fontSize:38,bold:true,color,align:'center',margin:.05});if(s.layout==='quote')sl.addText(s.body||'',{x:1.2,y:2.1,w:10.4,h:2.5,fontSize:24,italic:true,color,align:'center',valign:'mid'});else if(s.layout!=='title-only')sl.addText(s.body||'',{x:.9,y:1.8,w:s.image?6.1:10.4,h:4.7,fontSize:18,color,breakLine:false,paraSpaceAfterPt:10,margin:.06});if(s.image)sl.addImage({data:s.image,x:7.3,y:1.75,w:4.8,h:3.5});});const blob=await pptx.write({outputType:'blob'});if(download)v6Download(blob,v10SafeFileBase(name,'pptx'));else if(driveReady())pptxDriveId=await v6DriveSave(v10SafeFileBase(name,'pptx'),blob,'application/vnd.openxmlformats-officedocument.presentationml.presentation',pptxDriveId);return blob;}catch(e){notify('Export PPTX',e.message,'error');return null;}}
 async function loadProject(blob){const project=normalizeJacopoDeckProjectV15(JSON.parse(await blob.text()));slides=project.slides.map(s=>({...s}));active=0;drawList();updateCanvas();status.textContent=`Projet Jacopo V${project.version} ouvert · ${slides.length} diapositive(s)`;}
 if(item){try{const blob=extra.blob||await v6GetItemBlob(item);if(/\.jdeck\.json$/i.test(item.name)){await loadProject(blob);projectDriveId=item.driveFileId;}else{status.textContent='PPTX tiers : import modifiable non disponible';notify('Présentation','Ce fichier PPTX peut être conservé et téléchargé, mais son contenu ne peut pas encore être importé comme projet Jacopo.');}}catch(e){notify('Ouverture du projet',e.message,'error');}}
 nameInput.onchange=()=>{name=nameInput.value||'Sans titre.pptx';dirty();};
 title.oninput=()=>{sync();drawList();dirty();};body.oninput=()=>{sync();drawList();dirty();};notes.oninput=()=>{sync();dirty();};
 target.querySelectorAll('[data-v10-slide-theme],[data-v10-slide-layout],[data-v10-slide-color],[data-v11-slide-transition]').forEach(el=>el.onchange=()=>{sync();updateCanvas();dirty();});
 target.querySelector('[data-v10-slide-new]').onclick=()=>{if(!confirm('Créer une nouvelle présentation ?'))return;slides=[{title:'Bienvenue',body:'Nouvelle présentation',image:null,background:'#ffffff',theme:'light',layout:'title',notes:'',transition:'fade'}];active=0;name='Sans titre.pptx';nameInput.value=name;updateCanvas();drawList();dirty();};
 const add=()=>{sync();slides.splice(active+1,0,{title:'Nouvelle diapositive',body:'',image:null,background:'#ffffff',theme:'light',layout:'title',notes:'',transition:'fade'});select(active+1);dirty();};
 target.querySelector('[data-v10-slide-add]').onclick=add;target.querySelector('[data-v10-slide-rail-add]').onclick=add;
 target.querySelector('[data-v10-slide-duplicate]').onclick=()=>{sync();slides.splice(active+1,0,v10Clone(slides[active]));select(active+1);dirty();};
 target.querySelector('[data-v10-slide-delete]').onclick=()=>{if(slides.length===1)return notify('Présentation','Une présentation doit conserver au moins une diapositive.');if(!confirm('Supprimer cette diapositive ?'))return;slides.splice(active,1);active=Math.max(0,active-1);updateCanvas();drawList();dirty();};
 target.querySelector('[data-v10-project-save]').onclick=()=>saveProject(false);
 target.querySelector('[data-v10-project-export]').onclick=()=>{sync();const base=name.replace(/\.pptx$/i,'').replace(/\.jdeck\.json$/i,'');const payload=normalizeJacopoDeckProjectV15({format:'jacopo-deck',version:4,name:base,updatedAt:new Date().toISOString(),slides});v10DownloadText(JSON.stringify(payload,null,2),v10SafeFileBase(base,'jdeck.json'),'application/json;charset=utf-8');};
 const projectFile=target.querySelector('[data-v10-project-file]');target.querySelector('[data-v10-project-open]').onclick=()=>projectFile.click();projectFile.onchange=async e=>{const f=e.target.files?.[0];if(!f)return;try{await loadProject(f);projectDriveId=null;name=f.name.replace(/\.jdeck\.json$/i,'.pptx');nameInput.value=name;}catch(err){notify('Projet Jacopo',err.message,'error');}};
 target.querySelector('[data-v10-slide-up]').onclick=()=>{if(active<1)return;sync();[slides[active-1],slides[active]]=[slides[active],slides[active-1]];active--;updateCanvas();drawList();dirty();};
 target.querySelector('[data-v10-slide-down]').onclick=()=>{if(active>=slides.length-1)return;sync();[slides[active+1],slides[active]]=[slides[active],slides[active+1]];active++;updateCanvas();drawList();dirty();};
 target.querySelector('[data-v10-pptx-export]').onclick=()=>exportPptx(true);
 target.querySelector('[data-v10-pdf-export]').onclick=()=>{sync();const w=window.open('','_blank');if(!w)return notify('PDF','Autorisez les fenêtres pop-up pour imprimer en PDF.');w.document.write(`<html lang="fr"><meta charset="utf-8"><title>${escapeHtml(name)}</title><style>@page{size:landscape;margin:0}body{margin:0;font:20px system-ui}.slide{width:100vw;height:100vh;box-sizing:border-box;padding:8vw;page-break-after:always;display:flex;flex-direction:column;justify-content:center}.slide h1{font-size:38px}.slide img{max-width:40%;max-height:30vh;object-fit:contain}</style>${slides.map(s=>`<section class="slide" style="background:${s.background||'#fff'};color:${s.theme==='dark'?'#fff':'#23324a'}"><h1>${escapeHtml(s.title)}</h1><p>${escapeHtml(s.body).replace(/\n/g,'<br>')}</p>${s.image?`<img src="${s.image}" alt="">`:''}</section>`).join('')}</html>`);w.document.close();w.focus();w.print();};
 target.querySelector('[data-v10-present]').onclick=()=>{sync();let i=active;const overlay=document.createElement('div');overlay.className='v10-present-overlay';overlay.innerHTML='<button data-prev aria-label="Diapositive précédente">←</button><article data-present-slide></article><button data-next aria-label="Diapositive suivante">→</button><button data-exit aria-label="Quitter la présentation">×</button><span data-present-count></span><button data-present-notes-toggle type="button">Notes</button><aside class="v11-presenter-notes" data-presenter-notes hidden></aside>';document.body.append(overlay);const render=()=>{const s=slides[i];overlay.querySelector('article').style.background=s.background||'#fff';overlay.querySelector('article').style.color=s.theme==='dark'?'#fff':'#23324a';overlay.querySelector('article').innerHTML=`<h1>${escapeHtml(s.title)}</h1><p>${escapeHtml(s.body).replace(/\n/g,'<br>')}</p>${s.image?`<img src="${s.image}" alt="">`:''}`;overlay.querySelector('[data-present-count]').textContent=`${i+1} / ${slides.length}`;const article=overlay.querySelector('article');article.dataset.transition=s.transition||'fade';article.classList.remove('v11-slide-arrive');void article.offsetWidth;article.classList.add('v11-slide-arrive');overlay.querySelector('[data-presenter-notes]').textContent=s.notes||'Aucune note pour cette diapositive.';};const exit=()=>{overlay.remove();document.removeEventListener('keydown',keys);};const keys=e=>{if(e.key==='ArrowRight'||e.key===' '){i=Math.min(slides.length-1,i+1);render();}if(e.key==='ArrowLeft'){i=Math.max(0,i-1);render();}if(e.key==='Escape')exit();};overlay.querySelector('[data-prev]').onclick=()=>{i=Math.max(0,i-1);render();};overlay.querySelector('[data-next]').onclick=()=>{i=Math.min(slides.length-1,i+1);render();};overlay.querySelector('[data-exit]').onclick=exit;overlay.querySelector('[data-present-notes-toggle]').onclick=()=>{const panel=overlay.querySelector('[data-presenter-notes]');panel.hidden=!panel.hidden;overlay.querySelector('[data-present-notes-toggle]').setAttribute('aria-pressed',String(!panel.hidden));};document.addEventListener('keydown',keys);render();overlay.requestFullscreen?.().catch(()=>{});};
 target.querySelector('[data-v10-slide-image-file]').onchange=async e=>{const f=e.target.files?.[0];if(!f)return;if(!f.type.startsWith('image/'))return notify('Image','Choisissez un fichier image.');if(f.size>7*1024*1024)return notify('Image','La limite d’image intégrée au projet est de 7 Mo.');const data=await v6BlobDataUrl(f);sync();slides[active].image=data;updateCanvas();dirty();};
 target.querySelector('[data-v10-slide-remove-image]').onclick=()=>{sync();slides[active].image=null;updateCanvas();dirty();};
 target.addEventListener('keydown',e=>{if(e.target.matches('input,textarea'))return;if(e.key==='ArrowDown'){select(Math.min(slides.length-1,active+1));}if(e.key==='ArrowUp'){select(Math.max(0,active-1));}});
 drawList();updateCanvas();
 target.__v14DeckApi={exportNotes:()=>slides.map((slide,index)=>`DIAPOSITIVE ${index+1} — ${slide.title||'Sans titre'}\n\n${slide.notes||'Aucune note.'}`).join('\n\n'+'—'.repeat(28)+'\n\n'),getSlideCount:()=>slides.length};
}

/* Texte : fonctions éditoriales et exports supplémentaires sans toucher au format DOCX. */
const v10TextLegacy=v6RenderText;
v6RenderText=async function(target,extra={}){
 await v10TextLegacy(target,extra);const toolbar=target.querySelector('.v6-doc-toolbar'),editor=target.querySelector('[data-editor]');if(!toolbar||!editor)return;
 const add=(label,action,title)=>{const b=document.createElement('button');b.type='button';b.className='tool-button';b.textContent=label;b.title=title||label;b.dataset.v10TextAction=action;toolbar.append(b);return b;};
 add('HTML','html','Exporter en HTML').onclick=()=>v10DownloadText(`<!doctype html><html lang="fr"><meta charset="utf-8"><title>${escapeHtml(target.querySelector('[data-doc-name]')?.value||'Document')}</title><body>${editor.innerHTML}</body></html>`,v10SafeFileBase(target.querySelector('[data-doc-name]')?.value,'html'),'text/html;charset=utf-8');
 add('Markdown','md','Exporter en Markdown').onclick=()=>v10DownloadText(editor.innerText,v10SafeFileBase(target.querySelector('[data-doc-name]')?.value,'md'));
 add('Texte','txt','Exporter en texte brut').onclick=()=>v10DownloadText(editor.innerText,v10SafeFileBase(target.querySelector('[data-doc-name]')?.value,'txt'));
 add('Rechercher / remplacer','find-replace','Rechercher et remplacer').onclick=()=>{const term=prompt('Rechercher dans le document');if(!term)return;const replacement=prompt('Remplacer par (vide pour rechercher seulement)','');if(replacement===null)return;if(replacement){const walker=document.createTreeWalker(editor,NodeFilter.SHOW_TEXT);const nodes=[];let n;while(n=walker.nextNode())if(n.textContent.toLocaleLowerCase().includes(term.toLocaleLowerCase()))nodes.push(n);nodes.forEach(node=>{node.textContent=node.textContent.replace(new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'gi'),replacement);});editor.dispatchEvent(new Event('input',{bubbles:true}));notify('Jacopo Texte',`${nodes.length} zone(s) modifiée(s).`,'success');}else{const selection=window.getSelection(),walker=document.createTreeWalker(editor,NodeFilter.SHOW_TEXT);let n,found=false;while(n=walker.nextNode()){const at=n.textContent.toLocaleLowerCase().indexOf(term.toLocaleLowerCase());if(at>=0){const range=document.createRange();range.setStart(n,at);range.setEnd(n,at+term.length);selection.removeAllRanges();selection.addRange(range);found=true;break;}}if(!found)notify('Recherche','Texte introuvable.');}};
 add('Table des matières','toc','Insérer une table des matières').onclick=()=>{const headings=[...editor.querySelectorAll('h1,h2,h3')].map(h=>({level:Number(h.tagName.slice(1)),text:h.innerText}));if(!headings.length)return notify('Table des matières','Ajoutez des titres H1, H2 ou H3 pour générer la table.');const html='<h2>Sommaire</h2><ul>'+headings.map(h=>`<li style="margin-left:${(h.level-1)*18}px">${escapeHtml(h.text)}</li>`).join('')+'</ul>';editor.focus();document.execCommand('insertHTML',false,html);editor.dispatchEvent(new Event('input',{bubbles:true}));};
 const meta=target.querySelector('.v6-doc-meta');if(meta&&!meta.querySelector('[data-v10-reading-time]')){const t=document.createElement('span');t.dataset.v10ReadingTime='1';t.className='v10-reading-time';meta.append(t);const update=()=>{const words=editor.innerText.trim().split(/\s+/).filter(Boolean).length;t.textContent=`${Math.max(1,Math.ceil(words/220))} min de lecture · ${words} mots`;};editor.addEventListener('input',update);update();}
};

/* PDF : enrichissement de la barre d'outils existante (navigation, annotation et export préservés). */
const v10PdfLegacy=v6RenderPdf;
v6RenderPdf=async function(target,extra={}){
 await v10PdfLegacy(target,extra);const tools=target.querySelector('.v6-pdf-tools');if(!tools)return;
 const add=(label,fn)=>{const b=document.createElement('button');b.type='button';b.className='tool-button';b.textContent=label;b.onclick=fn;tools.append(b);};
 add('Imprimer la page',()=>{const w=window.open('','_blank');if(!w)return notify('PDF','Autorisez les fenêtres pop-up pour imprimer.');const canvas=target.querySelector('[data-pdf-canvas]');w.document.write(`<html lang="fr"><meta charset="utf-8"><title>Jacopo PDF</title><body style="margin:0;text-align:center"><img style="max-width:100%;height:auto" src="${canvas.toDataURL('image/png')}"></body></html>`);w.document.close();w.focus();w.print();});
 add('Plein écran',()=>{target.querySelector('.v6-pdf-view')?.requestFullscreen?.().catch(()=>notify('Plein écran','Le navigateur a refusé le plein écran.'));});
 add('Aide annotations',()=>notify('Annotations PDF','Ajoutez du texte, un surlignage ou une signature, puis choisissez « Exporter annoté ». Les notes sont exportées dans la copie PDF, le document original reste intact.'));
};

/* Finition professionnelle commune et surfaces Golden Gate. */
function v10AppChrome(win){
 if(!win?.isConnected)return;const app=win.dataset.app,content=win.querySelector('.window-content');if(!content)return;content.classList.add('v10-pro-app',`v10-app-${app}`);
 content.querySelectorAll('.app-toolbar,.v6-doc-toolbar,.v6-formatbar,.v6-sheet-tools,.v8-editor-head,.v9-browser-toolbar,.music-toolbar,.v6-pdf-tools,.v10-sheet-ribbon').forEach(el=>el.classList.add('v10-unified-toolbar'));
 content.querySelectorAll('button').forEach(b=>{b.classList.add('v10-control');if(!b.getAttribute('aria-label')&&!b.textContent.trim()&&b.title)b.setAttribute('aria-label',b.title);});
 content.querySelectorAll('input,textarea,select').forEach(el=>{if(!el.getAttribute('aria-label')&&!el.labels?.length&&el.placeholder)el.setAttribute('aria-label',el.placeholder);});
 const title=win.querySelector('.window-title');if(title&&v10AppIds.includes(app)){const mark=title.querySelector('.window-app-mark');if(mark)mark.innerHTML=v10AppIcon(app);}
 if(app==='notes')v10EnhanceNotes(content);
 if(app==='photos')v10EnhancePhotos(content);
 if(app==='calendar')v10EnhanceCalendar(content);
 if(app==='reminders')v10EnhanceReminders(content);
 if(app==='wallet')v10EnhanceWallet(content);
 if(app==='shop')v10EnhanceShop(content);
}
function v10EnhanceNotes(content){
 const toolbar=content.querySelector('.app-toolbar')||content.querySelector('.note-sidebar-head');if(!toolbar||toolbar.querySelector('[data-v10-note-export]'))return;
 const b=document.createElement('button');b.type='button';b.className='tool-button';b.dataset.v10NoteExport='1';b.textContent='Exporter TXT';b.onclick=()=>{const note=state.items.find(i=>i.id===state.activeNote);if(!note)return notify('Notes','Aucune note sélectionnée.');v10DownloadText(note.content||'',v10SafeFileBase(note.name,'txt'));};toolbar.append(b);
 const print=document.createElement('button');print.type='button';print.className='tool-button';print.textContent='Imprimer';print.onclick=()=>{const note=state.items.find(i=>i.id===state.activeNote);if(!note)return;const w=window.open('','_blank');if(!w)return;w.document.write(`<html lang="fr"><meta charset="utf-8"><title>${escapeHtml(note.name)}</title><body><h1>${escapeHtml(note.name)}</h1><pre style="white-space:pre-wrap;font:14px/1.6 system-ui">${escapeHtml(note.content||'')}</pre></body></html>`);w.document.close();w.print();};toolbar.append(print);
}
function v10EnhancePhotos(content){
 const grid=content.querySelector('.photo-grid');if(!grid||grid.dataset.v10Enhanced)return;grid.dataset.v10Enhanced='1';content.querySelectorAll('.photo-thumb').forEach(button=>{button.title=`Ouvrir ${button.querySelector('span')?.textContent||'la photo'}`;});
}
function v10EnhanceCalendar(content){
 const toolbar=content.querySelector('.app-toolbar');if(!toolbar||toolbar.querySelector('[data-v10-calendar-export]'))return;
 const b=document.createElement('button');b.type='button';b.className='tool-button';b.dataset.v10CalendarExport='1';b.textContent='Exporter .ics';b.title='Exporter les événements au format calendrier ICS';
 b.onclick=()=>{const events=v5Items('event');if(!events.length)return notify('Calendrier','Aucun événement à exporter.');const esc=x=>String(x||'').replace(/\\/g,'\\\\').replace(/,/g,'\\,').replace(/;/g,'\\;').replace(/\n/g,'\\n');const stamp=d=>`${d.getUTCFullYear()}${String(d.getUTCMonth()+1).padStart(2,'0')}${String(d.getUTCDate()).padStart(2,'0')}T${String(d.getUTCHours()).padStart(2,'0')}${String(d.getUTCMinutes()).padStart(2,'0')}00Z`;const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Jacopo OS//Calendar V10//FR'];for(const ev of events){const uid=ev.id||crypto.randomUUID();lines.push('BEGIN:VEVENT',`UID:${esc(uid)}@jacopo-os`,`DTSTAMP:${stamp(new Date())}`);if(ev.time){const start=new Date(`${ev.date}T${ev.time}:00`);lines.push(`DTSTART:${stamp(start)}`,`SUMMARY:${esc(ev.title)}`);}else{lines.push(`DTSTART;VALUE=DATE:${String(ev.date||'').replace(/-/g,'')}`,`SUMMARY:${esc(ev.title)}`);}lines.push('END:VEVENT');}lines.push('END:VCALENDAR');v10DownloadText(lines.join('\r\n'), 'jacopo-calendrier.ics','text/calendar;charset=utf-8');};toolbar.append(b);
}
function v10EnhanceReminders(content){
 const toolbar=content.querySelector('.app-toolbar');if(!toolbar||toolbar.querySelector('[data-v10-reminders-export]'))return;
 const b=document.createElement('button');b.type='button';b.className='tool-button';b.dataset.v10RemindersExport='1';b.textContent='Exporter CSV';b.onclick=()=>{const rows=[['Tâche','Échéance','Priorité','Terminée'],...v5Items('reminder').map(r=>[r.title||'',r.due||'',r.priority||'Normale',r.done?'Oui':'Non'])];const csv=rows.map(row=>row.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(';')).join('\r\n');v10DownloadText(csv,'jacopo-rappels.csv','text/csv;charset=utf-8');};toolbar.append(b);
}
function v10EnhanceWallet(content){
 const toolbar=content.querySelector('.app-toolbar');if(!toolbar||toolbar.querySelector('[data-v10-wallet-export]'))return;
 const b=document.createElement('button');b.type='button';b.className='tool-button';b.dataset.v10WalletExport='1';b.textContent='Exporter CSV';b.onclick=()=>{const rows=[['Nom','Type','Organisme','4 derniers chiffres','Expiration'],...v5Items('wallet').map(c=>[c.name||'',c.type||'',c.issuer||'',c.last4||'',c.expiry||''])];const csv=rows.map(row=>row.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(';')).join('\r\n');v10DownloadText(csv,'jacopo-portefeuille.csv','text/csv;charset=utf-8');};toolbar.append(b);
}
function v10EnhanceShop(content){content.querySelectorAll('.v6-store-card').forEach(card=>{card.classList.add('v10-store-card');});}
const v10RenderAppLegacy=renderApp;
renderApp=function(app,extra={}){
 const result=v10RenderAppLegacy(app,extra);const run=()=>{v10RefreshAppIcons();const win=state.windows.get(app);if(win)v10AppChrome(win);};requestAnimationFrame(run);setTimeout(run,120);return result;
};
const v10OpenAppLegacy=openApp;
openApp=function(app,extra={}){if(!APP_NAMES[app])return notify('Application','Cette application n’est pas disponible dans cette édition.');const out=v10OpenAppLegacy(app,extra);requestAnimationFrame(()=>{v10RefreshAppIcons();v10AppChrome(state.windows.get(app)?.el);});return out;};

/* Spotlight : icônes fichiers réelles et navigation clavier cohérente. */
const v10SearchLegacy=searchGlobal;
searchGlobal=function(q){v10SearchLegacy(q);const host=$('search-results');if(!host)return;host.querySelectorAll('button[data-result]').forEach(button=>{const spans=button.querySelectorAll('span'),label=spans[1]?.childNodes?.[0]?.textContent?.trim()||'';const id=v10AppIds.find(k=>V10_APP_LABELS[k]===label);if(id&&spans[0]){spans[0].className='v10-spotlight-icon';spans[0].innerHTML=v10AppIcon(id);}});};

/* Menus de la barre haute : commandes ajoutées selon l'application au premier plan. */
function v10ActiveApp(){return activeWindow()?.app||null;}
function v10ClickCommand(selector){const w=activeWindow();const button=w?.el.querySelector(selector);if(button){button.click();return true;}return false;}
renderMenu=function(index){
 const host=$('menubar-menu'),def=MENU_DEFS[index];if(!host||!def)return;const app=v10ActiveApp(),items=def.items.slice();
 if(index===1&&app){items.unshift(['Enregistrer','⌘S',()=>{if(!v10ClickCommand('[data-v6-action="save"],[data-v10-project-save]'))notify('Enregistrer','Cette application ne propose pas de commande Enregistrer.');}],['Exporter…','⇧⌘E',()=>{if(!v10ClickCommand('[data-v10-xlsx],[data-v10-pptx-export],[data-v6-action="docx"],[data-v6-action="export"]'))notify('Exporter','Aucun export direct n’est proposé pour cette vue.');}]);}
 if(index===2&&app){items.unshift(['Annuler','⌘Z',()=>document.execCommand('undo')],['Rétablir','⇧⌘Z',()=>document.execCommand('redo')],'-');}
 if(index===3&&app&&['jacopo-text','notes'].includes(app)){items.unshift(['Gras','⌘B',()=>document.execCommand('bold')],['Italique','⌘I',()=>document.execCommand('italic')],'-');}
 host.innerHTML='';items.forEach(it=>{if(it==='-'){host.insertAdjacentHTML('beforeend','<div class="menu-separator"></div>');return;}const [label,key,run]=it,b=document.createElement('button');b.type='button';b.className='menu-command';b.innerHTML=`<span>${escapeHtml(label)}</span><kbd>${escapeHtml(key||'')}</kbd>`;b.onclick=()=>{host.classList.add('hidden');run?.();};host.append(b);});
 const button=index===0?$('menu-home'):document.querySelectorAll('.menu-item')[index-1],r=button?.getBoundingClientRect()||{left:8,bottom:34};host.style.left=Math.min(r.left,innerWidth-260)+'px';host.style.top=(r.bottom+7)+'px';host.style.transformOrigin=`${Math.max(8,Math.min(92,(r.left+r.width/2)/innerWidth*100))}% 0%`;host.classList.remove('hidden');host.classList.remove('v10-origin-open');requestAnimationFrame(()=>host.classList.add('v10-origin-open'));document.querySelectorAll('.menu-item').forEach((b,i)=>b.setAttribute('aria-expanded',i===index-1?'true':'false'));
};
const v10FocusWindowLegacy=focusWindow;
focusWindow=function(el){const r=v10FocusWindowLegacy(el);const app=el?.dataset.app;if(app){$('active-app-name').textContent=V10_APP_LABELS[app]||APP_NAMES[app]||app;document.querySelectorAll('.menu-item').forEach(b=>b.classList.remove('v10-menu-current'));}return r;};
document.querySelectorAll('.menu-item').forEach((button,index)=>{button.addEventListener('pointerenter',()=>{if(!$('menubar-menu')?.classList.contains('hidden'))renderMenu(index+1);});});

/* Accessibilité, animations réduites, icônes, menus et raccourcis clavier. */
function v10ApplySystemPolish(){
 const root=document.documentElement;root.dataset.jacopoVersion='10.0';root.classList.toggle('v10-high-contrast',!!state.prefs.highContrast);root.classList.toggle('v10-reduce-transparency',!!state.prefs.reduceTransparency||matchMedia('(prefers-reduced-transparency: reduce)').matches);root.style.setProperty('--v10-text-scale',String((Number(state.prefs.textScale)||100)/100));
 $('dock')?.style.setProperty('bottom','13px','important');$('dock')?.style.setProperty('top','auto','important');
 v10RefreshAppIcons();document.querySelectorAll('.os-window').forEach(v10AppChrome);
 const bar=$('menubar');bar?.classList.add('v10-menubar');bar?.querySelectorAll('button').forEach(b=>{if(!b.getAttribute('aria-label')&&!b.textContent.trim())b.setAttribute('aria-label',b.title||'Commande');});
}
function v10AfterBoot(){try{v10ApplySystemPolish();}catch(e){console.warn('Polish V10 partiel',e);}}
const v10InitializeLegacy=initializeWorkspace;
initializeWorkspace=async function(){const result=await v10InitializeLegacy();try{v10AfterBoot();}catch(e){console.warn('Initialisation V10 partielle',e);}return result;};
const v10RestoreLegacy=v7RestoreSessionAfterData;
v7RestoreSessionAfterData=function(){v10RestoreLegacy();setTimeout(v10AfterBoot,100);};
const v10PrefsLegacy=applyPrefs;
applyPrefs=function(){const result=v10PrefsLegacy();v10AfterBoot();return result;};
setTimeout(v10AfterBoot,180);
document.addEventListener('keydown',e=>{
 const mod=e.ctrlKey||e.metaKey;if(mod&&e.key.toLowerCase()==='s'){const w=activeWindow();if(w){const b=w.el.querySelector('[data-v6-action="save"],[data-v10-project-save]');if(b){e.preventDefault();b.click();}}}
 if(mod&&e.key.toLowerCase()==='f'){const w=activeWindow(),field=w?.el.querySelector('input[type="search"],input[placeholder*="Rechercher"],input[data-v10-filter]');if(field){e.preventDefault();field.focus();}}
 if(e.key==='Escape')document.querySelectorAll('.v10-present-overlay,.v10-chart-overlay').forEach(x=>x.remove());
});


/* Raccordement effectif des nouveaux éditeurs et des projets Jacopo. */
v6RenderSheet=v10RenderSheet;
v6RenderSlides=v10RenderSlides;
const v10OpenItemLegacy=openItem;
openItem=function(id){
 const item=state.items.find(x=>x.id===id);
 if(item&&/\.jdeck\.json$/i.test(item.name||'')){
  if(!v6IsInstalled('jacopo-slides')){state.pendingOpenItem=id;notify('Jacopo Présentation','Installez Jacopo Présentation depuis le Shop pour ouvrir ce projet.');openApp('shop');return;}
  openApp('jacopo-slides',{itemId:id});return;
 }
 return v10OpenItemLegacy(id);
};


/* Jacopo OS Portal V11 — améliorations fonctionnelles et contraste Golden Gate. */
const JACOPO_V11_VERSION='11.0';

function v11ApplyVisualState(){
 const root=document.documentElement,p=state?.prefs||{};
 root.dataset.jacopoVersion='12.0';
 root.classList.toggle('v11-high-contrast',!!p.highContrast);
 root.classList.toggle('v11-reduce-transparency',!!p.reduceTransparency||!!window.matchMedia?.('(prefers-reduced-transparency: reduce)').matches);
 root.classList.toggle('v11-reduced-motion',!!p.reducedMotion||!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
 root.style.setProperty('--v11-text-scale',String(Math.max(.85,Math.min(1.3,(Number(p.textScale)||100)/100))));
 const dock=document.getElementById('dock');if(dock){dock.style.setProperty('top','auto','important');dock.style.setProperty('bottom','13px','important');dock.setAttribute('data-position','bottom');}
 document.querySelectorAll('.os-window').forEach(w=>{w.classList.add('v11-window');const c=w.querySelector('.window-content');c?.classList.add('v11-app-surface');});
 const login=document.getElementById('login-screen');login?.classList.add('v11-login-contrast');
}
const v11ApplyPrefsBase=applyPrefs;
applyPrefs=function(){const result=v11ApplyPrefsBase();try{v11ApplyVisualState();}catch(e){console.warn('V11 apparence partielle',e);}return result;};
const v11PolishBase=v10ApplySystemPolish;
v10ApplySystemPolish=function(){const result=v11PolishBase();try{v11ApplyVisualState();}catch(e){console.warn('V11 contraste partiel',e);}return result;};

/* Tableur V11 : recherche, volets figés, mise en forme conditionnelle et validation. */
const v11SheetBase=v6RenderSheet;
v6RenderSheet=async function(target,extra={}){
 await v11SheetBase(target,extra);
 const grid=target.querySelector('[data-v10-grid]'),ribbon=target.querySelector('.v10-sheet-ribbon');if(!grid||!ribbon)return;
 target.classList.add('v11-sheet-app');
 const bar=document.createElement('div');bar.className='v11-sheet-probar';bar.innerHTML=`<label class="v11-sheet-search-label">Rechercher dans la feuille <input type="search" data-v11-search placeholder="Valeur affichée…" aria-label="Rechercher dans la feuille"></label><button type="button" class="tool-button" data-v11-search-next>Suivant</button><button type="button" class="tool-button" data-v11-freeze aria-pressed="false">Geler la première colonne</button><button type="button" class="tool-button" data-v11-conditional>Format conditionnel</button><button type="button" class="tool-button" data-v11-validation>Validation…</button><span data-v11-search-count aria-live="polite">Prêt</span>`;
 ribbon.after(bar);
 const meta=target.__v12SheetMeta||(target.__v12SheetMeta={version:1,validations:{},conditions:{}});meta.validations=meta.validations||{};meta.conditions=meta.conditions||{};
 const legacyRules=target.__v11Validation||{};for(const [key,value] of Object.entries(legacyRules)){const migrated=`0:${key}`;if(!meta.validations[migrated])meta.validations[migrated]=value;}
 const rules=meta.validations,search=bar.querySelector('[data-v11-search]'),count=bar.querySelector('[data-v11-search-count]');let found=[],currentHit=-1,condition=null;
 const sheetIndex=()=>Number(target.querySelector('[data-v10-sheet-tab].active')?.dataset.v10SheetTab||0);
 const address=input=>`${sheetIndex()}:${Number(input.dataset.v10R)}:${Number(input.dataset.v10C)}`;
 let persistTimer=0;const persistMeta=()=>{const status=target.querySelector('[data-save-state]');if(status)status.textContent='Règles du classeur modifiées';clearTimeout(persistTimer);if(driveReady())persistTimer=setTimeout(()=>target.querySelector('[data-v6-action="save"]')?.click(),500);};
 const nextHit=(moveFocus=true)=>{if(!found.length)return;found[currentHit]?.classList.remove('v11-search-current');currentHit=(currentHit+1)%found.length;const el=found[currentHit];el.classList.add('v11-search-current');el.scrollIntoView({block:'nearest',inline:'nearest'});if(moveFocus)el.focus();count.textContent=`${currentHit+1} / ${found.length}`;};
 const runSearch=()=>{const q=search.value.trim().toLocaleLowerCase('fr');found=[];currentHit=-1;grid.querySelectorAll('input[data-v10-r]').forEach(input=>{input.classList.remove('v11-search-hit','v11-search-current');if(q&&String(input.value).toLocaleLowerCase('fr').includes(q)){found.push(input);input.classList.add('v11-search-hit');}});count.textContent=q?`${found.length} résultat(s)`:'Prêt';if(found.length)nextHit(false);};
 search.addEventListener('input',runSearch);bar.querySelector('[data-v11-search-next]').onclick=()=>nextHit(true);
 const freeze=bar.querySelector('[data-v11-freeze]');freeze.onclick=()=>{const on=grid.classList.toggle('v11-freeze-first-col');freeze.setAttribute('aria-pressed',String(on));freeze.textContent=on?'Libérer la colonne':'Geler la première colonne';};
 const applyCondition=()=>{condition=meta.conditions[sheetIndex()]||null;grid.querySelectorAll('td').forEach(td=>td.classList.remove('v11-condition-match'));if(!condition)return;grid.querySelectorAll('input[data-v10-r]').forEach(input=>{const raw=String(input.value).trim(),n=Number(raw.replace(',','.'));const match=condition.operator==='gte'?raw!==''&&Number.isFinite(n)&&n>=condition.value:condition.operator==='lte'?raw!==''&&Number.isFinite(n)&&n<=condition.value:condition.operator==='contains'&&raw.toLocaleLowerCase('fr').includes(condition.text);if(match)input.closest('td')?.classList.add('v11-condition-match');});};
 bar.querySelector('[data-v11-conditional]').onclick=()=>{const mode=prompt('Règle simple : tapez >=, <= ou contient.','>=');if(mode===null)return;const op=mode.trim().toLocaleLowerCase('fr');if(op==='>='||op==='<='){const raw=prompt(`Appliquer la règle ${op} à quelle valeur ?`,'0');if(raw===null)return;const n=Number(raw);if(!Number.isFinite(n))return notify('Format conditionnel','Valeur numérique invalide.');condition={operator:op==='>='?'gte':'lte',value:n};}else if(op==='contient'){const text=prompt('Mettre en évidence les cellules contenant…');if(!text)return;condition={operator:'contains',text:text.toLocaleLowerCase('fr')};}else return notify('Format conditionnel','Choisissez >=, <= ou contient.');meta.conditions[sheetIndex()]=condition;applyCondition();persistMeta();notify('Tableur','Règle conditionnelle enregistrée dans le classeur.','success');};
 bar.querySelector('[data-v11-validation]').onclick=()=>{const input=grid.querySelector('td.v10-cell-selected input')||grid.querySelector('input[data-v10-r]');if(!input)return;const kind=prompt('Validation pour cette cellule : nombre, date ou liste.','nombre')?.trim().toLowerCase();if(!kind)return;if(kind==='nombre'){const minText=prompt('Valeur minimale (laisser vide pour aucune)',''),maxText=prompt('Valeur maximale (laisser vide pour aucune)','');const min=minText===''?null:Number(minText),max=maxText===''?null:Number(maxText);if((min!==null&&!Number.isFinite(min))||(max!==null&&!Number.isFinite(max))||(min!==null&&max!==null&&min>max))return notify('Validation','Bornes numériques invalides.');rules[address(input)]={kind,min,max};}
 else if(kind==='date')rules[address(input)]={kind};
 else if(kind==='liste'){const values=prompt('Valeurs autorisées, séparées par une virgule.');if(!values)return;rules[address(input)]={kind,values:values.split(',').map(x=>x.trim()).filter(Boolean)};}
 else return notify('Validation','Types disponibles : nombre, date ou liste.');input.dataset.v11Validation=kind;persistMeta();notify('Tableur',`Validation ${kind} définie pour ${input.getAttribute('aria-label')} et enregistrée dans le classeur.`,'success');};
 grid.addEventListener('change',e=>{const input=e.target.closest('input[data-v10-r]');if(!input)return;const rule=rules[address(input)];if(!rule)return;const value=input.value.trim();let valid=true;if(rule.kind==='nombre'){const n=Number(value.replace(',','.'));valid=value!==''&&Number.isFinite(n)&&(rule.min===null||rule.min===undefined||n>=rule.min)&&(rule.max===null||rule.max===undefined||n<=rule.max);}else if(rule.kind==='date'){if(value==='')valid=true;else{const m=value.match(/^(\d{4})-(\d{2})-(\d{2})$/);if(!m)valid=false;else{const d=new Date(Date.UTC(Number(m[1]),Number(m[2])-1,Number(m[3])));valid=d.getUTCFullYear()===Number(m[1])&&d.getUTCMonth()===Number(m[2])-1&&d.getUTCDate()===Number(m[3]);}}}else if(rule.kind==='liste')valid=value===''||rule.values.includes(value);
 if(!valid){e.preventDefault();e.stopImmediatePropagation();input.value=input.dataset.raw||'';input.dispatchEvent(new Event('input',{bubbles:true}));notify('Validation refusée',`La valeur ne respecte pas la règle de cette cellule (${rule.kind}).`,'error');}
 },true);
 grid.addEventListener('input',e=>{if(e.target.matches('input[data-v10-r]')){applyCondition();if(search.value)runSearch();}},true);
 const observer=new MutationObserver(()=>{applyCondition();if(search.value)runSearch();});observer.observe(grid,{childList:true,subtree:true});
 target.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='f'){e.preventDefault();search.focus();search.select();}if((e.ctrlKey||e.metaKey)&&e.key==='Enter'&&document.activeElement===search){e.preventDefault();nextHit();}});
 const tabsHost=target.querySelector('[data-v10-tabs]');
 tabsHost?.addEventListener('click',()=>setTimeout(()=>{condition=meta.conditions[sheetIndex()]||null;applyCondition();},0));
 applyCondition();
};

/* Texte V11 : styles sémantiques, listes, tableau, images locales et séparateur de page. */
const v11TextBase=v6RenderText;
v6RenderText=async function(target,extra={}){
 await v11TextBase(target,extra);const toolbar=target.querySelector('.v6-doc-toolbar'),editor=target.querySelector('[data-editor]');if(!toolbar||!editor||toolbar.querySelector('[data-v11-text-tools]'))return;
 const group=document.createElement('div');group.className='v11-text-tools';group.dataset.v11TextTools='1';group.innerHTML=`<button type="button" class="tool-button" data-v11-format="h1">Titre 1</button><button type="button" class="tool-button" data-v11-format="h2">Titre 2</button><button type="button" class="tool-button" data-v11-format="p">Corps</button><button type="button" class="tool-button" data-v11-format="ul">Liste</button><button type="button" class="tool-button" data-v11-insert-table>Tableau</button><label class="tool-button v11-image-label">Image locale<input type="file" accept="image/*" multiple data-v11-text-image hidden></label><button type="button" class="tool-button" data-v11-pagebreak>Saut de page</button>`;toolbar.append(group);
 group.querySelectorAll('[data-v11-format]').forEach(b=>b.onclick=()=>{editor.focus();const f=b.dataset.v11Format;if(f==='ul')document.execCommand('insertUnorderedList');else document.execCommand('formatBlock',false,f);editor.dispatchEvent(new Event('input',{bubbles:true}));});
 group.querySelector('[data-v11-insert-table]').onclick=()=>{const rows=Math.max(1,Math.min(20,Number(prompt('Nombre de lignes','3'))||3)),cols=Math.max(1,Math.min(10,Number(prompt('Nombre de colonnes','3'))||3));const html=`<table class="v11-document-table"><tbody>${Array.from({length:rows},(_,r)=>`<tr>${Array.from({length:cols},()=>`<${r===0?'th':'td'}>&nbsp;</${r===0?'th':'td'}>`).join('')}</tr>`).join('')}</tbody></table><p></p>`;editor.focus();document.execCommand('insertHTML',false,html);editor.dispatchEvent(new Event('input',{bubbles:true}));};
 group.querySelector('[data-v11-text-image]').onchange=async e=>{for(const file of [...(e.target.files||[])]){if(!file.type.startsWith('image/')||file.size>8*1024*1024){notify('Jacopo Texte','Image ignorée : choisissez une image de moins de 8 Mo.','error');continue;}const data=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file);});editor.focus();document.execCommand('insertImage',false,data);}editor.dispatchEvent(new Event('input',{bubbles:true}));e.target.value='';};
 group.querySelector('[data-v11-pagebreak]').onclick=()=>{editor.focus();document.execCommand('insertHTML',false,'<div class="v11-pagebreak" contenteditable="false"><span>Saut de page</span></div><p></p>');editor.dispatchEvent(new Event('input',{bubbles:true}));};
};

/* PDF V11 : fusion locale de plusieurs PDF via pdf-lib, sans serveur. */
const v11PdfBase=v6RenderPdf;
v6RenderPdf=async function(target,extra={}){
 await v11PdfBase(target,extra);const tools=target.querySelector('.v6-pdf-tools');if(!tools||tools.querySelector('[data-v11-pdf-merge]'))return;
 const file=document.createElement('input');file.type='file';file.accept='application/pdf';file.multiple=true;file.hidden=true;file.dataset.v11PdfMergeFiles='1';target.append(file);
 const merge=document.createElement('button');merge.type='button';merge.className='tool-button';merge.dataset.v11PdfMerge='1';merge.textContent='Fusionner des PDF';merge.title='Assembler plusieurs fichiers PDF dans l’ordre choisi';tools.append(merge);
 merge.onclick=()=>file.click();
 file.onchange=async()=>{const files=[...(file.files||[])];if(files.length<2){notify('Fusion PDF','Sélectionnez au moins deux fichiers PDF.');file.value='';return;}merge.disabled=true;merge.textContent='Fusion…';try{const module=await v6LoadLib('pdflib'),lib=module.default||module,out=await lib.PDFDocument.create();for(const f of files){if(f.size>60*1024*1024)throw new Error(`${f.name} dépasse la limite de 60 Mo.`);const src=await lib.PDFDocument.load(await f.arrayBuffer()),pages=await out.copyPages(src,src.getPageIndices());pages.forEach(p=>out.addPage(p));}const bytes=await out.save();v6Download(new Blob([bytes],{type:'application/pdf'}), 'Jacopo-PDF-fusionne.pdf');notify('Fusion PDF',`${files.length} fichiers assemblés.`,'success');}catch(e){notify('Fusion PDF',e.message||'La fusion a échoué.','error');}finally{merge.disabled=false;merge.textContent='Fusionner des PDF';file.value='';}};
};

/* Calculatrice V11 : fonctions scientifiques réelles et raccourcis clavier. */
const v11CalculatorBase=v5RenderCalculator;
v5RenderCalculator=function(target){
 v11CalculatorBase(target);const grid=target.querySelector('.v5-calc-grid');if(!grid)return;target.classList.add('v11-calculator');
 const keys=['tan','ln','log','x²','1/x','eˣ','10ˣ','n!','abs','e'];keys.forEach(k=>{const b=document.createElement('button');b.type='button';b.dataset.v11Calc=k;b.textContent=k;grid.insertBefore(b,grid.lastElementChild);});
 const compute=k=>{const c=state.calculator,d=Number(c.display);let value;switch(k){case'tan':value=Math.tan(d*Math.PI/180);break;case'ln':value=Math.log(d);break;case'log':value=Math.log10(d);break;case'x²':value=d*d;break;case'1/x':value=1/d;break;case'eˣ':value=Math.exp(d);break;case'10ˣ':value=10**d;break;case'abs':value=Math.abs(d);break;case'e':value=Math.E;break;case'n!':if(!Number.isInteger(d)||d<0||d>170){value=NaN;break;}value=1;for(let i=2;i<=d;i++)value*=i;break;default:return;}
 c.display=Number.isFinite(value)?String(Number(value.toPrecision(12))):'Erreur';c.reset=true;target.querySelector('#calc-display').textContent=c.display;const hist=target.querySelector('#calc-history');hist?.insertAdjacentHTML('afterbegin',`<div class="v5-list-item">${escapeHtml(k)}(${escapeHtml(String(d))}) = <b>${escapeHtml(c.display)}</b></div>`);};
 target.querySelectorAll('[data-v11-calc]').forEach(b=>b.onclick=()=>compute(b.dataset.v11Calc));
 target.addEventListener('keydown',e=>{if(e.target.matches('input,textarea'))return;if(e.key==='Enter'||e.key==='='){e.preventDefault();v5Calc('=',target);}else if(/^[0-9.]$/.test(e.key)){e.preventDefault();v5Calc(e.key,target);}else if(e.key==='Backspace'){e.preventDefault();v5Calc('⌫',target);}else if(['+','-','*','/'].includes(e.key)){e.preventDefault();v5Calc(({'+':'+','-':'−','*':'×','/':'÷'})[e.key],target);}});
};

/* Jacopo Dessin V11 : véritable pile de calques, visibilité, opacité, undo par calque. */
const v11DrawRender=function(target){
 const W=1400,H=800,layers=[{id:1,name:'Fond',visible:true,opacity:1,canvas:document.createElement('canvas')}];let active=0,history=new Map(),redo=new Map(),drawing=false,start=null,last=null,base=null;layers[0].canvas.width=W;layers[0].canvas.height=H;const baseCtx=layers[0].canvas.getContext('2d');baseCtx.fillStyle='#fff';baseCtx.fillRect(0,0,W,H);
 target.innerHTML=`<div class="v11-layered-editor v11-draw-app"><header class="v8-editor-head"><div><span class="v8-kicker">CRÉATION · TOILE MULTICALQUE</span><h2>Jacopo Dessin</h2><p>Chaque calque conserve ses propres traits. Modifiez la visibilité et l’opacité avant l’export.</p></div><button class="tool-button" data-v11-draw-clear>Effacer le calque</button></header><div class="v11-creative-layout"><aside class="v11-layer-panel"><div class="v11-panel-head"><b>Calques</b><button type="button" data-v11-layer-add>＋</button></div><div data-v11-layer-list></div><button type="button" class="tool-button" data-v11-layer-remove>Supprimer le calque</button><label>Opacité <input type="range" min="0" max="100" value="100" data-v11-layer-opacity></label></aside><main class="v11-canvas-main"><div class="v11-toolstrip"><label>Outil<select data-v11-draw-tool><option value="brush">Pinceau</option><option value="eraser">Gomme</option><option value="line">Ligne</option><option value="rect">Rectangle</option><option value="circle">Cercle</option></select></label><label>Couleur<input type="color" value="#253b69" data-v11-draw-color></label><label>Épaisseur<input type="range" min="1" max="60" value="5" data-v11-draw-size></label><label>Texte<input type="text" placeholder="Votre texte" data-v11-draw-text></label><button type="button" class="tool-button" data-v11-draw-add-text>Insérer texte</button></div><div class="v8-draw-canvas-wrap"><canvas data-v11-draw-composite width="1400" height="800"></canvas></div><footer class="v8-editor-foot"><button type="button" class="tool-button" data-v11-draw-undo>Annuler</button><button type="button" class="tool-button" data-v11-draw-redo>Rétablir</button><span class="v8-spacer"></span><button type="button" class="tool-button" data-v11-draw-export>Exporter PNG</button><button type="button" class="primary-button" data-v11-draw-save>Enregistrer dans Drive</button></footer></main></div></div>`;
 const composite=target.querySelector('[data-v11-draw-composite]'),cctx=composite.getContext('2d'),list=target.querySelector('[data-v11-layer-list]'),opacity=target.querySelector('[data-v11-layer-opacity]');
 const render=()=>{cctx.clearRect(0,0,W,H);layers.forEach(l=>{if(!l.visible)return;cctx.globalAlpha=l.opacity;cctx.drawImage(l.canvas,0,0);});cctx.globalAlpha=1;list.innerHTML=layers.map((l,i)=>`<div class="v11-layer-row ${i===active?'active':''}"><button type="button" data-v11-layer-select="${i}">${escapeHtml(l.name)}</button><label><input type="checkbox" data-v11-layer-visible="${i}" ${l.visible?'checked':''} aria-label="Afficher ${escapeHtml(l.name)}"></label></div>`).join('');list.querySelectorAll('[data-v11-layer-select]').forEach(b=>b.onclick=()=>{active=Number(b.dataset.v11LayerSelect);opacity.value=Math.round(layers[active].opacity*100);render();});list.querySelectorAll('[data-v11-layer-visible]').forEach(b=>b.onchange=()=>{layers[Number(b.dataset.v11LayerVisible)].visible=b.checked;renderCompositeOnly();});opacity.value=Math.round(layers[active].opacity*100);};
 const renderCompositeOnly=()=>{cctx.clearRect(0,0,W,H);layers.forEach(l=>{if(l.visible){cctx.globalAlpha=l.opacity;cctx.drawImage(l.canvas,0,0);}});cctx.globalAlpha=1;};
 const snap=()=>{const id=layers[active].id,h=history.get(id)||[];h.push(layers[active].canvas.toDataURL('image/png'));if(h.length>35)h.shift();history.set(id,h);redo.set(id,[]);};
 const restore=(id,url)=>new Promise((resolve,reject)=>{const layer=layers.find(l=>l.id===id);if(!layer)return resolve();const im=new Image();im.onload=()=>{const ctx=layer.canvas.getContext('2d');ctx.clearRect(0,0,W,H);ctx.drawImage(im,0,0,W,H);renderCompositeOnly();resolve();};im.onerror=reject;im.src=url;});
 const pos=e=>{const r=composite.getBoundingClientRect();return{x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height};};
 const ctx=()=>layers[active].canvas.getContext('2d');
 composite.addEventListener('pointerdown',e=>{snap();drawing=true;start=last=pos(e);base=ctx().getImageData(0,0,W,H);composite.setPointerCapture(e.pointerId);const c=ctx();c.lineCap='round';c.lineJoin='round';c.strokeStyle=target.querySelector('[data-v11-draw-color]').value;c.lineWidth=Number(target.querySelector('[data-v11-draw-size]').value);c.globalCompositeOperation=target.querySelector('[data-v11-draw-tool]').value==='eraser'?'destination-out':'source-over';});
 composite.addEventListener('pointermove',e=>{if(!drawing)return;const p=pos(e),tool=target.querySelector('[data-v11-draw-tool]').value,c=ctx();c.beginPath();if(tool==='brush'||tool==='eraser'){c.moveTo(last.x,last.y);c.lineTo(p.x,p.y);c.stroke();}else{c.putImageData(base,0,0);c.beginPath();c.globalCompositeOperation='source-over';c.strokeStyle=target.querySelector('[data-v11-draw-color]').value;c.lineWidth=Number(target.querySelector('[data-v11-draw-size]').value);if(tool==='line'){c.moveTo(start.x,start.y);c.lineTo(p.x,p.y);c.stroke();}if(tool==='rect')c.strokeRect(start.x,start.y,p.x-start.x,p.y-start.y);if(tool==='circle'){c.ellipse((p.x+start.x)/2,(p.y+start.y)/2,Math.abs(p.x-start.x)/2,Math.abs(p.y-start.y)/2,0,0,Math.PI*2);c.stroke();}}last=p;renderCompositeOnly();});
 const end=()=>{if(!drawing)return;drawing=false;ctx().globalCompositeOperation='source-over';base=null;renderCompositeOnly();};composite.addEventListener('pointerup',end);composite.addEventListener('pointercancel',end);
 target.querySelector('[data-v11-layer-add]').onclick=()=>{layers.push({id:Date.now()+Math.random(),name:`Calque ${layers.length}`,visible:true,opacity:1,canvas:document.createElement('canvas')});layers.at(-1).canvas.width=W;layers.at(-1).canvas.height=H;active=layers.length-1;render();};
 target.querySelector('[data-v11-layer-remove]').onclick=()=>{if(layers.length<2)return notify('Calques','La toile doit conserver au moins un calque.');const removed=layers.splice(active,1)[0];history.delete(removed.id);redo.delete(removed.id);active=Math.max(0,active-1);render();};
 opacity.oninput=()=>{layers[active].opacity=Number(opacity.value)/100;renderCompositeOnly();};
 target.querySelector('[data-v11-draw-add-text]').onclick=()=>{const text=target.querySelector('[data-v11-draw-text]').value;if(!text)return;snap();const c=ctx();c.save();c.globalCompositeOperation='source-over';c.fillStyle=target.querySelector('[data-v11-draw-color]').value;c.font=`${Math.max(18,Number(target.querySelector('[data-v11-draw-size]').value)*5)}px system-ui`;c.fillText(text,90,120);c.restore();renderCompositeOnly();};
 target.querySelector('[data-v11-draw-clear]').onclick=()=>{if(!confirm('Effacer le calque actif ?'))return;snap();ctx().clearRect(0,0,W,H);renderCompositeOnly();};
 target.querySelector('[data-v11-draw-undo]').onclick=async()=>{const id=layers[active].id,h=history.get(id)||[],r=redo.get(id)||[];if(!h.length)return;r.push(layers[active].canvas.toDataURL('image/png'));redo.set(id,r);await restore(id,h.pop());history.set(id,h);};target.querySelector('[data-v11-draw-redo]').onclick=async()=>{const id=layers[active].id,h=history.get(id)||[],r=redo.get(id)||[];if(!r.length)return;h.push(layers[active].canvas.toDataURL('image/png'));history.set(id,h);await restore(id,r.pop());redo.set(id,r);};
 const exportCanvas=()=>{const out=document.createElement('canvas');out.width=W;out.height=H;const x=out.getContext('2d');layers.forEach(l=>{if(l.visible){x.globalAlpha=l.opacity;x.drawImage(l.canvas,0,0);}});x.globalAlpha=1;return out;};
 target.querySelector('[data-v11-draw-export]').onclick=()=>exportCanvas().toBlob(b=>b&&v6Download(b,'Jacopo-Dessin-V11.png'),'image/png');
 target.querySelector('[data-v11-draw-save]').onclick=async()=>{if(!driveReady())return notify('Jacopo Dessin','Connectez Drive pour enregistrer.');try{const blob=await new Promise(resolve=>exportCanvas().toBlob(resolve,'image/png'));if(!blob)throw new Error('Export PNG impossible.');await v6DriveSave(`Jacopo-Dessin-${Date.now()}.png`,blob,'image/png');notify('Jacopo Dessin','Dessin multicouche enregistré en PNG aplati dans Drive.','success');}catch(e){notify('Enregistrement',e.message,'error');}};
 render();
};
v8DrawRender=v11DrawRender;

/* Studio Photo V11 : calques raster indépendants, filtres et exports composites. */
const v11PhotoRender=function(target,extra={}){
 let width=1400,height=900,layers=[{name:'Image de base',visible:true,opacity:1,kind:'image',canvas:document.createElement('canvas')}],active=0,brightness=100,contrast=100,saturation=100,blur=0,rotation=0,flip=false,history=[],redo=[],loaded=false,drawing=false,last=null;
 layers[0].canvas.width=width;layers[0].canvas.height=height;
 target.innerHTML=`<div class="v11-layered-editor v11-photo-app"><header class="v8-editor-head"><div><span class="v8-kicker">CRÉATION · PHOTOGRAPHIE</span><h2>Studio Photo</h2><p>Retouche sur calques, réglages non destructifs de l’image de base et export composite.</p></div><div class="v8-actions"><label class="v8-file-button">Ouvrir une image<input type="file" accept="image/*" data-v11-photo-file hidden></label><button type="button" class="tool-button" data-v11-photo-drive>Depuis Finder / Drive</button></div></header><div class="v11-creative-layout"><aside class="v11-layer-panel"><div class="v11-panel-head"><b>Calques</b><button type="button" data-v11-photo-layer-add>＋</button></div><div data-v11-photo-layers></div><button type="button" class="tool-button" data-v11-photo-layer-remove>Supprimer le calque</button><label>Opacité <input type="range" min="0" max="100" value="100" data-v11-photo-opacity></label><hr><b>Réglages de l’image</b><label>Luminosité <input type="range" min="0" max="200" value="100" data-v11-brightness></label><label>Contraste <input type="range" min="0" max="200" value="100" data-v11-contrast></label><label>Saturation <input type="range" min="0" max="200" value="100" data-v11-saturation></label><label>Flou <input type="range" min="0" max="10" value="0" data-v11-blur></label><div class="v11-photo-transform"><button type="button" class="tool-button" data-v11-rotate>Rotation 90°</button><button type="button" class="tool-button" data-v11-flip>Miroir</button></div></aside><main class="v11-canvas-main"><div class="v11-toolstrip"><label>Outil <select data-v11-photo-tool><option value="brush">Pinceau</option><option value="eraser">Gomme</option><option value="rect">Rectangle</option></select></label><label>Couleur <input type="color" value="#ffffff" data-v11-photo-color></label><label>Épaisseur <input type="range" min="1" max="60" value="6" data-v11-photo-size></label><button type="button" class="tool-button" data-v11-photo-add-text>Ajouter un texte</button></div><div class="v8-canvas-stage"><canvas data-v11-photo-canvas width="1400" height="900"></canvas><div class="v8-canvas-empty" data-v11-photo-empty><b>Importez une image</b><span>PNG, JPEG, WebP et formats lisibles par ce navigateur.</span></div></div><footer class="v8-editor-foot"><button type="button" class="tool-button" data-v11-photo-undo>Annuler</button><button type="button" class="tool-button" data-v11-photo-redo>Rétablir</button><span class="v8-spacer"></span><button type="button" class="tool-button" data-v11-photo-export="image/png">Exporter PNG</button><button type="button" class="tool-button" data-v11-photo-export="image/jpeg">Exporter JPG</button><button type="button" class="primary-button" data-v11-photo-save>Enregistrer dans Drive</button></footer></main></div></div>`;
 const out=target.querySelector('[data-v11-photo-canvas]'),octx=out.getContext('2d'),list=target.querySelector('[data-v11-photo-layers]'),opacity=target.querySelector('[data-v11-photo-opacity]'),empty=target.querySelector('[data-v11-photo-empty]');
 const makeLayer=name=>{const c=document.createElement('canvas');c.width=width;c.height=height;return{name,visible:true,opacity:1,kind:'paint',canvas:c};};
 const renderComposite=()=>{const rotated=rotation%180!==0,outW=rotated?height:width,outH=rotated?width:height;if(out.width!==outW)out.width=outW;if(out.height!==outH)out.height=outH;octx.clearRect(0,0,out.width,out.height);octx.save();octx.translate(out.width/2,out.height/2);octx.rotate(rotation*Math.PI/180);octx.scale(flip?-1:1,1);layers.forEach(l=>{if(!l.visible)return;octx.globalAlpha=l.opacity;octx.filter=l.kind==='image'?`brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%) blur(${blur}px)`:'none';octx.drawImage(l.canvas,-width/2,-height/2,width,height);});octx.restore();octx.globalAlpha=1;octx.filter='none';};
 const renderLayers=()=>{list.innerHTML=layers.map((l,i)=>`<div class="v11-layer-row ${i===active?'active':''}"><button type="button" data-v11-photo-select="${i}">${escapeHtml(l.name)}</button><label><input type="checkbox" data-v11-photo-visible="${i}" ${l.visible?'checked':''} aria-label="Afficher ${escapeHtml(l.name)}"></label></div>`).join('');list.querySelectorAll('[data-v11-photo-select]').forEach(b=>b.onclick=()=>{active=Number(b.dataset.v11PhotoSelect);opacity.value=Math.round(layers[active].opacity*100);renderLayers();renderComposite();});list.querySelectorAll('[data-v11-photo-visible]').forEach(b=>b.onchange=()=>{snapshot();layers[Number(b.dataset.v11PhotoVisible)].visible=b.checked;renderComposite();});opacity.value=Math.round(layers[active].opacity*100);empty.hidden=loaded;};
 const draw=()=>{renderComposite();renderLayers();};
 const capture=()=>({layers:layers.map(l=>({name:l.name,visible:l.visible,opacity:l.opacity,kind:l.kind,url:l.canvas.toDataURL('image/png')})),active,brightness,contrast,saturation,blur,rotation,flip});
 const snapshot=()=>{history.push(capture());if(history.length>8)history.shift();redo=[];};
 const restore=async pack=>{layers=[];for(const p of pack.layers){const c=document.createElement('canvas');c.width=width;c.height=height;const ctx=c.getContext('2d');await new Promise((res,rej)=>{const im=new Image();im.onload=()=>{ctx.drawImage(im,0,0,width,height);res();};im.onerror=rej;im.src=p.url;});layers.push({...p,canvas:c});}active=Math.max(0,Math.min(pack.active,layers.length-1));brightness=pack.brightness;contrast=pack.contrast;saturation=pack.saturation;blur=pack.blur;rotation=pack.rotation;flip=pack.flip;target.querySelector('[data-v11-brightness]').value=brightness;target.querySelector('[data-v11-contrast]').value=contrast;target.querySelector('[data-v11-saturation]').value=saturation;target.querySelector('[data-v11-blur]').value=blur;target.querySelector('[data-v11-rotate]').setAttribute('aria-pressed',String(rotation!==0));target.querySelector('[data-v11-flip]').setAttribute('aria-pressed',String(flip));draw();};
 const pos=e=>{const r=out.getBoundingClientRect(),ox=(e.clientX-r.left)*out.width/r.width-out.width/2,oy=(e.clientY-r.top)*out.height/r.height-out.height/2,a=-rotation*Math.PI/180,rx=ox*Math.cos(a)-oy*Math.sin(a),ry=ox*Math.sin(a)+oy*Math.cos(a);return{x:(flip?-rx:rx)+width/2,y:ry+height/2};};
 const loadFile=async file=>{if(!file?.type?.startsWith('image/'))throw new Error('Choisissez un fichier image.');if(file.size>35*1024*1024)throw new Error('Limite d’import : 35 Mo.');const bitmap=await createImageBitmap(file);const scale=Math.min(1,2200/bitmap.width,1600/bitmap.height);width=Math.max(1,Math.round(bitmap.width*scale));height=Math.max(1,Math.round(bitmap.height*scale));const c=document.createElement('canvas');c.width=width;c.height=height;c.getContext('2d').drawImage(bitmap,0,0,width,height);bitmap.close?.();layers=[{name:'Image de base',visible:true,opacity:1,kind:'image',canvas:c}];active=0;brightness=contrast=saturation=100;blur=rotation=0;['brightness','contrast','saturation','blur'].forEach((k,i)=>{const key=['brightness','contrast','saturation','blur'][i],val=key==='blur'?0:100;target.querySelector(`[data-v11-${key}]`).value=val;});history=[];redo=[];loaded=true;draw();};
 target.querySelector('[data-v11-photo-file]').onchange=async e=>{try{await loadFile(e.target.files?.[0]);}catch(err){notify('Studio Photo',err.message,'error');}};
 target.querySelector('[data-v11-photo-drive]').onclick=async()=>{const images=(state.items||[]).filter(x=>!x.deleted&&fileKind(x)==='image');if(!images.length)return notify('Drive','Aucune image disponible.');const choice=prompt('Numéro de l’image à ouvrir :\n'+images.map((x,i)=>`${i+1}. ${x.name}`).join('\n'),'1'),item=images[Number(choice)-1];if(!item)return;try{const blob=await v6GetItemBlob(item);await loadFile(new File([blob],item.name,{type:blob.type||item.mime||'image/png'}));}catch(e){notify('Studio Photo',e.message,'error');}};
 target.querySelector('[data-v11-photo-layer-add]').onclick=()=>{snapshot();layers.push(makeLayer(`Calque ${layers.length}`));active=layers.length-1;draw();};
 target.querySelector('[data-v11-photo-layer-remove]').onclick=()=>{if(layers.length<2)return notify('Calques','Conservez au moins un calque.');snapshot();layers.splice(active,1);active=Math.max(0,active-1);draw();};
 opacity.addEventListener('pointerdown',snapshot);opacity.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','PageUp','PageDown','Home','End'].includes(e.key))snapshot();});opacity.oninput=()=>{layers[active].opacity=Number(opacity.value)/100;renderComposite();};
 [['brightness',v=>brightness=v],['contrast',v=>contrast=v],['saturation',v=>saturation=v],['blur',v=>blur=v]].forEach(([key,set])=>{const control=target.querySelector(`[data-v11-${key}]`);control.addEventListener('pointerdown',snapshot);control.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','PageUp','PageDown','Home','End'].includes(e.key))snapshot();});control.oninput=e=>{set(Number(e.target.value));renderComposite();};});
 target.querySelector('[data-v11-rotate]').onclick=()=>{snapshot();rotation=(rotation+90)%360;draw();};target.querySelector('[data-v11-flip]').onclick=()=>{snapshot();flip=!flip;draw();};
 const paint=(x,y)=>{const ctx=layers[active].canvas.getContext('2d'),tool=target.querySelector('[data-v11-photo-tool]').value;ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle=target.querySelector('[data-v11-photo-color]').value;ctx.lineWidth=Number(target.querySelector('[data-v11-photo-size]').value);ctx.globalCompositeOperation=tool==='eraser'?'destination-out':'source-over';if(tool==='brush'||tool==='eraser'){ctx.beginPath();ctx.moveTo(last.x,last.y);ctx.lineTo(x,y);ctx.stroke();}else if(tool==='rect'){ctx.putImageData(base,0,0);ctx.globalCompositeOperation='source-over';ctx.strokeRect(start.x,start.y,x-start.x,y-start.y);}ctx.globalCompositeOperation='source-over';};
 let start=null,base=null;out.addEventListener('pointerdown',e=>{if(!loaded)return;const tool=target.querySelector('[data-v11-photo-tool]').value;if(!['brush','eraser','rect'].includes(tool))return;snapshot();drawing=true;last=start=pos(e);base=layers[active].canvas.getContext('2d').getImageData(0,0,width,height);out.setPointerCapture(e.pointerId);});out.addEventListener('pointermove',e=>{if(!drawing)return;const p=pos(e);paint(p.x,p.y);last=p;renderComposite();});const stop=()=>{drawing=false;base=null;};out.addEventListener('pointerup',stop);out.addEventListener('pointercancel',stop);
 target.querySelector('[data-v11-photo-add-text]').onclick=()=>{if(!loaded)return notify('Studio Photo','Importez d’abord une image.');const text=prompt('Texte à ajouter sur le calque actif :');if(!text)return;snapshot();const ctx=layers[active].canvas.getContext('2d');ctx.save();ctx.fillStyle=target.querySelector('[data-v11-photo-color]').value;ctx.font=`bold ${Math.max(24,width*.04)}px system-ui`;ctx.textAlign='center';ctx.shadowColor='rgba(0,0,0,.45)';ctx.shadowBlur=5;ctx.fillText(text,width/2,height*.88);ctx.restore();draw();};
 target.querySelector('[data-v11-photo-undo]').onclick=async()=>{if(!history.length)return;redo.push(capture());await restore(history.pop());};target.querySelector('[data-v11-photo-redo]').onclick=async()=>{if(!redo.length)return;history.push(capture());await restore(redo.pop());};
 const exportBlob=type=>new Promise(resolve=>{if(!loaded)return resolve(null);out.toBlob(resolve,type,type==='image/jpeg'?.92:undefined);});
 target.querySelectorAll('[data-v11-photo-export]').forEach(b=>b.onclick=async()=>{const blob=await exportBlob(b.dataset.v11PhotoExport);if(!blob)return notify('Studio Photo','Importez une image avant l’export.');v6Download(blob,`Jacopo-Photo-V11.${b.dataset.v11PhotoExport==='image/jpeg'?'jpg':'png'}`);});
 target.querySelector('[data-v11-photo-save]').onclick=async()=>{if(!driveReady())return notify('Google Drive','Connectez Drive pour enregistrer.');try{const blob=await exportBlob('image/png');if(!blob)throw new Error('Aucune image à enregistrer.');await v6DriveSave(`Jacopo-Photo-${Date.now()}.png`,blob,'image/png');notify('Studio Photo','Composition aplatie enregistrée dans Drive.','success');}catch(e){notify('Studio Photo',e.message,'error');}};
 if(extra.itemId){const item=state.items.find(x=>x.id===extra.itemId);if(item){(async()=>{try{await loadFile(new File([await v6GetItemBlob(item)],item.name,{type:item.mime||'image/png'}));}catch(e){notify('Studio Photo',e.message,'error');}})();}}
 draw();
};
v8PhotoRender=v11PhotoRender;

/* Vidéo V11 : raccourcis d’édition et export du texte de sous-titres. */
const v11VideoBase=v8VideoRender;
v8VideoRender=function(target,extra={}){
 v11VideoBase(target,extra);const footer=target.querySelector('.v8-editor-foot');if(!footer||footer.querySelector('[data-v11-video-srt]'))return;
 const srt=document.createElement('button');srt.type='button';srt.className='tool-button';srt.dataset.v11VideoSrt='1';srt.textContent='Exporter sous-titre SRT';srt.title='Crée un fichier SRT avec le texte courant, sur 5 secondes (ajustable ensuite)';footer.insertBefore(srt,footer.querySelector('[data-video-export]'));
 srt.onclick=()=>{const text=target.querySelector('[data-video-title]')?.value.trim();if(!text)return notify('Sous-titres','Saisissez d’abord un texte dans Texte / sous-titres.');const clean=text.replace(/\s+/g,' ').replace(/-->/g,'→');const payload=`1\n00:00:00,000 --> 00:00:05,000\n${clean}\n`;v10DownloadText(payload,'jacopo-sous-titres.srt','application/x-subrip;charset=utf-8');notify('Sous-titres','Fichier SRT exporté. Durée initiale de 5 secondes, à ajuster au montage.','success');};
 target.addEventListener('keydown',e=>{if(e.target.matches('input,textarea,select'))return;if(e.code==='Space'){e.preventDefault();target.querySelector('[data-video-play]')?.click();}if(e.key==='Delete'||e.key==='Backspace'){target.querySelector('[data-video-delete]')?.click();}});
};

/* Harmonisation V11 appliquée à toutes les fenêtres après rendu. */
const v11ChromeBase=v10AppChrome;
v10AppChrome=function(win){const out=v11ChromeBase(win);if(!win?.isConnected)return out;win.classList.add('v11-window');const content=win.querySelector('.window-content');content?.classList.add('v11-app-surface',`v11-${win.dataset.app||'app'}`);content?.querySelectorAll('button').forEach(b=>{if(!b.getAttribute('aria-label')&&!b.textContent.trim())b.setAttribute('aria-label',b.title||'Commande');});return out;};
const v11RenderAppBase=renderApp;
renderApp=function(app,extra={}){const result=v11RenderAppBase(app,extra);requestAnimationFrame(()=>{try{const win=state.windows.get(app);if(win)v10AppChrome(win.el);v11ApplyVisualState();}catch(e){console.warn('V11 finition application partielle',e);}});return result;};
function v11BootPolish(){try{v11ApplyVisualState();document.querySelectorAll('.os-window').forEach(w=>v10AppChrome(w));}catch(e){console.warn('V11 initialisation partielle',e);}}
const v11InitBase=initializeWorkspace;
initializeWorkspace=async function(){const result=await v11InitBase();v11BootPolish();setTimeout(v11BootPolish,140);return result;};
setTimeout(v11BootPolish,240);

/* Métadonnées Shop V11 : descriptions alignées sur les capacités livrées et leurs limites. */
const V11_APP_METADATA={
 'jacopo-pack':{version:'11.0.0',description:'Pack de création : Texte, Tableur multi-feuilles, Présentation avec projets Jacopo et PDF avec recherche, miniatures et fusion.'},
 'jacopo-text':{version:'11.0.0',description:'Rédigez des documents avec styles, listes, tableaux simples, images locales, marqueurs de page et exports.'},
 'jacopo-sheet':{version:'11.0.0',description:'Classeur multi-feuilles avec formules prises en charge, recherche, volets figés, validations simples, règles conditionnelles, graphiques et exports XLSX/CSV.'},
 'jacopo-slides':{version:'11.0.0',description:'Créez des diapositives avec thèmes, notes, images, transitions dans le diaporama web, projets Jacopo et export PPTX.'},
 'jacopo-pdf':{version:'11.0.0',description:'Lisez, recherchez, annotez, parcourez les miniatures et fusionnez des fichiers PDF localement.'},
 'studio-photo':{version:'11.0.0',description:'Retouche photo par calques raster : réglages, rotation, miroir, outils de dessin, texte et exports PNG/JPG aplatis.'},
 'jacopo-draw':{version:'11.0.0',description:'Toile de dessin multi-calque avec pinceau, gomme, formes, texte, visibilité, opacité et export PNG aplati.'},
 'jacopo-video':{version:'11.0.0',description:'Montage web sur pistes vidéo/audio/texte, aperçu, division, filtres, vitesse, volume, export navigateur et sous-titre SRT simple.'},
 'translator':{version:'11.0.0',description:'Traduction de texte via MyMemory, copie, synthèse vocale disponible et historique synchronisé.'}
};
for(const [id,meta] of Object.entries(V11_APP_METADATA)){
 const info=V6_APP_INFO[id]||V6_APP_INFO[id];if(info)Object.assign(info,meta);
 const entry=V6_CATALOG.find(x=>x.id===id);if(entry)Object.assign(entry,meta);
}
for(const id of [...V6_PACK_APPS,...V8_NEW_APPS])V7_APP_VERSIONS[id]='11.0.0';


/* V12 Vidéo : sous-titres multi-entrées modifiables, synchronisés par projet et export SRT. */
const v12VideoBase=v8VideoRender;
v8VideoRender=function(target,extra={}){
 target.__v12Dispose?.();
 v12VideoBase(target,extra);
 const footer=target.querySelector('.v8-editor-foot'),layout=target.querySelector('.v8-video-layout');
 if(!footer||!layout||target.querySelector('[data-v12-caption-form]'))return;
 target.querySelector('[data-v11-video-srt]')?.remove();
 const panel=document.createElement('section');
 panel.className='v12-caption-editor';
 panel.innerHTML=`<div class="v12-caption-head"><div><b>Sous-titres</b><small>Créez plusieurs entrées avec leurs propres horaires. Export SRT séparé.</small></div><div class="v12-caption-actions"><label class="tool-button">Importer SRT<input type="file" accept=".srt,text/plain" data-v12-srt-import hidden></label><button type="button" class="tool-button" data-v12-srt-export>Exporter SRT</button></div></div><div class="v12-caption-workspace"><div class="v12-caption-list" data-v12-caption-list aria-label="Liste des sous-titres"><p class="muted small">Aucun sous-titre pour le moment.</p></div><form class="v12-caption-form" data-v12-caption-form><label>Début (secondes)<input type="number" min="0" step="0.1" value="0" data-v12-caption-start required></label><label>Fin (secondes)<input type="number" min="0.1" step="0.1" value="5" data-v12-caption-end required></label><label class="v12-caption-text-label">Texte<textarea rows="2" maxlength="500" data-v12-caption-text placeholder="Saisissez le sous-titre…" required></textarea></label><div class="v12-caption-buttons"><button class="primary-button" type="submit" data-v12-caption-save>Ajouter le sous-titre</button><button type="button" class="tool-button" data-v12-caption-clear>Vider</button><button type="button" class="tool-button" data-v12-caption-remove disabled>Supprimer</button></div></form></div><p class="v8-hint">Les sous-titres sont synchronisés dans vos préférences Jacopo par projet et exportés en fichier .srt. Ils ne sont pas encore incrustés dans le fichier vidéo exporté.</p>`;
 layout.insertAdjacentElement('afterend',panel);
 const list=panel.querySelector('[data-v12-caption-list]'),form=panel.querySelector('[data-v12-caption-form]');
 const startInput=panel.querySelector('[data-v12-caption-start]'),endInput=panel.querySelector('[data-v12-caption-end]'),textInput=panel.querySelector('[data-v12-caption-text]');
 const saveButton=panel.querySelector('[data-v12-caption-save]'),removeButton=panel.querySelector('[data-v12-caption-remove]');
 const fileInput=target.querySelector('[data-video-files]');
 const projects=()=>{const legacy=state.prefs?.v12VideoCaptionProjects,value=state.prefs?.v13VideoCaptionProjects;const merged=legacy&&typeof legacy==='object'&&!Array.isArray(legacy)?{...legacy}:{};if(value&&typeof value==='object'&&!Array.isArray(value))for(const [key,project] of Object.entries(value))merged[key]=normalizeJacopoCaptionProjectV15(project).entries;return merged;};
 const normalizeCaptions=value=>Array.isArray(value)?value.slice(0,100).filter(c=>c&&typeof c==='object'&&Number.isFinite(Number(c.start))&&Number.isFinite(Number(c.end))&&Number(c.start)>=0&&Number(c.end)>Number(c.start)&&String(c.text||'').trim()).map((c,i)=>({id:String(c.id||`restored-${i}`),start:Number(c.start),end:Number(c.end),text:String(c.text).slice(0,500)})):[];
 let projectKey=extra.itemId?`drive:${String(extra.itemId)}`:'local:empty';
 let captions=normalizeCaptions(projects()[projectKey]),selectedId=null;
 const id=()=>globalThis.crypto?.randomUUID?.()||`cap-${Date.now()}-${Math.random().toString(36).slice(2,8)}`;
 const parseTime=value=>{const n=Number(value);return Number.isFinite(n)?Math.max(0,n):0;};
 const projectSignature=files=>{const base=[...files].map(f=>`${f.name}:${f.size}:${f.lastModified}`).sort().join('|');return `local:${base.slice(0,360)||'empty'}`;};
 const persist=async()=>{
  const map=projects();map[projectKey]=captions.slice(0,100).map(c=>({id:String(c.id),start:Number(c.start),end:Number(c.end),text:String(c.text).slice(0,500)}));
  const keys=Object.keys(map);if(keys.length>12){for(const key of keys.slice(0,keys.length-12))delete map[key];}
  const compatibleMap={};for(const [key,entries] of Object.entries(map))compatibleMap[key]=normalizeJacopoCaptionProjectV15(entries).entries;const saved=await savePrefs({v12VideoCaptionProjects:compatibleMap});
  const status=target.querySelector('[data-video-status]');
  if(status)status.textContent=saved?`${captions.length} sous-titre(s) · synchronisé(s)`:`${captions.length} sous-titre(s) · non synchronisé(s)`;
  if(!saved)notify('Sous-titres','Sous-titres conservés dans cette fenêtre ; vérifiez la connexion Firestore pour les synchroniser.','error');
  return saved;
 };
 const previewCaption=()=>{
  const screen=target.querySelector('[data-video-screen]'),video=screen?.querySelector('video');
  if(!screen)return;
  const time=video&&Number.isFinite(video.currentTime)?video.currentTime:0;
  const active=captions.find(c=>time>=Number(c.start)&&time<Number(c.end));
  let overlay=screen.querySelector('.v12-subtitle-overlay');
  if(!active){overlay?.remove();return;}
  if(!overlay){overlay=document.createElement('div');overlay.className='v12-subtitle-overlay';screen.append(overlay);}
  overlay.textContent=active.text;
 };
 const attachPreview=()=>{
  const screen=target.querySelector('[data-video-screen]');if(!screen)return;
  screen.querySelectorAll('video').forEach(video=>{if(video.dataset.v12CaptionEvents)return;video.dataset.v12CaptionEvents='1';video.addEventListener('timeupdate',previewCaption);video.addEventListener('seeked',previewCaption);});
  previewCaption();
 };
 const renderList=()=>{
  captions.sort((a,b)=>a.start-b.start);
  list.replaceChildren();
  if(!captions.length){const empty=document.createElement('p');empty.className='muted small';empty.textContent='Aucun sous-titre pour le moment.';list.append(empty);}
  captions.forEach(caption=>{
   const button=document.createElement('button');button.type='button';button.className='v12-caption-entry'+(caption.id===selectedId?' selected':'');button.dataset.captionId=caption.id;
   const time=document.createElement('b');time.textContent=`${secondsToSrtTime(caption.start)} → ${secondsToSrtTime(caption.end)}`;
   const body=document.createElement('span');body.textContent=caption.text;
   button.append(time,body);button.addEventListener('click',()=>selectCaption(caption.id));list.append(button);
  });
  removeButton.disabled=!selectedId;
  attachPreview();
 };
 const selectCaption=captionId=>{
  const caption=captions.find(c=>c.id===captionId);if(!caption)return;
  selectedId=captionId;startInput.value=String(caption.start);endInput.value=String(caption.end);textInput.value=caption.text;
  saveButton.textContent='Modifier le sous-titre';renderList();
 };
 const resetEditor=()=>{selectedId=null;startInput.value='0';endInput.value='5';textInput.value='';saveButton.textContent='Ajouter le sous-titre';removeButton.disabled=true;renderList();};
 form.addEventListener('submit',async e=>{
  e.preventDefault();const start=parseTime(startInput.value),end=parseTime(endInput.value),text=String(textInput.value||'').trim();
  if(!text)return notify('Sous-titres','Saisissez le texte du sous-titre.','error');
  if(end<=start)return notify('Sous-titres','La fin doit être postérieure au début.','error');
  const existing=captions.find(c=>c.id===selectedId);
  if(existing){existing.start=start;existing.end=end;existing.text=text.slice(0,500);}
  else captions.push({id:id(),start,end,text:text.slice(0,500)});
  captions.sort((a,b)=>a.start-b.start);const synced=await persist();resetEditor();notify('Sous-titres',synced?'Entrée enregistrée et synchronisée.':'Entrée conservée uniquement dans cette session : synchronisation Firestore indisponible.',synced?'success':'error');
 });
 removeButton.addEventListener('click',async()=>{if(!selectedId)return;captions=captions.filter(c=>c.id!==selectedId);const synced=await persist();resetEditor();if(!synced)notify('Sous-titres','Suppression non synchronisée : reconnectez Firestore.','error');});
 panel.querySelector('[data-v12-caption-clear]').addEventListener('click',resetEditor);
 panel.querySelector('[data-v12-srt-export]').addEventListener('click',()=>{
  if(!captions.length)return notify('Sous-titres','Ajoutez au moins un sous-titre avant l’export.','error');
  let output;try{output=buildSrtDocument(captions);}catch(error){return notify('Sous-titres',error.message,'error');}
  v10DownloadText(output,'jacopo-sous-titres.srt','application/x-subrip;charset=utf-8');
  notify('Sous-titres','Fichier SRT multi-entrées exporté.','success');
 });
 panel.querySelector('[data-v12-srt-import]').addEventListener('change',async e=>{
  const file=e.target.files?.[0];if(!file)return;
  try{
   if(file.size>2*1024*1024)throw new Error('Le fichier SRT dépasse 2 Mo.');
   const parsed=parseSrtDocument(await file.text()).map(entry=>({...entry,id:id()}));
   if(!parsed.length)throw new Error('Aucune entrée SRT valide reconnue.');
   const remaining=Math.max(0,100-captions.length),accepted=parsed.slice(0,remaining);captions=[...captions,...accepted];const synced=await persist();renderList();notify('Sous-titres',`${accepted.length} entrée(s) importée(s)${accepted.length<parsed.length?' (limite de 100 par projet atteinte)':''}${synced?' et synchronisée(s)':' ; non synchronisée(s)'}.`,synced?'success':'error');
  }catch(error){notify('Import SRT',error.message||'Fichier invalide.','error');}
  finally{e.target.value='';}
 });
 const setProject=async key=>{
  projectKey=key;captions=normalizeCaptions(projects()[projectKey]);selectedId=null;resetEditor();
 };
 fileInput?.addEventListener('change',()=>{const files=fileInput.files;if(files?.length)setTimeout(()=>setProject(projectSignature(files)),0);});
 const screenObserver=new MutationObserver(attachPreview);screenObserver.observe(target.querySelector('[data-video-screen]'),{childList:true,subtree:true});
 target.__v12Dispose=()=>screenObserver.disconnect();
 renderList();
};

const JACOPO_V12_VERSION='12.0';

/* V12 exports utiles pour les bibliothèques et les notes, sans migration du contenu. */
function v12DownloadBlob(blob,name){
 if(typeof v6Download==='function')v6Download(blob,name);
 else{const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
}
function v12Csv(rows){
 const text=rows.map(row=>row.map(value=>`"${String(value??'').replace(/"/g,'""')}"`).join(';')).join('\r\n');
 return new Blob(['\ufeff',text],{type:'text/csv;charset=utf-8'});
}
function v12InstallAppExports(app){
 const target=document.getElementById(`content-${app}`);if(!target)return;
 if(app==='notes'){
  const editor=target.querySelector('.note-editor'),toolbar=target.querySelector('.note-status');
  if(editor&&toolbar&&!editor.querySelector('[data-v12-note-export]')){
   const button=document.createElement('button');button.type='button';button.className='tool-button';button.dataset.v12NoteExport='1';button.textContent='Exporter TXT';
   button.addEventListener('click',()=>{const title=target.querySelector('#note-title')?.value||'Sans titre',body=target.querySelector('#note-text')?.value||'';v12DownloadBlob(new Blob([`${title}\n\n${body}`],{type:'text/plain;charset=utf-8'}),v10SafeFileBase(title,'txt'));});
   toolbar.append(button);
  }
 }
 if(app==='photos'){
  const toolbar=target.querySelector('.photos-main .app-toolbar');
  if(toolbar&&!toolbar.querySelector('[data-v12-photo-catalog]')){
   const button=document.createElement('button');button.type='button';button.className='tool-button';button.dataset.v12PhotoCatalog='1';button.textContent='Exporter catalogue';
   button.addEventListener('click',()=>{const photos=state.items.filter(i=>!i.deleted&&i.type==='file'&&fileKind(i)==='image');v12DownloadBlob(v12Csv([['Nom','Taille (octets)','Type'],...photos.map(p=>[p.name,p.size||'',p.mime||'image'])]),'catalogue-photos.csv');});
   toolbar.append(button);
  }
 }
 if(app==='music'){
  const sidebar=target.querySelector('.music-sidebar');
  if(sidebar&&!sidebar.querySelector('[data-v12-m3u-export]')){
   const button=document.createElement('button');button.type='button';button.className='tool-button';button.dataset.v12M3uExport='1';button.textContent='Exporter la liste (.m3u)';
   button.addEventListener('click',()=>{const tracks=state.musicQueue||[];if(!tracks.length)return notify('Musique','La bibliothèque ne contient aucun morceau.');const text=['#EXTM3U',...tracks.flatMap(track=>[`#EXTINF:-1,${String(track.name||'').replace(/[\\r\\n]/g,' ')}`,track.name||'piste'])].join('\n')+'\n';v12DownloadBlob(new Blob([text],{type:'audio/x-mpegurl;charset=utf-8'}),'playlist-jacopo.m3u');notify('Musique','Liste M3U exportée. Les fichiers audio doivent accompagner la playlist dans le même dossier.');});
   sidebar.append(button);
  }
 }
 if(app==='browser'){
  const toolbar=target.querySelector('.v9-browser-toolbar');
  if(toolbar&&!toolbar.querySelector('[data-v12-bookmarks-export]')){
   const button=document.createElement('button');button.type='button';button.className='tool-button';button.dataset.v12BookmarksExport='1';button.textContent='Exporter favoris';
   button.addEventListener('click',()=>{const bookmarks=state.bookmarks||[];const safe=bookmarks.filter(item=>/^https?:\/\//i.test(String(item.url||'')));const html='<!doctype html><meta charset="utf-8"><title>Favoris Jacopo</title><h1>Favoris</h1><ul>'+safe.map(item=>`<li><a rel="noopener" href="${String(item.url).replace(/&/g,'&amp;').replace(/"/g,'&quot;')}">${String(item.title||item.url||'Favori').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}</a></li>`).join('')+'</ul>';v12DownloadBlob(new Blob([html],{type:'text/html;charset=utf-8'}),'favoris-jacopo.html');});
   toolbar.append(button);
  }
 }
}
const v12RenderAppBase=renderApp;
renderApp=function(app,extra={}){
 const result=v12RenderAppBase(app,extra);
 requestAnimationFrame(()=>{try{v12InstallAppExports(app);}catch(error){console.warn('Outils V12 non critiques :',error);}});
 return result;
};

/* Métadonnées V12 du catalogue : fonctions livrées et formats pris en charge. */
const V12_APP_METADATA={
 'jacopo-pack':{version:'12.0.0',description:'Pack de création : Tableur multi-feuilles avec règles persistantes, Présentation avec transitions dans les projets Jacopo, Texte et PDF.'},
 'jacopo-text':{version:'12.0.0',description:'Documents avec styles, tableaux, images locales, marqueurs de page, export DOCX/HTML/TXT selon les actions disponibles.'},
 'jacopo-sheet':{version:'12.0.0',description:'Classeur multi-feuilles ; règles conditionnelles et validations stockées dans une feuille technique masquée du XLSX ; formules et exports.'},
 'jacopo-slides':{version:'12.0.0',description:'Présentations avec notes et transitions conservées dans les projets Jacopo V2 (.jdeck.json), export PPTX.'},
 'jacopo-pdf':{version:'12.0.0',description:'Lecture PDF, recherche textuelle, miniatures, annotations et fusion locale selon les bibliothèques du navigateur.'},
 'studio-photo':{version:'12.0.0',description:'Retouche photo par calques raster, réglages, outils de dessin et export aplati PNG/JPG.'},
 'jacopo-draw':{version:'12.0.0',description:'Toile de dessin multi-calque avec pinceau, gomme, formes, texte et export PNG aplati.'},
 'jacopo-video':{version:'12.0.0',description:'Timeline web avec sous-titres multi-entrées synchronisés par projet et export SRT séparé ; export vidéo selon codecs navigateur.'},
 'translator':{version:'12.0.0',description:'Traduction via service externe MyMemory, historique synchronisé et synthèse vocale si disponible.'}
};
for(const [id,meta] of Object.entries(V12_APP_METADATA)){
 const info=V6_APP_INFO[id];if(info)Object.assign(info,meta);
 const entry=V6_CATALOG.find(x=>x.id===id);if(entry)Object.assign(entry,meta);
}
for(const id of [...V6_PACK_APPS,...V8_NEW_APPS])V7_APP_VERSIONS[id]='12.0.0';


/* ═════════════════════════════════ Jacopo OS Portal 13.0 ═════════════════════════════════ */
/* Tableur : projet natif .jbook.json pour préserver feuilles, styles, validations et règles. */
const v13SheetRenderBase=v6RenderSheet;
v6RenderSheet=async function(target,extra={}){
 const sourceItem=extra.itemId?state.items.find(item=>item.id===extra.itemId):null;
 const isJacopoProject=/\.jbook\.json$/i.test(sourceItem?.name||'');
 await v13SheetRenderBase(target,isJacopoProject?{...extra,itemId:null}:extra);
 const api=target.__v13WorkbookApi;if(!api)return;
 if(isJacopoProject){
  try{const blob=extra.blob||await v6GetItemBlob(sourceItem);api.importProject(JSON.parse(await blob.text()));}
  catch(error){notify('Ouverture du projet Tableur',error.message||'Projet Jacopo illisible.','error');}
 }
 const toolbar=target.querySelector('.v6-doc-toolbar');
 if(toolbar&&!toolbar.querySelector('[data-v13-jbook-export]')){
  const exportButton=document.createElement('button');exportButton.type='button';exportButton.className='tool-button';exportButton.dataset.v13JbookExport='1';exportButton.textContent='Projet Jacopo';exportButton.title='Exporter toutes les feuilles, règles, styles et volets dans un projet réouvrable';
  const importButton=document.createElement('button');importButton.type='button';importButton.className='tool-button';importButton.dataset.v13JbookImport='1';importButton.textContent='Ouvrir projet';importButton.title='Ouvrir un projet .jbook.json';
  const file=document.createElement('input');file.type='file';file.accept='.jbook.json,application/json';file.hidden=true;file.dataset.v13JbookFile='1';target.append(file);
  exportButton.addEventListener('click',()=>{try{const project=api.getProject();v6Download(new Blob([JSON.stringify(project,null,2)],{type:'application/json;charset=utf-8'}),v10SafeFileBase(api.getName(),'jbook.json'));notify('Jacopo Tableur','Projet complet exporté : feuilles, styles, validations et règles.','success');}catch(error){notify('Projet Jacopo',error.message||'Export impossible.','error');}});
  importButton.addEventListener('click',()=>file.click());
  file.addEventListener('change',async()=>{const selectedFile=file.files?.[0];if(!selectedFile)return;try{if(selectedFile.size>8*1024*1024)throw new Error('Le projet dépasse la limite de 8 Mo.');api.importProject(JSON.parse(await selectedFile.text()));notify('Jacopo Tableur','Projet importé. Enregistrez-le dans Drive pour le synchroniser.','success');}catch(error){notify('Projet Jacopo',error.message||'Fichier invalide.','error');}finally{file.value='';}});
  toolbar.append(exportButton,importButton);
  target.addEventListener('keydown',event=>{if((event.ctrlKey||event.metaKey)&&event.shiftKey&&event.key.toLowerCase()==='j'){event.preventDefault();exportButton.click();}});
 }
 const freeze=target.querySelector('[data-v11-freeze]'),grid=target.querySelector('[data-v10-grid]');
 if(freeze&&grid&&!freeze.dataset.v13Bound){
  freeze.dataset.v13Bound='1';
  const isFrozen=Number(target.__v12SheetMeta?.frozenColumns)===1;
  grid.classList.toggle('v11-freeze-first-col',isFrozen);freeze.setAttribute('aria-pressed',String(isFrozen));freeze.textContent=isFrozen?'Libérer la colonne':'Geler la première colonne';
  freeze.addEventListener('click',()=>{const on=grid.classList.contains('v11-freeze-first-col');api.setFrozenColumns(on);const save=target.querySelector('[data-v6-action="save"]');if(save){clearTimeout(target.__v13FreezeTimer);target.__v13FreezeTimer=setTimeout(()=>save.click(),450);}},false);
 }
};

/* Outils d'export supplémentaires, sans modifier les données originales. */
function v13RichHtmlToMarkdown(html){
 const parsed=new DOMParser().parseFromString(`<main>${String(html||'')}</main>`,'text/html');
 const render=node=>{
  if(node.nodeType===Node.TEXT_NODE)return node.nodeValue||'';
  if(node.nodeType!==Node.ELEMENT_NODE)return '';
  const tag=node.tagName.toLowerCase(),body=[...node.childNodes].map(render).join('');
  if(/^h[1-6]$/.test(tag))return `${'#'.repeat(Number(tag[1]))} ${body.trim()}\n\n`;
  if(tag==='strong'||tag==='b')return `**${body}**`;
  if(tag==='em'||tag==='i')return `*${body}*`;
  if(tag==='u')return body;
  if(tag==='br')return '  \n';
  if(tag==='p'||tag==='div')return `${body.trim()}\n\n`;
  if(tag==='li')return `- ${body.trim()}\n`;
  if(tag==='ul'||tag==='ol')return `${body}\n`;
  if(tag==='blockquote')return `${body.split('\n').filter(Boolean).map(line=>`> ${line}`).join('\n')}\n\n`;
  if(tag==='a'){const href=node.getAttribute('href')||'';return /^https?:\/\//i.test(href)?`[${body}](${href})`:body;}
  if(tag==='img'){const alt=(node.getAttribute('alt')||'Image').replace(/[\[\]]/g,'');const src=node.getAttribute('src')||'';return /^https?:\/\//i.test(src)?`![${alt}](${src})`:`![${alt}]`;}
  if(tag==='td'||tag==='th')return `${body.replace(/\|/g,'\\|')} | `;
  if(tag==='tr')return `| ${body.trim().replace(/\s+\|\s*$/,'')}|\n`;
  if(tag==='table')return `${body}\n`;
  if(tag==='hr')return '\n---\n\n';
  return body;
 };
 return render(parsed.querySelector('main')).replace(/\n{3,}/g,'\n\n').trim()+'\n';
}
function v13DownloadText(text,name,mime='text/plain;charset=utf-8'){v6Download(new Blob([text],{type:mime}),name);}
function v13AddButton(host,label,attribute,title,callback){
 if(!host||host.querySelector(`[${attribute}]`))return;
 const button=document.createElement('button');button.type='button';button.className='tool-button';button.setAttribute(attribute,'1');button.textContent=label;button.title=title||label;button.addEventListener('click',callback);host.append(button);
}
function v13EnhanceApplication(app){
 const target=$(`content-${app}`);if(!target)return;
 if(app==='jacopo-text'){
  const editor=target.querySelector('[data-editor]'),toolbar=target.querySelector('.v6-doc-toolbar');
  if(editor&&!editor.dataset.v13Spellcheck){editor.setAttribute('spellcheck','true');editor.dataset.v13Spellcheck='1';}
  v13AddButton(toolbar,'Markdown','data-v13-text-markdown','Exporter le document en Markdown',()=>{if(!editor)return;const markdown=v13RichHtmlToMarkdown(editor.innerHTML);v13DownloadText(markdown,v10SafeFileBase(target.querySelector('[data-doc-name]')?.value||'document','md'),'text/markdown;charset=utf-8');});
 }
 if(app==='translator'){
  const actions=target.querySelector('.v8-actions'),input=target.querySelector('[data-translate-input]'),output=target.querySelector('[data-translate-output]');
  v13AddButton(actions,'Exporter TXT','data-v13-translation-export','Exporter le texte source et la traduction',()=>{if(!output?.value.trim())return notify('Traducteur','Aucune traduction à exporter.');const from=target.querySelector('[data-translate-from]')?.value||'',to=target.querySelector('[data-translate-to]')?.value||'';const text=`Source (${from})\n${input?.value||''}\n\nTraduction (${to})\n${output.value}\n`;v13DownloadText(text,'traduction-jacopo.txt');});
 }
 if(app==='notes'){
  const toolbar=target.querySelector('.note-status')||target.querySelector('.app-toolbar'),title=target.querySelector('#note-title'),body=target.querySelector('#note-text');
  v13AddButton(toolbar,'Markdown','data-v13-note-markdown','Exporter la note en Markdown',()=>{const content=`# ${title?.value||'Note'}\n\n${body?.value||''}\n`;v13DownloadText(content,v10SafeFileBase(title?.value||'note','md'),'text/markdown;charset=utf-8');});
 }
 if(app==='shop'){
  const toolbar=target.querySelector('.app-toolbar');
  v13AddButton(toolbar,'Exporter catalogue','data-v13-shop-export','Exporter le catalogue du Shop en JSON',()=>{const entries=V6_CATALOG.map(entry=>({id:entry.id,name:entry.name||entry.title||v6AppLabel(entry.id),version:entry.version||'non renseignée',category:entry.category||entry.subtitle||'',installed:v6IsInstalled(entry.id)}));v13DownloadText(JSON.stringify({format:'jacopo-shop-catalog',version:1,exportedAt:new Date().toISOString(),apps:entries},null,2),'catalogue-jacopo.json','application/json;charset=utf-8');});
 }
}

/* Chaque fenêtre reçoit ces commandes après son rendu ; elles ne modifient pas son contenu métier. */
const v13RenderAppBase=renderApp;
renderApp=function(app,extra={}){
 const result=v13RenderAppBase(app,extra);
 const enhance=()=>{try{v13ApplyPolish();v13EnhanceApplication(app);}catch(error){console.warn('Outils V13 non critiques :',error);}};
 if(result&&typeof result.then==='function')return result.then(value=>{requestAnimationFrame(enhance);setTimeout(enhance,180);return value;});
 requestAnimationFrame(enhance);setTimeout(enhance,180);
 return result;
};

/* Ouvrir un projet .jbook.json depuis Finder, comme les autres documents du Pack. */
const v13OpenItemBase=openItem;
openItem=function(id){
 const item=state.items.find(entry=>entry.id===id);
 if(item&&/\.jbook\.json$/i.test(item.name||'')){
  if(!v6IsInstalled('jacopo-sheet')){state.v6PendingFile={itemId:id,app:'jacopo-sheet'};openApp('shop',{detail:'jacopo-sheet'});notify('Jacopo Tableur','Installez Jacopo Tableur pour ouvrir ce projet.');return;}
  openApp('jacopo-sheet',{itemId:id});return;
 }
 return v13OpenItemBase(id);
};

/* Métadonnées du Shop : versions V13 et périmètre réellement pris en charge. */
const V13_APP_METADATA={
 'jacopo-pack':{version:'13.0.0',description:'Pack Jacopo OS V13 : classeur avec formules avancées et projet .jbook.json, présentation V3, Texte enrichi et PDF avec fusion locale.'},
 'jacopo-text':{version:'13.0.0',description:'Rédaction avec styles, tableaux, images locales, marqueurs de page et exports DOCX, HTML, TXT et Markdown.'},
 'jacopo-sheet':{version:'13.0.0',description:'Classeur multi-feuilles avec formules étendues, validations, règles, styles et volets conservés dans XLSX Jacopo ou projet .jbook.json.'},
 'jacopo-slides':{version:'13.0.0',description:'Présentation avec transitions, notes, mode présentateur, projets Jacopo V3 et export PPTX.'},
 'jacopo-pdf':{version:'13.0.0',description:'Lecture, recherche, miniatures, annotations et fusion locale de PDF.'},
 'studio-photo':{version:'13.0.0',description:'Retouche photo par calques raster, réglages, outils et export PNG/JPG aplati.'},
 'jacopo-draw':{version:'13.0.0',description:'Dessin multi-calque avec pinceau, gomme, formes, texte, historique et export PNG aplati.'},
 'jacopo-video':{version:'13.0.0',description:'Montage web avec timeline et sous-titres multi-entrées synchronisés, import/export SRT séparé.'},
 'translator':{version:'13.0.0',description:'Traduction via MyMemory, historique synchronisé, synthèse vocale si disponible et export TXT.'},
 'explorer':{version:'13.0.0',description:'Finder Jacopo : onglets, favoris, récents, recherche, étiquettes, Quick Look, renommage et corbeille.'},
 'browser':{version:'13.0.0',description:'Navigateur intégré : recherche unifiée, onglets, historique, favoris HTML, navigation et ouverture externe des sites qui bloquent les cadres.'},
 'notes':{version:'13.0.0',description:'Notes synchronisées avec export TXT et Markdown.'},
 'photos':{version:'13.0.0',description:'Bibliothèque de photos avec aperçu, ouverture dans Studio Photo et export CSV du catalogue.'},
 'music':{version:'13.0.0',description:'Lecteur musical et export de playlists M3U ; les fichiers audio restent séparés.'},
 'calendar':{version:'13.0.0',description:'Calendrier Jacopo avec export d’événements ICS.'},
 'reminders':{version:'13.0.0',description:'Rappels synchronisés avec export CSV.'},
 'weather':{version:'13.0.0',description:'Météo basée sur le service externe Open-Meteo et les permissions de localisation disponibles.'},
 'clock':{version:'13.0.0',description:'Horloge, minuteur et chronomètre dans le navigateur.'},
 'calculator':{version:'13.0.0',description:'Calculatrice scientifique avec fonctions trigonométriques, logarithmes, puissance et factorielle.'},
 'wallet':{version:'13.0.0',description:'Portefeuille personnel local/cloud avec export CSV de champs non sensibles ; aucun paiement.'},
 'shop':{version:'13.0.0',description:'Catalogue des applications Jacopo, installation par utilisateur et export JSON du catalogue.'},
 'settings':{version:'13.0.0',description:'Réglages Jacopo : apparence, accessibilité, confidentialité, stockage et préférences du portail.'},
 'trash':{version:'13.0.0',description:'Corbeille avec restauration et suppression selon les permissions des fichiers.'}
};
for(const [id,meta] of Object.entries(V13_APP_METADATA)){
 const info=V6_APP_INFO[id];if(info)Object.assign(info,meta);
 const entry=V6_CATALOG.find(x=>x.id===id);if(entry)Object.assign(entry,meta);
 V7_APP_VERSIONS[id]='13.0.0';
}
for(const id of [...V6_PACK_APPS,...V8_NEW_APPS])V7_APP_VERSIONS[id]='13.0.0';

/* Polish global limité aux contrôles ; les surfaces de travail restent opaques. */
function v13ApplyPolish(){
 const root=document.documentElement;root.dataset.jacopoVersion='13.0';root.classList.add('v13-workspace');
 document.querySelectorAll('.os-window .window-content').forEach(content=>{
  content.querySelectorAll('.v10-sheet-grid,.v10-slides-canvas,.v11-layered-editor canvas,.v12-caption-list,.v12-caption-form,.v8-translator textarea').forEach(surface=>surface.classList.add('v13-work-surface'));
  content.querySelectorAll('.app-toolbar,.v6-doc-toolbar,.v8-actions,.v10-sheet-ribbon,.v11-sheet-probar,.v12-caption-head,.v13-toolbar').forEach(toolbar=>toolbar.classList.add('v13-toolbar'));
 });
 const dock=$('dock');if(dock){dock.style.setProperty('top','auto','important');dock.style.setProperty('bottom','13px','important');dock.setAttribute('data-position','bottom');}
}
const v13ApplyPrefsBase=applyPrefs;
applyPrefs=function(){const result=v13ApplyPrefsBase();try{v13ApplyPolish();}catch(error){console.warn('Finition V13 partielle',error);}return result;};
const v13InitBase=initializeWorkspace;
initializeWorkspace=async function(){const result=await v13InitBase();try{v13ApplyPolish();}catch(error){console.warn('Initialisation V13 partielle',error);}return result;};
setTimeout(()=>{try{v13ApplyPolish();}catch{}},260);


/* ═════════════════════════════════ Jacopo OS Portal 14.0 ═════════════════════════════════ */
const JACOPO_V14_VERSION='14.0';
const V14_APP_METADATA={
 'jacopo-pack':{version:'14.0.0',description:'Pack Jacopo OS V14 : Tableur renforcé avec formules supplémentaires, métadonnées par feuille, projets V14 et export CSV protégé ; Présentation, Texte et PDF.'},
 'jacopo-text':{version:'14.0.0',description:'Rédaction avec styles, tableaux, images locales, marqueurs de page et exports DOCX, HTML, TXT et Markdown.'},
 'jacopo-sheet':{version:'14.0.0',description:'Classeur multi-feuilles avec formules étendues, règles et validations par feuille, volets, projets .jbook.json V2, XLSX et CSV UTF-8.'},
 'jacopo-slides':{version:'14.0.0',description:'Présentations avec thèmes, notes, transitions web, projets Jacopo V3 et export PPTX ; notes exportables séparément.'},
 'jacopo-pdf':{version:'14.0.0',description:'Lecture, recherche, miniatures, annotations et fusion locale PDF selon les capacités du navigateur.'},
 'studio-photo':{version:'14.0.0',description:'Retouche photo par calques raster, réglages et export PNG/JPG aplati.'},
 'jacopo-draw':{version:'14.0.0',description:'Toile de dessin multi-calque avec outils raster et export PNG aplati.'},
 'jacopo-video':{version:'14.0.0',description:'Montage web avec timeline et sous-titres multi-entrées synchronisés, import/export SRT séparé.'},
 'translator':{version:'14.0.0',description:'Traduction via MyMemory, historique synchronisé et export TXT.'},
 'explorer':{version:'14.0.0',description:'Finder Jacopo : onglets, favoris, récents, recherche, étiquettes, Quick Look, renommage, corbeille et export d’inventaire.'},
 'browser':{version:'14.0.0',description:'Navigateur intégré avec recherche unifiée, onglets, historique, favoris HTML, navigation et export de session.'},
 'notes':{version:'14.0.0',description:'Notes synchronisées avec export TXT/Markdown et impression.'},
 'photos':{version:'14.0.0',description:'Photothèque synchronisée avec aperçu, ouverture dans Studio Photo et inventaire exportable.'},
 'music':{version:'14.0.0',description:'Lecteur musical et gestion de files/playlist ; les médias restent des fichiers séparés.'},
 'calendar':{version:'14.0.0',description:'Calendrier Jacopo avec export d’événements ICS.'},
 'reminders':{version:'14.0.0',description:'Rappels synchronisés avec export CSV.'},
 'weather':{version:'14.0.0',description:'Météo basée sur Open-Meteo et les permissions de localisation disponibles.'},
 'clock':{version:'14.0.0',description:'Horloge, minuteur et chronomètre du navigateur.'},
 'calculator':{version:'14.0.0',description:'Calculatrice scientifique et fonctions mathématiques du navigateur.'},
 'wallet':{version:'14.0.0',description:'Portefeuille personnel local/cloud avec export CSV non sensible ; aucun paiement.'},
 'shop':{version:'14.0.0',description:'Catalogue Jacopo avec installation par utilisateur et export JSON.'},
 'settings':{version:'14.0.0',description:'Réglages Jacopo avec apparence, accessibilité, confidentialité et préférences.'},
 'trash':{version:'14.0.0',description:'Corbeille avec restauration et suppression selon les permissions des fichiers.'}
};
for(const [id,meta] of Object.entries(V14_APP_METADATA)){
 const info=V6_APP_INFO[id];if(info)Object.assign(info,meta);
 const entry=V6_CATALOG.find(x=>x.id===id);if(entry)Object.assign(entry,meta);
 V7_APP_VERSIONS[id]='14.0.0';
}
for(const id of [...V6_PACK_APPS,...V8_NEW_APPS])V7_APP_VERSIONS[id]='14.0.0';

/* Tableur V14 : métadonnées, volets et règles réellement persistants par feuille. */
const v14SheetRenderBase=v6RenderSheet;
v6RenderSheet=async function(target,extra={}){
 await v14SheetRenderBase(target,extra);
 const grid=target.querySelector('[data-v10-grid]');
 const api=target.__v13WorkbookApi;
 if(!grid||!api)return;
 const meta=target.__v12SheetMeta||(target.__v12SheetMeta={validations:{},conditions:{}});
 const sheetCount=()=>Math.max(1,target.querySelectorAll('[data-v10-sheet-tab]').length);
 const activeSheetIndex=()=>Number(target.querySelector('[data-v10-sheet-tab].active')?.dataset.v10SheetTab)||0;
 const ensureSheetArrays=()=>{
  const count=sheetCount();
  if(!Array.isArray(meta.frozenRowsBySheet))meta.frozenRowsBySheet=Array.from({length:count},(_,i)=>i===0?Number(meta.frozenRows)||0:0);
  if(!Array.isArray(meta.frozenColumnsBySheet))meta.frozenColumnsBySheet=Array.from({length:count},(_,i)=>i===0?Number(meta.frozenColumns)||0:0);
  while(meta.frozenRowsBySheet.length<count)meta.frozenRowsBySheet.push(0);
  while(meta.frozenColumnsBySheet.length<count)meta.frozenColumnsBySheet.push(0);
 };
 ensureSheetArrays();
 const rowButton=target.querySelector('[data-v14-freeze-row]');
 const colButton=target.querySelector('[data-v11-freeze]');
 const applyActiveMetadata=()=>{
  ensureSheetArrays();
  const index=activeSheetIndex(),freezeRows=Number(meta.frozenRowsBySheet[index])>0,freezeColumns=Number(meta.frozenColumnsBySheet[index])>0;
  grid.classList.toggle('v14-freeze-header-row',freezeRows);
  grid.classList.toggle('v11-freeze-first-col',freezeColumns);
  if(rowButton){rowButton.textContent=freezeRows?'Libérer la ligne d’en-tête':'Geler la ligne d’en-tête';rowButton.setAttribute('aria-pressed',String(freezeRows));}
  if(colButton){colButton.textContent=freezeColumns?'Libérer la colonne':'Geler la première colonne';colButton.setAttribute('aria-pressed',String(freezeColumns));}
 };
 const freezeBar=target.querySelector('.v11-sheet-probar');
 if(freezeBar&&!freezeBar.querySelector('[data-v14-freeze-row]')){
  const button=document.createElement('button');button.type='button';button.className='tool-button';button.dataset.v14FreezeRow='1';button.textContent='Geler la ligne d’en-tête';button.setAttribute('aria-pressed','false');
  freezeBar.insertBefore(button,freezeBar.querySelector('[data-v11-conditional]')||null);
  button.addEventListener('click',()=>{
   ensureSheetArrays();const index=activeSheetIndex();meta.frozenRowsBySheet[index]=Number(meta.frozenRowsBySheet[index])>0?0:1;meta.frozenRows=meta.frozenRowsBySheet[0]||0;applyActiveMetadata();
   const status=target.querySelector('[data-save-state]');if(status)status.textContent='Volet de titre modifié';
   const save=target.querySelector('[data-v6-action="save"]');if(save){clearTimeout(target.__v14FreezeRowTimer);target.__v14FreezeRowTimer=setTimeout(()=>save.click(),450);}
  });
 }
 if(!target.dataset.v14TabsBound){
  target.dataset.v14TabsBound='1';
  target.querySelector('[data-v10-tabs]')?.addEventListener('click',()=>requestAnimationFrame(applyActiveMetadata));
 }
 if(!target.dataset.v14SheetApi){
  target.dataset.v14SheetApi='1';
  const originalGet=api.getProject.bind(api),originalImport=api.importProject.bind(api);
  api.getProject=()=>normalizeJacopoWorkbookProjectV14(originalGet());
  api.setFrozenColumns=value=>{
   ensureSheetArrays();const index=activeSheetIndex();meta.frozenColumnsBySheet[index]=value?1:0;meta.frozenColumns=meta.frozenColumnsBySheet[0]||0;applyActiveMetadata();
  };
  api.importProject=project=>{
   const clean=normalizeJacopoWorkbookProjectV14(project);
   const imported=originalImport(clean);
   if(imported===false)return false;
   meta.frozenRowsBySheet=clean.sheetMetadata.map(sheet=>sheet.frozenRows||0);
   meta.frozenColumnsBySheet=clean.sheetMetadata.map(sheet=>sheet.frozenColumns||0);
   meta.frozenRows=meta.frozenRowsBySheet[0]||0;meta.frozenColumns=meta.frozenColumnsBySheet[0]||0;
   applyActiveMetadata();
   return imported!==false;
  };
 }
 applyActiveMetadata();
};

/* Présentation : les notes peuvent être exportées séparément sans toucher au projet. */
function v14AddAction(host,label,attribute,title,callback){
 if(!host||host.querySelector(`[${attribute}]`))return null;
 const button=document.createElement('button');button.type='button';button.className='tool-button';button.setAttribute(attribute,'1');button.textContent=label;button.title=title||label;button.addEventListener('click',callback);host.append(button);return button;
}
function v14EnhanceApplication(app){
 const target=$(`content-${app}`);if(!target)return;
 if(app==='jacopo-slides'){
  const toolbar=target.querySelector('.v6-doc-toolbar');
  v14AddAction(toolbar,'Exporter notes','data-v14-notes-export','Exporter toutes les notes du présentateur en texte',()=>{
   const text=target.__v14DeckApi?.exportNotes?.();
   if(!text)return notify('Présentation','Aucune note de présentateur à exporter.');
   v10DownloadText(text,v10SafeFileBase(target.querySelector('[data-v10-deck-name]')?.value||'presentation','notes.txt'));
   notify('Présentation','Notes du présentateur exportées.','success');
  });
 }
 if(app==='explorer'){
  const toolbar=target.querySelector('.app-toolbar,.finder-toolbar');
  v14AddAction(toolbar,'Exporter inventaire','data-v14-finder-export','Exporter les métadonnées des fichiers visibles dans Jacopo',()=>{
   const rows=[['Nom','Type','Taille (octets)','Modifié','Étiquette','Dossier']];
   state.items.filter(item=>!item.deleted).forEach(item=>rows.push([item.name||'',item.type||'',Number(item.size)||0,item.updatedAt?.toDate?.()?.toISOString?.()||item.updatedAt||'',item.tag||'',item.parentId||'']));
   const csv=serializeDelimitedTextV14(rows,';',{bom:true,safeForSpreadsheet:true});
   v6Download(new Blob([csv],{type:'text/csv;charset=utf-8'}),'inventaire-jacopo.csv');
   notify('Finder','Inventaire exporté. Les contenus des fichiers ne sont pas inclus.','success');
  });
 }
 if(app==='browser'){
  const toolbar=target.querySelector('.v9-browser-toolbar');
  v14AddAction(toolbar,'Exporter session','data-v14-browser-export','Exporter les onglets, adresses et historiques de navigation de cette session',()=>{
   const tabs=(state.browserTabs||[]).map(tab=>({title:String(tab.title||'').slice(0,200),url:/^https?:\/\//i.test(String(tab.url||''))?tab.url:'',history:(tab.history||[]).filter(url=>/^https?:\/\//i.test(String(url))).slice(0,200),index:Number(tab.index)||0}));
   v10DownloadText(JSON.stringify({format:'jacopo-browser-session',version:1,exportedAt:new Date().toISOString(),tabs},null,2),'session-navigateur-jacopo.json','application/json;charset=utf-8');
   notify('Navigateur','Session de navigation exportée. Vérifiez le fichier avant de le partager : il contient vos adresses consultées.','success');
  });
 }
 if(app==='notes'){
  const toolbar=target.querySelector('.note-status')||target.querySelector('.app-toolbar');
  v14AddAction(toolbar,'Imprimer','data-v14-note-print','Imprimer la note active',()=>{
   const title=target.querySelector('#note-title')?.value||'Note';
   const body=target.querySelector('#note-text')?.value||'';
   const w=window.open('','_blank');if(!w)return notify('Notes','Autorisez les fenêtres pop-up pour imprimer.','error');
   const doc=w.document;doc.open();doc.write(`<!doctype html><html lang="fr"><meta charset="utf-8"><title>${escapeHtml(title)}</title><style>body{font:14px/1.6 system-ui,sans-serif;max-width:760px;margin:40px auto;color:#172338}h1{font-size:24px}pre{white-space:pre-wrap;font:inherit}</style><h1>${escapeHtml(title)}</h1><pre>${escapeHtml(body)}</pre></html>`);doc.close();w.focus();w.print();
  });
 }
}

/* Surface Golden Gate V14 : commandes nettes, zones de travail opaques et focus visible. */
function v14ApplyPolish(){
 const root=document.documentElement;root.dataset.jacopoVersion='14.0';root.classList.add('v14-workspace');
 document.querySelectorAll('.os-window').forEach(win=>{
  win.classList.add('v14-window');
  const content=win.querySelector('.window-content');if(!content)return;
  content.classList.add('v14-professional-app');
  content.querySelectorAll('.app-toolbar,.v6-doc-toolbar,.v9-browser-toolbar,.v10-sheet-ribbon,.v11-sheet-probar,.v12-caption-head,.v13-toolbar').forEach(toolbar=>toolbar.classList.add('v14-toolbar'));
  content.querySelectorAll('button').forEach(button=>{
   button.classList.add('v14-control');
   if(!button.getAttribute('aria-label')&&!button.textContent.trim()&&button.title)button.setAttribute('aria-label',button.title);
  });
  content.querySelectorAll('input,textarea,select').forEach(input=>{
   if(!input.getAttribute('aria-label')&&!input.labels?.length&&input.placeholder)input.setAttribute('aria-label',input.placeholder);
  });
 });
 const dock=$('dock');if(dock){dock.style.setProperty('top','auto','important');dock.style.setProperty('bottom','13px','important');dock.setAttribute('data-position','bottom');}
}
const v14RenderAppBase=renderApp;
renderApp=function(app,extra={}){
 const result=v14RenderAppBase(app,extra);
 const enhance=()=>{try{v14ApplyPolish();v14EnhanceApplication(app);}catch(error){console.warn('Finition V14 partielle',error);}};
 if(result&&typeof result.then==='function')return result.then(value=>{requestAnimationFrame(enhance);setTimeout(enhance,180);return value;});
 requestAnimationFrame(enhance);setTimeout(enhance,180);return result;
};
const v14ApplyPrefsBase=applyPrefs;
applyPrefs=function(){const result=v14ApplyPrefsBase();try{v14ApplyPolish();}catch(error){console.warn('Apparence V14 partielle',error);}return result;};
const v14InitializeBase=initializeWorkspace;
initializeWorkspace=async function(){const result=await v14InitializeBase();try{v14ApplyPolish();}catch(error){console.warn('Initialisation V14 partielle',error);}return result;};
setTimeout(()=>{try{v14ApplyPolish();}catch{}},300);

/* ═════════════════════════════════ Jacopo OS Portal 15.0 ═════════════════════════════════ */
const JACOPO_V15_VERSION='15.0';
const V15_APP_METADATA={
 'jacopo-pack':{version:'15.0.0',description:'Pack Jacopo OS V15 : Tableur avec règles conditionnelles multiples, validations par cellule, projets V15 et nouvelles fonctions de calcul ; Présentation, Texte et PDF.'},
 'jacopo-sheet':{version:'15.0.0',description:'Classeur multi-feuilles avec règles conditionnelles multiples et persistantes, validations, formules étendues, projets Jacopo V3 et XLSX/CSV.'},
 'jacopo-slides':{version:'15.0.0',description:'Présentation Jacopo avec transitions et notes conservées, export PPTX et notes TXT.'},
 'jacopo-text':{version:'15.0.0',description:'Éditeur de texte avec styles, tableaux, images, recherche et exports DOCX, HTML, TXT et Markdown.'},
 'jacopo-pdf':{version:'15.0.0',description:'Lecteur PDF avec recherche, miniatures, annotations et fusion locale selon les capacités du navigateur.'},
 'studio-photo':{version:'15.0.0',description:'Retouche photo par calques raster, réglages et export PNG/JPG aplati.'},
 'jacopo-draw':{version:'15.0.0',description:'Dessin multi-calque avec pinceau, gomme, formes, texte et export PNG aplati.'},
 'jacopo-video':{version:'15.0.0',description:'Montage web avec timeline et sous-titres multi-entrées synchronisés, import/export SRT séparé.'},
 'translator':{version:'15.0.0',description:'Traduction via MyMemory, historique synchronisé et export TXT.'},
 'explorer':{version:'15.0.0',description:'Finder avec onglets, favoris, récents, recherche, étiquettes, Quick Look, corbeille et export d’inventaire.'},
 'browser':{version:'15.0.0',description:'Navigateur intégré avec recherche, onglets, historique, favoris, navigation et export de session.'},
 'notes':{version:'15.0.0',description:'Notes synchronisées avec exports TXT/Markdown et impression.'},
 'photos':{version:'15.0.0',description:'Bibliothèque de photos avec aperçu, ouverture dans Studio Photo et inventaire exportable.'},
 'music':{version:'15.0.0',description:'Lecteur musical et gestion de playlists ; les médias restent des fichiers séparés.'},
 'calendar':{version:'15.0.0',description:'Calendrier Jacopo avec export ICS.'},
 'reminders':{version:'15.0.0',description:'Rappels synchronisés avec export CSV.'},
 'weather':{version:'15.0.0',description:'Météo basée sur Open-Meteo et les permissions disponibles.'},
 'clock':{version:'15.0.0',description:'Horloge, minuteur et chronomètre du navigateur.'},
 'calculator':{version:'15.0.0',description:'Calculatrice scientifique et fonctions mathématiques V15.'},
 'wallet':{version:'15.0.0',description:'Portefeuille personnel local/cloud avec export CSV de champs non sensibles ; aucun paiement.'},
 'shop':{version:'15.0.0',description:'Catalogue Jacopo avec installation par utilisateur et export JSON.'},
 'settings':{version:'15.0.0',description:'Réglages Jacopo avec apparence, accessibilité, confidentialité et préférences.'},
 'trash':{version:'15.0.0',description:'Corbeille avec restauration et suppression selon les permissions des fichiers.'}
};
for(const [id,meta] of Object.entries(V15_APP_METADATA)){
 const info=V6_APP_INFO[id];if(info)Object.assign(info,meta);
 const entry=V6_CATALOG.find(x=>x.id===id);if(entry)Object.assign(entry,meta);
 V7_APP_VERSIONS[id]='15.0.0';
}
for(const id of [...V6_PACK_APPS,...V8_NEW_APPS])V7_APP_VERSIONS[id]='15.0.0';

/* Jacopo OS Portal V16 — version d'espace et métadonnées des applications. */
const JACOPO_V16_VERSION='16.0';
const V16_APP_METADATA={
 'jacopo-pack':{version:'16.0.0',description:'Pack Jacopo V16 : Tableur enrichi (dates, statistiques, remplissage relatif et collage tabulaire robuste), Texte, Présentation et PDF.'},
 'jacopo-sheet':{version:'16.0.0',description:'Classeur multi-feuilles avec règles, validations, fonctions de dates/statistiques, références relatives, remplissage rapide, collage tabulaire et exports.'},
 'jacopo-slides':{version:'16.0.0',description:'Présentation Jacopo avec notes, transitions web et exports PPTX, PDF et projet Jacopo.'},
 'jacopo-text':{version:'16.0.0',description:'Éditeur de texte avec mise en forme, tableaux, images et exports DOCX, HTML, TXT et Markdown.'},
 'jacopo-pdf':{version:'16.0.0',description:'Lecture et outils PDF selon les capacités du navigateur et des bibliothèques chargées à la demande.'},
 'studio-photo':{version:'16.0.0',description:'Retouche photo par calques raster, réglages et export image aplati.'},
 'jacopo-draw':{version:'16.0.0',description:'Dessin multi-calque avec outils de tracé, formes, texte et export PNG.'},
 'jacopo-video':{version:'16.0.0',description:'Montage web avec timeline et gestion de sous-titres SRT ; l’encodage dépend des codecs du navigateur.'},
 'translator':{version:'16.0.0',description:'Traduction en ligne via MyMemory, historique et export TXT.'},
 'explorer':{version:'16.0.0',description:'Finder avec recherche, onglets, favoris, étiquettes, récents, aperçu et export d’inventaire.'},
 'browser':{version:'16.0.0',description:'Navigateur intégré avec recherche, onglets, historique, favoris et export de session.'},
 'notes':{version:'16.0.0',description:'Notes synchronisées avec exports TXT/Markdown, impression et accès aux documents récents.'},
 'photos':{version:'16.0.0',description:'Bibliothèque de photos avec aperçu et ouverture dans Studio Photo.'},
 'music':{version:'16.0.0',description:'Lecteur musical et gestion de playlists ; les médias restent des fichiers séparés.'},
 'calendar':{version:'16.0.0',description:'Calendrier Jacopo avec export ICS.'},
 'reminders':{version:'16.0.0',description:'Rappels synchronisés avec export CSV.'},
 'weather':{version:'16.0.0',description:'Météo basée sur Open-Meteo et les permissions disponibles.'},
 'clock':{version:'16.0.0',description:'Horloge, minuteur et chronomètre du navigateur.'},
 'calculator':{version:'16.0.0',description:'Calculatrice scientifique et formules mathématiques étendues.'},
 'wallet':{version:'16.0.0',description:'Portefeuille personnel local/cloud avec export CSV de champs non sensibles ; aucun paiement.'},
 'shop':{version:'16.0.0',description:'Catalogue Jacopo avec installation par utilisateur et export JSON.'},
 'settings':{version:'16.0.0',description:'Réglages Jacopo avec apparence, accessibilité, confidentialité et préférences.'},
 'trash':{version:'16.0.0',description:'Corbeille avec restauration et suppression selon les permissions des fichiers.'}
};
for(const [id,meta] of Object.entries(V16_APP_METADATA)){
 const info=V6_APP_INFO[id];if(info)Object.assign(info,meta);
 const entry=V6_CATALOG.find(x=>x.id===id);if(entry)Object.assign(entry,meta);
 V7_APP_VERSIONS[id]='16.0.0';
}
for(const id of [...V6_PACK_APPS,...V8_NEW_APPS])V7_APP_VERSIONS[id]='16.0.0';

/* Tableur V15 : plusieurs règles conditionnelles par feuille, conservées en XLSX et .jbook.json. */
function v15SheetRuleLabel(rule){
 if(rule.operator==='gte')return `≥ ${rule.value}`;
 if(rule.operator==='lte')return `≤ ${rule.value}`;
 if(rule.operator==='contains')return `Contient « ${rule.text} »`;
 if(rule.operator==='equals')return `Égal à « ${rule.text} »`;
 return 'Non vide';
}
function v15ApplySheetRules(target){
 const grid=target.querySelector('[data-v10-grid]');if(!grid)return;
 const index=Number(target.querySelector('[data-v10-sheet-tab].active')?.dataset.v10SheetTab||0);
 const rules=target.__v12SheetMeta?.v15ConditionalRulesBySheet?.[index]||[];
 grid.querySelectorAll('input[data-v10-r]').forEach(input=>{
  const cell=input.closest('td');if(!cell)return;
  cell.classList.remove('v15-condition-match');cell.style.removeProperty('--v15-condition-color');
  const match=rules.find(rule=>evaluateConditionalRuleV15(input.value,rule));
  if(match){cell.classList.add('v15-condition-match');cell.style.setProperty('--v15-condition-color',match.color||'#dceaff');}
 });
 const count=target.querySelector('[data-v15-condition-count]');if(count)count.textContent=`${rules.length}/8 règle(s)`;
}
function v15PersistSheetMeta(target){
 const status=target.querySelector('[data-save-state]');if(status)status.textContent='Règles V15 modifiées · enregistrement requis';
 clearTimeout(target.__v15RuleSaveTimer);
 target.__v15RuleSaveTimer=setTimeout(()=>target.querySelector('[data-v6-action="save"]')?.click(),500);
}
function v15EnhanceSheet(target){
 const grid=target.querySelector('[data-v10-grid]'),bar=target.querySelector('.v11-sheet-probar');if(!grid||!bar)return;
 const meta=target.__v12SheetMeta||(target.__v12SheetMeta={validations:{},conditions:{}});
 const sheetCount=()=>Math.max(1,target.querySelectorAll('[data-v10-sheet-tab]').length);
 meta.v15ConditionalRulesBySheet=sanitizeConditionalRulesV15(meta.v15ConditionalRulesBySheet,sheetCount());
 let panel=target.querySelector('[data-v15-condition-panel]');
 if(!panel){
  panel=document.createElement('section');panel.className='v15-rule-panel';panel.dataset.v15ConditionPanel='1';panel.hidden=true;
  panel.innerHTML=`<div class="v15-rule-heading"><div><b>Règles conditionnelles</b><small>Jusqu’à 8 règles indépendantes par feuille · enregistrées dans le classeur</small></div><output data-v15-condition-count aria-live="polite">0/8 règle(s)</output></div><form data-v15-condition-form><label>Condition<select data-v15-rule-operator><option value="gte">Valeur supérieure ou égale à</option><option value="lte">Valeur inférieure ou égale à</option><option value="contains">Le texte contient</option><option value="equals">Le texte est égal à</option><option value="notEmpty">Cellule non vide</option></select></label><label data-v15-rule-value-label>Valeur<input data-v15-rule-value type="number" step="any" required></label><label>Couleur de repérage<input data-v15-rule-color type="color" value="#dceaff" aria-label="Couleur de repérage"></label><button class="primary-button" type="submit">Ajouter la règle</button></form><div class="v15-rule-list" data-v15-rule-list aria-live="polite"></div><p class="v15-rule-foot">Les règles sont propres à Jacopo. Elles sont restaurées par Jacopo depuis un projet .jbook.json ou un XLSX contenant les métadonnées Jacopo.</p>`;
  bar.insertAdjacentElement('afterend',panel);
 }
 const openButton=bar.querySelector('[data-v11-conditional]');
 if(openButton&&!openButton.dataset.v15Bound){openButton.dataset.v15Bound='1';openButton.textContent='Règles…';openButton.title='Gérer plusieurs règles conditionnelles persistantes';openButton.setAttribute('aria-expanded','false');openButton.onclick=()=>{panel.hidden=!panel.hidden;openButton.setAttribute('aria-expanded',String(!panel.hidden));if(!panel.hidden)panel.querySelector('[data-v15-rule-operator]')?.focus();};}
 const operator=panel.querySelector('[data-v15-rule-operator]'),valueLabel=panel.querySelector('[data-v15-rule-value-label]'),valueInput=panel.querySelector('[data-v15-rule-value]'),colorInput=panel.querySelector('[data-v15-rule-color]'),list=panel.querySelector('[data-v15-rule-list]');
 const sheetIndex=()=>Number(target.querySelector('[data-v10-sheet-tab].active')?.dataset.v10SheetTab||0);
 const activeRules=()=>meta.v15ConditionalRulesBySheet[sheetIndex()]||(meta.v15ConditionalRulesBySheet[sheetIndex()]=[]);
 const renderRuleList=()=>{
  list.replaceChildren();const rules=activeRules();
  if(!rules.length){const empty=document.createElement('p');empty.className='v15-rule-empty';empty.textContent='Aucune règle sur cette feuille.';list.append(empty);}
  rules.forEach((rule,index)=>{const row=document.createElement('div');row.className='v15-rule-item';const swatch=document.createElement('span');swatch.className='v15-rule-swatch';swatch.style.backgroundColor=rule.color;const text=document.createElement('span');text.textContent=v15SheetRuleLabel(rule);const remove=document.createElement('button');remove.type='button';remove.className='tool-button';remove.textContent='Retirer';remove.setAttribute('aria-label',`Retirer la règle ${index+1} : ${v15SheetRuleLabel(rule)}`);remove.addEventListener('click',()=>{activeRules().splice(index,1);renderRuleList();v15ApplySheetRules(target);v15PersistSheetMeta(target);});row.append(swatch,text,remove);list.append(row);});
  const count=panel.querySelector('[data-v15-condition-count]');if(count)count.textContent=`${rules.length}/8 règle(s)`;
 };
 const syncValueField=()=>{const textMode=['contains','equals'].includes(operator.value),emptyMode=operator.value==='notEmpty';valueLabel.hidden=emptyMode;valueInput.type=textMode?'text':'number';valueInput.required=!emptyMode;valueInput.placeholder=textMode?'Texte à rechercher':'Valeur numérique';};
 if(!panel.dataset.v15Bound){
  panel.dataset.v15Bound='1';operator.addEventListener('change',syncValueField);syncValueField();
  panel.querySelector('[data-v15-condition-form]').addEventListener('submit',event=>{
   event.preventDefault();const op=operator.value,rule={operator:op,color:colorInput.value};
   if(op==='gte'||op==='lte'){rule.value=Number(valueInput.value);if(valueInput.value.trim()===''||!Number.isFinite(rule.value))return notify('Tableur','Saisissez une valeur numérique valide.','error');}
   else if(op==='contains'||op==='equals'){rule.text=valueInput.value.trim();if(!rule.text)return notify('Tableur','Saisissez le texte de la règle.','error');}
   const current=activeRules();if(current.length>=8)return notify('Tableur','Huit règles maximum par feuille.','error');
   const clean=sanitizeConditionalRulesV15([current.concat(rule)],1)[0];if(clean.length!==current.length+1)return notify('Tableur','Cette règle ne peut pas être enregistrée.','error');
   meta.v15ConditionalRulesBySheet[sheetIndex()]=clean;valueInput.value='';renderRuleList();v15ApplySheetRules(target);v15PersistSheetMeta(target);notify('Tableur','Règle conditionnelle ajoutée et enregistrée avec le classeur.','success');
  });
 }
 if(!panel.querySelector('[data-v15-remove-all]')){
  const clear=document.createElement('button');clear.type='button';clear.className='tool-button';clear.dataset.v15RemoveAll='1';clear.textContent='Effacer toutes les règles';clear.addEventListener('click',()=>{if(!activeRules().length)return;activeRules().splice(0);renderRuleList();v15ApplySheetRules(target);v15PersistSheetMeta(target);});panel.append(clear);
 }
 if(!grid.dataset.v15RuleEvents){grid.dataset.v15RuleEvents='1';grid.addEventListener('input',()=>requestAnimationFrame(()=>v15ApplySheetRules(target)));grid.addEventListener('change',()=>requestAnimationFrame(()=>v15ApplySheetRules(target)));}
 const tabs=target.querySelector('[data-v10-tabs]');if(tabs&&!tabs.dataset.v15RuleTabs){tabs.dataset.v15RuleTabs='1';tabs.addEventListener('click',()=>requestAnimationFrame(()=>{renderRuleList();v15ApplySheetRules(target);}));}
 const api=target.__v13WorkbookApi;
 if(api&&!api.__v15Wrapped){
  api.__v15Wrapped=true;const getBase=api.getProject.bind(api),importBase=api.importProject.bind(api);
  api.getProject=()=>normalizeJacopoWorkbookProjectV15({...getBase(),metadataV15:{version:1,conditionalRulesBySheet:meta.v15ConditionalRulesBySheet,updatedAt:new Date().toISOString()}});
  api.importProject=project=>{let clean;try{clean=normalizeJacopoWorkbookProjectV15(project);}catch(error){notify('Projet Jacopo',error.message||'Projet invalide.','error');return false;}const result=importBase(project);if(result===false)return false;meta.v15ConditionalRulesBySheet=clean.metadataV15.conditionalRulesBySheet;renderRuleList();v15ApplySheetRules(target);const status=target.querySelector('[data-save-state]');if(status)status.textContent='Projet V15 importé · enregistrement requis';return true;};
 }
 renderRuleList();v15ApplySheetRules(target);
}
const v15SheetRenderBase=v6RenderSheet;
v6RenderSheet=async function(target,extra={}){await v15SheetRenderBase(target,extra);try{v15EnhanceSheet(target);}catch(error){console.warn('Règles conditionnelles V15 indisponibles',error);}};

/* Palette de commandes universelle : elle ne propose que des commandes réellement présentes dans la fenêtre. */
const v15CommandPalette=(()=>{
 let overlay=null,input=null,list=null,activeIndex=0,commands=[],returnFocus=null,scope=null,closeButtonRef=null;
 const close=()=>{if(!overlay||overlay.hidden)return;overlay.hidden=true;input?.setAttribute('aria-expanded','false');input?.removeAttribute('aria-activedescendant');returnFocus?.focus?.();returnFocus=null;};
 const visible=element=>Boolean(element&&!element.disabled&&!element.hidden&&element.getAttribute('aria-hidden')!=='true'&&element.getClientRects().length&&!element.closest('[hidden],.hidden,[aria-hidden="true"]'));
 const collect=()=>{
  const host=scope||activeWindow()?.el;if(!host)return [];
  return [...host.querySelectorAll('.window-content button,.window-content a[href],.window-titlebar button')]
   .filter(element=>visible(element)&&!element.classList.contains('v15-command-trigger'))
   .map(element=>({element,label:String(element.getAttribute('aria-label')||element.title||element.innerText||element.textContent||'').trim().replace(/\s+/g,' ').slice(0,100)}))
   .filter(item=>item.label)
   .filter((item,index,all)=>all.findIndex(other=>other.element===item.element)===index);
 };
 const render=()=>{
  const query=input.value.trim().toLocaleLowerCase('fr');commands=collect().filter(item=>!query||item.label.toLocaleLowerCase('fr').includes(query));activeIndex=0;list.replaceChildren();
  if(!commands.length){input?.removeAttribute('aria-activedescendant');const empty=document.createElement('p');empty.className='v15-command-empty';empty.textContent='Aucune commande correspondante dans cette fenêtre.';list.append(empty);return;}
  commands.forEach((item,index)=>{const button=document.createElement('button');button.type='button';button.id=`v15-command-option-${index}`;button.className='v15-command-option';button.setAttribute('role','option');button.setAttribute('aria-selected',String(index===activeIndex));const title=document.createElement('span');title.textContent=item.label;const hint=document.createElement('small');hint.textContent='Exécuter';button.append(title,hint);button.addEventListener('mouseenter',()=>{activeIndex=index;syncSelection();});button.addEventListener('click',()=>{const command=item.element;close();command.click();});list.append(button);});
 };
 const syncSelection=()=>{list.querySelectorAll('.v15-command-option').forEach((button,index)=>{button.setAttribute('aria-selected',String(index===activeIndex));if(index===activeIndex){button.scrollIntoView({block:'nearest'});input?.setAttribute('aria-activedescendant',button.id);}});};
 const open=host=>{
  ensure();scope=host||activeWindow()?.el||null;if(!scope)return notify('Commandes','Ouvrez une application pour afficher ses commandes.');
  returnFocus=document.activeElement;input.value='';render();overlay.hidden=false;input.setAttribute('aria-expanded','true');input.focus();
 };
 const ensure=()=>{
  if(overlay)return;
  overlay=document.createElement('div');overlay.className='v15-command-backdrop';overlay.hidden=true;overlay.innerHTML=`<section class="v15-command-dialog" role="dialog" aria-modal="true" aria-labelledby="v15-command-title"><div class="v15-command-top"><span class="v15-command-mark">⌘</span><div><b id="v15-command-title">Commandes de l’application</b><small>Recherchez une action disponible dans cette fenêtre</small></div><button type="button" class="v15-command-close" aria-label="Fermer">×</button></div><input class="v15-command-search" type="search" placeholder="Rechercher une commande…" autocomplete="off" aria-label="Rechercher une commande" aria-controls="v15-command-list"><div class="v15-command-list" id="v15-command-list" role="listbox"></div><footer><span>↑ ↓ Naviguer</span><span>↵ Exécuter</span><span>Échap Fermer</span></footer></section>`;
  document.body.append(overlay);input=overlay.querySelector('.v15-command-search');list=overlay.querySelector('.v15-command-list');input.setAttribute('role','combobox');input.setAttribute('aria-autocomplete','list');input.setAttribute('aria-expanded','false');input.setAttribute('aria-controls','v15-command-list');closeButtonRef=overlay.querySelector('.v15-command-close');closeButtonRef.addEventListener('click',close);overlay.addEventListener('pointerdown',event=>{if(event.target===overlay)close();});input.addEventListener('input',render);
 };
 document.addEventListener('keydown',event=>{
  if(overlay&&!overlay.hidden){
   if(event.key==='Escape'){event.preventDefault();close();return;}
   if(event.key==='ArrowDown'||event.key==='ArrowUp'){event.preventDefault();if(!commands.length)return;activeIndex=(activeIndex+(event.key==='ArrowDown'?1:-1)+commands.length)%commands.length;syncSelection();return;}
   if(event.key==='Enter'){event.preventDefault();const item=commands[activeIndex];if(item){close();item.element.click();}return;}
   if(event.key==='Tab'){event.preventDefault();event.stopImmediatePropagation();const focusables=[closeButtonRef,input].filter(Boolean),current=focusables.indexOf(document.activeElement),next=event.shiftKey?(current<=0?focusables.length-1:current-1):(current<0||current===focusables.length-1?0:current+1);focusables[next]?.focus();return;}
  }
  if((event.metaKey||event.ctrlKey)&&event.shiftKey&&event.key.toLowerCase()==='p'&&!event.altKey){event.preventDefault();open(activeWindow()?.el);}
 },true);
 return {open,close,ensure};
})();
function v15AddCommandButton(content){
 const toolbar=content.querySelector('.app-toolbar,.v6-doc-toolbar,.v9-browser-toolbar,.v10-sheet-ribbon,.v11-sheet-probar,.v12-caption-head,.v14-toolbar');
 if(!toolbar||toolbar.querySelector('.v15-command-trigger'))return;
 const button=document.createElement('button');button.type='button';button.className='tool-button v15-command-trigger';button.textContent='⌘ Commandes';button.title='Afficher les commandes de cette application (Ctrl/⌘ + Maj + P)';button.setAttribute('aria-label','Afficher les commandes de cette application');button.addEventListener('click',()=>v15CommandPalette.open(content.closest('.os-window')));toolbar.append(button);
}
function v15ApplyPolish(){
 const root=document.documentElement;root.dataset.jacopoVersion='15.0';root.classList.add('v15-workspace');
 document.querySelectorAll('.os-window').forEach(win=>{const content=win.querySelector('.window-content');if(!content)return;content.classList.add('v15-professional-app');content.querySelectorAll('.app-toolbar,.v6-doc-toolbar,.v9-browser-toolbar,.v10-sheet-ribbon,.v11-sheet-probar,.v12-caption-head,.v14-toolbar').forEach(toolbar=>toolbar.classList.add('v15-toolbar'));content.querySelectorAll('button').forEach(button=>{button.classList.add('v15-control');if(!button.getAttribute('aria-label')&&!button.textContent.trim()&&button.title)button.setAttribute('aria-label',button.title);});v15AddCommandButton(content);});
 const dock=$('dock');if(dock){dock.style.setProperty('top','auto','important');dock.style.setProperty('bottom','13px','important');dock.setAttribute('data-position','bottom');}
}
const v15RenderAppBase=renderApp;
renderApp=function(app,extra={}){
 const result=v15RenderAppBase(app,extra);const enhance=()=>{try{v15ApplyPolish();const content=$(`content-${app}`);if(content)v15AddCommandButton(content);}catch(error){console.warn('Finition V15 partielle',error);}};
 if(result&&typeof result.then==='function')return result.then(value=>{requestAnimationFrame(enhance);setTimeout(enhance,180);return value;});requestAnimationFrame(enhance);setTimeout(enhance,180);return result;
};
const v15ApplyPrefsBase=applyPrefs;
applyPrefs=function(){const result=v15ApplyPrefsBase();try{v15ApplyPolish();}catch(error){console.warn('Apparence V15 partielle',error);}return result;};
const v15InitializeBase=initializeWorkspace;
initializeWorkspace=async function(){const result=await v15InitializeBase();try{v15ApplyPolish();v15CommandPalette.ensure();}catch(error){console.warn('Initialisation V15 partielle',error);}return result;};
setTimeout(()=>{try{v15ApplyPolish();v15CommandPalette.ensure();}catch{}},360);


/* ═════════════════════════════════ Jacopo OS Portal 16.0 ═════════════════════════════════ */
let v16RecentSaveTimer=null;
function v16RecordRecent(item,app=''){
 if(!item||item.deleted||!item.id)return;
 const recents=recordWorkspaceRecentV16(state.prefs.v16RecentDocuments,item,app,Date.now());
 state.prefs={...state.prefs,v16RecentDocuments:recents};
 clearTimeout(v16RecentSaveTimer);
 v16RecentSaveTimer=setTimeout(()=>{
  if(state.user&&state.fb)savePrefs({v16RecentDocuments:recents}).catch(error=>console.warn('Récents V16 non synchronisés',error));
 },700);
}
function v16RenderRecentPanel(query=''){
 const launchpad=$('launchpad'),grid=$('launchpad-grid');if(!launchpad||!grid)return;
 let panel=launchpad.querySelector('[data-v16-recents]');
 if(!panel){panel=document.createElement('section');panel.className='v16-recents';panel.dataset.v16Recents='1';grid.insertAdjacentElement('afterend',panel);}
 const needle=String(query||'').trim();
 const recents=normalizeWorkspaceRecentsV16(state.prefs.v16RecentDocuments)
  .map(entry=>({entry,item:state.items.find(item=>item.id===entry.id&&!item.deleted)}))
  .filter(record=>record.item)
  .filter(record=>!needle||record.entry.name.toLocaleLowerCase('fr').includes(needle.toLocaleLowerCase('fr')))
  .slice(0,8);
 panel.replaceChildren();
 const heading=document.createElement('div');heading.className='v16-recents-heading';
 const title=document.createElement('strong');title.textContent='Récemment ouverts';
 const clear=document.createElement('button');clear.type='button';clear.className='v16-recents-clear';clear.textContent='Effacer l’historique';clear.disabled=!recents.length;
 clear.addEventListener('click',()=>{state.prefs={...state.prefs,v16RecentDocuments:[]};panel.replaceChildren();v16RenderRecentPanel(query);savePrefs({v16RecentDocuments:[]}).then(()=>notify('Récents','L’historique des documents a été effacé.','success'));});
 heading.append(title,clear);panel.append(heading);
 if(!recents.length){const empty=document.createElement('p');empty.className='v16-recents-empty';empty.textContent=needle?'Aucun document récent correspondant.':'Les documents ouverts apparaîtront ici.';panel.append(empty);return;}
 const list=document.createElement('div');list.className='v16-recents-list';
 recents.forEach(({entry,item})=>{
  const button=document.createElement('button');button.type='button';button.className='v16-recent-item';
  const glyph=document.createElement('span');glyph.className='v16-recent-glyph';glyph.textContent=entry.type==='note'?'▤':(/\.(png|jpe?g|gif|webp|heic)$/i.test(item.name||'')?'▧':'▱');
  const copy=document.createElement('span');copy.className='v16-recent-copy';
  const name=document.createElement('strong');name.textContent=entry.name;
  const meta=document.createElement('small');meta.textContent=entry.app?`Ouvrir · ${entry.app}`:'Ouvrir le document';
  copy.append(name,meta);button.append(glyph,copy);button.title=`Ouvrir ${entry.name}`;
  button.addEventListener('click',()=>openItem(item.id));list.append(button);
 });
 panel.append(list);
}
const v16OpenItemBase=openItem;
openItem=function(id){
 const item=state.items.find(entry=>entry.id===id&&!entry.deleted);
 const result=v16OpenItemBase(id);
 if(item&&item.type!=='folder'){const kind=fileKind(item),app=item.type==='note'||kind==='text'?'notes':kind==='image'?'photos':kind==='audio'?'music':'explorer';v16RecordRecent(item,app);}
 return result;
};
const v16OpenAppBase=openApp;
openApp=function(app,extra={}){
 const item=extra?.itemId?state.items.find(entry=>entry.id===extra.itemId&&!entry.deleted):null;
 const result=v16OpenAppBase(app,extra);
 if(item&&item.type!=='folder')v16RecordRecent(item,app);
 return result;
};
const v16LaunchpadBase=renderLaunchpadV6;
renderLaunchpadV6=function(query=''){
 const result=v16LaunchpadBase(query);
 try{v16RenderRecentPanel(query);}catch(error){console.warn('Panneau des récents V16 indisponible',error);}
 return result;
};
openLaunchpad=function(){renderLaunchpadV6('');$('launchpad').classList.remove('hidden');$('mission-control').classList.add('hidden');v16RenderRecentPanel('');setTimeout(()=>$('launchpad-search')?.focus(),40);};
if($('launchpad-search'))$('launchpad-search').oninput=event=>renderLaunchpadV6(event.target.value);
const v16SearchGlobalBase=searchGlobal;
searchGlobal=function(query){
 const result=v16SearchGlobalBase(query);
 const host=$('search-results');
 if(!host||!String(query||'').trim())return result;
 const existing=new Set([...host.querySelectorAll('[data-result]')].map(button=>button.textContent.trim().toLocaleLowerCase('fr')));
 for(const item of searchWorkspaceItemsV16(state.items,query,6)){
  if(existing.has(item.name.toLocaleLowerCase('fr')))continue;
  const button=document.createElement('button');button.className='search-result v16-search-result';button.dataset.v16SearchItem=item.id;
  const mark=document.createElement('span');mark.textContent='▱';
  const label=document.createElement('span');label.textContent=item.name;
  const type=document.createElement('small');type.textContent=item.type==='note'?'Note récente':'Document récent';label.append(type);button.append(mark,label);
  button.addEventListener('click',()=>{openItem(item.id);$('search-panel').classList.add('hidden');});host.append(button);
 }
 return result;
};
function v16EnhanceWorkbook(target){
 const grid=target.querySelector('[data-v10-grid]'),api=target.__v13WorkbookApi;
 if(!grid||!api)return;
 const bar=target.querySelector('.v11-sheet-probar,.v10-sheet-ribbon');
 if(bar&&!bar.querySelector('[data-v16-fill-down]')){
  const addFillButton=(label,attribute,direction)=>{
   const button=document.createElement('button');button.type='button';button.className='tool-button v16-fill-control';button.dataset[attribute]='1';button.textContent=label;
   button.title=direction==='down'?'Remplir vers le bas · Ctrl/Cmd + D':'Remplir vers la droite · Ctrl/Cmd + R';
   button.addEventListener('click',()=>{
    const selection=api.getActiveSelection?.()||{r:0,c:0};
    const column=index=>{let number=index+1,text='';while(number){const rem=(number-1)%26;text=String.fromCharCode(65+rem)+text;number=Math.floor((number-1)/26);}return text;};
    const end=direction==='down'?`${column(selection.c)}${selection.r+10}`:`${column(selection.c+10)}${selection.r+1}`;
    const address=prompt(direction==='down'?'Dernière cellule à remplir (ex. A20)':'Dernière cellule à remplir (ex. K1)',end);
    if(address===null)return;
    const count=api.fillRange?.(address,direction);
    if(count===false)return notify('Tableur','Adresse invalide ou incompatible avec la direction de remplissage.','error');
    notify('Tableur',`${count} cellule(s) remplie(s). Les références relatives ont été ajustées.`,'success');
   });
   bar.append(button);
  };
  addFillButton('Remplir ↓','v16FillDown','down');
  addFillButton('Remplir →','v16FillRight','right');
 }
 if(!grid.dataset.v16PasteEvents){
  grid.dataset.v16PasteEvents='1';
  grid.addEventListener('paste',event=>{
   const input=event.target.closest('input[data-v10-r][data-v10-c]');
   const raw=event.clipboardData?.getData('text/plain');
   if(!input||!raw||!/[\t\r\n]/.test(raw))return;
   event.preventDefault();event.stopImmediatePropagation();
   try{
    const matrix=parseDelimitedTextV14(raw,'\t',{maxRows:10000,maxColumns:200});
    const count=api.pasteMatrix?.(Number(input.dataset.v10R),Number(input.dataset.v10C),matrix);
    if(count===false)throw new Error('La plage collée dépasse les limites de la feuille.');
    notify('Tableur',`${count} cellule(s) collée(s) depuis le presse-papiers.`,'success');
   }catch(error){notify('Collage impossible',error.message||'Le contenu du presse-papiers est invalide.','error');}
  },true);
  grid.addEventListener('keydown',event=>{
   const input=event.target.closest('input[data-v10-r][data-v10-c]');
   if(!input||!(event.metaKey||event.ctrlKey)||event.altKey||event.shiftKey)return;
   const key=event.key.toLowerCase(),direction=key==='d'?'down':key==='r'?'right':null;
   if(!direction)return;
   event.preventDefault();event.stopImmediatePropagation();
   const selection=api.getActiveSelection?.()||{r:Number(input.dataset.v10R),c:Number(input.dataset.v10C)};
   const column=index=>{let number=index+1,text='';while(number){const rem=(number-1)%26;text=String.fromCharCode(65+rem)+text;number=Math.floor((number-1)/26);}return text;};
   const end=direction==='down'?`${column(selection.c)}${selection.r+10}`:`${column(selection.c+10)}${selection.r+1}`;
   const address=prompt(direction==='down'?'Remplir vers le bas jusqu’à quelle cellule ?':'Remplir vers la droite jusqu’à quelle cellule ?',end);
   if(address===null)return;
   const count=api.fillRange?.(address,direction);
   if(count===false)notify('Tableur','Adresse invalide ou incompatible avec la direction de remplissage.','error');
   else notify('Tableur',`${count} cellule(s) remplies.`,'success');
  },true);
 }
}
const v16RenderAppBase=renderApp;
renderApp=function(app,extra={}){
 const result=v16RenderAppBase(app,extra);
 const enhance=()=>{try{if(app==='jacopo-sheet')v16EnhanceWorkbook($(`content-${app}`));document.documentElement.dataset.jacopoVersion=JACOPO_V16_VERSION;document.documentElement.classList.add('v16-workspace');}catch(error){console.warn('Améliorations V16 partielles',error);}};
 if(result&&typeof result.then==='function')return result.then(value=>{requestAnimationFrame(enhance);setTimeout(enhance,220);return value;});
 requestAnimationFrame(enhance);setTimeout(enhance,220);return result;
};
const v16LaunchpadObserver=typeof MutationObserver==='function'?new MutationObserver(()=>{if(!$('launchpad')?.classList.contains('hidden'))v16RenderRecentPanel($('launchpad-search')?.value||'');}):null;
if(v16LaunchpadObserver&&$('launchpad-grid'))v16LaunchpadObserver.observe($('launchpad-grid'),{childList:true});
const v16ApplyPrefsBase=applyPrefs;
applyPrefs=function(){
 const result=v16ApplyPrefsBase();
 document.documentElement.dataset.jacopoVersion=JACOPO_V16_VERSION;
 document.documentElement.classList.add('v16-workspace');
 return result;
};
const v16InitializeBase=initializeWorkspace;
initializeWorkspace=async function(){
 const result=await v16InitializeBase();
 try{
  state.prefs={...state.prefs,v16RecentDocuments:normalizeWorkspaceRecentsV16(state.prefs.v16RecentDocuments)};
  v16RenderRecentPanel($('launchpad-search')?.value||'');
  document.documentElement.dataset.jacopoVersion=JACOPO_V16_VERSION;
  document.documentElement.classList.add('v16-workspace');
 }catch(error){console.warn('Initialisation V16 partielle',error);}
 return result;
};
setTimeout(()=>{try{document.documentElement.dataset.jacopoVersion=JACOPO_V16_VERSION;document.documentElement.classList.add('v16-workspace');v16RenderRecentPanel('');}catch{}},420);


/* ═════════════════════════════════ Jacopo OS Portal 17.0 ═════════════════════════════════
   Palette globale de lancement/recherche et diagnostics locaux non sensibles.
   Les applications existantes et leurs règles d'installation restent les moteurs d'exécution.
*/
const V17_APP_SUMMARIES={
 'jacopo-sheet':'Tableur multi-feuilles, formules, graphiques et exports XLSX/CSV/JSON Jacopo.',
 'jacopo-slides':'Création de diapositives et exports PPTX, PDF et projet Jacopo.',
 'jacopo-text':'Édition de documents avec mise en forme et exports DOCX, PDF, HTML, TXT et Markdown.',
 'jacopo-pdf':'Lecture et outils PDF selon les capacités du navigateur et des bibliothèques chargées à la demande.',
 'studio-photo':'Retouche photo raster et export image aplati.',
 'jacopo-draw':'Dessin sur toile avec outils raster et export PNG.',
 'jacopo-video':'Montage web sur timeline et sous-titres SRT ; encodage selon les codecs du navigateur.',
 'translator':'Traduction en ligne via MyMemory ; le texte envoyé est transmis à ce service externe.',
 'explorer':'Finder : fichiers, dossiers, recherche, onglets, favoris et récents.',
 'browser':'Navigateur intégré avec onglets, historique et favoris ; certains sites doivent s’ouvrir à l’extérieur.',
 'notes':'Notes personnelles synchronisées dans l’espace de compte.',
 'photos':'Photothèque personnelle et ouverture des images dans Studio Photo.',
 'music':'Lecteur musical et gestion de la file de lecture.',
 'calendar':'Calendrier personnel avec export ICS.',
 'reminders':'Rappels personnels avec export CSV.',
 'weather':'Prévisions via Open-Meteo et autorisations de localisation disponibles.',
 'clock':'Horloge, minuteur et chronomètre du navigateur.',
 'calculator':'Calculatrice scientifique et fonctions mathématiques.',
 'wallet':'Cartes et passes personnels ; aucun paiement ni stockage de données bancaires complètes.',
 'shop':'Catalogue d’applications avec installation par compte.',
 'settings':'Préférences, apparence, accessibilité, confidentialité et synchronisation.'
};
for(const entry of V17_APPLICATIONS){
 V7_APP_VERSIONS[entry.id]=JACOPO_V17_VERSION;
 const info=V6_APP_INFO[entry.id];if(info){info.version=JACOPO_V17_VERSION;if(V17_APP_SUMMARIES[entry.id])info.description=V17_APP_SUMMARIES[entry.id];}
 const catalog=V6_CATALOG.find(item=>item.id===entry.id);if(catalog){catalog.version=JACOPO_V17_VERSION;if(V17_APP_SUMMARIES[entry.id])catalog.description=V17_APP_SUMMARIES[entry.id];}
}
const v17PackCatalog=V6_CATALOG.find(item=>item.id==='jacopo-pack');if(v17PackCatalog){v17PackCatalog.version=JACOPO_V17_VERSION;v17PackCatalog.description='Pack Jacopo OS V17 : applications de productivité et de création installables par utilisateur.';}
V7_APP_VERSIONS['jacopo-pack']=JACOPO_V17_VERSION;
function v17BuildDiagnostics(){
 let drive='Non connecté';try{drive=typeof driveReady==='function'&&driveReady()?'Connecté':'Non connecté';}catch{drive='Indisponible';}
 const installed=V17_APPLICATIONS.filter(entry=>!V6_PACK_APPS.includes(entry.id)||v6IsInstalled(entry.id)).length;
 const serviceWorker=typeof navigator==='undefined'||!('serviceWorker'in navigator)?'Non disponible':navigator.serviceWorker.controller?'Contrôlé':'Pas de contrôleur actif';
 return {
  version:JACOPO_V27_VERSION,
  online:typeof navigator!=='undefined'&&navigator.onLine?'En ligne':'Hors ligne',
  firebase:firebaseConfigured?'Configuration présente':'Configuration absente',
  account:state.user?'Connectée':'Non connectée',
  firestore:state.ownerReady?'Synchronisé':state.user?'En attente':'Non connecté',
  drive,
  serviceWorker,
  applications:`${installed} / ${V17_APPLICATIONS.length}`,
  documents:String((state.items||[]).filter(item=>item&&!item.deleted&&item.type!=='folder').length)
 };
}
function v17CopyText(text){
 if(navigator.clipboard?.writeText)return navigator.clipboard.writeText(text).then(()=>true);
 const field=document.createElement('textarea');field.value=text;field.setAttribute('readonly','');field.style.position='fixed';field.style.opacity='0';document.body.append(field);field.select();let copied=false;try{copied=document.execCommand('copy');}catch{}field.remove();return Promise.resolve(copied);
}
function v17ShowDiagnostics(){
 const backdrop=document.createElement('div');backdrop.className='v17-diagnostic-backdrop';
 const dialog=document.createElement('section');dialog.className='v17-diagnostic-dialog';dialog.setAttribute('role','dialog');dialog.setAttribute('aria-modal','true');dialog.setAttribute('aria-labelledby','v17-diagnostic-title');
 const report=v17BuildDiagnostics(),reportText=formatWorkspaceDiagnosticsV17(report),returnFocus=document.activeElement;
 const heading=document.createElement('header');heading.className='v17-diagnostic-heading';
 const title=document.createElement('div');const strong=document.createElement('strong');strong.id='v17-diagnostic-title';strong.textContent='Diagnostic Jacopo OS';const subtitle=document.createElement('small');subtitle.textContent='État local · aucune donnée personnelle incluse';title.append(strong,subtitle);
 const closeButton=document.createElement('button');closeButton.type='button';closeButton.className='v17-diagnostic-close';closeButton.textContent='×';closeButton.setAttribute('aria-label','Fermer le diagnostic');heading.append(title,closeButton);
 const grid=document.createElement('div');grid.className='v17-diagnostic-grid';
 for(const [label,value] of [['Version',report.version],['Réseau',report.online],['Firebase',report.firebase],['Compte',report.account],['Firestore',report.firestore],['Google Drive',report.drive],['Service Worker',report.serviceWorker],['Applications',report.applications],['Fichiers connus',report.documents]]){
  const item=document.createElement('div');item.className='v17-diagnostic-item';const name=document.createElement('small');name.textContent=label;const output=document.createElement('strong');output.textContent=value;item.append(name,output);grid.append(item);
 }
 const footer=document.createElement('footer');footer.className='v17-diagnostic-footer';const hint=document.createElement('span');hint.textContent='Ces indicateurs ne remplacent pas un test Firebase / Drive réel.';const copy=document.createElement('button');copy.type='button';copy.className='v17-diagnostic-copy';copy.textContent='Copier le rapport';
 const close=()=>{backdrop.remove();document.removeEventListener('keydown',onKey,true);returnFocus?.focus?.();};
 const onKey=event=>{if(event.key==='Escape'){event.preventDefault();close();}};
 closeButton.addEventListener('click',close);backdrop.addEventListener('pointerdown',event=>{if(event.target===backdrop)close();});copy.addEventListener('click',async()=>{try{const ok=await v17CopyText(reportText);notify('Diagnostic',ok?'Rapport copié.':'Copie non disponible dans ce navigateur.',ok?'success':'error');}catch{notify('Diagnostic','La copie a été refusée par le navigateur.','error');}});
 footer.append(hint,copy);dialog.append(heading,grid,footer);backdrop.append(dialog);document.body.append(backdrop);document.addEventListener('keydown',onKey,true);closeButton.focus();
}
const v17CommandPalette=(()=>{
 let overlay=null,input=null,list=null,selection=0,commands=[],returnFocus=null,closeButtonRef=null;
 const close=()=>{if(!overlay||overlay.hidden)return;overlay.hidden=true;input?.setAttribute('aria-expanded','false');input?.removeAttribute('aria-activedescendant');returnFocus?.focus?.();returnFocus=null;};
 const commandIndex=()=>{
  const actions=[
   {id:'action:launchpad',title:'Ouvrir Launchpad',subtitle:'Afficher toutes les applications',type:'action',keywords:['applications','menu','lancement'],action:()=>openLaunchpad()},
   {id:'action:appearance',title:'Basculer clair / sombre',subtitle:'Changer immédiatement l’apparence du bureau',type:'action',keywords:['thème','apparence','mode nuit','dark','light'],action:()=>{const current=state.prefs.theme==='auto'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):state.prefs.theme;return savePrefs({theme:current==='dark'?'light':'dark'});}},
   {id:'action:app-commands',title:'Commandes de l’application active',subtitle:'Rechercher les boutons disponibles dans la fenêtre ouverte',type:'action',keywords:['commandes','raccourcis','outils'],action:()=>{const win=activeWindow();if(win?.el)v15CommandPalette.open(win.el);else notify('Commandes','Ouvrez une application avant d’afficher ses commandes.');}},
   {id:'action:diagnostics',title:'Diagnostic technique',subtitle:'État réseau, Firebase, Drive, cache et applications',type:'action',keywords:['état','santé','vérification','aide'],action:()=>v17ShowDiagnostics()}
  ];
  const apps=V17_APPLICATIONS.filter(entry=>Boolean(APP_NAMES[entry.id])).map(entry=>{
   const requiresInstall=V6_PACK_APPS.includes(entry.id),installed=!requiresInstall||v6IsInstalled(entry.id);
   return {id:`app:${entry.id}`,title:entry.id==='explorer'?'Finder':(APP_NAMES[entry.id]||entry.name),subtitle:`${entry.category} · ${installed?'Disponible':'À installer depuis le Shop'}`,type:'app',appId:entry.id,keywords:[...entry.aliases,entry.category,'application',...(installed?[]:['installer','pack'])],action:()=>openApp(entry.id)};
  });
  const recentMap=new Map((state.prefs.v16RecentDocuments||[]).map(entry=>[String(entry.id),entry]));
  const docs=(state.items||[]).filter(item=>item&&!item.deleted&&item.id&&item.type!=='folder').map(item=>({item,recent:recentMap.get(String(item.id))}));
  docs.sort((a,b)=>Number(b.recent?.openedAt||0)-Number(a.recent?.openedAt||0)||String(b.item.updatedAt||'').localeCompare(String(a.item.updatedAt||'')));
  const documents=docs.slice(0,60).map(({item,recent})=>({id:`document:${item.id}`,title:String(item.name||'Document sans titre'),subtitle:`${recent?'Récemment ouvert · ':''}Ouvrir dans Jacopo OS`,type:'document',keywords:['document','fichier','ouvrir',item.type||''],action:()=>openItem(item.id)}));
  const active=activeWindow(),windowCommands=[],seenLabels=new Set();
  if(active?.el){
   const activeName=APP_NAMES[active.app]||active.app;
   const controls=[...active.el.querySelectorAll('.window-content button,.window-content a[href]')];
   controls.forEach((element,index)=>{
    if(element.disabled||element.hidden||element.getAttribute('aria-disabled')==='true'||element.classList.contains('v15-command-trigger')||element.classList.contains('v17-command-launcher')||!element.getClientRects().length||element.closest('[hidden],.hidden,[aria-hidden="true"]'))return;
    const label=String(element.getAttribute('aria-label')||element.title||element.innerText||element.textContent||'').trim().replace(/\s+/g,' ').slice(0,100);
    if(label.length<2||seenLabels.has(label.toLocaleLowerCase('fr')))return;
    seenLabels.add(label.toLocaleLowerCase('fr'));
    windowCommands.push({id:`window:${active.app}:${index}`,title:label,subtitle:`${activeName} · Action disponible dans la fenêtre active`,type:'action',keywords:['commande','action','outil',activeName,active.app],action:()=>{if(!element.isConnected||element.disabled){notify('Commande indisponible','Cette action n’est plus disponible dans la fenêtre active.','error');return;}element.click();}});
   });
  }
  return normalizeWorkspaceCommandsV17([...actions,...apps,...documents,...windowCommands],160);
 };
 const render=()=>{
  if(!input||!list)return;commands=searchWorkspaceCommandsV18(commandIndex(),input.value,14);selection=0;list.replaceChildren();input.removeAttribute('aria-activedescendant');
  if(!commands.length){const empty=document.createElement('p');empty.className='v17-command-empty';empty.textContent='Aucun résultat. Essayez un autre nom ou un synonyme.';list.append(empty);return;}
  commands.forEach((command,index)=>{
   const button=document.createElement('button');button.type='button';button.id=`v18-command-option-${index}`;button.className='v17-command-option';button.setAttribute('role','option');button.setAttribute('aria-selected',String(index===selection));
   const copy=document.createElement('span');copy.className='v17-command-copy';const name=document.createElement('strong');name.textContent=command.title;const detail=document.createElement('small');detail.textContent=command.subtitle||({app:'Application',document:'Document',action:'Commande'}[command.type]||'Commande');copy.append(name,detail);
   const kind=document.createElement('span');kind.className='v17-command-kind';kind.textContent=command.type==='app'?'Ouvrir':command.type==='document'?'Fichier':'Action';button.append(copy,kind);
   button.addEventListener('mouseenter',()=>{selection=index;syncSelection();});button.addEventListener('click',()=>execute(command));list.append(button);
  });
  if(commands.length)syncSelection();
 };
 const syncSelection=()=>{list.querySelectorAll('.v17-command-option').forEach((button,index)=>{button.setAttribute('aria-selected',String(index===selection));if(index===selection){button.scrollIntoView({block:'nearest'});input?.setAttribute('aria-activedescendant',button.id);}});};
 const execute=command=>{close();try{const result=command.action?.();if(result&&typeof result.then==='function')result.catch(error=>notify('Commande impossible',error?.message||'Une erreur est survenue.','error'));}catch(error){notify('Commande impossible',error?.message||'Une erreur est survenue.','error');}};
 const ensure=()=>{
  if(overlay)return;
  overlay=document.createElement('div');overlay.className='v17-command-backdrop';overlay.hidden=true;
  const dialog=document.createElement('section');dialog.className='v17-command-dialog';dialog.setAttribute('role','dialog');dialog.setAttribute('aria-modal','true');dialog.setAttribute('aria-labelledby','v17-command-title');
  const heading=document.createElement('header');heading.className='v17-command-heading';const badge=document.createElement('span');badge.className='v17-command-mark';badge.textContent='⌘';const text=document.createElement('div');const strong=document.createElement('strong');strong.id='v17-command-title';strong.textContent='Commandes Jacopo';const small=document.createElement('small');small.textContent='Applications, documents et actions de votre espace';text.append(strong,small);const closeButton=document.createElement('button');closeButtonRef=closeButton;closeButton.type='button';closeButton.className='v17-command-close';closeButton.textContent='×';closeButton.setAttribute('aria-label','Fermer');heading.append(badge,text,closeButton);
  input=document.createElement('input');input.type='search';input.className='v17-command-search';input.placeholder='Rechercher Tableur, PowerPoint, un document…';input.autocomplete='off';input.setAttribute('role','combobox');input.setAttribute('aria-autocomplete','list');input.setAttribute('aria-expanded','false');input.setAttribute('aria-label','Rechercher des applications, documents et commandes');input.setAttribute('aria-controls','v17-command-list');
  list=document.createElement('div');list.id='v17-command-list';list.className='v17-command-list';list.setAttribute('role','listbox');const footer=document.createElement('footer');footer.className='v17-command-footer';footer.innerHTML='<span>↑ ↓ Naviguer</span><span>↵ Ouvrir</span><span>Échap Fermer</span><kbd>⌘ ⇧ K</kbd>';
  dialog.append(heading,input,list,footer);overlay.append(dialog);document.body.append(overlay);closeButton.addEventListener('click',close);overlay.addEventListener('pointerdown',event=>{if(event.target===overlay)close();});input.addEventListener('input',render);
 };
 const open=()=>{if($('desktop-shell')?.classList.contains('hidden'))return;ensure();returnFocus=document.activeElement;input.value='';render();overlay.hidden=false;input.setAttribute('aria-expanded','true');input.focus();};
 document.addEventListener('keydown',event=>{
  if(overlay&&!overlay.hidden){
   if(event.key==='Escape'){event.preventDefault();event.stopImmediatePropagation();close();return;}
   if(event.key==='ArrowDown'||event.key==='ArrowUp'){event.preventDefault();event.stopImmediatePropagation();if(commands.length){selection=(selection+(event.key==='ArrowDown'?1:-1)+commands.length)%commands.length;syncSelection();}return;}
   if(event.key==='Enter'){event.preventDefault();event.stopImmediatePropagation();const command=commands[selection];if(command)execute(command);return;}
   if(event.key==='Tab'){event.preventDefault();event.stopImmediatePropagation();const focusables=[input,closeButtonRef].filter(Boolean),current=focusables.indexOf(document.activeElement),next=event.shiftKey?(current<=0?focusables.length-1:current-1):(current<0||current===focusables.length-1?0:current+1);focusables[next]?.focus();return;}
  }
  if((event.metaKey||event.ctrlKey)&&event.shiftKey&&!event.altKey&&event.key.toLowerCase()==='k'){
   event.preventDefault();event.stopImmediatePropagation();open();
  }
 },true);
 return {open,close,ensure};
})();
function v17EnsureLauncher(){
 const menu=$('menubar')?.querySelector('.menu-right'),spotlight=$('search-open');if(!menu||!spotlight)return;
 if(!$('v17-command-open')){
  const button=document.createElement('button');button.type='button';button.id='v17-command-open';button.className='status-button v17-command-launcher';button.setAttribute('aria-label','Ouvrir les commandes globales');button.title='Commandes globales · Ctrl/⌘ + Maj + K';button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="6" height="6" rx="1.5"></rect><rect x="14" y="4" width="6" height="6" rx="1.5"></rect><rect x="4" y="14" width="6" height="6" rx="1.5"></rect><rect x="14" y="14" width="6" height="6" rx="1.5"></rect></svg>';
  button.addEventListener('click',()=>v17CommandPalette.open());menu.insertBefore(button,spotlight.nextSibling);
 }
}
function v17ApplyPolish(){
 const root=document.documentElement;root.dataset.jacopoVersion=JACOPO_V17_VERSION;root.classList.add('v17-workspace');v17EnsureLauncher();
 document.querySelectorAll('.os-window .window-content').forEach(content=>content.classList.add('v17-professional-app'));
 const dock=$('dock');if(dock){dock.style.setProperty('top','auto','important');dock.style.setProperty('bottom','13px','important');dock.dataset.position='bottom';}
}
const v17RenderAppBase=renderApp;
renderApp=function(app,extra={}){
 const result=v17RenderAppBase(app,extra);const apply=()=>{try{v17ApplyPolish();const content=$(`content-${app}`);if(content)content.classList.add('v17-professional-app');}catch(error){console.warn('Finition V17 partielle',error);}};
 if(result&&typeof result.then==='function')return result.then(value=>{requestAnimationFrame(apply);setTimeout(apply,180);return value;});
 requestAnimationFrame(apply);setTimeout(apply,180);return result;
};
const v17ApplyPrefsBase=applyPrefs;
applyPrefs=function(){const result=v17ApplyPrefsBase();try{v17ApplyPolish();}catch(error){console.warn('Apparence V17 partielle',error);}return result;};
const v17InitializeBase=initializeWorkspace;
initializeWorkspace=async function(){const result=await v17InitializeBase();try{v17ApplyPolish();v17CommandPalette.ensure();}catch(error){console.warn('Initialisation V17 partielle',error);}return result;};
setTimeout(()=>{try{v17ApplyPolish();}catch{}},520);

/* ═════════════════════════════════ Jacopo OS Portal 18.0 ═════════════════════════════════
   Navigation paginée de la grille du Tableur et recherche globale tolérante.
*/
function v18ApplyWorkspace(){
 const root=document.documentElement;root.dataset.jacopoVersion=JACOPO_V18_VERSION;root.classList.add('v18-workspace');
 for(const entry of V17_APPLICATIONS){V7_APP_VERSIONS[entry.id]=JACOPO_V18_VERSION;const info=V6_APP_INFO[entry.id],catalog=V6_CATALOG.find(item=>item.id===entry.id);if(info)info.version=JACOPO_V18_VERSION;if(catalog)catalog.version=JACOPO_V18_VERSION;}
 const sheetInfo=V6_APP_INFO['jacopo-sheet'],sheetCatalog=V6_CATALOG.find(item=>item.id==='jacopo-sheet');if(sheetInfo)sheetInfo.description='Tableur multi-feuilles avec recherche, pagination jusqu’à 10 000 lignes et 200 colonnes, formules et exports XLSX/CSV.';if(sheetCatalog)sheetCatalog.description='Tableur multi-feuilles paginé, formules et exports XLSX/CSV.';
 const packInfo=V6_CATALOG.find(item=>item.id==='jacopo-pack');if(packInfo){packInfo.version=JACOPO_V18_VERSION;packInfo.description='Pack Jacopo OS V19 : applications de productivité et de création installables par utilisateur.';}V7_APP_VERSIONS['jacopo-pack']=JACOPO_V18_VERSION;
 const dock=$('dock');if(dock){dock.style.setProperty('top','auto','important');dock.style.setProperty('bottom','13px','important');dock.dataset.position='bottom';}
}
const v18RenderAppBase=renderApp;
renderApp=function(app,extra={}){
 const result=v18RenderAppBase(app,extra);
 const apply=()=>{try{v18ApplyWorkspace();const content=$(`content-${app}`);if(content)content.classList.add('v17-professional-app');}catch(error){console.warn('Finition V18 partielle',error);}};
 if(result&&typeof result.then==='function')return result.then(value=>{requestAnimationFrame(apply);setTimeout(apply,180);return value;});
 requestAnimationFrame(apply);setTimeout(apply,180);return result;
};
const v18ApplyPrefsBase=applyPrefs;
applyPrefs=function(){const result=v18ApplyPrefsBase();try{v18ApplyWorkspace();}catch(error){console.warn('Apparence V18 partielle',error);}return result;};
const v18InitializeBase=initializeWorkspace;
initializeWorkspace=async function(){const result=await v18InitializeBase();try{v18ApplyWorkspace();}catch(error){console.warn('Initialisation V18 partielle',error);}return result;};
setTimeout(()=>{try{v18ApplyWorkspace();}catch{}},620);

/* ═════════════════════════════════ Jacopo OS Portal 19.0 ═════════════════════════════════
   Raccourcis universels reliés uniquement aux commandes réellement présentes dans la fenêtre active.
   Fonctions Excel de recherche évaluées dans assets/v19-workspace.js sans eval ni Function.
*/
const V19_SHORTCUT_SELECTORS={
 save:['[data-v6-action="save"]'],
 open:['[data-v6-action="open"]'],
 new:['[data-v6-action="new"]'],
 print:['[data-v6-action="print"]','[data-v10-print]'],
 undo:['[data-v10-undo]','[data-v11-draw-undo]','[data-v11-photo-undo]'],
 redo:['[data-v10-redo]','[data-v11-draw-redo]','[data-v11-photo-redo]']
};
function v19FindShortcutControls(win=activeWindow()){
 const content=win?.el?.querySelector('.window-content');
 const result={};
 if(!content)return result;
 for(const [action,selectors] of Object.entries(V19_SHORTCUT_SELECTORS)){
  for(const selector of selectors){
   const control=[...content.querySelectorAll(selector)].find(element=>!element.disabled&&!element.hidden&&element.getAttribute('aria-disabled')!=='true'&&!element.closest('[hidden],.hidden,[aria-hidden="true"]')&&element.getClientRects().length);
   if(control){result[action]=control;break;}
  }
 }
 return result;
}
function v19Platform(){return /Mac|iPhone|iPad/i.test(navigator.platform||'')?'mac':'other';}
function v19OpenShortcutHelp(){
 if($('desktop-shell')?.classList.contains('hidden'))return;
 const win=activeWindow(),controls=v19FindShortcutControls(win),entries=workspaceShortcutCatalogV19(Object.keys(controls),v19Platform()),returnFocus=document.activeElement;
 const backdrop=document.createElement('div');backdrop.className='v19-shortcut-backdrop';
 const dialog=document.createElement('section');dialog.className='v19-shortcut-dialog';dialog.setAttribute('role','dialog');dialog.setAttribute('aria-modal','true');dialog.setAttribute('aria-labelledby','v19-shortcut-title');
 const header=document.createElement('header');header.className='v19-shortcut-heading';
 const titleWrap=document.createElement('div');const title=document.createElement('strong');title.id='v19-shortcut-title';title.textContent='Raccourcis clavier';const subtitle=document.createElement('small');subtitle.textContent=win?`Commandes disponibles · ${APP_NAMES[win.app]||win.app}`:'Commandes système';titleWrap.append(title,subtitle);
 const closeButton=document.createElement('button');closeButton.type='button';closeButton.className='v19-shortcut-close';closeButton.setAttribute('aria-label','Fermer les raccourcis');closeButton.textContent='×';header.append(titleWrap,closeButton);
 const list=document.createElement('div');list.className='v19-shortcut-list';
 entries.forEach(entry=>{const row=document.createElement('div');row.className='v19-shortcut-row';const label=document.createElement('span');label.textContent=entry.label;const keys=document.createElement('kbd');keys.textContent=entry.keys;const scope=document.createElement('small');scope.textContent=entry.scope;row.append(label,keys,scope);list.append(row);});
 const note=document.createElement('p');note.className='v19-shortcut-note';note.textContent='Les raccourcis d’application ne sont proposés que lorsque le bouton correspondant existe dans la fenêtre active. Dans les champs de texte, les raccourcis natifs d’édition restent prioritaires.';
 dialog.append(header,list,note);backdrop.append(dialog);document.body.append(backdrop);
 const close=()=>{backdrop.remove();returnFocus?.focus?.();};
 const onKey=event=>{if(event.key==='Escape'){event.preventDefault();close();return;}if(event.key==='Tab'){event.preventDefault();closeButton.focus();}};
 closeButton.addEventListener('click',close);backdrop.addEventListener('pointerdown',event=>{if(event.target===backdrop)close();});backdrop.addEventListener('keydown',onKey);closeButton.focus();
}
function v19EnsureShortcutLauncher(){
 const menu=$('menubar')?.querySelector('.menu-right');if(!menu||$('v19-shortcut-open'))return;
 const button=document.createElement('button');button.type='button';button.id='v19-shortcut-open';button.className='status-button v19-shortcut-launcher';button.setAttribute('aria-label','Afficher les raccourcis clavier');button.title='Raccourcis clavier';button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.8" y="5" width="18.4" height="14" rx="2.2"></rect><path d="M6 9h1.2M9.3 9h1.2M12.6 9h1.2M15.9 9h1.2M6 12h1.2M9.3 12h1.2M12.6 12h1.2M15.9 12h1.2M7.3 15.3h9.4"></path></svg>';
 button.addEventListener('click',v19OpenShortcutHelp);
 const command=$('v17-command-open');menu.insertBefore(button,command?.nextSibling||$('search-open')?.nextSibling||null);
}
let v19KeyboardShortcutsInstalled=false;
function v19InstallKeyboardShortcuts(){
 if(v19KeyboardShortcutsInstalled)return;
 v19KeyboardShortcutsInstalled=true;
 document.addEventListener('keydown',event=>{
  if(event.defaultPrevented||event.isComposing||document.querySelector('.v19-shortcut-backdrop'))return;
  const win=activeWindow();if(!win?.el)return;
  const controls=v19FindShortcutControls(win),action=resolveWorkspaceShortcutV19(event,Object.keys(controls));
  if(!action)return;
  const target=event.target;
  const editable=Boolean(target?.isContentEditable||target?.matches?.('input:not([type="button"]):not([type="submit"]):not([type="reset"]),textarea,select'));
  if(editable&&['undo','redo'].includes(action))return;
  const control=controls[action];if(!control?.isConnected||control.disabled)return;
  event.preventDefault();event.stopImmediatePropagation();control.click();
 },true);
}
function v19ApplyWorkspace(){
 const root=document.documentElement;root.dataset.jacopoVersion=JACOPO_V19_VERSION;root.classList.add('v19-workspace');
 for(const entry of V17_APPLICATIONS){V7_APP_VERSIONS[entry.id]=JACOPO_V19_VERSION;const info=V6_APP_INFO[entry.id],catalog=V6_CATALOG.find(item=>item.id===entry.id);if(info)info.version=JACOPO_V19_VERSION;if(catalog)catalog.version=JACOPO_V19_VERSION;}
 const packInfo=V6_CATALOG.find(item=>item.id==='jacopo-pack');if(packInfo){packInfo.version=JACOPO_V19_VERSION;packInfo.description='Pack Jacopo OS V19 : applications de productivité et de création installables par utilisateur.';}V7_APP_VERSIONS['jacopo-pack']=JACOPO_V19_VERSION;
 const sheetInfo=V6_APP_INFO['jacopo-sheet'],sheetCatalog=V6_CATALOG.find(item=>item.id==='jacopo-sheet');
 if(sheetInfo)sheetInfo.description='Tableur multi-feuilles avec pagination, formules, recherche RECHERCHEV/RECHERCHEH, INDEX/EQUIV et exports XLSX/CSV.';
 if(sheetCatalog)sheetCatalog.description='Tableur multi-feuilles avec formules de recherche de type Excel, pagination et exports XLSX/CSV.';
 const dock=$('dock');if(dock){dock.style.setProperty('top','auto','important');dock.style.setProperty('bottom','13px','important');dock.dataset.position='bottom';}
 v19EnsureShortcutLauncher();
}
const v18ApplyWorkspaceV19Base=v18ApplyWorkspace;
v18ApplyWorkspace=function(){const result=v18ApplyWorkspaceV19Base();try{v19ApplyWorkspace();}catch(error){console.warn('Finition V19 partielle',error);}return result;};
const v18RenderAppV19Base=renderApp;
renderApp=function(app,extra={}){
 const result=v18RenderAppV19Base(app,extra),apply=()=>{try{v19ApplyWorkspace();}catch(error){console.warn('Application V19 partielle',error);}};
 if(result&&typeof result.then==='function')return result.then(value=>{requestAnimationFrame(apply);setTimeout(apply,160);return value;});
 requestAnimationFrame(apply);setTimeout(apply,160);return result;
};
const v18ApplyPrefsV19Base=applyPrefs;
applyPrefs=function(){const result=v18ApplyPrefsV19Base();try{v19ApplyWorkspace();}catch(error){console.warn('Préférences V19 partielles',error);}return result;};
const v18InitializeV19Base=initializeWorkspace;
initializeWorkspace=async function(){const result=await v18InitializeV19Base();try{v19InstallKeyboardShortcuts();v19ApplyWorkspace();}catch(error){console.warn('Initialisation V19 partielle',error);}return result;};
v19InstallKeyboardShortcuts();
setTimeout(()=>{try{v19ApplyWorkspace();}catch(error){console.warn('Initialisation visuelle V19 partielle',error);}},760);



/* ═══════════════════════════════ Compatibilité moteur historique V20 ═══════════════════════════════
   Le wrapper V21 applique ensuite la version actuelle et ses fonctions financières.
*/
function v20ApplyWorkspace(){
 const root=document.documentElement;
 root.dataset.jacopoVersion=JACOPO_V20_VERSION;
 root.classList.add('v20-workspace');
 for(const entry of V17_APPLICATIONS){
  V7_APP_VERSIONS[entry.id]=JACOPO_V20_VERSION;
  const info=V6_APP_INFO[entry.id],catalog=V6_CATALOG.find(item=>item.id===entry.id);
  if(info)info.version=JACOPO_V20_VERSION;
  if(catalog)catalog.version=JACOPO_V20_VERSION;
 }
 const packInfo=V6_CATALOG.find(item=>item.id==='jacopo-pack');
 if(packInfo){packInfo.version=JACOPO_V20_VERSION;packInfo.description='Pack Jacopo OS V27 : applications de productivité et de création installables par utilisateur.';}
 V7_APP_VERSIONS['jacopo-pack']=JACOPO_V20_VERSION;
 const sheetInfo=V6_APP_INFO['jacopo-sheet'],sheetCatalog=V6_CATALOG.find(item=>item.id==='jacopo-sheet');
 if(sheetInfo)sheetInfo.description='Tableur multi-feuilles avec fonctions de recherche, texte, maths, trigonométrie, finance et exports XLSX/CSV.';
 if(sheetCatalog)sheetCatalog.description='Tableur multi-feuilles avec fonctions de recherche, texte, maths, trigonométrie, finance et exports XLSX/CSV.';
 const dock=$('dock');
 if(dock){dock.style.setProperty('top','auto','important');dock.style.setProperty('bottom','13px','important');dock.dataset.position='bottom';}
}
const v19ApplyWorkspaceV20Base=v19ApplyWorkspace;
v19ApplyWorkspace=function(){const result=v19ApplyWorkspaceV20Base();try{v20ApplyWorkspace();}catch(error){console.warn('Finition V20 partielle',error);}return result;};
const v19InitializeV20Base=initializeWorkspace;
initializeWorkspace=async function(){const result=await v19InitializeV20Base();try{v20ApplyWorkspace();}catch(error){console.warn('Initialisation V20 partielle',error);}return result;};
setTimeout(()=>{try{v20ApplyWorkspace();}catch(error){console.warn('Initialisation visuelle V20 partielle',error);}},900);


/* ═════════════════════════════════ Jacopo OS Portal 21.0 ═════════════════════════════════
   Compatibilité moteur historique V20 ; le wrapper V23 applique les fonctions de régression.
*/
function v21ApplyWorkspace(){
 const root=document.documentElement;
 root.dataset.jacopoVersion=JACOPO_V27_VERSION;
 root.classList.add('v21-workspace');
 for(const entry of V17_APPLICATIONS){
  V7_APP_VERSIONS[entry.id]=JACOPO_V27_VERSION;
  const info=V6_APP_INFO[entry.id],catalog=V6_CATALOG.find(item=>item.id===entry.id);
  if(info)info.version=JACOPO_V27_VERSION;
  if(catalog)catalog.version=JACOPO_V27_VERSION;
 }
 const packInfo=V6_CATALOG.find(item=>item.id==='jacopo-pack');
 if(packInfo){packInfo.version=JACOPO_V27_VERSION;packInfo.description='Pack Jacopo OS V27 : applications de productivité et de création installables par utilisateur.';}
 V7_APP_VERSIONS['jacopo-pack']=JACOPO_V27_VERSION;
 const sheetInfo=V6_APP_INFO['jacopo-sheet'],sheetCatalog=V6_CATALOG.find(item=>item.id==='jacopo-sheet');
 if(sheetInfo)sheetInfo.description='Tableur multi-feuilles avec fonctions statistiques avancées, finance, recherche, texte, maths, trigonométrie et exports XLSX/CSV.';
 if(sheetCatalog)sheetCatalog.description='Tableur multi-feuilles avec fonctions statistiques avancées, finance, recherche, texte, maths, trigonométrie et exports XLSX/CSV.';
 const dock=$('dock');
 if(dock){dock.style.setProperty('top','auto','important');dock.style.setProperty('bottom','13px','important');dock.dataset.position='bottom';}
}
const v20ApplyWorkspaceV21Base=v20ApplyWorkspace;
v20ApplyWorkspace=function(){const result=v20ApplyWorkspaceV21Base();try{v21ApplyWorkspace();}catch(error){console.warn('Finition V21 partielle',error);}return result;};
const v20InitializeWorkspaceV21Base=initializeWorkspace;
initializeWorkspace=async function(){const result=await v20InitializeWorkspaceV21Base();try{v21ApplyWorkspace();}catch(error){console.warn('Initialisation V21 partielle',error);}return result;};
setTimeout(()=>{try{v21ApplyWorkspace();}catch(error){console.warn('Initialisation visuelle V21 partielle',error);}},1100);


/* ═════════════════════════════════ Jacopo OS Portal 22.0 ═════════════════════════════════
   Corrélation, covariance, régression linéaire et prévision du Tableur ; guide et cache versionnés V23.
*/
function v22ApplyWorkspace(){
 const root=document.documentElement;
 root.dataset.jacopoVersion=JACOPO_V27_VERSION;
 root.classList.add('v22-workspace');
 for(const entry of V17_APPLICATIONS){
  V7_APP_VERSIONS[entry.id]=JACOPO_V27_VERSION;
  const info=V6_APP_INFO[entry.id],catalog=V6_CATALOG.find(item=>item.id===entry.id);
  if(info)info.version=JACOPO_V27_VERSION;
  if(catalog)catalog.version=JACOPO_V27_VERSION;
 }
 const packInfo=V6_CATALOG.find(item=>item.id==='jacopo-pack');
 if(packInfo){packInfo.version=JACOPO_V27_VERSION;packInfo.description='Pack Jacopo OS V27 : applications de productivité et de création installables par utilisateur.';}
 V7_APP_VERSIONS['jacopo-pack']=JACOPO_V27_VERSION;
 const sheetInfo=V6_APP_INFO['jacopo-sheet'],sheetCatalog=V6_CATALOG.find(item=>item.id==='jacopo-sheet');
 if(sheetInfo)sheetInfo.description='Tableur multi-feuilles avec statistiques, corrélations, régressions, classement, sélection des valeurs et exports XLSX/CSV.';
 if(sheetCatalog)sheetCatalog.description='Tableur multi-feuilles avec statistiques, régression, classement, guide de formules et exports XLSX/CSV.';
 const dock=$('dock');
 if(dock){dock.style.setProperty('top','auto','important');dock.style.setProperty('bottom','13px','important');dock.dataset.position='bottom';}
}
const v21ApplyWorkspaceV22Base=v21ApplyWorkspace;
v21ApplyWorkspace=function(){const result=v21ApplyWorkspaceV22Base();try{v22ApplyWorkspace();}catch(error){console.warn('Finition V22 partielle',error);}return result;};
const v21InitializeWorkspaceV22Base=initializeWorkspace;
initializeWorkspace=async function(){const result=await v21InitializeWorkspaceV22Base();try{v22ApplyWorkspace();}catch(error){console.warn('Initialisation V22 partielle',error);}return result;};
setTimeout(()=>{try{v22ApplyWorkspace();}catch(error){console.warn('Initialisation visuelle V22 partielle',error);}},1300);

/* ═════════════════════════════════ Jacopo OS Portal 23.0 ═════════════════════════════════
   Corrélation, covariance, régression linéaire et prévision dans le Tableur.
*/
function v23ApplyWorkspace(){
 const root=document.documentElement;
 root.dataset.jacopoVersion=JACOPO_V27_VERSION;
 root.classList.add('v23-workspace');
 for(const entry of V17_APPLICATIONS){
  V7_APP_VERSIONS[entry.id]=JACOPO_V27_VERSION;
  const info=V6_APP_INFO[entry.id],catalog=V6_CATALOG.find(item=>item.id===entry.id);
  if(info)info.version=JACOPO_V27_VERSION;
  if(catalog)catalog.version=JACOPO_V27_VERSION;
 }
 const packInfo=V6_CATALOG.find(item=>item.id==='jacopo-pack');
 if(packInfo){packInfo.version=JACOPO_V27_VERSION;packInfo.description='Pack Jacopo OS V27 : applications de productivité et de création installables par utilisateur.';}
 V7_APP_VERSIONS['jacopo-pack']=JACOPO_V27_VERSION;
 const sheetInfo=V6_APP_INFO['jacopo-sheet'],sheetCatalog=V6_CATALOG.find(item=>item.id==='jacopo-sheet');
 if(sheetInfo)sheetInfo.description='Tableur multi-feuilles avec statistiques, corrélations, régressions, classement, sélection des valeurs et exports XLSX/CSV.';
 if(sheetCatalog)sheetCatalog.description='Tableur multi-feuilles avec statistiques, régression, classement, guide de formules et exports XLSX/CSV.';
 const dock=$('dock');
 if(dock){dock.style.setProperty('top','auto','important');dock.style.setProperty('bottom','13px','important');dock.dataset.position='bottom';}
}
const v22ApplyWorkspaceV23Base=v22ApplyWorkspace;
v22ApplyWorkspace=function(){const result=v22ApplyWorkspaceV23Base();try{v23ApplyWorkspace();}catch(error){console.warn('Finition V23 partielle',error);}return result;};
const v22InitializeWorkspaceV23Base=initializeWorkspace;
initializeWorkspace=async function(){const result=await v22InitializeWorkspaceV23Base();try{v23ApplyWorkspace();}catch(error){console.warn('Initialisation V23 partielle',error);}return result;};
setTimeout(()=>{try{v23ApplyWorkspace();}catch(error){console.warn('Initialisation visuelle V23 partielle',error);}},1500);



/* ═════════════════════════════════ Jacopo OS Portal 25.0 ═════════════════════════════════
   Classement, sélection des valeurs et moyenne réduite du Tableur.
*/
function v25ApplyWorkspace(){
 document.documentElement.dataset.jacopoVersion=JACOPO_V27_VERSION;
 document.documentElement.classList.add('v24-workspace','v25-workspace');
 for(const entry of V17_APPLICATIONS){
  V7_APP_VERSIONS[entry.id]=JACOPO_V27_VERSION;
  const info=V6_APP_INFO[entry.id],catalog=V6_CATALOG.find(item=>item.id===entry.id);
  if(info)info.version=JACOPO_V27_VERSION;
  if(catalog)catalog.version=JACOPO_V27_VERSION;
 }
 const packInfo=V6_CATALOG.find(item=>item.id==='jacopo-pack');
 if(packInfo){packInfo.version=JACOPO_V27_VERSION;packInfo.description='Pack Jacopo OS V27 : applications de productivité et de création installables par utilisateur.';}
 V7_APP_VERSIONS['jacopo-pack']=JACOPO_V27_VERSION;
 const sheetInfo=V6_APP_INFO['jacopo-sheet'],sheetCatalog=V6_CATALOG.find(item=>item.id==='jacopo-sheet');
 if(sheetInfo)sheetInfo.description='Tableur multi-feuilles avec critères simples et multiples, SOMMEPROD, classement, statistiques, finance et exports XLSX/CSV.';
 if(sheetCatalog)sheetCatalog.description='Tableur multi-feuilles avec critères simples et multiples, calcul matriciel, guide de formules et exports XLSX/CSV.';
 const dock=$('dock');
 if(dock){dock.style.setProperty('top','auto','important');dock.style.setProperty('bottom','13px','important');dock.dataset.position='bottom';}
}
const v23ApplyWorkspaceV25Base=v23ApplyWorkspace;
v23ApplyWorkspace=function(){const result=v23ApplyWorkspaceV25Base();try{v25ApplyWorkspace();}catch(error){console.warn('Finition V25 partielle',error);}return result;};
const v23InitializeWorkspaceV25Base=initializeWorkspace;
initializeWorkspace=async function(){const result=await v23InitializeWorkspaceV25Base();try{v25ApplyWorkspace();}catch(error){console.warn('Initialisation V25 partielle',error);}return result;};
setTimeout(()=>{try{v25ApplyWorkspace();}catch(error){console.warn('Initialisation visuelle V25 partielle',error);}},1700);


/* ═════════════════════════════════ Jacopo OS Portal 26.0 ═════════════════════════════════
   Fonctions de critères simples et SOMMEPROD ; évaluateur et convertisseur XLSX V26.
*/
function v26ApplyWorkspace(){
 const root=document.documentElement;
 root.dataset.jacopoVersion=JACOPO_V27_VERSION;
 root.classList.add('v26-workspace');
 for(const entry of V17_APPLICATIONS){
  V7_APP_VERSIONS[entry.id]=JACOPO_V27_VERSION;
  const info=V6_APP_INFO[entry.id],catalog=V6_CATALOG.find(item=>item.id===entry.id);
  if(info)info.version=JACOPO_V27_VERSION;
  if(catalog)catalog.version=JACOPO_V27_VERSION;
 }
 const packInfo=V6_CATALOG.find(item=>item.id==='jacopo-pack');
 if(packInfo){packInfo.version=JACOPO_V27_VERSION;packInfo.description='Pack Jacopo OS V27 : applications de productivité et de création installables par utilisateur.';}
 V7_APP_VERSIONS['jacopo-pack']=JACOPO_V27_VERSION;
 const sheetInfo=V6_APP_INFO['jacopo-sheet'],sheetCatalog=V6_CATALOG.find(item=>item.id==='jacopo-sheet');
 if(sheetInfo)sheetInfo.description='Tableur multi-feuilles avec critères simples et multiples, sommes de produits, statistiques et exports XLSX/CSV.';
 if(sheetCatalog)sheetCatalog.description='Tableur multi-feuilles avec NB.SI, SOMME.SI, MOYENNE.SI, SOMMEPROD et guide de formules.';
 const dock=$('dock');
 if(dock){dock.style.setProperty('top','auto','important');dock.style.setProperty('bottom','13px','important');dock.dataset.position='bottom';}
}
const v25ApplyWorkspaceV26Base=v25ApplyWorkspace;
v25ApplyWorkspace=function(){const result=v25ApplyWorkspaceV26Base();try{v26ApplyWorkspace();}catch(error){console.warn('Finition V26 partielle',error);}return result;};
const v25InitializeWorkspaceV26Base=initializeWorkspace;
initializeWorkspace=async function(){const result=await v25InitializeWorkspaceV26Base();try{v26ApplyWorkspace();}catch(error){console.warn('Initialisation V26 partielle',error);}return result;};
setTimeout(()=>{try{v26ApplyWorkspace();}catch(error){console.warn('Initialisation visuelle V26 partielle',error);}},1900);


/* ═════════════════════════════════ Jacopo OS Portal 27.0 ═════════════════════════════════
   MAX.SI.ENS, MIN.SI.ENS, NBVAL et NB.VIDE ; guide, export XLSX et cache V27.
*/
function v27ApplyWorkspace(){
 const root=document.documentElement;
 root.dataset.jacopoVersion=JACOPO_V27_VERSION;
 root.classList.add('v27-workspace');
 for(const entry of V17_APPLICATIONS){
  V7_APP_VERSIONS[entry.id]=JACOPO_V27_VERSION;
  const info=V6_APP_INFO[entry.id],catalog=V6_CATALOG.find(item=>item.id===entry.id);
  if(info)info.version=JACOPO_V27_VERSION;
  if(catalog)catalog.version=JACOPO_V27_VERSION;
 }
 const packInfo=V6_CATALOG.find(item=>item.id==='jacopo-pack');
 if(packInfo){packInfo.version=JACOPO_V27_VERSION;packInfo.description='Pack Jacopo OS V27 : applications de productivité et de création installables par utilisateur.';}
 V7_APP_VERSIONS['jacopo-pack']=JACOPO_V27_VERSION;
 const sheetInfo=V6_APP_INFO['jacopo-sheet'],sheetCatalog=V6_CATALOG.find(item=>item.id==='jacopo-sheet');
 const sheetDescription='Tableur multi-feuilles avec agrégats conditionnels, comptage, critères simples et multiples, statistiques, régression et exports XLSX/CSV.';
 if(sheetInfo)sheetInfo.description=sheetDescription;
 if(sheetCatalog)sheetCatalog.description=sheetDescription;
 const dock=$('dock');
 if(dock){dock.style.setProperty('top','auto','important');dock.style.setProperty('bottom','13px','important');dock.dataset.position='bottom';}
}
const v26ApplyWorkspaceV27Base=v26ApplyWorkspace;
v26ApplyWorkspace=function(){const result=v26ApplyWorkspaceV27Base();try{v27ApplyWorkspace();}catch(error){console.warn('Finition V27 partielle',error);}return result;};
const v26InitializeWorkspaceV27Base=initializeWorkspace;
initializeWorkspace=async function(){const result=await v26InitializeWorkspaceV27Base();try{v27ApplyWorkspace();}catch(error){console.warn('Initialisation V27 partielle',error);}return result;};
setTimeout(()=>{try{v27ApplyWorkspace();}catch(error){console.warn('Initialisation visuelle V27 partielle',error);}},2100);

/* ═════════════════════════════════ Jacopo OS Portal 28.0 ═════════════════════════════════
   RECHERCHEX / XLOOKUP : recherche exacte, approximative, joker et recherche inversée.
*/
function v28ApplyWorkspace(){
 const root=document.documentElement;
 root.dataset.jacopoVersion=JACOPO_V28_VERSION;
 root.classList.add('v28-workspace');
 for(const entry of V17_APPLICATIONS){
  V7_APP_VERSIONS[entry.id]=JACOPO_V28_VERSION;
  const info=V6_APP_INFO[entry.id],catalog=V6_CATALOG.find(item=>item.id===entry.id);
  if(info)info.version=JACOPO_V28_VERSION;
  if(catalog)catalog.version=JACOPO_V28_VERSION;
 }
 const packInfo=V6_CATALOG.find(item=>item.id==='jacopo-pack');
 if(packInfo){packInfo.version=JACOPO_V28_VERSION;packInfo.description='Pack Jacopo OS V28 : applications de productivité et de création installables par utilisateur.';}
 V7_APP_VERSIONS['jacopo-pack']=JACOPO_V28_VERSION;
 const sheetDescription='Tableur multi-feuilles avec RECHERCHEX, agrégats conditionnels, critères multiples, calcul matriciel et exports XLSX/CSV.';
 const sheetInfo=V6_APP_INFO['jacopo-sheet'],sheetCatalog=V6_CATALOG.find(item=>item.id==='jacopo-sheet');
 if(sheetInfo)sheetInfo.description=sheetDescription;
 if(sheetCatalog)sheetCatalog.description=sheetDescription;
 const dock=$('dock');
 if(dock){dock.style.setProperty('top','auto','important');dock.style.setProperty('bottom','13px','important');dock.dataset.position='bottom';}
}
const v27ApplyWorkspaceV28Base=v27ApplyWorkspace;
v27ApplyWorkspace=function(){const result=v27ApplyWorkspaceV28Base();try{v28ApplyWorkspace();}catch(error){console.warn('Finition V28 partielle',error);}return result;};
const v27InitializeWorkspaceV28Base=initializeWorkspace;
initializeWorkspace=async function(){const result=await v27InitializeWorkspaceV28Base();try{v28ApplyWorkspace();}catch(error){console.warn('Initialisation V28 partielle',error);}return result;};
setTimeout(()=>{try{v28ApplyWorkspace();}catch(error){console.warn('Initialisation visuelle V28 partielle',error);}},2300);

/* ═════════════════════════════════ Jacopo OS Portal 29.0 ═════════════════════════════════
   Fonctions de texte modernes : TEXTEAVANT, TEXTEAPRES, JOINDRE.TEXTE et CONCAT.
*/
function v29ApplyWorkspace(){
 const root=document.documentElement;
 root.dataset.jacopoVersion=JACOPO_V29_VERSION;
 root.classList.add('v29-workspace');
 for(const entry of V17_APPLICATIONS){
  V7_APP_VERSIONS[entry.id]=JACOPO_V29_VERSION;
  const info=V6_APP_INFO[entry.id],catalog=V6_CATALOG.find(item=>item.id===entry.id);
  if(info)info.version=JACOPO_V29_VERSION;
  if(catalog)catalog.version=JACOPO_V29_VERSION;
 }
 const packInfo=V6_CATALOG.find(item=>item.id==='jacopo-pack');
 if(packInfo){packInfo.version=JACOPO_V29_VERSION;packInfo.description='Pack Jacopo OS V29 : applications de productivité et de création installables par utilisateur.';}
 V7_APP_VERSIONS['jacopo-pack']=JACOPO_V29_VERSION;
 const sheetDescription='Tableur multi-feuilles avec fonctions texte modernes, recherche avancée, agrégats, statistiques, critères et exports XLSX/CSV.';
 const sheetInfo=V6_APP_INFO['jacopo-sheet'],sheetCatalog=V6_CATALOG.find(item=>item.id==='jacopo-sheet');
 if(sheetInfo)sheetInfo.description=sheetDescription;
 if(sheetCatalog)sheetCatalog.description=sheetDescription;
 const dock=$('dock');
 if(dock){dock.style.setProperty('top','auto','important');dock.style.setProperty('bottom','13px','important');dock.dataset.position='bottom';}
}
const v28ApplyWorkspaceV29Base=v28ApplyWorkspace;
v28ApplyWorkspace=function(){const result=v28ApplyWorkspaceV29Base();try{v29ApplyWorkspace();}catch(error){console.warn('Finition V29 partielle',error);}return result;};
const initializeWorkspaceV29Base=initializeWorkspace;
initializeWorkspace=async function(){const result=await initializeWorkspaceV29Base();try{v29ApplyWorkspace();}catch(error){console.warn('Initialisation V29 partielle',error);}return result;};
setTimeout(()=>{try{v29ApplyWorkspace();}catch(error){console.warn('Initialisation visuelle V29 partielle',error);}},2600);

/* ═════════════════════════════════ Jacopo OS Portal 30.0 ═════════════════════════════════
   Fonctions de dates et jours ouvrés : FIN.MOIS, MOIS.DECALER, NB.JOURS.OUVRES et JOUR.OUVRE.
*/
function v30ApplyWorkspace(){
 const root=document.documentElement;
 root.dataset.jacopoVersion=JACOPO_V30_VERSION;
 root.classList.add('v30-workspace');
 for(const entry of V17_APPLICATIONS){
  V7_APP_VERSIONS[entry.id]=JACOPO_V30_VERSION;
  const info=V6_APP_INFO[entry.id],catalog=V6_CATALOG.find(item=>item.id===entry.id);
  if(info)info.version=JACOPO_V30_VERSION;
  if(catalog)catalog.version=JACOPO_V30_VERSION;
 }
 const packInfo=V6_CATALOG.find(item=>item.id==='jacopo-pack');
 if(packInfo){packInfo.version=JACOPO_V30_VERSION;packInfo.description='Pack Jacopo OS V30 : applications de productivité et de création installables par utilisateur.';}
 V7_APP_VERSIONS['jacopo-pack']=JACOPO_V30_VERSION;
 const sheetDescription='Tableur multi-feuilles avec fonctions de dates, jours ouvrés, texte moderne, recherche avancée, agrégats, statistiques et exports XLSX/CSV.';
 const sheetInfo=V6_APP_INFO['jacopo-sheet'],sheetCatalog=V6_CATALOG.find(item=>item.id==='jacopo-sheet');
 if(sheetInfo)sheetInfo.description=sheetDescription;
 if(sheetCatalog)sheetCatalog.description=sheetDescription;
 const dock=$('dock');
 if(dock){dock.style.setProperty('top','auto','important');dock.style.setProperty('bottom','13px','important');dock.dataset.position='bottom';}
}
const v29ApplyWorkspaceV30Base=v29ApplyWorkspace;
v29ApplyWorkspace=function(){const result=v29ApplyWorkspaceV30Base();try{v30ApplyWorkspace();}catch(error){console.warn('Finition V30 partielle',error);}return result;};
const initializeWorkspaceV30Base=initializeWorkspace;
initializeWorkspace=async function(){const result=await initializeWorkspaceV30Base();try{v30ApplyWorkspace();}catch(error){console.warn('Initialisation V30 partielle',error);}return result;};
setTimeout(()=>{try{v30ApplyWorkspace();}catch(error){console.warn('Initialisation visuelle V30 partielle',error);}},2800);


/* ═════════════════════════════════ Jacopo OS Portal 31.0 ═════════════════════════════════
   Fonctions de contrôle logique et de type : ESTNUM, ESTTEXTE, ESTVIDE, ESTERREUR,
   ESTNA, ESTLOGIQUE, ESTPAIR et ESTIMPAIR.
*/
function v31ApplyWorkspace(){
 const root=document.documentElement;
 root.dataset.jacopoVersion=JACOPO_V31_VERSION;
 root.classList.add('v31-workspace');
 for(const entry of V17_APPLICATIONS){
  V7_APP_VERSIONS[entry.id]=JACOPO_V31_VERSION;
  const info=V6_APP_INFO[entry.id],catalog=V6_CATALOG.find(item=>item.id===entry.id);
  if(info)info.version=JACOPO_V31_VERSION;
  if(catalog)catalog.version=JACOPO_V31_VERSION;
 }
 const packInfo=V6_CATALOG.find(item=>item.id==='jacopo-pack');
 if(packInfo){packInfo.version=JACOPO_V31_VERSION;packInfo.description='Pack Jacopo OS V31 : applications de productivité et de création installables par utilisateur.';}
 V7_APP_VERSIONS['jacopo-pack']=JACOPO_V31_VERSION;
 const sheetDescription='Tableur multi-feuilles avec fonctions logiques, contrôle de type et d’erreur, dates, critères, recherche moderne, statistiques et exports XLSX/CSV.';
 const sheetInfo=V6_APP_INFO['jacopo-sheet'],sheetCatalog=V6_CATALOG.find(item=>item.id==='jacopo-sheet');
 if(sheetInfo)sheetInfo.description=sheetDescription;
 if(sheetCatalog)sheetCatalog.description=sheetDescription;
 const dock=$('dock');
 if(dock){dock.style.setProperty('top','auto','important');dock.style.setProperty('bottom','13px','important');dock.dataset.position='bottom';}
}
const v29ApplyWorkspaceV31Base=v29ApplyWorkspace;
v29ApplyWorkspace=function(){const result=v29ApplyWorkspaceV31Base();try{v31ApplyWorkspace();}catch(error){console.warn('Finition V31 partielle',error);}return result;};
const initializeWorkspaceV31Base=initializeWorkspace;
initializeWorkspace=async function(){const result=await initializeWorkspaceV31Base();try{v31ApplyWorkspace();}catch(error){console.warn('Initialisation V31 partielle',error);}return result;};
setTimeout(()=>{try{v31ApplyWorkspace();}catch(error){console.warn('Initialisation visuelle V31 partielle',error);}},3000);

/* ═════════════════════════════════ Jacopo OS Portal 32.0 ═════════════════════════════════
   Logique avancée du Tableur : branches paresseuses, SI.CONDITIONS, SI.MULTIPLE,
   CHOISIR, SI.NON.DISP et OU.EXCLUSIF.
*/
function v32ApplyWorkspace(){
 try{v31ApplyWorkspace();}catch(error){console.warn('Compatibilité V31 partielle',error);}
 const root=document.documentElement;
 root.dataset.jacopoVersion=JACOPO_V32_VERSION;
 root.classList.add('v32-workspace');
 for(const entry of V17_APPLICATIONS){
  V7_APP_VERSIONS[entry.id]=JACOPO_V32_VERSION;
  const info=V6_APP_INFO[entry.id],catalog=V6_CATALOG.find(item=>item.id===entry.id);
  if(info)info.version=JACOPO_V32_VERSION;
  if(catalog)catalog.version=JACOPO_V32_VERSION;
 }
 const packInfo=V6_CATALOG.find(item=>item.id==='jacopo-pack');
 if(packInfo){packInfo.version=JACOPO_V32_VERSION;packInfo.description='Pack Jacopo OS V32 : applications de productivité et de création installables par utilisateur.';}
 V7_APP_VERSIONS['jacopo-pack']=JACOPO_V32_VERSION;
 const sheetDescription='Tableur multi-feuilles avec SI à évaluation paresseuse, SI.CONDITIONS, SI.MULTIPLE, CHOISIR, SI.NON.DISP et OU.EXCLUSIF, formules historiques et exports XLSX/CSV.';
 const sheetInfo=V6_APP_INFO['jacopo-sheet'],sheetCatalog=V6_CATALOG.find(item=>item.id==='jacopo-sheet');
 if(sheetInfo)sheetInfo.description=sheetDescription;
 if(sheetCatalog)sheetCatalog.description=sheetDescription;
 const dock=$('dock');
 if(dock){dock.style.setProperty('top','auto','important');dock.style.setProperty('bottom','13px','important');dock.dataset.position='bottom';}
}
const initializeWorkspaceV32Base=initializeWorkspace;
initializeWorkspace=async function(){const result=await initializeWorkspaceV32Base();try{v32ApplyWorkspace();}catch(error){console.warn('Initialisation V32 partielle',error);}return result;};
setTimeout(()=>{try{v32ApplyWorkspace();}catch(error){console.warn('Initialisation visuelle V32 partielle',error);}},3400);



/* ═════════════════════════════════ Jacopo OS Portal 33.0 ═════════════════════════════════
   Dates/heures du Tableur, statistiques éditoriales et raccourcis Présentation.
*/
function v33UpdateDocumentStats(target){
 const editor=target.querySelector('[data-editor]');
 const meta=target.querySelector('.v6-doc-meta');
 if(!editor||!meta)return;
 let output=meta.querySelector('[data-v33-doc-stats]');
 if(!output){
  output=document.createElement('output');
  output.className='v33-document-stats';
  output.dataset.v33DocStats='1';
  output.setAttribute('aria-live','polite');
  output.setAttribute('aria-label','Statistiques du document');
  meta.append(output);
 }
 const refresh=()=>{
  const text=String(editor.innerText||'').trim();
  const words=text?(typeof Intl.Segmenter==='function'?[...new Intl.Segmenter('fr',{granularity:'word'}).segment(text)].filter(part=>part.isWordLike).length:text.split(/\s+/u).filter(Boolean).length):0;
  const characters=String(editor.innerText||'').length;
  const minutes=words?Math.max(1,Math.ceil(words/200)):0;
  output.textContent=`${words.toLocaleString('fr-FR')} mots · ${characters.toLocaleString('fr-FR')} caractères · lecture ${minutes?`~ ${minutes} min`:'—'}`;
 };
 if(!editor.dataset.v33StatsBound){editor.dataset.v33StatsBound='1';editor.addEventListener('input',refresh);}
 refresh();
}
function v33EnhanceSlides(target){
 if(!target)return;
 const toolbar=target.querySelector('.v6-doc-toolbar');
 if(!toolbar||!target.querySelector('[data-v10-slide-duplicate]'))return;
 target.querySelector('[data-v10-slide-canvas]')?.setAttribute('tabindex','0');
 if(!toolbar.querySelector('.v33-shortcut-hint')){
  const hint=document.createElement('span');
  hint.className='v33-shortcut-hint';
  hint.textContent='⌘⇧D Dupliquer · ⌘↵ Ajouter';
  hint.title='Raccourcis : Ctrl/⌘ + Maj + D pour dupliquer ; Ctrl/⌘ + Entrée pour ajouter une diapositive.';
  hint.setAttribute('aria-label',hint.title);
  toolbar.append(hint);
 }
 if(target.dataset.v33ShortcutsBound)return;
 target.dataset.v33ShortcutsBound='1';
 target.addEventListener('keydown',event=>{
  if(!(event.metaKey||event.ctrlKey)||event.altKey||event.repeat)return;
  if(event.target?.matches?.('input,textarea,select,[contenteditable="true"]'))return;
  const key=String(event.key||'').toLowerCase();
  if(key==='d'&&event.shiftKey){
   const button=target.querySelector('[data-v10-slide-duplicate]');
   if(button){event.preventDefault();button.click();}
  }else if(key==='enter'&&!event.shiftKey){
   const button=target.querySelector('[data-v10-slide-add]');
   if(button){event.preventDefault();button.click();}
  }
 });
}
function v33EnhanceOpenApp(app){
 const target=$(`content-${app}`);
 if(!target)return;
 if(app==='jacopo-text')v33UpdateDocumentStats(target);
 if(app==='jacopo-slides')v33EnhanceSlides(target);
}
function v33ApplyWorkspace(){
 try{v32ApplyWorkspace();}catch(error){console.warn('Compatibilité V32 partielle',error);}
 const root=document.documentElement;
 root.dataset.jacopoVersion=JACOPO_V33_VERSION;
 root.classList.add('v33-workspace');
 for(const entry of V17_APPLICATIONS){
  V7_APP_VERSIONS[entry.id]=JACOPO_V33_VERSION;
  const info=V6_APP_INFO[entry.id],catalog=V6_CATALOG.find(item=>item.id===entry.id);
  if(info)info.version=JACOPO_V33_VERSION;
  if(catalog)catalog.version=JACOPO_V33_VERSION;
 }
 const packInfo=V6_CATALOG.find(item=>item.id==='jacopo-pack');
 if(packInfo){packInfo.version=JACOPO_V33_VERSION;packInfo.description='Pack Jacopo OS V33 : applications de productivité et de création installables par utilisateur.';}
 V7_APP_VERSIONS['jacopo-pack']=JACOPO_V33_VERSION;
 const sheetDescription='Tableur multi-feuilles avec formules logiques à évaluation paresseuse, fonctions de date et heure, statistiques, recherches, critères, exports XLSX/CSV et projets Jacopo.';
 const sheetInfo=V6_APP_INFO['jacopo-sheet'],sheetCatalog=V6_CATALOG.find(item=>item.id==='jacopo-sheet');
 if(sheetInfo)sheetInfo.description=sheetDescription;
 if(sheetCatalog)sheetCatalog.description=sheetDescription;
 const dock=$('dock');
 if(dock){dock.style.setProperty('top','auto','important');dock.style.setProperty('bottom','13px','important');dock.dataset.position='bottom';}
}
const initializeWorkspaceV33Base=initializeWorkspace;
initializeWorkspace=async function(){const result=await initializeWorkspaceV33Base();try{v33ApplyWorkspace();}catch(error){console.warn('Initialisation V33 partielle',error);}return result;};
const v33RenderAppBase=renderApp;
renderApp=function(app,extra={}){
 const result=v33RenderAppBase(app,extra);
 const enhance=()=>{try{v33ApplyWorkspace();v33EnhanceOpenApp(app);}catch(error){console.warn('Finition V33 partielle',error);}};
 if(result&&typeof result.then==='function')return result.then(value=>{requestAnimationFrame(enhance);setTimeout(enhance,160);return value;});
 requestAnimationFrame(enhance);setTimeout(enhance,160);return result;
};
const v33ApplyPrefsBase=applyPrefs;
applyPrefs=function(){const result=v33ApplyPrefsBase();try{v33ApplyWorkspace();}catch(error){console.warn('Apparence V33 partielle',error);}return result;};
setTimeout(()=>{try{v33ApplyWorkspace();if(typeof v34ApplyWorkspace==='function')v34ApplyWorkspace();}catch(error){console.warn('Initialisation visuelle V33/V34 partielle',error);}},3600);


/* ═════════════════════════════════ Jacopo OS Portal 34.0 ═════════════════════════════════
   Fonctions texte du Tableur, mesures éditoriales et raccourcis des outils.
*/
function v34UpdateDocumentStructure(target){
 const editor=target.querySelector('[data-editor]');
 const meta=target.querySelector('.v6-doc-meta');
 if(!editor||!meta)return;
 let output=meta.querySelector('[data-v34-doc-structure]');
 if(!output){
  output=document.createElement('output');
  output.className='v34-document-structure';
  output.dataset.v34DocStructure='1';
  output.setAttribute('aria-live','polite');
  output.setAttribute('aria-label','Structure du document');
  meta.append(output);
 }
 const refresh=()=>{
  const text=String(editor.innerText||'').trim();
  const lines=String(editor.innerText||'').split(String.fromCharCode(10)).map(line=>line.trim()).filter(Boolean);
  const paragraphs=editor.querySelectorAll('p').length||lines.length;
  const headings=editor.querySelectorAll('h1,h2,h3,h4,h5,h6').length;
  const sentences=(text.match(/[.!?…]+(?=\s|$)/gu)||[]).length;
  output.textContent=`${paragraphs.toLocaleString('fr-FR')} paragraphes · ${sentences.toLocaleString('fr-FR')} fins de phrase · ${headings.toLocaleString('fr-FR')} titres`;
 };
 if(!editor.dataset.v34StructureBound){editor.dataset.v34StructureBound='1';editor.addEventListener('input',refresh);}
 refresh();
}
function v34EnhanceSlides(target){
 if(!target||target.dataset.v34SlideShortcutsBound)return;
 const toolbar=target.querySelector('.v6-doc-toolbar');
 if(!toolbar||!target.querySelector('[data-v10-slide-up]'))return;
 target.dataset.v34SlideShortcutsBound='1';
 const hint=document.createElement('span');
 hint.className='v34-shortcut-hint';
 hint.textContent='⌥⌘↑/↓ Réordonner · ⌥⌘N Ajouter';
 hint.title='Raccourcis : Ctrl/⌘ + Alt + ↑/↓ pour déplacer une diapositive ; Ctrl/⌘ + Alt + N pour en ajouter une.';
 hint.setAttribute('aria-label',hint.title);
 toolbar.append(hint);
 target.addEventListener('keydown',event=>{
  const editable=event.target?.matches?.('input,textarea,select,[contenteditable="true"]');
  if(editable||event.isComposing||event.repeat)return;
  const mod=event.ctrlKey||event.metaKey;
  if(!mod||!event.altKey||event.shiftKey)return;
  let selector='';
  if(event.key==='ArrowUp')selector='[data-v10-slide-up]';
  else if(event.key==='ArrowDown')selector='[data-v10-slide-down]';
  else if(event.key.toLowerCase()==='n')selector='[data-v10-slide-add]';
  if(!selector)return;
  const button=target.querySelector(selector);
  if(button&&!button.disabled){event.preventDefault();button.click();}
 });
}
function v34EnhancePdf(target){
 if(!target||target.dataset.v34PdfShortcutsBound)return;
 if(!target.querySelector('[data-pdf-canvas]'))return;
 const viewer=target.querySelector('.v6-pdf-view');if(viewer){viewer.tabIndex=0;viewer.setAttribute('aria-label','Lecteur PDF. Raccourcis : Page précédente/suivante, zoom plus/moins et recherche.');}
 target.dataset.v34PdfShortcutsBound='1';
 target.addEventListener('keydown',event=>{
  const editable=event.target?.matches?.('input,textarea,select,[contenteditable="true"]');
  if(editable||event.isComposing)return;
  const mod=event.ctrlKey||event.metaKey;
  if(mod&&event.key.toLowerCase()==='f'){
   const search=target.querySelector('[data-pdf-search]');
   if(search){event.preventDefault();search.click();}
   return;
  }
  const selector=event.key==='PageUp'||event.key==='ArrowLeft'?'[data-page="-1"]':event.key==='PageDown'||event.key==='ArrowRight'?'[data-page="1"]':
   (event.key==='+'||event.key==='='||event.code==='NumpadAdd')?'[data-zoom="1"]':
   (event.key==='-'||event.code==='NumpadSubtract')?'[data-zoom="-1"]':'';
  if(selector){const button=target.querySelector(selector);if(button){event.preventDefault();button.click();}}
 });
}
function v34EnhanceFinder(target){
 if(!target||target.dataset.v34FinderShortcutsBound)return;
 if(!target.querySelector('.finder-layout'))return;
 const main=target.querySelector('.finder-main');if(main){main.tabIndex=0;main.setAttribute('aria-label','Explorateur de fichiers. Raccourcis : nouveau dossier et dossier parent.');}
 target.dataset.v34FinderShortcutsBound='1';
 target.addEventListener('keydown',event=>{
  const editable=event.target?.matches?.('input,textarea,select,[contenteditable="true"]');
  if(editable||event.isComposing)return;
  const mod=event.ctrlKey||event.metaKey;
  if(mod&&event.shiftKey&&!event.altKey&&event.key.toLowerCase()==='n'){
   const button=target.querySelector('[data-action="new-folder"]');
   if(button){event.preventDefault();button.click();}
   return;
  }
  if(event.altKey&&event.key==='ArrowUp'){
   const button=target.querySelector('[data-action="up"]');
   if(button){event.preventDefault();button.click();}
  }
 });
}
function v34EnhanceNotes(target){
 if(!target||target.dataset.v34NoteShortcutBound)return;
 const exportButton=target.querySelector('[data-v13-note-markdown]');
 if(!exportButton)return;
 target.dataset.v34NoteShortcutBound='1';
 target.addEventListener('keydown',event=>{
  if(event.defaultPrevented||event.isComposing)return;
  if((event.ctrlKey||event.metaKey)&&event.shiftKey&&!event.altKey&&event.key.toLowerCase()==='e'){
   event.preventDefault();exportButton.click();
  }
 });
}
function v34EnhanceOpenApp(app){
 const target=$(`content-${app}`);
 if(!target)return;
 if(app==='jacopo-text')v34UpdateDocumentStructure(target);
 if(app==='jacopo-slides')v34EnhanceSlides(target);
 if(app==='jacopo-pdf')v34EnhancePdf(target);
 if(app==='explorer')v34EnhanceFinder(target);
 if(app==='notes')v34EnhanceNotes(target);
}
function v34ApplyWorkspace(){
 try{v33ApplyWorkspace();}catch(error){console.warn('Compatibilité V33 partielle',error);}
 const root=document.documentElement;
 root.dataset.jacopoVersion=JACOPO_V34_VERSION;
 root.classList.add('v34-workspace');
 for(const entry of V17_APPLICATIONS){
  V7_APP_VERSIONS[entry.id]=JACOPO_V34_VERSION;
  const info=V6_APP_INFO[entry.id],catalog=V6_CATALOG.find(item=>item.id===entry.id);
  if(info)info.version=JACOPO_V34_VERSION;
  if(catalog)catalog.version=JACOPO_V34_VERSION;
 }
 const packInfo=V6_CATALOG.find(item=>item.id==='jacopo-pack');
 if(packInfo){packInfo.version=JACOPO_V34_VERSION;packInfo.description='Pack Jacopo OS V34 : suite personnelle de productivité et de création, avec fonctions texte avancées dans le Tableur.';}
 V7_APP_VERSIONS['jacopo-pack']=JACOPO_V34_VERSION;
 const sheetDescription='Tableur multi-feuilles avec formules logiques, dates et heures, traitement de texte, statistiques, recherches, critères, exports XLSX/CSV et projets Jacopo.';
 const sheetInfo=V6_APP_INFO['jacopo-sheet'],sheetCatalog=V6_CATALOG.find(item=>item.id==='jacopo-sheet');
 if(sheetInfo)sheetInfo.description=sheetDescription;
 if(sheetCatalog)sheetCatalog.description=sheetDescription;
 const textInfo=V6_APP_INFO['jacopo-text'],textCatalog=V6_CATALOG.find(item=>item.id==='jacopo-text');
 if(textInfo)textInfo.description='Rédaction avec exports DOCX, HTML, TXT, Markdown et PDF par impression ; statistiques de lecture et structure en direct.';
 if(textCatalog)textCatalog.description=textInfo?.description||textCatalog.description;
 const dock=$('dock');
 if(dock){dock.style.setProperty('top','auto','important');dock.style.setProperty('bottom','13px','important');dock.dataset.position='bottom';}
}
const initializeWorkspaceV34Base=initializeWorkspace;
initializeWorkspace=async function(){
 const result=await initializeWorkspaceV34Base();
 try{v34ApplyWorkspace();}catch(error){console.warn('Initialisation V34 partielle',error);}
 return result;
};
const renderAppV34Base=renderApp;
renderApp=function(app,extra={}){
 const result=renderAppV34Base(app,extra);
 const enhance=()=>{try{v34ApplyWorkspace();v34EnhanceOpenApp(app);}catch(error){console.warn('Finition V34 partielle',error);}};
 if(result&&typeof result.then==='function')return result.then(value=>{requestAnimationFrame(enhance);setTimeout(enhance,180);return value;});
 requestAnimationFrame(enhance);setTimeout(enhance,180);return result;
};
const applyPrefsV34Base=applyPrefs;
applyPrefs=function(){const result=applyPrefsV34Base();try{v34ApplyWorkspace();}catch(error){console.warn('Apparence V34 partielle',error);}return result;};
const v6EvalFormulaV34Base=v6EvalFormula;
v6EvalFormula=function(input,grid,depth=0){
 const source=String(input??'').trim();
 if(source.startsWith('=')){
  try{return evaluateJacopoFormulaV34(source,grid);}catch(error){console.warn('Évaluation V34 indisponible, repli historique',error);}
 }
 return v6EvalFormulaV34Base(input,grid,depth);
};
setTimeout(()=>{try{v34ApplyWorkspace();}catch(error){console.warn('Initialisation visuelle V34 partielle',error);}},900);


/* ═════════════════════════════════ Jacopo OS Portal 35.0 ═════════════════════════════════
   Outils de plage du Tableur : remplissage relatif, copie et export TSV.
*/
function v35ClipboardText(text){
 return new Promise(resolve=>{
  const value=String(text??'');
  if(navigator.clipboard?.writeText&&window.isSecureContext){navigator.clipboard.writeText(value).then(()=>resolve(true)).catch(()=>resolve(v35ClipboardFallback(value)));return;}
  resolve(v35ClipboardFallback(value));
 });
}
function v35ClipboardFallback(value){
 const field=document.createElement('textarea');field.value=value;field.setAttribute('readonly','');field.setAttribute('aria-hidden','true');field.style.position='fixed';field.style.insetInlineStart='-9999px';field.style.opacity='0';document.body.append(field);field.select();let copied=false;try{copied=document.execCommand('copy');}catch{}field.remove();return copied;
}
function v35DownloadTsv(text,filename){
 const blob=new Blob(['\uFEFF',text],{type:'text/tab-separated-values;charset=utf-8'}),url=URL.createObjectURL(blob),link=document.createElement('a');
 link.href=url;link.download=filename;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function v35ActiveSheetData(api){
 try{const project=api?.getProject?.(),index=Number(project?.activeSheet),sheet=project?.sheets?.[index];return sheet&&Array.isArray(sheet.data)?sheet.data:null;}catch{return null;}
}
function v35OpenRangeDialog(target){
 const api=target?.__v13WorkbookApi;
 if(!api)return notify('Tableur','Les outils de classeur ne sont pas encore prêts. Réessayez dans un instant.','error');
 document.querySelector('.v35-range-backdrop')?.remove();
 const returnFocus=document.activeElement;
 const selected=api.getActiveSelection?.()||{r:0,c:0},startAddress=formatCellAddressV35(selected.r,selected.c);
 if(!startAddress)return notify('Tableur','Impossible de lire la cellule active.','error');
 const endDefault=formatCellAddressV35(Math.min(9999,selected.r+9),selected.c)||startAddress;
 const backdrop=document.createElement('div');backdrop.className='v35-range-backdrop';backdrop.dataset.v35RangeDialog='1';
 const dialog=document.createElement('section');dialog.className='v35-range-dialog';dialog.setAttribute('role','dialog');dialog.setAttribute('aria-modal','true');dialog.setAttribute('aria-labelledby','v35-range-title');
 const header=document.createElement('header'),title=document.createElement('h2');title.id='v35-range-title';title.textContent='Outils de plage';
 const close=document.createElement('button');close.type='button';close.className='v35-range-close';close.textContent='×';close.setAttribute('aria-label','Fermer');header.append(title,close);
 const intro=document.createElement('p');intro.textContent='La cellule active sert de source. Choisissez une cellule finale pour recopier sa valeur ou sa formule, ou exporter une plage rectangulaire.';
 const source=document.createElement('p');source.className='v35-range-preview';source.textContent=`Cellule source : ${startAddress}`;
 const label=document.createElement('label');label.textContent='Cellule finale';const end=document.createElement('input');end.type='text';end.autocapitalize='characters';end.spellcheck=false;end.value=endDefault;end.setAttribute('aria-label','Cellule finale');end.placeholder='Ex. A10 ou C8';label.append(end);
 const preview=document.createElement('div');preview.className='v35-range-preview';preview.setAttribute('aria-live','polite');
 const actions=document.createElement('div');actions.className='v35-range-actions';
 const makeButton=(text,primary,action)=>{const button=document.createElement('button');button.type='button';button.textContent=text;if(primary)button.classList.add('primary');button.addEventListener('click',action);actions.append(button);return button;};
 const currentRange=()=>normalizeRangeV35(startAddress,end.value.trim());
 const updatePreview=()=>{
  const parsed=parseCellAddressV35(end.value.trim());
  if(!parsed){preview.textContent='Saisissez une adresse valide (A1 à GR10000).';return;}
  const range=currentRange();
  if(range.error){preview.textContent=range.error;return;}
  preview.textContent=`Plage ${startAddress}:${formatCellAddressV35(parsed.row,parsed.column)} · ${range.cells.toLocaleString('fr-FR')} cellules`;
 };
 const closeDialog=()=>{backdrop.remove();if(returnFocus?.isConnected)returnFocus.focus();};
 close.addEventListener('click',closeDialog);backdrop.addEventListener('pointerdown',event=>{if(event.target===backdrop)closeDialog();});
 dialog.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();closeDialog();return;}if(event.key==='Tab'){const controls=[close,end,...actions.querySelectorAll('button')].filter(el=>el.isConnected&&!el.disabled);if(event.shiftKey&&document.activeElement===controls[0]){event.preventDefault();controls.at(-1)?.focus();}else if(!event.shiftKey&&document.activeElement===controls.at(-1)){event.preventDefault();controls[0]?.focus();}}});
 makeButton('Remplir vers le bas',false,()=>{
  const endpoint=parseCellAddressV35(end.value.trim());
  if(!endpoint||endpoint.column!==selected.c||endpoint.row<=selected.r)return notify('Remplissage','Pour remplir vers le bas, la cellule finale doit être plus basse dans la même colonne.','error');
  try{const result=api.fillRange(end.value.trim(),'down');if(!result)return notify('Remplissage','La plage ne peut pas être remplie dans cette direction.','error');closeDialog();notify('Tableur',`${result.toLocaleString('fr-FR')} cellules remplies vers le bas.`,'success');}
  catch(error){notify('Remplissage',error?.message||'Le remplissage a échoué.','error');}
 });
 makeButton('Remplir vers la droite',false,()=>{
  const endpoint=parseCellAddressV35(end.value.trim());
  if(!endpoint||endpoint.row!==selected.r||endpoint.column<=selected.c)return notify('Remplissage','Pour remplir vers la droite, la cellule finale doit être plus à droite sur la même ligne.','error');
  try{const result=api.fillRange(end.value.trim(),'right');if(!result)return notify('Remplissage','La plage ne peut pas être remplie dans cette direction.','error');closeDialog();notify('Tableur',`${result.toLocaleString('fr-FR')} cellules remplies vers la droite.`,'success');}
  catch(error){notify('Remplissage',error?.message||'Le remplissage a échoué.','error');}
 });
 makeButton('Copier la plage',true,async()=>{
  const range=currentRange();if(range.error)return notify('Copie',range.error,'error');
  const grid=v35ActiveSheetData(api),result=extractRangeMatrixV35(grid,startAddress,end.value.trim());if(result.error)return notify('Copie',result.error,'error');
  const copied=await v35ClipboardText(serializeTsvV35(result.matrix));
  if(copied){closeDialog();notify('Tableur',`${result.cells.toLocaleString('fr-FR')} cellules copiées au format TSV.`,'success');}
  else notify('Presse-papiers','Le navigateur a refusé la copie. Autorisez le presse-papiers ou exportez la plage en TSV.','error');
 });
 makeButton('Exporter la plage TSV',false,()=>{
  const range=currentRange();if(range.error)return notify('Export TSV',range.error,'error');
  const grid=v35ActiveSheetData(api),result=extractRangeMatrixV35(grid,startAddress,end.value.trim());if(result.error)return notify('Export TSV',result.error,'error');
  v35DownloadTsv(serializeTsvV35(result.matrix),`jacopo-plage-${startAddress}-${end.value.trim().toUpperCase()}.tsv`);closeDialog();notify('Export TSV','La plage a été téléchargée.','success');
 });
 dialog.append(header,intro,source,label,preview,actions);backdrop.append(dialog);document.body.append(backdrop);
 end.addEventListener('input',updatePreview);end.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();closeDialog();}if(event.key==='Enter'){event.preventDefault();actions.querySelector('button.primary')?.click();}});
 updatePreview();end.focus();end.select();
}
function v35ExportActiveSheet(target){
 const api=target?.__v13WorkbookApi,grid=v35ActiveSheetData(api);if(!grid)return notify('Export TSV','Aucune feuille active disponible.','error');
 let lastRow=-1,lastColumn=-1;
 for(let row=0;row<grid.length;row++){
  const values=Array.isArray(grid[row])?grid[row]:[];
  for(let column=0;column<values.length;column++)if(values[column]!==''&&values[column]!==null&&values[column]!==undefined){lastRow=Math.max(lastRow,row);lastColumn=Math.max(lastColumn,column);}
 }
 if(lastRow<0||lastColumn<0)return notify('Export TSV','La feuille active est vide.','error');
 const start='A1',end=formatCellAddressV35(lastRow,lastColumn),range=extractRangeMatrixV35(grid,start,end);
 if(range.error)return notify('Export TSV',range.error,'error');
 v35DownloadTsv(serializeTsvV35(range.matrix),'jacopo-feuille-active.tsv');notify('Export TSV',`${range.cells.toLocaleString('fr-FR')} cellules exportées.`,'success');
}
function v35EnhanceSheet(target){
 if(!target||target.dataset.v35SheetEnhanced||!target.querySelector('[data-v10-grid]'))return;
 const api=target.__v13WorkbookApi;if(!api)return;
 const ribbon=target.querySelector('.v10-sheet-ribbon');if(!ribbon)return;
 target.dataset.v35SheetEnhanced='1';
 const tools=document.createElement('div');tools.className='v35-sheet-tools';tools.dataset.v35SheetTools='1';
 const rangeButton=document.createElement('button');rangeButton.type='button';rangeButton.textContent='Outils de plage…';rangeButton.title='Remplir une plage, copier ou exporter une plage TSV';rangeButton.addEventListener('click',()=>v35OpenRangeDialog(target));
 const exportButton=document.createElement('button');exportButton.type='button';exportButton.textContent='Exporter feuille TSV';exportButton.title='Télécharger les valeurs et formules de la feuille active au format TSV';exportButton.addEventListener('click',()=>v35ExportActiveSheet(target));
 const selection=document.createElement('span');selection.className='v35-sheet-selection';selection.textContent='Cellule active : A1';selection.dataset.v35Selection='1';
 tools.append(rangeButton,exportButton,selection);ribbon.after(tools);
 const updateSelection=()=>{
  const selected=api.getActiveSelection?.()||{r:0,c:0},address=formatCellAddressV35(selected.r,selected.c);
  if(address)selection.textContent=`Cellule active : ${address} · formules relatives prises en charge`;
 };
 target.addEventListener('focusin',event=>{if(event.target.matches('[data-v10-r][data-v10-c]'))updateSelection();});
 target.addEventListener('click',event=>{if(event.target.closest('[data-v10-sheet-tab]'))setTimeout(updateSelection,0);});
 updateSelection();
}
function v35ApplyWorkspace(){
 try{v34ApplyWorkspace();}catch(error){console.warn('Compatibilité V34 partielle',error);}
 const root=document.documentElement;root.dataset.jacopoVersion=JACOPO_V35_VERSION;root.classList.add('v35-workspace');
 for(const entry of V17_APPLICATIONS){V7_APP_VERSIONS[entry.id]=JACOPO_V35_VERSION;const info=V6_APP_INFO[entry.id],catalog=V6_CATALOG.find(item=>item.id===entry.id);if(info)info.version=JACOPO_V35_VERSION;if(catalog)catalog.version=JACOPO_V35_VERSION;}
 const packInfo=V6_CATALOG.find(item=>item.id==='jacopo-pack');if(packInfo){packInfo.version=JACOPO_V35_VERSION;packInfo.description='Pack Jacopo OS V35 : suite personnelle de productivité et de création, avec outils de remplissage et d’échange TSV dans le Tableur.';}
 V7_APP_VERSIONS['jacopo-pack']=JACOPO_V35_VERSION;
 const sheetDescription='Tableur multi-feuilles avec formules avancées, remplissage relatif des plages, copie TSV, export de feuille et exports XLSX/CSV.';
 const sheetInfo=V6_APP_INFO['jacopo-sheet'],sheetCatalog=V6_CATALOG.find(item=>item.id==='jacopo-sheet');if(sheetInfo)sheetInfo.description=sheetDescription;if(sheetCatalog)sheetCatalog.description=sheetDescription;
 const dock=$('dock');if(dock){dock.style.setProperty('top','auto','important');dock.style.setProperty('bottom','13px','important');dock.dataset.position='bottom';}
}
const initializeWorkspaceV35Base=initializeWorkspace;
initializeWorkspace=async function(){const result=await initializeWorkspaceV35Base();try{v35ApplyWorkspace();}catch(error){console.warn('Initialisation V35 partielle',error);}return result;};
const renderAppV35Base=renderApp;
renderApp=function(app,extra={}){
 const result=renderAppV35Base(app,extra);
 const enhance=()=>{try{v35ApplyWorkspace();if(app==='jacopo-sheet')v35EnhanceSheet($(`content-${app}`));}catch(error){console.warn('Finition V35 partielle',error);}};
 if(result&&typeof result.then==='function')return result.then(value=>{requestAnimationFrame(enhance);setTimeout(enhance,220);return value;});
 requestAnimationFrame(enhance);setTimeout(enhance,220);return result;
};
const applyPrefsV35Base=applyPrefs;
applyPrefs=function(){const result=applyPrefsV35Base();try{v35ApplyWorkspace();}catch(error){console.warn('Apparence V35 partielle',error);}return result;};
setTimeout(()=>{try{v35ApplyWorkspace();}catch(error){console.warn('Initialisation visuelle V35 partielle',error);}},1200);

/* ═════════════════════════════════ Jacopo OS Portal 36.0 ═════════════════════════════════
   Tri avancé stable : colonnes, types, ordre, en-tête et conservation des métadonnées de cellule.
*/
function v36CreateElement(tag,attributes={},text=''){
 const element=document.createElement(tag);
 Object.entries(attributes).forEach(([key,value])=>{if(key==='className')element.className=value;else if(key==='dataset')Object.assign(element.dataset,value);else if(key==='checked')element.checked=!!value;else if(key==='value')element.value=String(value);else element.setAttribute(key,String(value));});
 if(text)element.textContent=text;
 return element;
}
function v36OpenSortDialog(target){
 const api=target?.__v13WorkbookApi;
 if(!api?.sortRowsV36)return notify('Tri avancé','Le moteur de tri n’est pas encore prêt. Réessayez dans un instant.','error');
 document.querySelector('.v36-sort-backdrop')?.remove();
 const project=api.getProject?.(),sheet=project?.sheets?.[Number(project?.activeSheet)||0],matrix=sheet?.data;
 if(!Array.isArray(matrix))return notify('Tri avancé','Aucune feuille active disponible.','error');
 const selected=api.getActiveSelection?.()||{r:0,c:0};
 const backdrop=v36CreateElement('div',{className:'v36-sort-backdrop',dataset:{v36SortDialog:'1'}});
 const dialog=v36CreateElement('section',{className:'v36-sort-dialog',role:'dialog','aria-modal':'true','aria-labelledby':'v36-sort-title'});
 const heading=v36CreateElement('header');
 const title=v36CreateElement('h2',{id:'v36-sort-title'},'Tri avancé');
 const close=v36CreateElement('button',{type:'button',className:'v36-sort-close','aria-label':'Fermer'},'×');
 heading.append(title,close);
 const intro=v36CreateElement('p',{},'Trie les lignes de la feuille active selon une colonne. La ligne d’en-tête peut rester en place ; les lignes entières sont déplacées ensemble.');
 const columnLabel=v36CreateElement('label',{},'Colonne de tri');
 const column=v36CreateElement('select',{'aria-label':'Colonne de tri'});
 const countColumns=Math.min(200,Math.max(1,matrix.reduce((max,row)=>Math.max(max,Array.isArray(row)?row.length:0),0)));
 const columnName=index=>{let number=index+1,label='';while(number){const remainder=(number-1)%26;label=String.fromCharCode(65+remainder)+label;number=Math.floor((number-1)/26);}return label;};
 for(let index=0;index<countColumns;index++){
  const headerValue=String(matrix[0]?.[index]??'').trim();
  const option=v36CreateElement('option',{value:index},`${columnName(index)}${headerValue?` — ${headerValue.slice(0,70)}`:''}`);
  if(index===Math.min(countColumns-1,Math.max(0,selected.c)))option.selected=true;
  column.append(option);
 }
 columnLabel.append(column);
 const directionLabel=v36CreateElement('label',{},'Ordre');
 const direction=v36CreateElement('select',{'aria-label':'Ordre de tri'});
 direction.append(v36CreateElement('option',{value:'asc'},'Croissant · A → Z / petit → grand'),v36CreateElement('option',{value:'desc'},'Décroissant · Z → A / grand → petit'));
 directionLabel.append(direction);
 const modeLabel=v36CreateElement('label',{},'Type de données');
 const mode=v36CreateElement('select',{'aria-label':'Type de données'});
 mode.append(v36CreateElement('option',{value:'auto'},'Automatique'),v36CreateElement('option',{value:'text'},'Texte · ordre alphabétique'),v36CreateElement('option',{value:'number'},'Nombre · formats français'),v36CreateElement('option',{value:'date'},'Date · ISO ou JJ/MM/AAAA'));
 modeLabel.append(mode);
 const headerLabel=v36CreateElement('label',{className:'v36-sort-header-check'});
 const hasHeader=v36CreateElement('input',{type:'checkbox',checked:true});
 headerLabel.append(hasHeader,document.createTextNode('Conserver la première ligne comme en-tête'));
 const preview=v36CreateElement('div',{className:'v36-sort-preview','aria-live':'polite'});
 const note=v36CreateElement('p',{},'Les cellules vides restent à la fin même en ordre décroissant. Les égalités conservent leur ordre initial. Les styles et validations associés aux cellules suivent leurs lignes.');
 const actions=v36CreateElement('div',{className:'v36-sort-actions'});
 const cancel=v36CreateElement('button',{type:'button'},'Annuler');
 const apply=v36CreateElement('button',{type:'button',className:'primary'},'Trier les lignes');
 actions.append(cancel,apply);
 const closeDialog=()=>{backdrop.remove();if(returnFocus?.isConnected)returnFocus.focus();};
 const returnFocus=document.activeElement;
 const updatePreview=()=>{
  const info=inspectSortRowsV36(matrix,hasHeader.checked);
  if(info.error){preview.textContent=info.error;apply.disabled=true;return;}
  const headerText=hasHeader.checked?'La ligne 1 reste en place. ':'Aucune ligne d’en-tête. ';
  preview.textContent=`${headerText}${info.count.toLocaleString('fr-FR')} ligne(s) dans la zone utilisée · colonne ${columnName(Number(column.value))}.`;
  apply.disabled=info.count<2;
 };
 [column,hasHeader].forEach(control=>control.addEventListener('change',updatePreview));
 close.addEventListener('click',closeDialog);cancel.addEventListener('click',closeDialog);
 backdrop.addEventListener('pointerdown',event=>{if(event.target===backdrop)closeDialog();});
 dialog.addEventListener('keydown',event=>{
  if(event.key==='Escape'){event.preventDefault();closeDialog();return;}
  if(event.key==='Tab'){
   const controls=[close,column,direction,mode,hasHeader,cancel,apply].filter(control=>control.isConnected&&!control.disabled);
   if(event.shiftKey&&document.activeElement===controls[0]){event.preventDefault();controls.at(-1)?.focus();}
   else if(!event.shiftKey&&document.activeElement===controls.at(-1)){event.preventDefault();controls[0]?.focus();}
  }
 });
 apply.addEventListener('click',()=>{
  const result=api.sortRowsV36({columnIndex:Number(column.value),direction:direction.value,mode:mode.value,hasHeader:hasHeader.checked});
  if(!result||result.error)return notify('Tri avancé',result?.error||'Le tri n’a pas pu être appliqué.','error');
  if(!result.updated){closeDialog();return notify('Tri avancé','La feuille ne contient pas assez de lignes pour être triée.','info');}
  closeDialog();
  const modeNames={text:'texte',number:'numérique',date:'date'};
  notify('Tri avancé',`${result.count.toLocaleString('fr-FR')} lignes triées en ordre ${result.direction==='asc'?'croissant':'décroissant'} (${modeNames[result.mode]||result.mode}).`,'success');
 });
 dialog.append(heading,intro,columnLabel,directionLabel,modeLabel,headerLabel,preview,note,actions);
 backdrop.append(dialog);document.body.append(backdrop);updatePreview();column.focus();
}
function v36EnhanceSheet(target){
 if(!target||target.dataset.v36SheetEnhanced||!target.querySelector('[data-v10-grid]'))return;
 const api=target.__v13WorkbookApi,sortButton=target.querySelector('[data-v10-sort]');
 if(!api?.sortRowsV36||!sortButton)return;
 target.dataset.v36SheetEnhanced='1';
 sortButton.textContent='Tri avancé…';
 sortButton.title='Trier par colonne, ordre, texte, nombre ou date';
 sortButton.setAttribute('aria-haspopup','dialog');
 sortButton.onclick=()=>v36OpenSortDialog(target);
}
function v36ApplyWorkspace(){
 try{v35ApplyWorkspace();}catch(error){console.warn('Compatibilité V35 partielle',error);}
 const root=document.documentElement;root.dataset.jacopoVersion=JACOPO_V36_VERSION;root.classList.add('v36-workspace');
 for(const entry of V17_APPLICATIONS){V7_APP_VERSIONS[entry.id]=JACOPO_V36_VERSION;const info=V6_APP_INFO[entry.id],catalog=V6_CATALOG.find(item=>item.id===entry.id);if(info)info.version=JACOPO_V36_VERSION;if(catalog)catalog.version=JACOPO_V36_VERSION;}
 const packInfo=V6_CATALOG.find(item=>item.id==='jacopo-pack');if(packInfo){packInfo.version=JACOPO_V36_VERSION;packInfo.description='Pack Jacopo OS V36 : suite personnelle de productivité et de création, avec tri avancé du Tableur par colonne, type et ordre.';}
 V7_APP_VERSIONS['jacopo-pack']=JACOPO_V36_VERSION;
 const sheetDescription='Tableur multi-feuilles avec formules avancées, remplissage relatif, échanges TSV, tri avancé stable par colonne et exports XLSX/CSV.';
 const sheetInfo=V6_APP_INFO['jacopo-sheet'],sheetCatalog=V6_CATALOG.find(item=>item.id==='jacopo-sheet');if(sheetInfo)sheetInfo.description=sheetDescription;if(sheetCatalog)sheetCatalog.description=sheetDescription;
 const dock=$('dock');if(dock){dock.style.setProperty('top','auto','important');dock.style.setProperty('bottom','13px','important');dock.dataset.position='bottom';}
}
const initializeWorkspaceV36Base=initializeWorkspace;
initializeWorkspace=async function(){const result=await initializeWorkspaceV36Base();try{v36ApplyWorkspace();}catch(error){console.warn('Initialisation V36 partielle',error);}return result;};
const renderAppV36Base=renderApp;
renderApp=function(app,extra={}){
 const result=renderAppV36Base(app,extra);
 const enhance=()=>{try{v36ApplyWorkspace();if(app==='jacopo-sheet')v36EnhanceSheet($(`content-${app}`));}catch(error){console.warn('Finition V36 partielle',error);}};
 if(result&&typeof result.then==='function')return result.then(value=>{requestAnimationFrame(enhance);setTimeout(enhance,220);return value;});
 requestAnimationFrame(enhance);setTimeout(enhance,220);return result;
};
const applyPrefsV36Base=applyPrefs;
applyPrefs=function(){const result=applyPrefsV36Base();try{v36ApplyWorkspace();}catch(error){console.warn('Apparence V36 partielle',error);}return result;};
setTimeout(()=>{try{v36ApplyWorkspace();}catch(error){console.warn('Initialisation visuelle V36 partielle',error);}},1300);

/* ═════════════════════════════════ Jacopo OS Portal 37.0 ═════════════════════════════════
   Tri hiérarchique à trois niveaux, connecté au classeur et à son historique natif.
*/
function v37OpenMultiSortDialog(target){
 const api=target?.__v13WorkbookApi;
 if(!api?.sortRowsV37)return notify('Tri multi-niveau','Le moteur de tri n’est pas encore prêt. Réessayez dans un instant.','error');
 document.querySelector('.v37-sort-backdrop')?.remove();
 const project=api.getProject?.(),sheet=project?.sheets?.[Number(project?.activeSheet)||0],matrix=sheet?.data;
 if(!Array.isArray(matrix))return notify('Tri multi-niveau','Aucune feuille active disponible.','error');
 const returnFocus=document.activeElement,selected=api.getActiveSelection?.()||{r:0,c:0};
 const backdrop=v36CreateElement('div',{className:'v37-sort-backdrop',dataset:{v37SortDialog:'1'}});
 const dialog=v36CreateElement('section',{className:'v37-sort-dialog',role:'dialog','aria-modal':'true','aria-labelledby':'v37-sort-title'});
 const heading=v36CreateElement('header');
 const title=v36CreateElement('h2',{id:'v37-sort-title'},'Tri à plusieurs niveaux');
 const close=v36CreateElement('button',{type:'button',className:'v37-sort-close','aria-label':'Fermer'},'×');
 heading.append(title,close);
 const intro=v36CreateElement('p',{},'Définissez une priorité principale, puis ajoutez jusqu’à deux critères secondaires. Les lignes complètes sont déplacées ensemble ; la ligne d’en-tête peut rester en place.');
 const levelHost=v36CreateElement('div',{className:'v37-sort-levels'});
 const levelActions=v36CreateElement('div',{className:'v37-sort-level-actions'});
 const addLevel=v36CreateElement('button',{type:'button',className:'v37-add-level'},'+ Ajouter un niveau');
 levelActions.append(addLevel);
 const headerLabel=v36CreateElement('label',{className:'v37-sort-header-check'});
 const hasHeader=v36CreateElement('input',{type:'checkbox',checked:true});
 headerLabel.append(hasHeader,document.createTextNode('Conserver la première ligne comme en-tête'));
 const preview=v36CreateElement('div',{className:'v37-sort-preview','aria-live':'polite'});
 const note=v36CreateElement('p',{},'Les cellules vides restent à la fin à chaque niveau, même en ordre décroissant. Les égalités sur tous les critères conservent leur ordre initial. Les styles, validations et formules suivent les lignes déplacées.');
 const actions=v36CreateElement('div',{className:'v37-sort-actions'});
 const cancel=v36CreateElement('button',{type:'button'},'Annuler');
 const apply=v36CreateElement('button',{type:'button',className:'primary'},'Trier les lignes');
 actions.append(cancel,apply);
 const countColumns=Math.min(200,Math.max(1,matrix.reduce((max,row)=>Math.max(max,Array.isArray(row)?row.length:0),0),Number(selected.c)+1));
 const columnName=index=>{let number=index+1,label='';while(number){const remainder=(number-1)%26;label=String.fromCharCode(65+remainder)+label;number=Math.floor((number-1)/26);}return label;};
 const modeOptions=[['auto','Automatique'],['text','Texte'],['number','Nombre'],['date','Date']];
 const levels=[{columnIndex:Math.max(0,Math.min(countColumns-1,Number(selected.c)||0)),direction:'asc',mode:'auto'}];
 let controls=[];
 const makeSelect=(labelText,values,selectedValue,aria)=>{
  const label=v36CreateElement('label',{},labelText),select=v36CreateElement('select',{'aria-label':aria});
  values.forEach(([value,text])=>{const option=v36CreateElement('option',{value},text);if(String(value)===String(selectedValue))option.selected=true;select.append(option);});
  label.append(select);return {label,select};
 };
 const renderLevels=()=>{
  levelHost.replaceChildren();controls=[];
  levels.forEach((level,index)=>{
   const row=v36CreateElement('div',{className:'v37-sort-level','data-v37-level':index,role:'group','aria-label':`Critère de tri ${index+1}`});
   const columnValues=Array.from({length:countColumns},(_,column)=>{
    const headerValue=String(matrix[0]?.[column]??'').trim();
    return [column,`${columnName(column)}${headerValue?` — ${headerValue.slice(0,55)}`:''}`];
   });
   const columnField=makeSelect(index===0?'Trier par':'Puis par',columnValues,level.columnIndex,`Colonne du niveau ${index+1}`);
   const directionField=makeSelect('Ordre',[['asc','Croissant'],['desc','Décroissant']],level.direction,`Ordre du niveau ${index+1}`);
   const modeField=makeSelect('Type',modeOptions,level.mode,`Type du niveau ${index+1}`);
   row.append(columnField.label,directionField.label,modeField.label);
   let remove=null;
   if(index>0){remove=v36CreateElement('button',{type:'button',className:'v37-remove-level','aria-label':`Retirer le niveau ${index+1}`},'Retirer');row.append(remove);}
   controls.push({row,column:columnField.select,direction:directionField.select,mode:modeField.select,remove});
   [columnField.select,directionField.select,modeField.select].forEach(control=>control.addEventListener('change',()=>{levels[index]={columnIndex:Number(columnField.select.value),direction:directionField.select.value,mode:modeField.select.value};syncLevels();updatePreview();}));
   remove?.addEventListener('click',()=>{levels.splice(index,1);renderLevels();updatePreview();});
   levelHost.append(row);
  });
  syncLevels();
 };
 const syncLevels=()=>{
  controls.forEach((control,index)=>{
   const used=new Set(controls.filter((_,other)=>other!==index).map(other=>Number(other.column.value)));
   [...control.column.options].forEach(option=>{option.disabled=used.has(Number(option.value));});
  });
  addLevel.disabled=levels.length>=3||levels.length>=countColumns;
  addLevel.textContent=levels.length>=3?'Maximum de 3 niveaux atteint':'+ Ajouter un niveau';
 };
 const updatePreview=()=>{
  const info=inspectSortRowsV36(matrix,hasHeader.checked);
  const duplicate=new Set(levels.map(level=>level.columnIndex)).size!==levels.length;
  if(info.error){preview.textContent=info.error;apply.disabled=true;return;}
  if(duplicate){preview.textContent='Choisissez une colonne différente pour chaque niveau.';apply.disabled=true;return;}
  const summary=levels.map((level,index)=>`${index===0?'par':'puis'} ${columnName(level.columnIndex)} ${level.direction==='asc'?'croissant':'décroissant'} (${modeOptions.find(option=>option[0]===level.mode)?.[1].toLowerCase()||'automatique'})`).join(' · ');
  preview.textContent=`${hasHeader.checked?'La ligne 1 reste en place. ':'Aucune ligne d’en-tête. '}${info.count.toLocaleString('fr-FR')} ligne(s) · ${summary}.`;
  apply.disabled=info.count<2;
 };
 const closeDialog=()=>{backdrop.remove();if(returnFocus?.isConnected)returnFocus.focus();};
 close.addEventListener('click',closeDialog);cancel.addEventListener('click',closeDialog);
 addLevel.addEventListener('click',()=>{
  if(levels.length>=3)return;
  const used=new Set(levels.map(level=>level.columnIndex));
  const next=Array.from({length:countColumns},(_,index)=>index).find(index=>!used.has(index));
  if(next===undefined)return;
  levels.push({columnIndex:next,direction:'asc',mode:'auto'});renderLevels();updatePreview();controls.at(-1)?.column.focus();
 });
 hasHeader.addEventListener('change',updatePreview);
 backdrop.addEventListener('pointerdown',event=>{if(event.target===backdrop)closeDialog();});
 dialog.addEventListener('keydown',event=>{
  if(event.key==='Escape'){event.preventDefault();closeDialog();return;}
  if(event.key==='Tab'){
   const focusable=[close,...controls.flatMap(control=>[control.column,control.direction,control.mode,control.remove]),addLevel,hasHeader,cancel,apply].filter(control=>control?.isConnected&&!control.disabled);
   if(event.shiftKey&&document.activeElement===focusable[0]){event.preventDefault();focusable.at(-1)?.focus();}
   else if(!event.shiftKey&&document.activeElement===focusable.at(-1)){event.preventDefault();focusable[0]?.focus();}
  }
 });
 apply.addEventListener('click',()=>{
  const specs=controls.map(control=>({columnIndex:Number(control.column.value),direction:control.direction.value,mode:control.mode.value}));
  const result=api.sortRowsV37({levels:specs,hasHeader:hasHeader.checked});
  if(!result||result.error)return notify('Tri multi-niveau',result?.error||'Le tri n’a pas pu être appliqué.','error');
  if(!result.updated){closeDialog();return notify('Tri multi-niveau','La feuille ne contient pas assez de lignes à réordonner.','info');}
  closeDialog();
  notify('Tri multi-niveau',`${result.count.toLocaleString('fr-FR')} lignes triées avec ${result.levels.length} niveau(x).`,'success');
 });
 dialog.append(heading,intro,levelHost,levelActions,headerLabel,preview,note,actions);
 backdrop.append(dialog);document.body.append(backdrop);renderLevels();updatePreview();controls[0]?.column.focus();
}
function v37EnhanceSheet(target){
 if(!target||!target.querySelector('[data-v10-grid]'))return;
 const api=target.__v13WorkbookApi,sortButton=target.querySelector('[data-v10-sort]');
 if(!api?.sortRowsV37||!sortButton)return;
 target.dataset.v37SheetEnhanced='1';
 sortButton.textContent='Tri multi-niveau…';
 sortButton.title='Trier par jusqu’à trois colonnes avec un ordre et un type propres à chaque critère';
 sortButton.setAttribute('aria-haspopup','dialog');
 sortButton.onclick=()=>v37OpenMultiSortDialog(target);
}
function v37ApplyWorkspace(){
 try{v36ApplyWorkspace();}catch(error){console.warn('Compatibilité V36 partielle',error);}
 const root=document.documentElement;root.dataset.jacopoVersion=JACOPO_V37_VERSION;root.classList.add('v37-workspace');
 for(const entry of V17_APPLICATIONS){V7_APP_VERSIONS[entry.id]=JACOPO_V37_VERSION;const info=V6_APP_INFO[entry.id],catalog=V6_CATALOG.find(item=>item.id===entry.id);if(info)info.version=JACOPO_V37_VERSION;if(catalog)catalog.version=JACOPO_V37_VERSION;}
 const packInfo=V6_CATALOG.find(item=>item.id==='jacopo-pack');if(packInfo){packInfo.version=JACOPO_V37_VERSION;packInfo.description='Pack Jacopo OS V37 : suite personnelle de productivité et de création, avec tri multi-niveau jusqu’à trois colonnes dans le Tableur.';}
 V7_APP_VERSIONS['jacopo-pack']=JACOPO_V37_VERSION;
 const sheetDescription='Tableur multi-feuilles avec formules avancées, outils de plage, exports XLSX/CSV/TSV, tri avancé stable et tri multi-niveau jusqu’à trois critères.';
 const sheetInfo=V6_APP_INFO['jacopo-sheet'],sheetCatalog=V6_CATALOG.find(item=>item.id==='jacopo-sheet');if(sheetInfo)sheetInfo.description=sheetDescription;if(sheetCatalog)sheetCatalog.description=sheetDescription;
 const dock=$('dock');if(dock){dock.style.setProperty('top','auto','important');dock.style.setProperty('bottom','13px','important');dock.dataset.position='bottom';}
}
const initializeWorkspaceV37Base=initializeWorkspace;
initializeWorkspace=async function(){const result=await initializeWorkspaceV37Base();try{v37ApplyWorkspace();}catch(error){console.warn('Initialisation V37 partielle',error);}return result;};
const renderAppV37Base=renderApp;
renderApp=function(app,extra={}){
 const result=renderAppV37Base(app,extra);
 const enhance=()=>{try{v37ApplyWorkspace();if(app==='jacopo-sheet')v37EnhanceSheet($(`content-${app}`));}catch(error){console.warn('Finition V37 partielle',error);}};
 if(result&&typeof result.then==='function')return result.then(value=>{requestAnimationFrame(enhance);setTimeout(enhance,220);return value;});
 requestAnimationFrame(enhance);setTimeout(enhance,220);return result;
};
const applyPrefsV37Base=applyPrefs;
applyPrefs=function(){const result=applyPrefsV37Base();try{v37ApplyWorkspace();}catch(error){console.warn('Apparence V37 partielle',error);}return result;};
setTimeout(()=>{try{v37ApplyWorkspace();}catch(error){console.warn('Initialisation visuelle V37 partielle',error);}},1450);


/* ═════════════════════════════════ Jacopo OS Portal 38.0 ═════════════════════════════════
   Filtres conditionnels non destructifs par colonne, combinables et propres à chaque feuille.
*/
function v38OpenFilterDialog(target){
 const api=target?.__v13WorkbookApi;
 if(!api?.setFiltersV38||!api?.previewFiltersV38||!api?.getCurrentData)return notify('Filtres du Tableur','Le moteur de filtre n’est pas encore prêt. Réessayez dans un instant.','error');
 document.querySelector('.v38-filter-backdrop')?.remove();
 const matrix=api.getCurrentData();
 if(!Array.isArray(matrix))return notify('Filtres du Tableur','Aucune feuille active disponible.','error');
 const existing=api.getFiltersV38?.()||{filters:[],logic:'and',hasHeader:true};
 const returnFocus=document.activeElement;
 const backdrop=v36CreateElement('div',{className:'v38-filter-backdrop',dataset:{v38FilterDialog:'1'}});
 const dialog=v36CreateElement('section',{className:'v38-filter-dialog',role:'dialog','aria-modal':'true','aria-labelledby':'v38-filter-title'});
 const heading=v36CreateElement('header',{className:'v38-filter-heading'});
 const title=v36CreateElement('h2',{id:'v38-filter-title'},'Filtres avancés');
 const close=v36CreateElement('button',{type:'button',className:'v38-filter-close','aria-label':'Fermer'},'×');
 heading.append(title,close);
 const intro=v36CreateElement('p',{},'Affiche uniquement les lignes qui répondent aux critères. Les données, formules et exports du classeur ne sont ni supprimés ni modifiés par les filtres.');
 const options=v36CreateElement('div',{className:'v38-filter-options'});
 const logicLabel=v36CreateElement('label',{},'Combiner les critères');
 const logic=v36CreateElement('select',{'aria-label':'Combinaison des critères'});
 [['and','Toutes les conditions (ET)'],['or','Au moins une condition (OU)']].forEach(([value,label])=>{const option=v36CreateElement('option',{value},label);if(value===(existing.logic||'and'))option.selected=true;logic.append(option);});
 logicLabel.append(logic);
 const headerLabel=v36CreateElement('label',{className:'v38-filter-header-check'});
 const hasHeader=v36CreateElement('input',{type:'checkbox',checked:existing.hasHeader!==false});
 headerLabel.append(hasHeader,document.createTextNode('Conserver la première ligne comme en-tête'));
 options.append(logicLabel,headerLabel);
 const ruleHost=v36CreateElement('div',{className:'v38-filter-rules'});
 const addRow=v36CreateElement('div',{className:'v38-filter-add-row'});
 const add=v36CreateElement('button',{type:'button',className:'v38-filter-add'},'+ Ajouter un critère');
 addRow.append(add);
 const preview=v36CreateElement('div',{className:'v38-filter-preview','aria-live':'polite'});
 const note=v36CreateElement('p',{className:'v38-filter-note'},'Les filtres sont temporaires à cette session et propres à la feuille active. Le bouton Effacer réaffiche toutes les lignes. Le champ « Filtrer les lignes » reste disponible et peut être combiné avec ces critères.');
 const actions=v36CreateElement('div',{className:'v38-filter-actions'});
 const clear=v36CreateElement('button',{type:'button'},'Effacer les filtres');
 const cancel=v36CreateElement('button',{type:'button'},'Annuler');
 const apply=v36CreateElement('button',{type:'button',className:'primary'},'Appliquer les filtres');
 actions.append(clear,cancel,apply);
 const countColumns=Math.min(200,Math.max(1,matrix.reduce((max,row)=>Math.max(max,Array.isArray(row)?row.length:0),0)));
 const columnName=index=>{let number=index+1,label='';while(number){const remainder=(number-1)%26;label=String.fromCharCode(65+remainder)+label;number=Math.floor((number-1)/26);}return label;};
 const columnOptions=Array.from({length:countColumns},(_,column)=>{const label=String(matrix[0]?.[column]??'').trim();return [column,`${columnName(column)}${label?` — ${label.slice(0,48)}`:''}`];});
 const operatorOptions=[['contains','Contient'],['not-contains','Ne contient pas'],['equals','Égal à'],['not-equals','Différent de'],['starts-with','Commence par'],['ends-with','Se termine par'],['gt','Supérieur à'],['gte','Supérieur ou égal'],['lt','Inférieur à'],['lte','Inférieur ou égal'],['between','Entre deux valeurs'],['empty','Est vide'],['not-empty','N’est pas vide']];
 const modeOptions=[['auto','Automatique'],['text','Texte'],['number','Nombre'],['date','Date']];
 let rules=Array.isArray(existing.filters)?existing.filters.map(rule=>({...rule})):[];
 let controls=[];
 const makeSelect=(labelText,values,selectedValue,aria)=>{
  const label=v36CreateElement('label',{},labelText),select=v36CreateElement('select',{'aria-label':aria});
  values.forEach(([value,text])=>{const option=v36CreateElement('option',{value},text);if(String(value)===String(selectedValue))option.selected=true;select.append(option);});
  label.append(select);return {label,select};
 };
 const readConfig=()=>({filters:controls.map(control=>({columnIndex:Number(control.column.value),operator:control.operator.value,mode:control.mode.value,value:control.value.value,value2:control.value2.value})),logic:logic.value,hasHeader:hasHeader.checked});
 const syncColumns=()=>{
  controls.forEach((control,index)=>{
   const used=new Set(controls.filter((_,other)=>other!==index).map(other=>Number(other.column.value)));
   [...control.column.options].forEach(option=>{option.disabled=used.has(Number(option.value));});
  });
  add.disabled=controls.length>=8||controls.length>=countColumns;
  add.textContent=controls.length>=8?'Maximum de 8 critères atteint':'+ Ajouter un critère';
 };
 const updatePreview=()=>{
  const config=readConfig(),result=api.previewFiltersV38(config);
  if(result?.error){preview.textContent=result.error;apply.disabled=true;return;}
  const criteria=config.filters.length;
  preview.textContent=criteria?`${result.matchedCount.toLocaleString('fr-FR')} ligne(s) affichée(s) sur ${result.totalRows.toLocaleString('fr-FR')} · ${result.hiddenCount.toLocaleString('fr-FR')} masquée(s) · ${criteria} critère(s) · ${config.logic==='and'?'ET':'OU'}.`:`Aucun filtre avancé : ${result.totalRows.toLocaleString('fr-FR')} ligne(s) disponibles.`;
  apply.disabled=false;
 };
 const updateValueVisibility=control=>{
  const operator=control.operator.value,needsValue=!['empty','not-empty'].includes(operator);
  control.valueField.hidden=!needsValue;control.value2Field.hidden=operator!=='between';
  control.value.setAttribute('aria-label',`Valeur du critère ${control.index+1}`);
  control.value2.setAttribute('aria-label',`Seconde valeur du critère ${control.index+1}`);
 };
 const renderRules=()=>{
  ruleHost.replaceChildren();controls=[];
  rules.forEach((rule,index)=>{
   const row=v36CreateElement('div',{className:'v38-filter-rule','data-v38-rule':index,role:'group','aria-label':`Critère de filtre ${index+1}`});
   const columnField=makeSelect('Colonne',columnOptions,rule.columnIndex,`Colonne du critère ${index+1}`);
   const operatorField=makeSelect('Condition',operatorOptions,rule.operator||'contains',`Condition du critère ${index+1}`);
   const modeField=makeSelect('Type',modeOptions,rule.mode||'auto',`Type du critère ${index+1}`);
   const valueField=v36CreateElement('label',{},'Valeur');
   const value=v36CreateElement('input',{type:'text',value:rule.value??'','aria-label':`Valeur du critère ${index+1}`,placeholder:'Valeur à rechercher'});
   valueField.append(value);
   const value2Field=v36CreateElement('label',{},'Jusqu’à');
   const value2=v36CreateElement('input',{type:'text',value:rule.value2??'','aria-label':`Seconde valeur du critère ${index+1}`,placeholder:'Valeur maximale'});
   value2Field.append(value2);
   const remove=v36CreateElement('button',{type:'button',className:'v38-filter-remove','aria-label':`Retirer le critère ${index+1}`},'Retirer');
   row.append(columnField.label,operatorField.label,modeField.label,valueField,value2Field,remove);
   const control={index,row,column:columnField.select,operator:operatorField.select,mode:modeField.select,value,value2,valueField,value2Field,remove};
   controls.push(control);
   [control.column,control.operator,control.mode,control.value,control.value2].forEach(input=>input.addEventListener('input',()=>{updateValueVisibility(control);syncColumns();updatePreview();}));
   [control.column,control.operator,control.mode].forEach(input=>input.addEventListener('change',()=>{updateValueVisibility(control);syncColumns();updatePreview();}));
   remove.addEventListener('click',()=>{rules=readConfig().filters;rules.splice(index,1);renderRules();updatePreview();});
   updateValueVisibility(control);ruleHost.append(row);
  });
  syncColumns();updatePreview();
 };
 const closeDialog=()=>{backdrop.remove();if(returnFocus?.isConnected)returnFocus.focus();};
 close.addEventListener('click',closeDialog);cancel.addEventListener('click',closeDialog);
 add.addEventListener('click',()=>{
  if(rules.length>=8)return;
  const used=new Set(rules.map(rule=>Number(rule.columnIndex)));
  const next=columnOptions.find(([column])=>!used.has(column))?.[0];
  if(next===undefined)return;
  rules=readConfig().filters;rules.push({columnIndex:next,operator:'contains',mode:'auto',value:'',value2:''});renderRules();controls.at(-1)?.value.focus();
 });
 [logic,hasHeader].forEach(control=>control.addEventListener('change',updatePreview));
 clear.addEventListener('click',()=>{
  const result=api.setFiltersV38({filters:[],logic:'and',hasHeader:hasHeader.checked});
  if(result?.error)return notify('Filtres du Tableur',result.error,'error');
  v38EnhanceSheet(target);closeDialog();notify('Filtres du Tableur','Tous les filtres avancés ont été effacés. Les lignes sont de nouveau visibles.','success');
 });
 apply.addEventListener('click',()=>{
  const result=api.setFiltersV38(readConfig());
  if(result?.error)return notify('Filtres du Tableur',result.error,'error');
  v38EnhanceSheet(target);closeDialog();notify('Filtres du Tableur',`${result.matchedCount.toLocaleString('fr-FR')} ligne(s) affichée(s) sur ${result.totalRows.toLocaleString('fr-FR')}. Les données originales sont intactes.`,'success');
 });
 backdrop.addEventListener('pointerdown',event=>{if(event.target===backdrop)closeDialog();});
 dialog.addEventListener('keydown',event=>{
  if(event.key==='Escape'){event.preventDefault();closeDialog();return;}
  if(event.key==='Tab'){
   const focusable=[close,...controls.flatMap(control=>[control.column,control.operator,control.mode,control.value,control.value2,control.remove]),add,logic,hasHeader,clear,cancel,apply].filter(control=>control?.isConnected&&!control.disabled&&!control.closest('[hidden]'));
   if(event.shiftKey&&document.activeElement===focusable[0]){event.preventDefault();focusable.at(-1)?.focus();}
   else if(!event.shiftKey&&document.activeElement===focusable.at(-1)){event.preventDefault();focusable[0]?.focus();}
  }
 });
 dialog.append(heading,intro,options,ruleHost,addRow,preview,note,actions);backdrop.append(dialog);document.body.append(backdrop);renderRules();close.focus();
}
function v38EnhanceSheet(target){
 if(!target||!target.querySelector('[data-v10-grid]'))return;
 const api=target.__v13WorkbookApi,sortButton=target.querySelector('[data-v10-sort]'),ribbon=target.querySelector('.v10-sheet-ribbon');
 if(!api?.setFiltersV38||!sortButton||!ribbon)return;
 let button=target.querySelector('[data-v38-filter-open]');
 if(!button){button=v36CreateElement('button',{type:'button',className:'tool-button','data-v38-filter-open':'1','aria-haspopup':'dialog'},'Filtres avancés…');sortButton.after(button);}
 const config=api.getFiltersV38?.()||{filters:[]};
 const count=Array.isArray(config.filters)?config.filters.length:0;
 button.textContent=count?`Filtres (${count})`:'Filtres avancés…';button.classList.toggle('v38-filter-active',count>0);button.setAttribute('aria-pressed',String(count>0));
 button.title='Filtrer les lignes avec jusqu’à huit conditions combinées sans modifier les données';
 button.onclick=()=>v38OpenFilterDialog(target);
 target.dataset.v38SheetEnhanced='1';
}
function v38ApplyWorkspace(){
 try{v37ApplyWorkspace();}catch(error){console.warn('Compatibilité V37 partielle',error);}
 const root=document.documentElement;root.dataset.jacopoVersion=JACOPO_V38_VERSION;root.dataset.jacopoCache=JACOPO_V38_CACHE;root.classList.add('v38-workspace');
 for(const entry of V17_APPLICATIONS){V7_APP_VERSIONS[entry.id]=JACOPO_V38_VERSION;const info=V6_APP_INFO[entry.id],catalog=V6_CATALOG.find(item=>item.id===entry.id);if(info)info.version=JACOPO_V38_VERSION;if(catalog)catalog.version=JACOPO_V38_VERSION;}
 const packInfo=V6_CATALOG.find(item=>item.id==='jacopo-pack');if(packInfo){packInfo.version=JACOPO_V38_VERSION;packInfo.description='Pack Jacopo OS V38 : suite personnelle de productivité avec filtres avancés non destructifs jusqu’à huit critères dans le Tableur.';}
 V7_APP_VERSIONS['jacopo-pack']=JACOPO_V38_VERSION;
 const sheetDescription='Tableur multi-feuilles avec formules avancées, exports XLSX/CSV/TSV, outils de plage, tri multi-niveau et filtres avancés non destructifs combinables jusqu’à huit critères.';
 const sheetInfo=V6_APP_INFO['jacopo-sheet'],sheetCatalog=V6_CATALOG.find(item=>item.id==='jacopo-sheet');if(sheetInfo)sheetInfo.description=sheetDescription;if(sheetCatalog)sheetCatalog.description=sheetDescription;
 const dock=$('dock');if(dock){dock.style.setProperty('top','auto','important');dock.style.setProperty('bottom','13px','important');dock.dataset.position='bottom';}
}
const initializeWorkspaceV38Base=initializeWorkspace;
initializeWorkspace=async function(){const result=await initializeWorkspaceV38Base();try{v38ApplyWorkspace();}catch(error){console.warn('Initialisation V38 partielle',error);}return result;};
const renderAppV38Base=renderApp;
renderApp=function(app,extra={}){
 const result=renderAppV38Base(app,extra);
 const enhance=()=>{try{v38ApplyWorkspace();if(app==='jacopo-sheet'){v37EnhanceSheet($(`content-${app}`));v38EnhanceSheet($(`content-${app}`));}}catch(error){console.warn('Finition V38 partielle',error);}};
 if(result&&typeof result.then==='function')return result.then(value=>{requestAnimationFrame(enhance);setTimeout(enhance,240);return value;});
 requestAnimationFrame(enhance);setTimeout(enhance,240);return result;
};
const applyPrefsV38Base=applyPrefs;
applyPrefs=function(){const result=applyPrefsV38Base();try{v38ApplyWorkspace();}catch(error){console.warn('Apparence V38 partielle',error);}return result;};
setTimeout(()=>{try{v38ApplyWorkspace();}catch(error){console.warn('Initialisation visuelle V38 partielle',error);}},1550);

/* Jacopo OS Portal V39 — aide, exports sûrs et cohérence inter-applications. */
function v39DownloadTextFile(content,name,mime='text/plain;charset=utf-8'){
 const blob=new Blob([content],{type:mime});
 const filename=normalizeFileNameV39(name);
 v6Download(blob,filename);
}
function v39ExportCalendar(){
 const events=v5Items('event');
 if(!events.length)return notify('Calendrier','Aucun événement à exporter.');
 const content=buildCalendarIcsV39(events);
 v39DownloadTextFile(content,'jacopo-calendrier.ics','text/calendar;charset=utf-8');
 notify('Calendrier','Fichier iCalendar exporté.','success');
}
function v39ExportReminders(){
 const rows=[['Tâche','Échéance','Priorité','Terminée'],...v5Items('reminder').map(item=>[item.title||'',item.due||'',item.priority||'Normale',item.done?'Oui':'Non'])];
 const content=serializeCsvV39(rows);
 v39DownloadTextFile(content,'jacopo-rappels.csv','text/csv;charset=utf-8');
}
function v39ExportWallet(){
 const rows=[['Nom','Type','Organisme','4 derniers chiffres','Expiration'],...v5Items('wallet').map(card=>[card.name||'',card.type||'',card.issuer||'',card.last4||'',card.expiry||''])];
 const content=serializeCsvV39(rows);
 v39DownloadTextFile(content,'jacopo-portefeuille.csv','text/csv;charset=utf-8');
}
const v39CalendarEnhanceBase=v10EnhanceCalendar;
v10EnhanceCalendar=function(content){
 v39CalendarEnhanceBase(content);
 const button=content.querySelector('[data-v10-calendar-export]');
 if(button)button.onclick=v39ExportCalendar;
};
const v39RemindersEnhanceBase=v10EnhanceReminders;
v10EnhanceReminders=function(content){
 v39RemindersEnhanceBase(content);
 const button=content.querySelector('[data-v10-reminders-export]');
 if(button)button.onclick=v39ExportReminders;
};
const v39WalletEnhanceBase=v10EnhanceWallet;
v10EnhanceWallet=function(content){
 v39WalletEnhanceBase(content);
 const button=content.querySelector('[data-v10-wallet-export]');
 if(button)button.onclick=v39ExportWallet;
};
const v39NotesEnhanceBase=v10EnhanceNotes;
v10EnhanceNotes=function(content){
 v39NotesEnhanceBase(content);
 const toolbar=content.querySelector('.app-toolbar')||content.querySelector('.note-sidebar-head');
 if(!toolbar||toolbar.querySelector('[data-v39-note-markdown]'))return;
 const button=document.createElement('button');
 button.type='button';button.className='tool-button';button.dataset.v39NoteMarkdown='1';button.textContent='Exporter MD';
 button.title='Exporter la note sélectionnée en Markdown';
 button.onclick=()=>{
  const note=state.items.find(item=>item.id===state.activeNote);
  if(!note)return notify('Notes','Aucune note sélectionnée.');
  v39DownloadTextFile(note.content||'',normalizeFileNameV39(note.name||'Note','md'));
 };
 toolbar.append(button);
};
const v39TranslatorRenderBase=v8TranslatorRender;
v8TranslatorRender=function(target){
 v39TranslatorRenderBase(target);
 const actions=target.querySelector('.v8-actions');
 if(!actions||actions.querySelector('[data-v39-translate-export]'))return;
 const button=document.createElement('button');
 button.type='button';button.className='tool-button';button.dataset.v39TranslateExport='1';button.textContent='Exporter TXT';
 button.onclick=()=>{
  const output=target.querySelector('[data-translate-output]')?.value||'';
  if(!output.trim())return notify('Traducteur','Aucune traduction à exporter.');
  const from=target.querySelector('[data-translate-from]')?.value||'source';
  const to=target.querySelector('[data-translate-to]')?.value||'cible';
  v39DownloadTextFile(output,`traduction-${from}-${to}.txt`);
 };
 actions.append(button);
};
const v39TextRenderBase=v6RenderText;
v6RenderText=async function(target,extra={}){
 await v39TextRenderBase(target,extra);
 const editor=target.querySelector('[data-editor]');
 const meta=target.querySelector('.v6-doc-meta');
 if(!editor||!meta)return;
 let stats=meta.querySelector('[data-v39-doc-stats]');
 if(!stats){
  stats=document.createElement('span');stats.dataset.v39DocStats='1';stats.className='v39-doc-stats';
  stats.setAttribute('aria-live','polite');meta.append(stats);
 }
 const update=()=>{
  const result=analyzeDocumentTextV39(editor.innerText||'');
  stats.textContent=`${result.characters.toLocaleString('fr-FR')} caractères · ${result.paragraphs.toLocaleString('fr-FR')} paragraphes · ${result.readingMinutes} min`;
  stats.title=`${result.words} mots · ${result.charactersNoSpaces} caractères sans espaces · ${result.sentences} phrases`;
 };
 editor.addEventListener('input',update);
 update();
};

const v39ExportSelectors=Object.freeze({
 'jacopo-sheet':'[data-v10-xlsx]',
 'jacopo-slides':'[data-v10-pptx-export]',
 'jacopo-text':'[data-v6-action="docx"]',
 'jacopo-pdf':'[data-v6-action="export"]',
 'studio-photo':'[data-photo-download="image/png"]',
 'jacopo-draw':'[data-draw-download]',
 'jacopo-video':'[data-video-export]',
 'notes':'[data-v10-note-export]',
 'calendar':'[data-v10-calendar-export]',
 'reminders':'[data-v10-reminders-export]',
 'wallet':'[data-v10-wallet-export]'
});
function v39TriggerExport(win){
 if(!win?.isConnected)return false;
 const app=win.dataset.app;
 if(app==='translator'){
  const button=win.querySelector('[data-v39-translate-export]');
  if(button){button.click();return true;}
 }
 const selector=v39ExportSelectors[app];
 const button=selector?win.querySelector(selector):null;
 if(button&&!button.disabled){button.click();return true;}
 notify('Export','Aucun export direct n’est proposé pour cette vue.');
 return false;
}
function v39CreateTextElement(tag,className,text){
 const element=document.createElement(tag);
 if(className)element.className=className;
 if(text!==undefined)element.textContent=String(text);
 return element;
}
function v39OpenHelp(win){
 if(!win?.isConnected)return;
 document.querySelectorAll('.v39-help-scrim').forEach(element=>element.remove());
 const app=win.dataset.app;
 const guide=getApplicationGuideV39(app);
 const title=guide?.name||WINDOW_TITLES[app]||APP_NAMES[app]||'Jacopo OS';
 const previous=document.activeElement;
 const scrim=v39CreateTextElement('div','v39-help-scrim');
 scrim.dataset.theme=win.classList.contains('dark-window')?'dark':'light';
 const dialog=v39CreateTextElement('section','v39-help-dialog');
 dialog.setAttribute('role','dialog');dialog.setAttribute('aria-modal','true');dialog.setAttribute('aria-labelledby','v39-help-title');
 const header=v39CreateTextElement('header','v39-help-header');
 const heading=v39CreateTextElement('div','v39-help-heading');
 heading.append(v39CreateTextElement('span','v39-help-kicker','AIDE JACOPO OS · V40'),v39CreateTextElement('h2','',`Aide — ${title}`));
 heading.querySelector('h2').id='v39-help-title';
 const close=v39CreateTextElement('button','v39-help-close','×');
 close.type='button';close.setAttribute('aria-label','Fermer l’aide');
 header.append(heading,close);
 const body=v39CreateTextElement('div','v39-help-body');
 body.append(v39CreateTextElement('p','v39-help-summary',guide?.summary||'Aide et commandes générales de Jacopo OS Portal.'));
 const addSection=(label,items)=>{
  const section=v39CreateTextElement('section','v39-help-section');
  section.append(v39CreateTextElement('h3','',label));
  const list=document.createElement('ul');
  items.forEach(item=>list.append(v39CreateTextElement('li','',item)));
  section.append(list);body.append(section);
 };
 if(guide){
  addSection('Fonctions disponibles',guide.features);
  addSection('Exports',guide.exports);
  const limit=v39CreateTextElement('p','v39-help-limit',`Limites : ${guide.limits}`);
  body.append(limit);
 }else{
  addSection('Commandes générales',['Spotlight permet de rechercher une application ou un fichier.','Les applications et leurs données restent liées au compte connecté.','La position du Dock est fixe en bas de l’écran.']);
 }
 addSection('Raccourcis',V39_COMMON_SHORTCUTS.map(item=>`${item.keys} — ${item.label}`));
 const foot=v39CreateTextElement('footer','v39-help-footer');
 foot.append(v39CreateTextElement('span','',`Jacopo OS Portal ${JACOPO_V40_VERSION} · Interface française`));
 const done=v39CreateTextElement('button','v39-help-done','Terminé');done.type='button';foot.append(done);
 dialog.append(header,body,foot);scrim.append(dialog);document.body.append(scrim);
 const closeHelp=()=>{scrim.remove();if(previous?.isConnected)previous.focus();};
 close.addEventListener('click',closeHelp);done.addEventListener('click',closeHelp);
 scrim.addEventListener('pointerdown',event=>{if(event.target===scrim)closeHelp();});
 dialog.addEventListener('keydown',event=>{
  if(event.key==='Escape'){event.preventDefault();closeHelp();return;}
  if(event.key==='Tab'){
   const focusable=[...dialog.querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),[tabindex]:not([tabindex="-1"])')];
   if(!focusable.length)return;
   if(event.shiftKey&&document.activeElement===focusable[0]){event.preventDefault();focusable.at(-1).focus();}
   else if(!event.shiftKey&&document.activeElement===focusable.at(-1)){event.preventDefault();focusable[0].focus();}
  }
 });
 close.focus();
}
function v39EnhanceWindow(win){
 if(!win?.isConnected)return;
 const titlebar=win.querySelector('.window-titlebar');
 const search=titlebar?.querySelector('[data-window-search]');
 if(!titlebar||!search)return;
 let help=titlebar.querySelector('[data-v39-help]');
 if(!help){
  help=document.createElement('button');help.type='button';help.className='v39-titlebar-action';help.dataset.v39Help='1';
  help.textContent='Aide';help.title='Aide de l’application · F1';help.setAttribute('aria-label','Ouvrir l’aide de l’application');
  help.addEventListener('click',()=>v39OpenHelp(win));
  search.after(help);
 }
 const app=win.dataset.app;
 const selector=v39ExportSelectors[app];
 const translator=app==='translator';
 if(selector||translator){
  let exportButton=titlebar.querySelector('[data-v39-export]');
  if(!exportButton){
   exportButton=document.createElement('button');exportButton.type='button';exportButton.className='v39-titlebar-action v39-export-action';
   exportButton.dataset.v39Export='1';exportButton.textContent='Exporter';exportButton.title='Exporter le document ou les données';
   exportButton.addEventListener('click',()=>v39TriggerExport(win));
   help.after(exportButton);
  }
 }
}
function v39PinDockBottom(){
 const dock=$('dock');
 if(!dock)return;
 dock.style.setProperty('top','auto','important');
 dock.style.setProperty('bottom','13px','important');
 dock.dataset.position='bottom';
 dock.removeAttribute('data-position-editable');
}
function v39ApplyWorkspace(){
 try{v38ApplyWorkspace();}catch(error){console.warn('Compatibilité V38 partielle',error);}
 const root=document.documentElement;
 // Le timer de compatibilité V39 peut encore se déclencher après le montage V40.
 // Il doit réappliquer V40 et ne jamais rétrograder les métadonnées visibles.
 if(root.classList.contains('v40-workspace')){try{v40ApplyWorkspace();}catch(error){console.warn('Compatibilité visuelle V40 partielle',error);}return;}
 root.dataset.jacopoVersion=JACOPO_V39_VERSION;root.dataset.jacopoCache=JACOPO_V39_CACHE;root.classList.add('v39-workspace');
 for(const entry of V17_APPLICATIONS){
  V7_APP_VERSIONS[entry.id]=JACOPO_V39_VERSION;
  const info=V6_APP_INFO[entry.id],catalog=V6_CATALOG.find(item=>item.id===entry.id),guide=getApplicationGuideV39(entry.id);
  if(info){info.version=JACOPO_V39_VERSION;if(guide)info.description=guide.summary;}
  if(catalog){catalog.version=JACOPO_V39_VERSION;if(guide)catalog.description=guide.summary;}
 }
 const packInfo=V6_CATALOG.find(item=>item.id==='jacopo-pack');
 if(packInfo){packInfo.version=JACOPO_V39_VERSION;packInfo.description='Pack Jacopo OS V39 : Texte, Tableur, Présentation et PDF avec aide intégrée et finition Golden Gate.';}
 V7_APP_VERSIONS['jacopo-pack']=JACOPO_V39_VERSION;
 v39PinDockBottom();
}
const v39SavePrefsBase=savePrefs;
savePrefs=async function(patch={}){
 const safePatch={...(patch||{})};delete safePatch.dockPosition;delete safePatch.dockSide;delete safePatch.dockPlacement;
 const result=await v39SavePrefsBase(safePatch);
 v39PinDockBottom();
 return result;
};
const v39InitializeWorkspaceBase=initializeWorkspace;
initializeWorkspace=async function(){
 const result=await v39InitializeWorkspaceBase();
 try{v39ApplyWorkspace();}catch(error){console.warn('Initialisation V39 partielle',error);}
 return result;
};
const v39RenderAppBase=renderApp;
renderApp=function(app,extra={}){
 const result=v39RenderAppBase(app,extra);
 const enhance=()=>{
  try{v39ApplyWorkspace();v39EnhanceWindow(state.windows.get(app)?.el);}
  catch(error){console.warn('Finition V39 partielle',error);}
 };
 if(result&&typeof result.then==='function')return result.then(value=>{requestAnimationFrame(enhance);setTimeout(enhance,220);return value;});
 requestAnimationFrame(enhance);setTimeout(enhance,220);return result;
};
const v39ApplyPrefsBase=applyPrefs;
applyPrefs=function(){
 const result=v39ApplyPrefsBase();
 try{v39PinDockBottom();}catch(error){console.warn('Position du Dock V39 partielle',error);}
 return result;
};
document.addEventListener('keydown',event=>{
 const mod=event.ctrlKey||event.metaKey;
 if(event.key==='F1'){
  const win=activeWindow()?.el;
  if(win){event.preventDefault();event.stopPropagation();v39OpenHelp(win);}
  return;
 }
 if(mod&&event.shiftKey&&event.key.toLowerCase()==='e'){
  const win=activeWindow()?.el;
  if(win){event.preventDefault();event.stopPropagation();v39TriggerExport(win);}
 }
},true);
setTimeout(()=>{try{v39ApplyWorkspace();state.windows?.forEach(win=>v39EnhanceWindow(win.el));}catch(error){console.warn('Initialisation visuelle V39 partielle',error);}},1700);


/* ───────────────── Jacopo OS Portal V40 — corrections de parcours réels ───────────────── */
const v40Version=JACOPO_V40_VERSION;
const v40IconFiles=V40_APP_ICON_FILES;
const v40IconPalette={
 'studio-photo':['#d58d70','#8d466c'],'jacopo-draw':['#db91a8','#8e456b'],'jacopo-video':['#8878d8','#433e91'],translator:['#72aeb0','#356f85'],'jacopo-pack':['#8da8e7','#425b9d']
};
Object.assign(V6_LOGO_COLORS,v40IconPalette);
function v40PhysicalAppIcon(appId){
  const path=appIconPathV40(appId);
  if(!path)return '<span class="jacopo-icon-missing" aria-hidden="true"></span>';
  const label=v6AppLabel(appId);
  return `<img class="jacopo-app-logo" src="${path}" alt="${escapeHtml(label)}" loading="lazy" decoding="async">`;
}
v6Logo=v40PhysicalAppIcon;
v6Icon=v40PhysicalAppIcon;
const v40IconSvgBase=iconSvg;
iconSvg=function(name){return v40IconFiles[name]?v40PhysicalAppIcon(name):v40IconSvgBase(name);};
function v40ApplyAllAppLogos(){
  const apply=(host,id)=>{
    if(!host||!id||!v40IconFiles[id])return;
    const path=`../assets/icons/apps/${v40IconFiles[id]}`;
    const existing=host.querySelector('img.jacopo-app-logo');
    if(existing&&existing.getAttribute('src')===path)return;
    host.innerHTML=v40PhysicalAppIcon(id);
  };
  document.querySelectorAll('.desktop-icon[data-kind="app"][data-id],.desktop-icon[data-app]').forEach(button=>apply(button.querySelector('.app-glyph'),button.dataset.id||button.dataset.app));
  document.querySelectorAll('#dock .dock-app[data-app]').forEach(button=>apply(button.querySelector('.app-glyph'),button.dataset.app));
  document.querySelectorAll('.search-result[data-app]').forEach(button=>apply(button.querySelector('.search-result-icon'),button.dataset.app));
  document.querySelectorAll('.launch-app[data-launch]').forEach(button=>apply(button.querySelector('.launch-icon'),button.dataset.launch));
  document.querySelectorAll('.os-window[data-app]').forEach(win=>{
    const id=win.dataset.app;
    const mark=win.querySelector('.window-app-mark');
    if(mark)apply(mark,id);
  });
  document.querySelectorAll('.v6-store-card,.v6-detail-hero,.v6-system-app-row,.v6-stage-thumb').forEach(card=>{
    const name=(card.querySelector('h3,h2')?.textContent||card.querySelector('b')?.textContent||'').trim();
    const icon=card.querySelector('.v6-card-icon,.v6-detail-icon,.v6-system-app-icon,.v6-stage-thumb');
    if(!icon)return;
    const catalog=V6_CATALOG.find(item=>item.name===name);
    if(catalog)apply(icon,catalog.id);
  });
}
v6ApplyAllAppLogos=v40ApplyAllAppLogos;
v9RefreshLogos=v40ApplyAllAppLogos;
const v40RenderDesktopBase=renderDesktopIcons;
renderDesktopIcons=function(){const result=v40RenderDesktopBase();v40ApplyAllAppLogos();return result;};
const v40RenderLaunchpadBase=renderLaunchpadV6;
renderLaunchpadV6=function(query=''){const result=v40RenderLaunchpadBase(query);v40ApplyAllAppLogos();return result;};
const v40OpenAppBase=openApp;
openApp=function(app,extra={}){const result=v40OpenAppBase(app,extra);requestAnimationFrame(v40ApplyAllAppLogos);return result;};
if(typeof MutationObserver!=='undefined'){
  let v40LogoFrame=0;
  const v40LogoObserver=new MutationObserver(()=>{if(v40LogoFrame)return;v40LogoFrame=requestAnimationFrame(()=>{v40LogoFrame=0;v40ApplyAllAppLogos();});});
  v40LogoObserver.observe(document.body,{childList:true,subtree:true});
}

/* Déverrouillage V40 : un seul formulaire natif, un seul gestionnaire submit, état de validation sérialisé. */
let v40UnlockPending=false;
function v40PasswordStatus(record){return normalizePasswordRecordV40(record).status;}
async function v40VerifyPassword(password,record){return verifyPasswordRecordV40(password,record);}
function v40LockScreenMarkup(){
  const record=state.prefs.v8LockPassword,status=v40PasswordStatus(record),configured=status!=='none',corrupt=status==='corrupt';
  return `<div class="v7-lock-backdrop"></div><div class="v7-lock-content v9-lock-content v40-lock-content"><div class="v7-lock-top"><span class="v7-lock-brand"><img src="../assets/icons/jacopo-mark.svg" alt=""><b>Jacopo OS</b></span><span>Votre espace personnel</span></div><div class="v7-lock-center"><img id="v7-lock-avatar" alt=""><div class="v7-lock-time" id="v7-lock-time">--:--</div><div class="v7-lock-date" id="v7-lock-date"></div><div class="v7-lock-widgets" id="v7-lock-widgets"></div><form id="v40-unlock-form" class="v40-unlock-form" ${configured&&!corrupt?'':'hidden'}><label for="v40-lock-password">Mot de passe Jacopo OS</label><input id="v40-lock-password" name="password" type="password" autocomplete="current-password" placeholder="Saisissez votre mot de passe" spellcheck="false" required><small id="v40-lock-error" class="v40-lock-error" aria-live="polite">${corrupt?'Le vérificateur est illisible. Récupérez votre accès avec Google.':''}</small><button class="primary-button" id="v40-unlock-submit" type="submit">Déverrouiller le bureau <span aria-hidden="true">↗</span></button></form><button type="button" class="primary-button v7-unlock" id="v40-resume" ${configured?'hidden':''}>Reprendre le bureau</button><button type="button" class="v40-lock-recovery" id="v40-google-recovery" ${configured?'':'hidden'}>Récupérer l’accès avec Google</button><small>Protection visuelle locale uniquement : ce verrou ne remplace pas la sécurité de votre appareil ni celle de votre compte Google.</small></div><div class="v7-lock-bottom"><span id="v7-lock-user">Session personnelle</span><button type="button" id="v40-lock-logout">Se déconnecter</button></div></div>`;
}
function v40LockNow(){
  if(state.v7Locked)return;
  state.v7Locked=true;
  document.getElementById('v7-lock-screen')?.remove();
  if(state.v9LockClock)clearInterval(state.v9LockClock);
  const overlay=document.createElement('section');overlay.id='v7-lock-screen';overlay.className='v7-lock-screen';overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-label','Écran de verrouillage');overlay.innerHTML=v40LockScreenMarkup();
  document.body.append(overlay);
  const avatar=overlay.querySelector('#v7-lock-avatar');avatar.src=state.user?.photoURL||'../assets/icons/jacopo-mark.svg';
  overlay.querySelector('#v7-lock-user').textContent=state.user?.displayName||state.user?.email||'Session Jacopo OS';
  const itemCount=(state.items||[]).filter(item=>!item.deleted).length;
  const widgets=overlay.querySelector('#v7-lock-widgets');widgets.innerHTML=`<div><b>${itemCount}</b><span>éléments dans votre espace</span></div>`;
  const updateClock=()=>{const now=new Date();overlay.querySelector('#v7-lock-time').textContent=now.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'});overlay.querySelector('#v7-lock-date').textContent=now.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});};
  updateClock();state.v40LockClock=setInterval(()=>{if(!overlay.isConnected){clearInterval(state.v40LockClock);return;}updateClock();},1000);
  const form=overlay.querySelector('#v40-unlock-form');
  form.addEventListener('submit',event=>{event.preventDefault();event.stopPropagation();v40Unlock();});
  overlay.querySelector('#v40-resume').addEventListener('click',()=>v40Unlock());
  overlay.querySelector('#v40-google-recovery').addEventListener('click',event=>v9RecoverWithGoogle(event.currentTarget));
  overlay.querySelector('#v40-lock-logout').addEventListener('click',()=>logout());
  document.getElementById('desktop-shell')?.classList.add('v7-is-locked');
  ['search-panel','control-panel','launchpad','mission-control','menubar-menu','context-menu'].forEach(id=>document.getElementById(id)?.classList.add('hidden'));
  document.querySelectorAll('.v6-feature-panel').forEach(panel=>panel.remove());
  requestAnimationFrame(()=>{
    const input=overlay.querySelector('#v40-lock-password');
    if(input&&!input.closest('form').hidden)input.focus();else overlay.querySelector('#v40-resume').focus();
  });
}
async function v40Unlock(){
  if(!state.v7Locked||v40UnlockPending)return false;
  const overlay=document.getElementById('v7-lock-screen');if(!overlay)return false;
  const record=state.prefs.v8LockPassword,status=v40PasswordStatus(record),form=overlay.querySelector('#v40-unlock-form'),input=overlay.querySelector('#v40-lock-password'),error=overlay.querySelector('#v40-lock-error'),button=overlay.querySelector('#v40-unlock-submit');
  if(status==='corrupt'){
    if(error)error.textContent='Le vérificateur enregistré est endommagé. Utilisez la récupération Google.';
    overlay.querySelector('#v40-google-recovery')?.focus();return false;
  }
  if(status==='valid'){
    const password=input?.value||'';
    if(!password){if(error)error.textContent='Saisissez votre mot de passe.';input?.focus();return false;}
    v40UnlockPending=true;if(button)button.disabled=true;if(error)error.textContent='Vérification en cours…';
    let valid=false;
    try{valid=await v40VerifyPassword(password,record);}
    catch(problem){if(error)error.textContent=problem.message||'La vérification a échoué. Réessayez ou récupérez votre accès avec Google.';}
    finally{v40UnlockPending=false;if(button)button.disabled=false;}
    if(!valid){if(error&&(!error.textContent||error.textContent==='Vérification en cours…'))error.textContent='Mot de passe incorrect. Réessayez.';if(input){input.value='';input.focus();}form?.classList.remove('v9-shake');void form?.offsetWidth;form?.classList.add('v9-shake');sound('error');return false;}
    if(!record.version||!record.algorithm){
      try{const migrated=await v9MakePasswordRecord(password);v9SavePasswordRecord(migrated).catch(problem=>console.warn('Migration PBKDF2 V40 différée',problem));}
      catch(problem){console.warn('Migration PBKDF2 V40 différée',problem);}
    }
  }
  if(state.v40LockClock)clearInterval(state.v40LockClock);
  state.v7Locked=false;document.getElementById('desktop-shell')?.classList.remove('v7-is-locked');
  overlay.style.pointerEvents='none';overlay.classList.add('v7-unlocking');
  window.setTimeout(()=>{if(overlay.isConnected)overlay.remove();},170);
  sound('success');const active=activeWindow?.();if(active?.el)focusWindow(active.el);
  return true;
}
v7Lock=v40LockNow;
v7Unlock=v40Unlock;
function v40BindPasswordForm(host){
  const form=host.querySelector('#v8-password-form'),message=host.querySelector('#v8-password-message');
  if(form&&!form.dataset.v40Bound){
    form.dataset.v40Bound='1';
    form.onsubmit=async event=>{
      event.preventDefault();if(form.dataset.v40Busy==='1')return;form.dataset.v40Busy='1';
      const submit=form.querySelector('button[type="submit"]');if(submit)submit.disabled=true;
      const values=new FormData(form),current=String(values.get('current')||''),next=String(values.get('next')||''),confirmValue=String(values.get('confirm')||'');
      try{
        const existing=state.prefs.v8LockPassword;
        if(existing){if(v40PasswordStatus(existing)!=='valid')throw new Error('Vérificateur illisible. Utilisez la récupération Google avant de définir un nouveau mot de passe.');if(!await v40VerifyPassword(current,existing))throw new Error('Le mot de passe actuel est incorrect.');}
        if(next.length<8)throw new Error('Choisissez au moins 8 caractères.');
        if(next!==confirmValue)throw new Error('Les deux nouveaux mots de passe ne correspondent pas.');
        const record=await v9MakePasswordRecord(next);await v9SavePasswordRecord(record);
        if(message)message.textContent='Mot de passe enregistré. Le vérificateur PBKDF2 salé est synchronisé dans Firestore.';
        notify('Jacopo OS','Mot de passe de verrouillage mis à jour.','success');
        v8RenderSettings(host.closest('.window-content'));
      }catch(problem){if(message)message.textContent=problem.message||'Enregistrement impossible.';}
      finally{form.dataset.v40Busy='0';if(submit)submit.disabled=false;}
    };
  }
  const remove=host.querySelector('#v8-remove-password');
  if(remove&&!remove.dataset.v40Bound){remove.dataset.v40Bound='1';remove.onclick=async()=>{
    if(remove.dataset.v40Busy==='1')return;remove.dataset.v40Busy='1';remove.disabled=true;
    try{const current=form?.elements?.current?.value||'';const record=state.prefs.v8LockPassword;if(!record||v40PasswordStatus(record)!=='valid'||!await v40VerifyPassword(current,record))throw new Error('Le mot de passe actuel est incorrect.');if(!confirm('Retirer le mot de passe de verrouillage ?'))return;await v9SavePasswordRecord(null);notify('Jacopo OS','Mot de passe local retiré.','success');v8RenderSettings(host.closest('.window-content'));}
    catch(problem){if(message)message.textContent=problem.message||'Retrait impossible.';}
    finally{remove.dataset.v40Busy='0';remove.disabled=false;}
  };}
  const lock=host.querySelector('#v8-lock-now');if(lock)lock.onclick=v40LockNow;
  const recovery=host.querySelector('#v9-settings-recovery');if(recovery)recovery.onclick=event=>v9RecoverWithGoogle(event.currentTarget);
}
v8BindPasswordForm=v40BindPasswordForm;

/* Corbeille V40 : mise à jour optimiste et synchronisation Drive/Firestore avec rollback. */
async function v40TrashItem(itemId){
  const result=await trashItemOptimisticV40({
    session:state,itemId,
    hasDriveToken:()=>driveReady(),
    driveApi,
    updateFirestore:async id=>state.fb.updateDoc(state.fb.doc(itemsRef(),id),{deleted:true,deletedAt:state.fb.serverTimestamp(),updatedAt:state.fb.serverTimestamp()}),
    render:()=>{renderDesktopIcons();try{refreshOpenWindows();}catch(error){console.warn('Rafraîchissement après corbeille',error);}},
    notify:(title,message,kind)=>notify(title,message,kind),
    sound:()=>sound('trash')
  });
  return result.ok;
}
trashItem=v40TrashItem;
const v40ItemDropBase=v5HandleItemDrop;
v5HandleItemDrop=async function(itemId,target){
  if(target?.type==='trash'){await v40TrashItem(itemId);return;}
  return v40ItemDropBase(itemId,target);
};

/* Bureau V40 : suivi pointeur avec hit-test réel sur la cible du Dock. */
bindDesktopIconInteractions=function(container){
  if(!container)return;
  container.querySelectorAll('.desktop-icon').forEach(button=>{
    const isFile=button.dataset.kind==='item';
    if(isFile)button.draggable=false;
    button.addEventListener('dragstart',event=>{if(isFile)event.preventDefault();});
    button.addEventListener('pointerdown',event=>{
      if(event.button!==0||event.target.closest('button:not(.desktop-icon)'))return;
      state.desktopDrag={button,pointerId:event.pointerId,startX:event.clientX,startY:event.clientY,left:parseFloat(button.style.left)||0,top:parseFloat(button.style.top)||0,moved:false,isFile};
      container.querySelectorAll('.desktop-icon.selected').forEach(other=>other.classList.remove('selected'));
      button.classList.add('selected');button.setPointerCapture?.(event.pointerId);
    });
    button.addEventListener('pointermove',event=>{
      const drag=state.desktopDrag;if(!drag||drag.button!==button||drag.pointerId!==event.pointerId)return;
      const dx=event.clientX-drag.startX,dy=event.clientY-drag.startY;
      if(!drag.moved&&Math.hypot(dx,dy)<6)return;
      drag.moved=true;button.classList.add('dragging');
      if(drag.isFile)button.style.pointerEvents='none';
      button.style.left=Math.max(0,Math.min(container.clientWidth-button.offsetWidth,drag.left+dx))+'px';
      button.style.top=Math.max(0,Math.min(container.clientHeight-button.offsetHeight,drag.top+dy))+'px';
      if(drag.isFile){
        const dock=document.getElementById('dock');if(event.clientY>innerHeight-180)dock?.classList.add('dock-revealed');
        const target=document.elementFromPoint(event.clientX,event.clientY),trash=target?.closest?.('#dock-trash'),app=target?.closest?.('#dock .dock-app[data-app]');
        dock?.querySelectorAll('.dock-drop-target,.dock-trash-drop').forEach(node=>node.classList.remove('dock-drop-target','dock-trash-drop'));
        if(trash)trash.classList.add('dock-drop-target','dock-trash-drop');else if(app)app.classList.add('dock-drop-target');
      }
    });
    const finish=async event=>{
      const drag=state.desktopDrag;if(!drag||drag.button!==button||drag.pointerId!==event.pointerId)return;
      state.desktopDrag=null;button.classList.remove('dragging');button.style.pointerEvents='';
      const dock=document.getElementById('dock');
      if(drag.isFile&&drag.moved){
        state.desktopSuppressClick=true;setTimeout(()=>state.desktopSuppressClick=false,280);
        const target=document.elementFromPoint(event.clientX,event.clientY),trash=target?.closest?.('#dock-trash'),app=target?.closest?.('#dock .dock-app[data-app]');
        dock?.querySelectorAll('.dock-drop-target,.dock-trash-drop').forEach(node=>node.classList.remove('dock-drop-target','dock-trash-drop'));
        dock?.classList.remove('dock-revealed');
        if(trash)await v5HandleItemDrop(button.dataset.id,{type:'trash',el:trash});
        else if(app)await v5HandleItemDrop(button.dataset.id,{type:'app',app:app.dataset.app,el:app});
        else{button.style.left=`${drag.left}px`;button.style.top=`${drag.top}px`;notify('Déplacement annulé','Déposez le fichier sur une application ou la corbeille du Dock.');}
        return;
      }
      if(drag.moved){
        state.desktopSuppressClick=true;setTimeout(()=>state.desktopSuppressClick=false,250);
        const position={x:Math.round(parseFloat(button.style.left)||0),y:Math.round(parseFloat(button.style.top)||0)};
        try{await savePrefs({desktopPositions:{...(state.prefs.desktopPositions||{}),[`app:${button.dataset.id}`]:position}});notify('Bureau','Position de l’application synchronisée.');}
        catch(problem){button.style.left=`${drag.left}px`;button.style.top=`${drag.top}px`;notify('Position non enregistrée',codeMessage(problem),'error');}
      }
    };
    button.addEventListener('pointerup',finish);button.addEventListener('pointercancel',event=>{const drag=state.desktopDrag;if(drag?.button===button){button.style.left=`${drag.left}px`;button.style.top=`${drag.top}px`;button.style.pointerEvents='';button.classList.remove('dragging');state.desktopDrag=null;document.getElementById('dock')?.querySelectorAll('.dock-drop-target,.dock-trash-drop').forEach(node=>node.classList.remove('dock-drop-target','dock-trash-drop'));}});
    button.addEventListener('click',event=>{if(state.desktopSuppressClick){event.preventDefault();event.stopPropagation();}});
    button.addEventListener('dblclick',event=>{if(state.desktopSuppressClick){event.preventDefault();return;}if(button.dataset.kind==='app')openApp(button.dataset.id);else openItem(button.dataset.id);});
    button.addEventListener('contextmenu',event=>{event.preventDefault();event.stopPropagation();if(button.dataset.kind==='item')showItemContext(event.clientX,event.clientY,button.dataset.id);else showContext(event.clientX,event.clientY,[['Ouvrir',()=>openApp(button.dataset.id)],['Réinitialiser la position',async()=>{const positions={...(state.prefs.desktopPositions||{})};delete positions[`app:${button.dataset.id}`];await savePrefs({desktopPositions:positions});renderDesktopIcons();}]]);});
  });
};

/* Navigateur V40 : recherche intégrée (Wikipédia), Google en externe, pages bloquées expliquées en français. */
function v40BrowserTab(){let tab=state.browserTabs.find(item=>item.id===state.activeBrowserTab)||state.browserTabs[0];if(!tab){tab={id:`v40-${Date.now()}-${Math.random().toString(36).slice(2,8)}`,url:'',title:'Nouvel onglet',history:[],index:-1};state.browserTabs.push(tab);}state.activeBrowserTab=tab.id;return tab;}
function v40BrowserTitle(url){try{return new URL(url).hostname.replace(/^www\./,'')||'Nouvel onglet';}catch{return 'Recherche';}}
function v40SearchUrls(query){return browserSearchExternalUrlsV40(query);}
function v40OpenExternal(url){if(!url)return false;let safeUrl;try{safeUrl=new URL(url,location.href);if(!['http:','https:'].includes(safeUrl.protocol))throw new Error('Protocole refusé');}catch{notify('Adresse externe','Cette adresse ne peut pas être ouverte.','error');return false;}const popup=window.open('about:blank','_blank');if(!popup){notify('Ouverture externe','Le navigateur a bloqué le nouvel onglet. Autorisez les fenêtres contextuelles puis réessayez.','warning');return false;}try{popup.opener=null;popup.location.replace(safeUrl.href);return true;}catch(error){console.warn('Ouverture externe impossible',error);notify('Ouverture externe','Impossible d’ouvrir cette adresse dans un nouvel onglet.','error');return false;}}
function v40PersistBrowserHistory(url,title){try{if(/^https?:\/\//i.test(url))v9PersistHistory(url,title);}catch(error){console.warn('Historique navigateur non synchronisé',error);}}
function renderBrowserV40(target){
  if(!target)return;
  target.__v8Dispose?.();
  if(!Array.isArray(state.browserTabs))state.browserTabs=[];
  if(!state.browserTabs.length){state.browserTabs=[{id:`v40-${Date.now()}`,url:'',title:'Nouvel onglet',history:[],index:-1}];state.activeBrowserTab=state.browserTabs[0].id;}
  target.innerHTML=`<div class="v9-browser v40-browser"><div class="v40-browser-tabs" data-v40-tabs></div><div class="v40-browser-toolbar"><button type="button" class="tool-button" data-v40-back aria-label="Retour" title="Retour">←</button><button type="button" class="tool-button" data-v40-forward aria-label="Avance" title="Avance">→</button><button type="button" class="tool-button" data-v40-reload aria-label="Recharger" title="Recharger">↻</button><button type="button" class="tool-button" data-v40-home aria-label="Accueil" title="Accueil">⌂</button><form data-v40-address-form><input type="text" data-v40-address aria-label="Adresse ou recherche" autocomplete="off" spellcheck="false" placeholder="Rechercher sur le Web ou saisir une adresse"><button type="submit" class="primary-button">Aller</button></form><button type="button" class="tool-button" data-v40-google title="Ouvrir Google dans le navigateur par défaut">Google</button><button type="button" class="tool-button" data-v40-favorite title="Ajouter aux favoris">☆</button><button type="button" class="tool-button" data-v40-history title="Historique">◷</button><button type="button" class="tool-button" data-v40-external title="Ouvrir dans le navigateur par défaut (Chrome si défini comme navigateur par défaut)">↗</button><button type="button" class="tool-button" data-v40-new title="Nouvel onglet">＋</button></div><div class="v9-browser-bookmarks v40-bookmarks" data-v40-bookmarks></div><div class="v40-browser-state v9-browser-state" data-v40-state role="status">Prêt</div><div class="v40-browser-stage" data-v40-stage></div><aside class="v40-browser-history" data-v40-history-panel hidden><header><b>Historique récent</b><button type="button" data-v40-history-close aria-label="Fermer">×</button></header><div data-v40-history-list></div></aside></div>`;
  const tabs=target.querySelector('[data-v40-tabs]'),address=target.querySelector('[data-v40-address]'),stage=target.querySelector('[data-v40-stage]'),status=target.querySelector('[data-v40-state]'),historyPanel=target.querySelector('[data-v40-history-panel]');
  let frameTimer=0,searchController=null;
  const active=()=>v40BrowserTab();
  const drawTabs=()=>{
    const tab=active();tabs.replaceChildren();
    state.browserTabs.forEach(entry=>{
      const wrap=document.createElement('div');wrap.className=`v40-browser-tab ${entry.id===tab.id?'active':''}`;
      const select=document.createElement('button');select.type='button';select.textContent=entry.title||'Nouvel onglet';select.title=entry.url||entry.title||'';select.addEventListener('click',()=>{state.activeBrowserTab=entry.id;drawActive();});
      const close=document.createElement('button');close.type='button';close.textContent='×';close.setAttribute('aria-label','Fermer l’onglet');close.addEventListener('click',()=>{state.browserTabs=state.browserTabs.filter(item=>item.id!==entry.id);if(!state.browserTabs.length)state.browserTabs.push({id:`v40-${Date.now()}`,url:'',title:'Nouvel onglet',history:[],index:-1});if(state.activeBrowserTab===entry.id)state.activeBrowserTab=state.browserTabs[state.browserTabs.length-1].id;drawActive();});
      wrap.append(select,close);tabs.append(wrap);
    });
    target.querySelector('[data-v40-back]').disabled=tab.index<=0;
    target.querySelector('[data-v40-forward]').disabled=tab.index<0||tab.index>=tab.history.length-1;
    address.value=tab.url?.startsWith('search:')?decodeURIComponent(tab.url.slice(7)):tab.url||'';
  };
  const pushHistory=(tab,url)=>{tab.history=Array.isArray(tab.history)?tab.history:[];tab.history=tab.history.slice(0,tab.index+1);tab.history.push(url);tab.index=tab.history.length-1;};
  const externalButtons=(queryOrUrl)=>{
    const block=document.createElement('div');block.className='v40-browser-blocked';
    const heading=document.createElement('h2');heading.textContent='Cette page doit être ouverte à l’extérieur';
    const message=document.createElement('p');message.textContent=queryOrUrl.reason||'Le site empêche l’affichage dans une fenêtre intégrée. Ce n’est pas une panne de Jacopo OS. Le bouton ouvre le navigateur par défaut de l’ordinateur.';
    const actions=document.createElement('div');actions.className='v40-browser-actions';
    const open=document.createElement('button');open.type='button';open.className='primary-button';open.textContent='Ouvrir dans Chrome ↗';open.title='Ouvre un nouvel onglet dans le navigateur système par défaut (Chrome si défini par défaut).';open.addEventListener('click',()=>v40OpenExternal(queryOrUrl.url));
    const back=document.createElement('button');back.type='button';back.className='tool-button';back.textContent='Retour à l’accueil';back.addEventListener('click',showHome);
    actions.append(open,back);block.append(heading,message,actions);stage.append(block);
  };
  const showHome=()=>{
    const tab=active();tab.url='';tab.title='Nouvel onglet';state.browserUrl='';drawTabs();stage.replaceChildren();
    const home=document.createElement('section');home.className='v40-browser-home';
    const hero=document.createElement('div');hero.className='v40-browser-hero';hero.innerHTML='<img src="../assets/icons/jacopo-mark.svg" alt=""><div><h2>Bienvenue dans le Navigateur</h2><p class="v40-browser-muted">Une recherche ou une adresse, au même endroit.</p></div>';
    const searchForm=document.createElement('form');searchForm.className='v40-browser-searchbox';searchForm.innerHTML='<input type="search" aria-label="Recherche Web" placeholder="Que recherchez-vous ?"><button type="submit" class="primary-button">Rechercher</button>';
    searchForm.addEventListener('submit',event=>{event.preventDefault();address.value=searchForm.querySelector('input').value;navigate();});
    const info=document.createElement('p');info.className='v40-browser-muted';info.textContent='La recherche intégrée affiche des résultats encyclopédiques français. Google et les connexions Google s’ouvrent dans un onglet externe, car Google interdit leur affichage intégré.';
    const shortcuts=document.createElement('div');shortcuts.className='v40-browser-shortcuts';
    [['Ouvrir Google','https://www.google.com/'],['DuckDuckGo','https://duckduckgo.com/'],['Wikipédia','https://fr.wikipedia.org/']].forEach(([label,url])=>{const button=document.createElement('button');button.type='button';button.className='tool-button';button.textContent=label;button.addEventListener('click',()=>navigateToUrl(url));shortcuts.append(button);});
    home.append(hero,searchForm,info,shortcuts);stage.append(home);status.textContent='Nouvel onglet';
  };
  const showSearch=async query=>{
    const tab=active(),tabId=tab.id;searchController?.abort();searchController=new AbortController();stage.replaceChildren();status.textContent='Recherche en cours…';
    const heading=document.createElement('div');heading.className='v40-browser-hero';heading.innerHTML='<div><h2>Résultats de recherche</h2><p class="v40-browser-muted"></p></div>';heading.querySelector('p').textContent=`Recherche encyclopédique : ${query}`;
    const actions=document.createElement('div');actions.className='v40-browser-actions';
    const google=document.createElement('button');google.type='button';google.className='primary-button';google.textContent='Rechercher sur Google dans Chrome ↗';google.addEventListener('click',()=>v40OpenExternal(v40SearchUrls(query).google));
    const duck=document.createElement('button');duck.type='button';duck.className='tool-button';duck.textContent='Rechercher sur DuckDuckGo ↗';duck.addEventListener('click',()=>v40OpenExternal(v40SearchUrls(query).duckduckgo));actions.append(google,duck);
    const list=document.createElement('div');list.className='v40-result-list';const host=document.createElement('section');host.className='v40-search-results';host.append(heading,actions,list);stage.append(host);
    try{
      const response=await fetch(wikipediaSearchUrlV40(query),{signal:searchController.signal,headers:{Accept:'application/json'}});
      if(!response.ok)throw new Error(`Le service de recherche a répondu ${response.status}.`);
      const payload=await response.json();if(active().id!==tabId)return;
      const pages=Object.values(payload.query?.pages||{}).sort((a,b)=>(a.index??0)-(b.index??0));
      if(!pages.length){const empty=document.createElement('p');empty.className='v40-browser-muted';empty.textContent='Aucun résultat encyclopédique trouvé. Essayez Google ou DuckDuckGo dans un nouvel onglet.';list.append(empty);}
      pages.forEach(page=>{const item=document.createElement('button');item.type='button';item.className='v40-search-result';const title=document.createElement('strong');title.textContent=page.title||'Résultat';const excerpt=document.createElement('span');excerpt.textContent=(page.extract||'Ouvrir la fiche Wikipédia.').slice(0,380);item.append(title,excerpt);item.addEventListener('click',()=>navigateToUrl(`https://fr.wikipedia.org/?curid=${encodeURIComponent(page.pageid)}`));list.append(item);});
      status.textContent=`${pages.length} résultat(s) encyclopédique(s) · Wikipédia`; 
    }catch(error){if(error.name==='AbortError')return;const failed=document.createElement('p');failed.className='v40-browser-muted';failed.textContent='La recherche intégrée est momentanément indisponible. Utilisez les boutons Google ou DuckDuckGo pour poursuivre.';list.append(failed);status.textContent='Service de recherche indisponible';}
  };
  const navigateToUrl=(url,record=true)=>{
    const tab=active();const classification=classifyEmbeddedUrlV40(url);
    tab.url=url;tab.title=v40BrowserTitle(url);state.browserUrl=url;
    if(record)pushHistory(tab,url);drawTabs();stage.replaceChildren();searchController?.abort();
    if(!classification.allowed){externalButtons({url,reason:classification.reason});status.textContent='Ouverture externe requise';v40PersistBrowserHistory(url,tab.title);return;}
    const wrapper=document.createElement('div');wrapper.className='v40-browser-frame-wrap';const frame=document.createElement('iframe');frame.className='v40-browser-iframe';frame.title=`Page ${tab.title}`;frame.referrerPolicy='strict-origin-when-cross-origin';frame.setAttribute('sandbox','allow-forms allow-scripts allow-popups allow-popups-to-escape-sandbox allow-downloads');
    const warning=document.createElement('div');warning.className='v40-browser-frame-warning';const text=document.createElement('span');text.textContent='Certains sites bloquent les fenêtres intégrées. Si la page est vide ou incomplète, ouvrez-la dans Chrome.';const external=document.createElement('button');external.type='button';external.className='primary-button';external.textContent='Ouvrir dans Chrome ↗';external.addEventListener('click',()=>v40OpenExternal(tab.url));warning.append(text,external);wrapper.append(frame,warning);stage.append(wrapper);
    status.textContent=`Chargement de ${tab.title}…`;
    if(frameTimer)clearTimeout(frameTimer);frameTimer=setTimeout(()=>{if(!frame.isConnected)return;status.textContent='Le site peut limiter l’intégration. Utilisez « Ouvrir dans Chrome » si nécessaire.';},7000);
    frame.addEventListener('load',()=>{if(frameTimer)clearTimeout(frameTimer);status.textContent='Réponse du site reçue · la page reste isolée du bureau.';});
    frame.addEventListener('error',()=>{status.textContent='Impossible de charger cette page intégrée. Ouvrez-la dans Chrome.';});
    frame.src=url;v40PersistBrowserHistory(url,tab.title);
  };
  const navigate=()=>{
    const resolved=resolveBrowserInputV40(address.value);
    if(resolved.kind==='home'){showHome();return;}
    if(resolved.kind==='search'){
      const tab=active(),stored=`search:${encodeURIComponent(resolved.query)}`;tab.url=stored;tab.title=`Recherche : ${resolved.query.slice(0,35)}`;state.browserUrl=stored;pushHistory(tab,stored);drawTabs();showSearch(resolved.query);return;
    }
    navigateToUrl(resolved.url,true);
  };
  const drawActive=()=>{
    const tab=active();drawTabs();
    if(!tab.url){showHome();return;}
    if(tab.url.startsWith('search:')){showSearch(decodeURIComponent(tab.url.slice(7)));return;}
    navigateToUrl(tab.url,false);
  };
  target.querySelector('[data-v40-address-form]').addEventListener('submit',event=>{event.preventDefault();navigate();});
  target.querySelector('[data-v40-back]').addEventListener('click',()=>{const tab=active();if(tab.index>0){tab.index-=1;tab.url=tab.history[tab.index];drawActive();}});
  target.querySelector('[data-v40-forward]').addEventListener('click',()=>{const tab=active();if(tab.index<tab.history.length-1){tab.index+=1;tab.url=tab.history[tab.index];drawActive();}});
  target.querySelector('[data-v40-reload]').addEventListener('click',()=>drawActive());
  target.querySelector('[data-v40-home]').addEventListener('click',showHome);
  target.querySelector('[data-v40-google]').addEventListener('click',()=>v40OpenExternal('https://www.google.com/'));
  target.querySelector('[data-v40-external]').addEventListener('click',()=>{const tab=active();const url=tab.url?.startsWith('search:')?v40SearchUrls(decodeURIComponent(tab.url.slice(7))).google:tab.url||'https://www.google.com/';v40OpenExternal(url);});
  target.querySelector('[data-v40-favorite]').addEventListener('click',()=>{const tab=active();if(!/^https?:\/\//i.test(tab.url||''))return notify('Favoris','Ouvrez une page Web avant de l’ajouter aux favoris.');addBookmark(tab);});
  target.querySelector('[data-v40-new]').addEventListener('click',()=>{const tab={id:`v40-${Date.now()}-${Math.random().toString(36).slice(2,8)}`,url:'',title:'Nouvel onglet',history:[],index:-1};state.browserTabs.push(tab);state.activeBrowserTab=tab.id;showHome();});
  target.querySelector('[data-v40-history]').addEventListener('click',()=>{const list=historyPanel.querySelector('[data-v40-history-list]');list.replaceChildren();const entries=state.prefs.v9BrowserHistory||[];if(!entries.length){const empty=document.createElement('p');empty.textContent='Aucune page récente.';list.append(empty);}entries.forEach(entry=>{const item=document.createElement('button');item.type='button';const label=document.createElement('b');label.textContent=entry.title||v40BrowserTitle(entry.url);const url=document.createElement('small');url.textContent=entry.url;item.append(label,url);item.addEventListener('click',()=>{navigateToUrl(entry.url);historyPanel.hidden=true;});list.append(item);});historyPanel.hidden=false;});
  target.querySelector('[data-v40-history-close]').addEventListener('click',()=>historyPanel.hidden=true);
  const bookmarkHost=target.querySelector('[data-v40-bookmarks]');bookmarkHost.replaceChildren();(state.bookmarks||[]).slice(0,12).forEach(bookmark=>{const button=document.createElement('button');button.type='button';button.className='browser-favorite';button.textContent=`☆ ${bookmark.title||v40BrowserTitle(bookmark.url)}`;button.title=bookmark.url;button.addEventListener('click',()=>navigateToUrl(bookmark.url));bookmarkHost.append(button);});
  drawActive();target.__v8Dispose=()=>{if(frameTimer)clearTimeout(frameTimer);searchController?.abort();};
}
renderBrowser=renderBrowserV40;

/* Thème global V40 : matérialité macOS uniquement pour les commandes, zones de travail nettes. */
function v40PinDockBottom(){
  const dock=document.getElementById('dock');if(!dock)return;
  dock.style.setProperty('position','absolute','important');dock.style.setProperty('top','auto','important');dock.style.setProperty('bottom','13px','important');dock.style.setProperty('left','50%','important');dock.style.setProperty('right','auto','important');dock.style.setProperty('transform','translateX(-50%)','important');dock.classList.remove('v6-dock-left','v6-dock-right');
}
function v40ApplyWorkspace(){
  document.documentElement.classList.add('v40-workspace');document.documentElement.dataset.jacopoVersion=v40Version;document.documentElement.dataset.jacopoCache=JACOPO_V40_CACHE;
  for(const entry of V17_APPLICATIONS){V7_APP_VERSIONS[entry.id]=JACOPO_V40_VERSION;const info=V6_APP_INFO[entry.id],catalog=V6_CATALOG.find(item=>item.id===entry.id);if(info)info.version=JACOPO_V40_VERSION;if(catalog)catalog.version=JACOPO_V40_VERSION;}
  const packInfo=V6_CATALOG.find(item=>item.id==='jacopo-pack');if(packInfo)packInfo.version=JACOPO_V40_VERSION;V7_APP_VERSIONS['jacopo-pack']=JACOPO_V40_VERSION;
  document.querySelectorAll('.os-window').forEach(win=>win.classList.add('v40-workspace-window'));
  v40PinDockBottom();v40ApplyAllAppLogos();
}
const v40ApplyPrefsBase=applyPrefs;
applyPrefs=function(){const result=v40ApplyPrefsBase();v40PinDockBottom();v40ApplyWorkspace();return result;};
const v40SavePrefsBase=savePrefs;
savePrefs=async function(patch={}){const safe={...(patch||{})};delete safe.dockPosition;delete safe.dockSide;delete safe.dockPlacement;const result=await v40SavePrefsBase(safe);v40PinDockBottom();return result;};
const v40InitializeWorkspaceBase=initializeWorkspace;
initializeWorkspace=async function(){const result=await v40InitializeWorkspaceBase();try{v40ApplyWorkspace();v40ApplyAllAppLogos();}catch(error){console.warn('Initialisation visuelle V40 partielle',error);}return result;};
const v40RenderAppBase=renderApp;
renderApp=function(app,extra={}){const result=v40RenderAppBase(app,extra);const finish=()=>{try{v40ApplyWorkspace();const win=state.windows.get(app)?.el;if(win){win.classList.add('v40-workspace-window');v40ApplyAllAppLogos();}}catch(error){console.warn('Finition V40 de l’application',app,error);}};if(result&&typeof result.then==='function')return result.then(value=>{requestAnimationFrame(finish);setTimeout(finish,180);return value;});requestAnimationFrame(finish);setTimeout(finish,180);return result;};
setTimeout(()=>{try{v40ApplyWorkspace();v40ApplyAllAppLogos();}catch(error){console.warn('Initialisation V40 différée',error);}},700);


/* ═════════════ Jacopo OS 41 — adaptateur : le moteur vit dans une fenêtre du bureau ═════════════
   Session, fichiers, préférences et jeton Drive viennent du bureau par le pont (os/bridge.js).
   Le moteur n'ouvre ni Firebase ni connexion Google de son côté. */
window.__engine(async (b,app,itemId)=>{
  const STUDIO=['jacopo-text','jacopo-sheet','jacopo-slides','jacopo-pdf','studio-photo','jacopo-draw','jacopo-video'];
  const live=(k,get)=>Object.defineProperty(state,k,{configurable:true,get,set(){}});
  state.user=b.user;state.fb={serverTimestamp:b.now};state.db={};state.ownerReady=true;
  live('items',()=>b.items);live('driveToken',()=>b.token);live('driveFolderId',()=>b.folder);live('bookmarks',()=>b.bookmarks);live('installedApps',()=>[...STUDIO,'translator']);
  addItem=d=>b.addItem(d);updateItem=(id,p)=>b.updateItem(id,p);
  notify=(t,m,k)=>b.notify(String(t),String(m||''),k);setSync=()=>{};sound=()=>{};renderDesktopIcons=()=>{};refreshOpenWindows=()=>{};saveWindowGeometry=()=>{};restoreWindowGeometry=()=>{};updateDock=()=>{};
  connectDrive=()=>b.needDrive();cleanupListeners=()=>{};v7Lock=v9LockNow=()=>{};openSearch=()=>{};
  const blob=driveBlob;
  driveBlob=async i=>{if(!await b.needDrive())throw new Error('Connectez Google Drive pour ouvrir ce fichier.');return blob(i);};
  v6DriveSave=(name,data,mime,id=null)=>b.save(name,data,mime,id);
  const theme=()=>{const p=b.prefs,d=b.dark();state.prefs={...state.prefs,...p,theme:d?'dark':'light'};document.documentElement.classList.toggle('jdark',d);document.body.classList.toggle('dark-ui',d);document.body.classList.toggle('light-ui',!d);document.documentElement.dataset.appearance=d?'dark':'light';document.documentElement.style.setProperty('--accent',p.accent||'#0a7aff');document.documentElement.style.setProperty('--gg-accent',p.accent||'#0a7aff');document.documentElement.style.setProperty('--accent-b',b.fill());};
  applyPrefs=theme;savePrefs=async p=>{state.prefs={...state.prefs,...p};const keep=Object.fromEntries(Object.entries(p||{}).filter(([k])=>/^v1[0-9]|^v[2-3][0-9]|^v8T/.test(k)));if(Object.keys(keep).length)b.setPrefs(keep);return true;};
  theme();b.on('prefs',theme);
  const openBase=openApp;openApp=(a,x={})=>STUDIO.includes(a)&&a===app?openBase(a,x):b.open(a,x);openItem=id=>b.openItem(id);
  openBase(app,itemId?{itemId}:{});
  const win=()=>state.windows.get(app)?.el;
  window.__josOpen=id=>{b.recent(id);b.title(b.items.find(i=>i.id===id)?.name||'');state.windows.get(app)?.refresh?.({itemId:id});};
  window.__josCall=what=>{const w=win();if(!w)return;if(window.__josUi?.(what))return;if(what==='help')v39OpenHelp(w);if(what==='export')v39TriggerExport(w);if(what==='commands')(w.querySelector('.v15-command-trigger')||{click(){v15CommandPalette.open?.();}}).click();};
  if(itemId){b.recent(itemId);b.title(b.items.find(i=>i.id===itemId)?.name||'');}
  try{const ui=await import('./office/engine-ui.js');await ui.default(app,win,b);}catch(error){console.error('Interface à ruban indisponible',error);}
  // Titre de la fenêtre = nom du document
  const title=()=>{const f=win()?.querySelector('.v6-doc-toolbar input[type=text],.v6-doc-toolbar input:not([type]),input[id*="name"],input[data-doc-name]');b.title(f?.value||'');};
  document.addEventListener('input',e=>{if(e.target.matches?.('input'))title();},true);
  await new Promise(r=>setTimeout(r,120));
});
