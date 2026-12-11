
const KG = { memo: {}, kimeta: {}, kimetaOk: {}, kimetaT: {} };
const kgErr = (r) => (r && ((r.json && r.json.error) || r.error)) || 'つながりません';
const kgMd = (t) => '<div class="rl-md kg-md">' + rlDouga(rlMd(String(t || ''))) + '</div>';

function kgSeikaFold(k, memo, label){
  const m = KG.memo[memo];
  return '<details class="kg-fold kg-seika" data-k="' + escAttr(k) + '" data-memo="' + escAttr(memo) + '"><summary>' + label + '</summary>'
    + (m === undefined ? '<div class="kg-note">読み込み中…</div>' : m === null ? '<div class="kg-note">できた物を読めませんでした。</div>' : kgMd(m)) + '</details>';
}
function kgMeBody(t){
  const k = String(t.id), v = k in KG.kimeta ? KG.kimeta[k] : (t.kimeta || '');
  const miru = (t.miru || []).map(m => kgSeikaFold('me-' + t.id + '-' + m.id, m.memo, '<b>見る物</b>：' + escHtml(m.bumon + 'の' + m.tantou) + '「' + escHtml(m.text.length > 46 ? m.text.slice(0, 45) + '…' : m.text) + '」')).join('');
  return '<div class="kg-me">' + miru
    + '<div class="kg-iken"><textarea class="kg-iken-in" rows="1" maxlength="4000" data-kg-kimeta="' + k + '" placeholder="決めた事を書く（自動で保存）。案のとおりなら「案のとおり」と書く">' + escHtml(v) + '</textarea>'
    + '<span class="kg-iken-st" data-kg-kimeta-st="' + k + '"></span></div></div>';
}
function kgKimetaSt(k, text){ document.querySelectorAll('[data-kg-kimeta-st]').forEach(n => { if (n.dataset.kgKimetaSt === k) n.textContent = text; }); }
async function kgKimetaSave(k){
  clearTimeout(KG.kimetaT[k]);
  const text = KG.kimeta[k]; if (text === undefined || KG.kimetaOk[k] === text) return;
  const r = await window.office.kaigiTask(Number(k), undefined, text).catch(e => ({ ok: false, error: String(e) }));
  if (!(r && r.ok && !(r.json && r.json.error))) return kgKimetaSt(k, '⚠ 保存できませんでした');
  KG.kimetaOk[k] = text;
  if (KG.kimeta[k] === text) kgKimetaSt(k, '保存しました');
}
document.addEventListener('input', (ev) => {
  const t = ev.target, k = t && t.dataset && t.dataset.kgKimeta; if (!k) return;
  KG.kimeta[k] = t.value; kgKimetaSt(k, '');
  clearTimeout(KG.kimetaT[k]); KG.kimetaT[k] = setTimeout(() => kgKimetaSave(k), 900);
});
document.addEventListener('change', (ev) => { const t = ev.target, k = t && t.dataset && t.dataset.kgKimeta; if (k){ KG.kimeta[k] = t.value; kgKimetaSave(k); } });
function kgMeRows(d){
  const ts = (d && d.task) || [];
  return ts.map(t => '<div class="hm-row">' + hmTag(t.bumon, HM_BUMON_CLS[t.bumon] || 't-b')
    + '<span class="hm-t"><b>' + escHtml(t.text) + '</b>' + (t.kigen ? '<br>' + escHtml(kgDay(t.kigen)) : '') + '</span>'
    + '<span class="sp"><button type="button" class="hm-btn p" data-action="kg-task" data-id="' + t.id + '" data-sunda="1">済んだにする</button></span>' + kgMeBody(t) + '</div>');
}

const kgDay = (d) => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(d || ''); return m ? Number(m[2]) + '/' + Number(m[3]) + 'まで' : '日付なし'; };
const KG_TS = { 'まだ': ['mada', 'まだ'], 'やっている': ['yatte', 'やっています'], '済んだ': ['sunda', '済んだ'], 'パッチワークスへ': ['mawashi', '答え待ち'], 'できなかった': ['dame', 'できなかった'] };
const kgMe = (t) => String(t.tantou || '').includes('利用者');

const kgHi = (t) => t.shuu > 1 ? t.shuu + '周目' : kgDay(t.kigen);

const kgSt = (t) => t.matsu ? ['machi', 'タスク待ち'] : (KG_TS[t.state] || KG_TS['まだ']);

function kgSaki(t){
  const s = t.machi_dare || [];
  return s.length ? '<div class="kg-tk-h">先に済むのを待つ：' + s.map(x => '「' + escHtml(x.text) + '」（' + escHtml(x.tantou) + '）').join('、') + '</div>' : '';
}

async function kgSeikaLoad(path){
  if (!path || KG.memo[path] !== undefined) return;
  const r = await window.office.memoOne(path).catch(() => null);
  const t = r && r.ok && r.json ? String(r.json.text || '') : null, i = t === null ? -1 : t.indexOf('\n## できた物\n');
  KG.memo[path] = t === null ? null : (i < 0 ? t : t.slice(i + 9)).trim();
  if (typeof hmRenderTask === 'function') hmRenderTask();
}
document.addEventListener('toggle', (ev) => {
  const x = ev.target; if (x && x.open && x.classList && x.classList.contains('kg-seika')) kgSeikaLoad(x.dataset.memo);
}, true);

document.addEventListener('click', async (ev) => {
  const t = ev.target.closest && ev.target.closest('[data-action="kg-task"]'); if (!t) return;
  t.disabled = true;
  const km = KG.kimeta[t.dataset.id]; clearTimeout(KG.kimetaT[t.dataset.id]);
  const r = await window.office.kaigiTask(Number(t.dataset.id), t.dataset.sunda === '1', t.dataset.sunda === '1' && km !== undefined ? km : undefined).catch(e => ({ ok: false, error: String(e) }));
  if (r && r.ok && t.dataset.sunda === '1'){ delete KG.kimeta[t.dataset.id]; delete KG.kimetaOk[t.dataset.id]; }
  if (!(r && r.ok && !(r.json && r.json.error))) return uiToast('⚠ ' + kgErr(r));
  return refreshHomeData();
});
