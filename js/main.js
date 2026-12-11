
const PAGES = {
  kakari: { title: '係', render: () => renderKakari() },
  bztoukatsu: { title: '統括', render: () => renderBumon(ZT_TOU) },
  bzeigyo: { title: 'マーケ・営業', render: () => renderBumon(ZT_EIGYO) },
  bzconsul: { title: 'コンサル', render: () => renderBumon('コンサル') },
  bzkaihatsu: { title: '開発', render: () => renderBumon('開発') },
  bzback: { title: 'バックオフィス', render: () => renderBumon('バックオフィス') },
  bzcs: { title: 'カスタマーサクセス', render: () => renderBumon('カスタマーサクセス') },

};

for (const [sou, L] of Object.entries(SOU)){
  PAGES[sou] = { title: L.title, render: () => renderSou(sou) };
  for (const t of L.tabs) PAGES[t[0]] = { title: L.title, render: () => renderSou(sou, t[0]) };
}
PAGES.kaisha = { title: '戦略', render: () => renderKaisha() };
PAGES.senryaku = PAGES.kaisha;
PAGES.jouhou = PAGES.manager; PAGES.settei = PAGES.kiriguchi = PAGES.ichiran; PAGES.skill = PAGES.ichiran;

PAGES.daicho = PAGES.dougu = PAGES.memo = PAGES.hako = PAGES.mono = PAGES.chizu = PAGES.kimari = PAGES.ontology = PAGES.workshop = PAGES.tsunagari;
PAGES.onto1 = PAGES.sekkei;

let pageGen = 0;
async function openPage(key){
  const gen = ++pageGen;
  if (!PAGES[key]) { showView('home'); return; }
  currentPageKey = key;
  const p = PAGES[key];
  $('#page-title').textContent = p.title;
  const tslot = document.getElementById('topbar-slot'); if (tslot) tslot.innerHTML = '';
  showView('page');
  $('#page-body').innerHTML = '<div class="pg"><div class="pg-note">読み込み中…</div></div>';
  let html;
  try { html = await p.render(); }
  catch (err) { html = '<div class="pg"><div class="pg-note">⚠ ページの表示に失敗しました：' + escHtml(String(err)) + '</div></div>'; }
  if (gen !== pageGen) return;
  $('#page-body').innerHTML = html;
}

document.addEventListener('click', (e) => {
  const act = e.target.closest('[data-action]');
  if (act) {
    const a = act.dataset.action;
    if (a === 'brand-co-toggle') toggleBrandMenu();
    else if (a === 'co-add') addCompany();
    return;
  }
  const page = e.target.closest('[data-page]');
  if (page && !page.disabled){
    closeBrandMenu();
    return openPage(page.dataset.page);
  }
  const view = e.target.closest('[data-view]');
  if (view) { closeBrandMenu(); return showView(view.dataset.view); }
  if (e.target.closest('#brand-co-menu')) return;
  closeBrandMenu();
});

function setConn(ok, err){
  $$('.conn').forEach(el => {
    el.textContent = ok ? '● 接続OK' : ('× 未接続' + (err ? '（' + err + '）' : ''));
    el.classList.toggle('ok', ok); el.classList.toggle('ng', !ok);
  });
}
function showConn(ch, h){
  const gate = !!(ch && ch.ok && ch.json);
  const toolbox = !!(h && h.ok && h.json && !h.json.error);
  const err = !toolbox ? ('右腕のサービス ' + ((h && (h.error || (h.json && h.json.error))) || 'つながりません')) : !gate ? ('門番 ' + ((ch && ch.error) || 'つながりません')) : '';
  setConn(toolbox && gate, err);
}
const getConn = () => Promise.all([
  window.office.api('GET', '/api/companies').catch(() => null),
  window.office.homeGet().catch(() => null)
]);

async function refreshConn(){ const [ch, h] = await getConn(); showConn(ch, h); }
async function refreshHome(){
  const [ch, h] = await getConn();
  showConn(ch, h);
  await refreshCompanies();
  refreshHomeData(h);
}

function setSideCollapsed(on){
  document.querySelector('.app').classList.toggle('side-collapsed', on);
  const b = document.getElementById('brand'); if (b) b.title = on ? 'メニューを開く（Ctrl+B）' : '';
  try { localStorage.setItem('sideCollapsed', on ? '1' : '0'); } catch {}
}
function toggleSide(){ setSideCollapsed(!document.querySelector('.app').classList.contains('side-collapsed')); }
(() => { let v = '0'; try { v = localStorage.getItem('sideCollapsed') || '0'; } catch {} if (v === '1') setSideCollapsed(true); })();
$('#side-toggle').addEventListener('click', toggleSide);
$('#brand').addEventListener('click', () => { if (document.querySelector('.app').classList.contains('side-collapsed')) toggleSide(); });
document.addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && (e.key === 'b' || e.key === 'B')) { e.preventDefault(); toggleSide(); } });
document.querySelector('.app').classList.add('chat-collapsed');

refreshHome();

(() => { let k = ''; try { k = sessionStorage.getItem('reopenPage') || ''; sessionStorage.removeItem('reopenPage'); } catch {} if (PAGES[k]) openPage(k); })();
let appVer = '';
setInterval(async () => {
  const v = await (window.office.appVersion ? window.office.appVersion() : Promise.resolve('')).catch(() => '');
  if (!v) return;
  if (!appVer) { appVer = v; return; }
  if (v === appVer) return;
  const onPage = !document.getElementById('view-page').classList.contains('hidden');
  try { sessionStorage.setItem('reopenPage', onPage ? currentPageKey : ''); } catch {}
  if (!window.__OKANO_WEB__ && window.office.appReload) window.office.appReload().catch(() => location.reload());
  else location.reload();
}, 30000);
setInterval(() => {
  const home = document.getElementById('view-home');
  if (home && !home.classList.contains('hidden')) refreshHome();
  else refreshConn();
}, 30000);
