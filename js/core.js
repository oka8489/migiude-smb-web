
const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);
const escHtml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escAttr = (s) => escHtml(s).replace(/"/g, '&quot;');

function uiToast(msg){
  let t = document.getElementById('ui-toast');
  if (!t){ t = document.createElement('div'); t.id = 'ui-toast'; t.className = 'ui-toast'; document.body.appendChild(t); }
  t.textContent = msg; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 5000);
}

let currentPageKey = '';
let currentCompanyId = '';

const VIEWS = ['home', 'page'];
function showView(name){
  if (VIEWS.indexOf(name) < 0) name = 'home';
  VIEWS.forEach(v => document.getElementById('view-' + v).classList.toggle('hidden', v !== name));
  let key = name === 'page' ? currentPageKey : '';
  const navHas = (b) => !!key && (b.dataset.page === key || (b.dataset.group || '').split(' ').indexOf(key) >= 0);
  const onNav = Array.from(document.querySelectorAll('.nav[data-page]')).some(navHas);
  document.querySelectorAll('.nav').forEach(b => b.classList.toggle('on', b.dataset.page
    ? navHas(b)
    : (b.dataset.view === 'home' && (name === 'home' || (name === 'page' && !onNav)))));
  if (name === 'home'){ if (typeof ZT !== 'undefined'){ ZT.view = 0; ZT.kv = 0; } refreshHome(); }
}

const OWN_COMPANY_ID = 'jisha';
async function getApiBase(){ const c = await window.office.cfg(); return (c && c.apiBase) || ''; }

async function applyCompanyLogo(coId){
  const el = document.getElementById('co-logo');
  if (!el) return;
  const k = window.office.kigyo && window.office.kigyo();
  if (!coId || !k || !k.logo){ el.textContent = '🏢'; return; }
  el.innerHTML = '<img src="' + escAttr(k.logo) + '" alt="">';
}
async function refreshCompanies(){
  const r = await window.office.api('GET', '/api/companies');
  const d = (r && r.ok && r.json) || { current: '', companies: {} };
  const cur = d.current || '', cos = d.companies || {};
  currentCompanyId = cur;
  const bco = document.getElementById('brand-co');
  if (bco) bco.textContent = (cur && cos[cur]) ? (cos[cur].name || '') : '会社を登録';
  applyCompanyLogo(cur);
  const bmenu = document.getElementById('brand-co-menu');

  if (bmenu && !bmenu.querySelector('#bco-form')) {
    bmenu.innerHTML = (cur && cos[cur])
      ? ''
      : '<div id="bco-form" class="bco-form">'
        + '<input class="tinput" id="co-name" placeholder="会社名（例：株式会社〇〇）">'
        + '<button class="upbtn" data-action="co-add">登録</button>'
        + '<div class="tresult" id="co-result"></div></div>';
  }
}
function toggleBrandMenu(){ const m = document.getElementById('brand-co-menu'); if (m && !m.innerHTML.trim()){ m.classList.add('hidden'); return; } if (m) m.classList.toggle('hidden'); }
function closeBrandMenu(){ const m = document.getElementById('brand-co-menu'); if (m) m.classList.add('hidden'); }
async function addCompany(){
  const inp = document.getElementById('co-name');
  const name = inp ? inp.value.trim() : '';
  const el = document.getElementById('co-result');
  if (!name) { if (el) el.innerHTML = '<span class="ng2">会社名を入力してください</span>'; return; }
  const r = await window.office.api('POST', '/api/companies', { action: 'save', id: OWN_COMPANY_ID, fields: { name, type: '法人' } });
  if (!(r && r.json && r.json.ok)) { if (el) el.innerHTML = '<span class="ng2">登録に失敗しました' + ((r && r.json && r.json.error) ? '：' + escHtml(r.json.error) : '') + '</span>'; return; }
  const s2 = await window.office.api('POST', '/api/companies', { action: 'select', id: OWN_COMPANY_ID });
  if (!(s2 && s2.json && s2.json.ok)) { if (el) el.innerHTML = '<span class="ng2">登録はできましたが、開けませんでした</span>'; return; }
  const w = document.getElementById('bco-form');
  if (w) w.remove();
  closeBrandMenu();
  await refreshCompanies();
}

const SETTING_KEYS = { theme:'office-theme', fs:'office-fontsize' };
function settingGet(k, dflt){ try{ return localStorage.getItem(SETTING_KEYS[k]) || dflt; }catch(e){ return dflt; } }
function settingSet(k, v){ try{ localStorage.setItem(SETTING_KEYS[k], v); }catch(e){} }
function applySettings(){

  try{ if (!localStorage.getItem('fs-scale-v2')){ const f = settingGet('fs','m'); if (f === 'l') settingSet('fs','m'); else if (f === 'xl') settingSet('fs','l'); localStorage.setItem('fs-scale-v2','1'); } }catch(e){}
  document.body.classList.toggle('dark', settingGet('theme','light') === 'dark');
  document.body.classList.toggle('fs-s', settingGet('fs','m') === 's');
  document.body.classList.toggle('fs-l', settingGet('fs','m') === 'l');
  document.body.classList.toggle('fs-xl', settingGet('fs','m') === 'xl');
  syncSettingsUI();
}
function syncSettingsUI(){
  const theme = settingGet('theme','light'), fs = settingGet('fs','m');
  const td = document.getElementById('theme-dark'), tl = document.getElementById('theme-light');
  if (td) td.classList.toggle('on', theme === 'dark');
  if (tl) tl.classList.toggle('on', theme !== 'dark');
  document.querySelectorAll('[data-fs]').forEach(b => b.classList.toggle('on', b.getAttribute('data-fs') === fs));
}
(function initSettings(){
  applySettings();
  const td = document.getElementById('theme-dark'), tl = document.getElementById('theme-light');
  if (td) td.addEventListener('click', () => { settingSet('theme','dark'); applySettings(); });
  if (tl) tl.addEventListener('click', () => { settingSet('theme','light'); applySettings(); });
  document.querySelectorAll('[data-fs]').forEach(b => b.addEventListener('click', () => { settingSet('fs', b.getAttribute('data-fs')); applySettings(); }));
})();

(function initSettingsModal(){
  const modal = document.getElementById('settings-modal');
  const openBtn = document.getElementById('btn-settings');
  const closeBtn = document.getElementById('settings-close');
  if (!modal) return;
  function open(){ syncSettingsUI(); modal.classList.remove('hidden'); }
  function close(){ modal.classList.add('hidden'); }
  if (openBtn) openBtn.addEventListener('click', open);
  if (closeBtn) closeBtn.addEventListener('click', close);
  modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modal.classList.contains('hidden')) close(); });
})();
