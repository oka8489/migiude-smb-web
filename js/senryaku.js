
const ztYm = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');

const ztSmm = (naka, owari) => naka ? '中' : owari ? '末' : '始';
const ztYmText = (v, owari) => { const m = String(v || '').match(/^(\d{4})-(\d{2})(-15)?$/); return m ? m[1] + '年' + Number(m[2]) + '月' + ztSmm(m[3], owari) : ''; };
function ztMonths(n){
  const d = new Date(); d.setDate(1);
  const out = [];
  for (let i = 0; i < n; i++){ out.push(ztYm(d)); d.setMonth(d.getMonth() + 1); }
  return out;
}
function ztLeft(v){
  const m = String(v || '').match(/^(\d{4})-(\d{2})(-15)?$/); if (!m) return '';
  const end = m[3] ? new Date(Number(m[1]), Number(m[2]) - 1, 15, 23, 59, 59) : new Date(Number(m[1]), Number(m[2]), 0, 23, 59, 59), days = Math.ceil((end - new Date()) / 86400000);
  return days >= 0 ? 'あと' + days + '日' : '過ぎています';
}

function ztSel(m){
  const v = m.itsu || '', list = ztMonths(61).flatMap(x => [x + '-15', x]);
  if (v && !list.includes(v)) list.unshift(v);
  return '<select class="zt-sel' + (v ? '' : ' yet') + '" data-zt-itsu="m' + m.no + '" title="いつまでに">'
    + '<option value="">これから決める</option>' + list.map(x => '<option value="' + x + '"' + (x === v ? ' selected' : '') + '>' + ztYmText(x, true) + '</option>').join('') + '</select>';
}
const ztNo = (m) => m.dekita ? '✓' : String(m.no);
const ztNakamiAru = (m) => !!(m.okane || m.kpi.length || m.gyou.length);

const ZT_DAN = [];

const ztDanNm = (d) => escHtml(d.name).replace(/(を|と|で)/, '$1<wbr>');
function ztDans(){
  const ms = ZT.ms, inDan = (x) => ZT_DAN.some(d => x.no >= d[1] && x.no <= d[2]);
  const out = ZT_DAN.map(d => ({ name: d[0], ms: ms.filter(x => x.no >= d[1] && x.no <= d[2]) }));
  const hoka = ms.filter(x => !inDan(x)); if (hoka.length) out.push({ name: '', ms: hoka });
  return out.filter(d => d.ms.length).map((d, i) => Object.assign(d, { i, now: d.ms.some(x => x.no === ZT.now), done: d.ms.every(x => x.dekita) }));
}
const ztDanNo = (d) => d.ms.length > 1 ? d.ms[0].no + '〜' + d.ms[d.ms.length - 1].no : String(d.ms[0].no);
const ztDanDekita = (d) => d.ms.filter(x => x.dekita).length + ' / ' + d.ms.length;

function ztDanAkeru(d, dans){
  ZT.danOpen = ZT.danOpen || {};
  if (d.i in ZT.danOpen) return ZT.danOpen[d.i];
  return dans.some(x => x.now) ? d.now : d.i === dans.length - 1;
}

const ztSuu = (v) => Number((String(v || '').replace(/[,，]/g, '').match(/\d+(\.\d+)?/) || [0])[0]);
const ztPct = (ima, mokuhyo) => mokuhyo > 0 ? Math.max(0, Math.min(100, Math.round(ztSuu(ima) / mokuhyo * 100))) : 0;
const ztKpiNo = (k) => (k.dekita ? '✓ ' : '') + 'KPI ' + k.no;
const ztKpiZen = (k) => (k.ima || '0') + ' / ' + k.mokuhyo + (k.tani || '');
const ztDanSuu = (d) => escHtml((d.ima === null || d.ima === undefined ? '？' : String(d.ima)) + ' / ' + d.mokuhyo);
function ztKpi(m, k){
  const key = 'm' + m.no + '.' + k.no, suu = k.mokuhyo !== null && k.mokuhyo !== undefined, gy = k.gyoshu || [], uc = k.uchiwake || [];
  const inp = (kk, v) => '<input type="text" inputmode="decimal" maxlength="20" data-zt-kpi="' + kk + '" value="' + escAttr(v || '') + '" placeholder="0">';
  const io = uc.length ? '<span class="kp-io">今<span class="kp-mk kp-zen">' + escHtml(suu ? ztKpiZen(k) : k.ima + ' / ' + uc.length) + '</span></span>'
    : !suu ? '<label class="kp-io"><input type="checkbox" data-zt-kpi="' + key + '"' + (k.ima ? ' checked' : '') + '>できた</label>'
    : gy.length ? '<span class="kp-io">全体<span class="kp-mk kp-zen">' + escHtml(ztKpiZen(k)) + '</span></span>'
    : '<span class="kp-io">今' + inp(key, k.ima) + '<span class="kp-mk">/ ' + escHtml(String(k.mokuhyo) + (k.tani || '')) + '</span></span>';
  const cells = gy.length ? '<div class="kp-gy">' + gy.map((g, i) => '<label class="kg' + (g.dekita ? ' ok' : '') + '" data-g="' + (i + 1) + '"><span class="kg-n">' + escHtml(g.name) + '</span>'
    + '<span class="kp-io">' + inp(key + '.g' + (i + 1), g.ima) + '<span class="kp-mk">/ ' + escHtml(String(k.goto) + (k.tani || '')) + '</span></span></label>').join('') + '</div>' : '';

  const ucLen = uc.reduce((a, u) => Math.max(a, u.name.length), 0), ucCls = k.jidou ? ' kp-ucs' : ucLen > 14 ? ' kp-uc1' : '';
  const ucCells = uc.length ? '<div class="kp-gy kp-uc' + ucCls + '">' + uc.map((u, i) => k.jidou
      ? '<span class="kg uc' + (u.dekita ? ' ok' : '') + '" data-c="' + (i + 1) + '" title="' + escAttr(u.title || '') + '"><span class="uc-m">' + (u.dekita ? '✓' : '') + '</span><span class="kg-n">' + escHtml(u.name) + '</span></span>'
      : '<label class="kg uc' + (u.dekita ? ' ok' : '') + '" data-c="' + (i + 1) + '"><input type="checkbox" data-zt-kpi="' + key + '.c' + (i + 1) + '"' + (u.dekita ? ' checked' : '') + '><span class="kg-n">' + escHtml(u.name) + '</span></label>').join('') + '</div>' : '';

  const danT = uc.length && uc[0].dan ? '<div class="kd" style="--kd-n:' + uc[0].dan.length + '"><div class="kd-r kd-h"><span></span>' + uc[0].dan.map(d => '<span>' + escHtml(d.name) + '</span>').join('') + '</div>'
    + uc.map((u, i) => '<div class="kd-r' + (u.dekita ? ' ok' : '') + '" data-c="' + (i + 1) + '"><span class="kd-n">' + escHtml(u.name) + (u.dare ? '<small>' + escHtml(u.dare) + '</small>' : '') + '</span>'
      + u.dan.map((d, j) => d.jidou
        ? '<span class="kd-c' + (d.dekita ? ' ok' : '') + '" data-s="' + (j + 1) + '"><b>' + ztDanSuu(d) + '</b></span>'
        : '<label class="kd-c' + (d.dekita ? ' ok' : '') + '" data-s="' + (j + 1) + '"><input type="checkbox" data-zt-kpi="' + key + '.c' + (i + 1) + '.s' + (j + 1) + '"' + (d.dekita ? ' checked' : '') + '></label>').join('') + '</div>').join('') + '</div>' : '';

  const kome = k.biko.filter(x => /^※/.test(x)).map(x => '<div>' + escHtml(x) + '</div>').join('');
  const dl = k.yaru.map(x => '<div><dt>やる事</dt><dd>' + escHtml(x) + '</dd></div>').join('') + k.biko.filter(x => !/^※/.test(x)).map(x => '<div><dt>備考</dt><dd>' + escHtml(x) + '</dd></div>').join('');

  const ts = k.task || [];
  const task = '<div class="kp-task"><div class="kp-task-h">タスク' + (ts.length ? '<span>' + ts.filter(t => t.state === '済んだ').length + ' / ' + ts.length + ' 済んだ</span>' : '') + '</div>'
    + (ts.length ? ts.map(t => '<div class="kp-task-r' + (t.state === '済んだ' ? ' ok' : '') + '"><span class="kp-task-s">' + escHtml(t.state === '済んだ' ? '✓' : t.matsu ? '待ち' : t.state) + '</span><span class="kp-task-t">' + escHtml(t.text) + '</span><span class="kp-task-d">' + escHtml(t.tantou || t.bumon || '') + '</span></div>').join('')
      : '<div class="kp-task-0">まだありません。タスクが決まると、ここに並びます。</div>') + '</div>';
  return '<div class="kp' + (k.dekita ? ' ok' : '') + '" data-kp="' + key + '">'
    + '<div class="kp-hd"><span class="kp-no">' + ztKpiNo(k) + '</span><span class="kp-t">' + escHtml(k.text) + '</span>' + io + '</div>'
    + (suu ? '<div class="kp-bar"><i style="width:' + ztPct(k.ima, k.mokuhyo) + '%"></i></div>' : '') + cells + (danT || ucCells)
    + (kome ? '<div class="kp-kome">' + kome + '</div>' : '') + (dl ? '<dl class="kp-dl">' + dl + '</dl>' : '') + task + '</div>';
}

function ztKpiPatch(m, k){
  document.querySelectorAll('.kp[data-kp="m' + m.no + '.' + k.no + '"]').forEach(el => {
    el.classList.toggle('ok', !!k.dekita);
    const no = el.querySelector('.kp-no'), zen = el.querySelector('.kp-zen'), bar = el.querySelector('.kp-bar i');
    if (no) no.textContent = ztKpiNo(k);
    if (zen) zen.textContent = ztKpiZen(k);
    if (bar) bar.style.width = ztPct(k.ima, k.mokuhyo) + '%';
    (k.gyoshu || []).forEach((g, i) => { const c = el.querySelector('.kg[data-g="' + (i + 1) + '"]'); if (c) c.classList.toggle('ok', !!g.dekita); });
    (k.uchiwake || []).forEach((u, i) => { const c = el.querySelector('.kg[data-c="' + (i + 1) + '"]'); if (!c) return; c.classList.toggle('ok', !!u.dekita); const b = c.querySelector('input'); if (b) b.checked = !!u.dekita; });
    (k.uchiwake || []).forEach((u, i) => { const r = el.querySelector('.kd-r[data-c="' + (i + 1) + '"]'); if (!r || !u.dan) return; r.classList.toggle('ok', !!u.dekita);
      u.dan.forEach((d, j) => { const c = r.querySelector('.kd-c[data-s="' + (j + 1) + '"]'); if (!c) return; c.classList.toggle('ok', !!d.dekita); const b = c.querySelector('input'), t = c.querySelector('b'); if (b) b.checked = !!d.dekita; if (t) t.innerHTML = ztDanSuu(d); }); });
  });
}

const ztKpiIma = (m) => m.kpi.find(k => !k.dekita) || m.kpi[m.kpi.length - 1];
function ztNakami(m, ima){
  if (!ztNakamiAru(m)) return '<div class="ms-yet">中身は、まだ決めていません</div>';
  let kn = '';
  if (ima && m.kpi.length){
    const now = ztKpiIma(m), i = Math.max(0, m.kpi.findIndex(k => k.no === (ZT.kv || now.no))), cur = m.kpi[i], prev = m.kpi[i - 1], next = m.kpi[i + 1];
    const mark = cur.dekita ? 'できた KPI' : cur.no === now.no ? '今の KPI' : 'この先の KPI';
    const go = (x, label) => '<button type="button" class="pl-go sm" data-action="zt-kpi-go"' + (x ? ' data-no="' + x.no + '"' : ' disabled') + '>' + label + '</button>';
    kn = '<div class="ms-kn"><div class="ms-kn-t">' + mark + '<span>' + cur.no + ' / ' + m.kpi.length + '</span></div><div class="pl-nav">' + go(prev, '‹ 前へ') + go(next, '次へ ›') + '</div></div>' + ztKpi(m, cur);
  }
  return '<div class="ms-in">' + (m.okane ? '<div class="ms-okane"><span>お金</span>' + escHtml(m.okane) + '</div>' : '')
    + (ima ? kn : m.kpi.map(k => ztKpi(m, k)).join(''))
    + (m.gyou.length ? '<ul class="ms-gyou">' + m.gyou.map(x => '<li>' + escHtml(x) + '</li>').join('') + '</ul>' : '') + '</div>';
}
const ztKpiSum = (m) => 'KPI ' + m.kpi.filter(k => k.dekita).length + ' / ' + m.kpi.length + ' できた';

async function renderZentai(){
  if (!await ztLoad()) return ztMiss();
  return '<div class="pg zt-pg"><div class="zt" id="zt-root">' + ztHtml() + '</div></div>';
}
const ZT_UE = ['ビジョン', 'ミッション'];
const ZT_SVC = '提供するサービス';
const ZT_VALUE = /バリュー/;
const ZT_TEIGI = 'AI社員の定義';
const ZT_KENPO = 'AI社員憲法';
function ztHtml(){
  const d = ZT.doc;

  const goals = '<section><h3 class="zt-h">ゴール</h3><div class="zt-box zt-goal">' + d.goals.map(g =>
    '<div><div class="k">' + escHtml(g.label) + '</div><div class="t">' + escHtml(g.text) + '</div>'
    + ((g.sub || []).length ? '<div class="zt-gm">' + g.sub.map(x => '<div><span class="mk">' + escHtml(x.k) + '</span><b>' + escHtml(x.v) + '</b></div>').join('') + '</div>' : '') + '</div>').join('') + '</div></section>';
  const err = ZT.err ? '<div class="pg-note">⚠ マイルストンを読めませんでした（' + escHtml(ZT.err) + '）</div>' : '';
  const mv = (n) => '<section><h3 class="zt-h">' + escHtml(n.title) + '</h3><div class="zt-box zt-mv">' + ztItems(n.body.split('\n')).map(x => '<div>' + escHtml(x) + '</div>').join('') + '</div></section>';
  const note = (n) => '<section><h3 class="zt-h">' + escHtml(n.title) + '</h3><div class="zt-box zt-note"><div class="rl-md">' + rlMd(n.body) + '</div></div></section>';
  const ue = d.notes.filter(n => ZT_UE.includes(n.title)).sort((a, b) => ZT_UE.indexOf(a.title) - ZT_UE.indexOf(b.title)).map(mv).join('');
  const val = d.notes.filter(n => ZT_VALUE.test(n.title)).map(note).join('');
  const svc = d.notes.filter(n => n.title === ZT_SVC).map(note).join('');
  const notes = d.notes.filter(n => !ZT_UE.includes(n.title) && n.title !== ZT_SVC && n.title !== ZT_KENPO && n.title !== ZT_TEIGI && !ZT_VALUE.test(n.title)).map(note).join('');
  return (d.lead ? '<details class="sn-lead-fold"><summary>ルール</summary><div class="sn-lead">' + rlMd(d.lead) + '</div></details>' : '') + err + ue + val + svc + goals + notes
    + '<section><h3 class="zt-h">スケジュール<small>帯の両はしのつまみを動かして、スタートと終わりを決めます（半月ずつ動きます）</small></h3><div class="zt-box">' + ztCalHtml() + '</div></section>'
    + '<section><h3 class="zt-h">マイルストン<small>上から順に通ります。押すと中身が開きます</small></h3><div class="zt-box">'
    + '<div class="zt-r hd"><span></span><span>届く所</span><span>いつまでに</span></div>' + ztDanList() + '</div></section>';
}
function ztRepaint(){ const r = document.getElementById('zt-root'); if (r && !ZG.drag) r.innerHTML = ztHtml(); }

const ZG = { first: 0, n: 14, drag: null, timer: 0 };
const ZG_SPAN = [[14, '1年'], [24, '2年'], [36, '3年'], [60, '5年']];
const ztYmIdx = (v) => { const m = String(v || '').match(/^(\d{4})-(\d{2})$/); return m ? Number(m[1]) * 12 + Number(m[2]) - 1 : NaN; };
const ztIdxYm = (i) => Math.floor(i / 12) + '-' + String(i % 12 + 1).padStart(2, '0');

const zgKomaA = (v) => ztYmIdx(v.slice(0, 7)) * 2 + (v.length > 7 ? 1 : 0);
const zgKomaB = (v) => ztYmIdx(v.slice(0, 7)) * 2 + (v.length > 7 ? 0 : 1);
const zgHiA = (k) => ztIdxYm(Math.floor(k / 2)) + (k % 2 ? '-15' : '');
const zgHiB = (k) => ztIdxYm(Math.floor(k / 2)) + (k % 2 ? '' : '-15');
const ztYmShort = (v, nen, owari) => { const m = String(v || '').match(/^\d\d(\d\d)-(\d\d)(-15)?$/); return m ? (nen ? m[1] + '年' : '') + Number(m[2]) + '月' + ztSmm(m[3], owari) : ''; };
function ztSpanText(a, b){
  if (a.slice(0, 7) === b.slice(0, 7)) return ztYmShort(a, true, false) + '〜' + ztSmm(b.length > 7, true);
  return ztYmShort(a, true, false) + '〜' + ztYmShort(b, a.slice(0, 4) !== b.slice(0, 4), true);
}
const zgBtCls = (a, b, n) => (n * 2 - 1 - b) / (n * 2) >= 0.34 ? '' : a / (n * 2) >= 0.34 ? ' l' : ' in';
function ztCalHtml(){
  const ms = ZT.ms, now = ztYmIdx(ztYm(new Date()));
  const idx = ms.flatMap(m => m.itsu ? [ztYmIdx((m.hajime || m.itsu).slice(0, 7)), ztYmIdx(m.itsu.slice(0, 7))] : []).filter(x => !isNaN(x));
  const first = Math.min(now, ...idx), need = Math.max(now, ...idx) - first + 1;
  const auto = (ZG_SPAN.find(x => x[0] >= need + 1) || ZG_SPAN[ZG_SPAN.length - 1])[0];
  const n = Math.max(ZT.span || auto, need), step = n <= 24 ? 1 : n <= 36 ? 3 : 6, w = n <= 14 ? 22 : n <= 24 ? 16 : n <= 36 ? 12 : 9;
  ZG.first = first; ZG.n = n;
  const pc = (x) => (x / (n * 2) * 100).toFixed(3) + '%';
  const head = Array.from({ length: n }, (_, i) => {
    const v = ztIdxYm(first + i), mo = Number(v.slice(5)), yr = mo === 1 || (i === 0 && (13 - mo) * w >= 30);
    return '<div class="m' + (first + i === now ? ' today' : '') + (yr ? ' y' : '') + '"><span class="yy">' + (yr ? '<b>' + v.slice(0, 2) + '</b>' + v.slice(2, 4) + '年' : '') + '</span>'
      + '<span class="mm">' + ((mo - 1) % step === 0 ? mo + '<i>月</i>' : '') + '</span></div>';
  }).join('');
  const nowBand = now >= first && now < first + n ? '<i class="zg-now" style="left:' + pc((now - first) * 2) + ';width:' + pc(2) + '"></i>' : '';
  const row = (m) => {
    const key = 'm' + m.no, has = !!m.itsu, ha = has ? m.hajime || m.itsu.slice(0, 7) : '';
    const a = has ? zgKomaA(ha) - first * 2 : 0, b = has ? zgKomaB(m.itsu) - first * 2 : 0;
    const hd = (c, label, v) => '<i class="zg-h ' + c + '" data-zg="' + c + '" role="slider" tabindex="0" aria-label="' + m.no + '番の' + label + '" aria-valuetext="' + escAttr(ztYmText(v, c === 'b')) + '"></i>';
    return '<div class="zg-r' + (ZT.now === m.no ? ' now' : '') + (m.dekita ? ' done' : '') + '">'
      + '<span class="zg-l" title="' + escAttr(m.title) + '"><span class="no">' + ztNo(m) + '</span><span class="t">' + escHtml(m.title) + '</span></span>'
      + '<div class="zg-tr' + (has ? '' : ' yet') + '" data-zg-key="' + key + '" data-has="' + (has ? 1 : 0) + '" data-a="' + a + '" data-b="' + b + '">' + nowBand
      + '<div class="zg-bar" style="left:' + pc(a) + ';width:' + pc(b - a + 1) + '"' + (has ? '' : ' hidden') + '>' + hd('a', 'スタート', ha) + hd('b', '終わり', m.itsu)
      + '<span class="zg-bt' + zgBtCls(a, b, n) + '">' + (has ? escHtml(ztSpanText(ha, m.itsu)) : '') + '</span></div></div>'
      + '<button type="button" class="zg-x" data-action="zg-clear" data-key="' + key + '" title="' + m.no + '番の日付を消す"' + (has ? '' : ' disabled') + '>×</button></div>';
  };

  const danRow = (d, akeru) => {
    const da = d.ms.filter(m => m.itsu);
    const a = da.length ? Math.min(...da.map(m => zgKomaA(m.hajime || m.itsu.slice(0, 7)))) - first * 2 : 0, b = da.length ? Math.max(...da.map(m => zgKomaB(m.itsu))) - first * 2 : 0;
    return '<div class="zg-r zg-dan' + (d.now ? ' now' : '') + (d.done ? ' done' : '') + (akeru ? ' open' : '') + '" data-action="zt-dan-fold" data-dan="' + d.i + '">'
      + '<span class="zg-l"><button type="button" class="zg-dn" aria-expanded="' + akeru + '"><i>' + (akeru ? '▾' : '▸') + '</i><b>' + ztDanNm(d) + '</b><span class="r">' + ztDanNo(d) + '</span></button></span>'
      + '<div class="zg-dt">' + nowBand + (da.length ? '<span class="zg-db" style="left:' + pc(a) + ';width:' + pc(b - a + 1) + '"><span class="zg-bt' + zgBtCls(a, b, n) + '">' + escHtml(ztSpanText(zgHiA(first * 2 + a), zgHiB(first * 2 + b))) + '</span></span>' : '<span class="zg-dy">日付はまだ</span>')
      + '</div><span></span></div>';
  };
  const dans = ztDans(), rows = dans.map(d => { const ak = ztDanAkeru(d, dans); return danRow(d, ak) + (ak ? d.ms.map(row).join('') : ''); }).join('');
  const yet = ms.filter(m => !m.itsu).length;
  return '<div class="zg' + (n > 14 ? ' zg-s' : '') + '" style="--n:' + n + ';--zg-w:' + w + 'px">'
    + '<div class="zg-top"><span>' + (yet ? '日付がまだの行は、月を押すと帯が出ます' : '帯の中をつかむと、長さはそのままで前後に動きます') + '</span><span class="sp">見える月'
    + ZG_SPAN.map(x => '<button type="button" class="zg-sp' + (x[0] === (ZT.span || auto) ? ' on' : '') + '" data-action="zg-span" data-n="' + x[0] + '">' + x[1] + '</button>').join('') + '</span></div>'
    + '<div class="zg-sc"><div class="zg-in"><div class="zg-r hd"><span class="zg-l"></span><div class="zg-ms">' + head + '</div><span></span></div>' + rows + '</div></div></div>';
}

function zgPaint(tr, a, b){
  const bar = tr.querySelector('.zg-bar'), n = ZG.n * 2, t = bar.querySelector('.zg-bt'), va = zgHiA(ZG.first * 2 + a), vb = zgHiB(ZG.first * 2 + b);
  bar.hidden = false; tr.classList.remove('yet');
  bar.style.left = (a / n * 100) + '%'; bar.style.width = ((b - a + 1) / n * 100) + '%';
  t.textContent = ztSpanText(va, vb); t.className = 'zg-bt' + zgBtCls(a, b, ZG.n);
  bar.querySelector('.zg-h.a').setAttribute('aria-valuetext', ztYmText(va, false)); bar.querySelector('.zg-h.b').setAttribute('aria-valuetext', ztYmText(vb, true));
  tr.dataset.a = a; tr.dataset.b = b;
}

function zgIdx(tr, x){
  const r = tr.getBoundingClientRect(), z = Number(getComputedStyle(document.body).zoom) || 1, k = z !== 1 && Math.abs(r.width / (tr.offsetWidth || 1) - 1) < 0.02 ? z : 1;
  return Math.max(0, Math.min(ZG.n * 2 - 1, Math.floor((x - r.left * k) / (r.width * k || 1) * ZG.n * 2)));
}
function zgMove(ev){
  const d = ZG.drag; if (!d) return;
  const i = zgIdx(d.tr, ev.clientX), len = d.b0 - d.a0;
  if (d.mode === 'new'){ d.a = Math.min(i, d.i0); d.b = Math.max(i, d.i0); }
  else if (d.mode === 'a'){ d.a = Math.min(i, d.b0); d.b = d.b0; }
  else if (d.mode === 'b'){ d.a = d.a0; d.b = Math.max(i, d.a0); }
  else { d.a = Math.max(0, Math.min(ZG.n * 2 - 1 - len, d.a0 + i - d.i0)); d.b = d.a + len; }
  zgPaint(d.tr, d.a, d.b);
}

async function zgSave(key, a, b, focus){
  const r = await window.office.zentaiSave(key, { itsu: zgHiB(ZG.first * 2 + b), hajime: zgHiA(ZG.first * 2 + a) }).catch(e => ({ ok: false, error: String(e) }));
  if (!(r && r.ok && r.json && !r.json.error)) uiToast('⚠ 保存できませんでした：' + ztErr(r));
  await ztMsLoad(); ztRepaint(); ztPlanPaint();
  if (focus){ const h = document.querySelector('.zg-tr[data-zg-key="' + key + '"] .zg-h.' + focus); if (h) h.focus(); }
}
document.addEventListener('pointerdown', (ev) => {
  const tr = ev.target.closest && ev.target.closest('.zg-tr'); if (!tr || ev.button > 0 || ZG.drag) return;
  const has = tr.dataset.has === '1', i = zgIdx(tr, ev.clientX), a = has ? Number(tr.dataset.a) : i, b = has ? Number(tr.dataset.b) : i;
  const h = ev.target.closest('.zg-h'), mode = !has ? 'new' : h ? h.dataset.zg : ev.target.closest('.zg-bar') ? 'move' : i < a ? 'a' : 'b';
  ZG.drag = { tr, mode, has, id: ev.pointerId, i0: i, a0: a, b0: b, a, b };
  clearTimeout(ZG.timer);
  try { tr.setPointerCapture(ev.pointerId); } catch (e) {}
  tr.classList.add('drag');
  if (!has || (!h && mode !== 'move')) zgMove(ev);
  ev.preventDefault();
});
document.addEventListener('pointermove', (ev) => { if (ZG.drag && ev.pointerId === ZG.drag.id) zgMove(ev); });
function zgEnd(ev, yameru){
  const d = ZG.drag; if (!d || ev.pointerId !== d.id) return;
  ZG.drag = null; d.tr.classList.remove('drag');
  if (yameru) return ztRepaint();
  if (!d.has || d.a !== d.a0 || d.b !== d.b0) zgSave(d.tr.dataset.zgKey, d.a, d.b);
}
document.addEventListener('pointerup', (ev) => zgEnd(ev, false));
document.addEventListener('pointercancel', (ev) => zgEnd(ev, true));
document.addEventListener('keydown', (ev) => {
  const h = ev.target.closest && ev.target.closest('.zg-h'); if (!h || (ev.key !== 'ArrowLeft' && ev.key !== 'ArrowRight')) return;
  const tr = h.closest('.zg-tr'), dir = ev.key === 'ArrowLeft' ? -1 : 1, c = h.dataset.zg;
  let a = Number(tr.dataset.a), b = Number(tr.dataset.b);
  if (c === 'a') a = Math.max(0, Math.min(b, a + dir)); else b = Math.max(a, Math.min(ZG.n * 2 - 1, b + dir));
  ev.preventDefault(); zgPaint(tr, a, b);
  clearTimeout(ZG.timer); ZG.timer = setTimeout(() => zgSave(tr.dataset.zgKey, a, b, c), 600);
});

function ztDanList(){
  const dans = ztDans();
  return dans.map(d => {
    const ak = ztDanAkeru(d, dans);
    return '<div class="zt-dan' + (d.now ? ' now' : '') + (d.done ? ' done' : '') + (ak ? ' open' : '') + '" data-action="zt-dan-fold" data-dan="' + d.i + '">'
      + '<button type="button" class="zt-dn" aria-expanded="' + ak + '"><i>' + (ak ? '▾' : '▸') + '</i><b>' + escHtml(d.name) + '</b><span class="r">マイルストン ' + ztDanNo(d) + '</span>'
      + (d.done ? '<span class="zt-ok">できた</span>' : '') + '</button>'
      + '<span class="zt-dc"><span class="zt-dbar">' + d.ms.map(x => '<i class="' + (x.dekita ? 'ok' : x.no === ZT.now ? 'now' : '') + '"></i>').join('') + '</span>' + ztDanDekita(d) + ' できた</span></div>'
      + (ak ? d.ms.map(ztRow).join('') : '');
  }).join('');
}
function ztRow(m){
  const now = ZT.now === m.no, open = !!ZT.open[m.no];
  return '<div class="zt-r' + (now ? ' now' : '') + (m.dekita ? ' done' : '') + '"><span class="no">' + ztNo(m) + '</span>'
    + '<div class="zt-main" data-action="zt-fold" data-no="' + m.no + '"><div class="t">' + escHtml(m.title)
    + (m.dekita ? '<span class="zt-ok">できた</span>' : now ? '<span class="zt-now">今めざす所</span>' : '') + '<span class="zt-fold">' + (open ? '▾' : '▸') + '</span></div>'
    + (m.kpi.length ? '<div class="s" data-kp-sum="' + m.no + '">' + ztKpiSum(m) + '</div>' : '') + '</div>'
    + ztSel(m) + '</div>'
    + (open ? '<div class="zt-open' + (now ? ' now' : '') + '">' + ztNakami(m) + '</div>' : '');
}

function ztPlanHtml(){
  const ms = ZT.ms;
  if (!ms.length) return '<div class="hm-empty">全体の戦略がまだ読めません</div>';
  const nowNo = ZT.now || ms[ms.length - 1].no;
  if (!ms.some(x => x.no === ZT.view)) ZT.view = nowNo;
  const i = ms.findIndex(x => x.no === ZT.view), m = ms[i], prev = ms[i - 1], next = ms[i + 1], isNow = m.no === ZT.now;

  const dans = ztDans(), cur = dans.find(d => d.ms.some(x => x.no === m.no)) || dans[0];
  const step = (d) => '<button type="button" class="pl-step' + (d.now ? ' now' : '') + (d.done ? ' done' : '') + (d === cur ? ' on' : '') + '" data-action="zt-dan-go" data-dan="' + d.i + '" title="マイルストン ' + ztDanNo(d) + '">'
    + '<span class="pl-sk">' + (d.done ? '✓ ' : '') + ztDanNo(d) + '</span><span class="pl-sn">' + ztDanNm(d) + '</span>'
    + '<span class="pl-sbar">' + d.ms.map(x => '<i class="' + (x.dekita ? 'ok' : x.no === ZT.now ? 'now' : '') + '"></i>').join('') + '</span></button>';
  const dot = (x, k) => (k ? '<span class="pl-ln' + (x.no <= nowNo ? ' past' : '') + '"></span>' : '')
    + '<button type="button" class="pl-dot' + (x.no === ZT.now ? ' now' : '') + (x.dekita ? ' done' : '') + (x.no === m.no ? ' on' : '')
    + '" data-action="zt-plan-go" data-no="' + x.no + '" title="' + escAttr(x.title) + '">' + ztNo(x) + '</button>';
  const rail = '<div class="pl-steps" style="--n:' + dans.length + '">' + dans.map(step).join('') + '</div>'
    + '<div class="pl-stage" style="--n:' + dans.length + ';--i:' + cur.i + '"><div class="pl-rail">' + cur.ms.map(dot).join('') + '</div>'
    + '<span class="pl-sc">' + escHtml(cur.name) + '　' + ztDanDekita(cur) + ' できた</span></div>';
  const mark = isNow ? '<span class="pl-now">今ここ</span>' : m.dekita ? '<span class="pl-st ok">できた</span>'
    : '<span class="pl-st">今いる所の' + Math.abs(m.no - nowNo) + 'つ' + (m.no > nowNo ? '先' : '前') + '</span>';
  const go = (x, label) => '<button type="button" class="pl-go" data-action="zt-plan-go"' + (x ? ' data-no="' + x.no + '"' : ' disabled') + '>' + label + '</button>';
  return '<div class="pl">' + rail
    + '<div class="pl-body"><div class="pl-main"><div class="pl-k">' + mark + '<span class="pl-of">マイルストン ' + m.no + ' / ' + ms.length + '</span></div>'
    + '<div class="pl-t">' + escHtml(m.title) + '</div>'
    + '<div class="pl-d">' + (m.itsu && m.hajime ? 'スタート <b>' + escHtml(ztYmText(m.hajime, false)) + '</b>　' : '') + 'いつまでに <b>' + (m.itsu ? escHtml(ztYmText(m.itsu, true)) : '未定') + '</b>' + (m.itsu && !m.dekita ? '<span class="pl-left">' + ztLeft(m.itsu) + '</span>' : '') + '</div></div>'
    + '<div class="pl-nav">' + go(prev, '‹ 前へ') + go(next, '次へ ›') + '</div></div>'
    + ztNakami(m, true)
    + '<div class="pl-foot">' + (next ? '<button type="button" class="pl-next" data-action="zt-plan-go" data-no="' + next.no + '"><span>その次</span><i>' + next.no + '</i>' + escHtml(next.title) + '</button>' : '<span class="pl-next end">ここが最後のマイルストンです</span>')
    + '<button type="button" class="hm-link in" data-page="kaisha">戦略を開く ›</button></div></div>';
}
function ztPlanPaint(){ const box = document.getElementById('hm-plan'); if (box) box.innerHTML = ztPlanHtml(); }
const ztUchu = () => { const a = document.activeElement; return !!(a && a.tagName === 'INPUT' && a.type !== 'checkbox' && a.dataset && a.dataset.ztKpi); };

const ztErr = (r) => (r && ((r.json && r.json.error) || r.error)) || 'つながりません';
async function ztItsuSave(key, itsu){
  const r = await window.office.zentaiSave(key, { itsu }).catch(e => ({ ok: false, error: String(e) }));
  if (!(r && r.ok && r.json && !r.json.error)) uiToast('⚠ 保存できませんでした：' + ztErr(r));
  await ztMsLoad(); ztRepaint(); ztPlanPaint();
}

const ztSugata = () => ZT.now + ':' + ZT.ms.map(x => x.kpi.filter(k => k.dekita).length).join(',');
async function ztKpiSave(el){
  const key = el.dataset.ztKpi, ima = el.type === 'checkbox' ? (el.checked ? 'できた' : '') : el.value.trim();
  const r = await window.office.zentaiKpi(key, { ima }).catch(e => ({ ok: false, error: String(e) }));
  if (!(r && r.ok && r.json && !r.json.error)) uiToast('⚠ 保存できませんでした：' + ztErr(r));
  const mae = ztSugata();
  await ztMsLoad();
  const [no, kn] = key.slice(1).split('.').map(Number), m = ZT.ms.find(x => x.no === no), k = m && m.kpi.find(x => x.no === kn);
  if (mae !== ztSugata() && !ztUchu()){ ZT.kv = 0; ztRepaint(); return ztPlanPaint(); }
  if (!k) return;
  ztKpiPatch(m, k);
  document.querySelectorAll('[data-kp-sum="' + no + '"]').forEach(x => { x.textContent = ztKpiSum(m); });
}
document.addEventListener('change', (ev) => {
  const t = ev.target; if (!t || !t.dataset) return;
  if (t.dataset.ztItsu) return ztItsuSave(t.dataset.ztItsu, t.value);
  if (t.dataset.ztKpi) return ztKpiSave(t);
});
document.addEventListener('click', (ev) => {
  const sp = ev.target.closest && ev.target.closest('[data-action="zg-span"]');
  if (sp){ ZT.span = Number(sp.dataset.n); return ztRepaint(); }
  const zx = ev.target.closest && ev.target.closest('[data-action="zg-clear"]');
  if (zx && !zx.disabled) return ztItsuSave(zx.dataset.key, '');
  const f = ev.target.closest && ev.target.closest('[data-action="zt-fold"]');
  if (f){ const no = Number(f.dataset.no); ZT.open[no] = !ZT.open[no]; return ztRepaint(); }
  const df = ev.target.closest && ev.target.closest('[data-action="zt-dan-fold"]');
  if (df){ const dans = ztDans(), d = dans[Number(df.dataset.dan)]; if (d){ const ak = ztDanAkeru(d, dans); ZT.danOpen[d.i] = !ak; ztRepaint(); } return; }
  const dg = ev.target.closest && ev.target.closest('[data-action="zt-dan-go"]');
  if (dg){ const d = ztDans()[Number(dg.dataset.dan)]; if (d){ const to = d.ms.find(x => x.no === ZT.now) || d.ms.find(x => !x.dekita) || d.ms[0]; ZT.view = to.no; ZT.kv = 0; ztPlanPaint(); } return; }
  const g = ev.target.closest && ev.target.closest('[data-action="zt-plan-go"]');
  if (g && g.dataset.no){ ZT.view = Number(g.dataset.no); ZT.kv = 0; return ztPlanPaint(); }
  const k = ev.target.closest && ev.target.closest('[data-action="zt-kpi-go"]');
  if (k && k.dataset.no){ ZT.kv = Number(k.dataset.no); ztPlanPaint(); }
});
