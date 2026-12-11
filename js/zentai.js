
const ZT_DOC = 'zentai';
const ZT_TOU = '統括';
const ZT_HIKO = { page: 'hiko', slug: 'hiko', ic: 'assets/hiko/base.webp' };

const ZT_ME = "<span class=\"og-me\">社長</span>";
const ZT_EIGYO = 'マーケ・営業';
const ZT_BUMON = [
  { key: 'マーケ・営業', page: 'bzeigyo', cls: 't-e', ic: 'assets/bucho/bisha.webp', slug: 'bisha' },
  { key: 'コンサル', page: 'bzconsul', cls: 't-c', ic: 'assets/bucho/yata.webp', slug: 'yata' },
  { key: '開発', page: 'bzkaihatsu', cls: 't-k', ic: 'assets/bucho/ame.webp', slug: 'ame' },
  { key: 'カスタマーサクセス', page: 'bzcs', cls: 't-s', ic: 'assets/bucho/kukuri.webp', slug: 'kukuri' },
  { key: 'バックオフィス', page: 'bzback', cls: 't-b', ic: 'assets/bucho/dai.webp', slug: 'dai' },
];

const ZT = { doc: null, ms: [], now: 0, open: {}, view: 0, kv: 0, err: '' };

const ztItems = (lines) => lines.map(l => l.replace(/^\s*[-*]\s+/, '').trim()).filter(Boolean);
const ztKv = (lines) => { const o = {}; ztItems(lines).forEach(x => { const m = x.match(/^([^：:]+)[：:]\s*(.*)$/); if (m) o[m[1].trim()] = m[2].trim(); }); return o; };
const ztNarabi = (v) => String(v || '').split(/[、,]/).map(x => x.trim()).filter(Boolean);

let ZT_SK = null;
async function ztSkLoad(){
  const r = await window.office.douguGet().catch(() => null), j = r && r.ok && r.json;
  ZT_SK = j && Array.isArray(j.uchi_skill) ? j.uchi_skill.filter(u => u && u.id).map(u => u.name) : null;
}
function ztKakari(bu){
  const y = (bu && bu.yakume) || {};
  return ((bu && bu.kakari) || []).map(k => { const m = String(y[k] || '').match(/^(.*?)\s*スキル\s+([a-z0-9-]+)。?\s*$/); return { name: k, text: m ? m[1].trim() : (y[k] || ''), skill: m ? m[2] : '' }; });
}
const ztKakariAru = (bu) => ztKakari(bu).filter(k => k.skill && ZT_SK && ZT_SK.includes(k.skill));
function ztParse(text){
  const p = snParse(text);
  const out = { lead: p.lead.join('\n').trim(), goals: [], hiko: '', bumon: {}, notes: [] };
  p.steps.forEach(s => {
    if (s.no) return;
    if (s.title === 'ゴール'){

      s.pre.forEach(l => {
        const x = l.replace(/^\s*[-*]\s+/, '').trim(); if (!x) return;
        const m = x.match(/^([^：:]+)[：:]\s*(.*)$/);
        if (/^\s+[-*]\s+/.test(l) && out.goals.length){ out.goals[out.goals.length - 1].sub.push(m ? { k: m[1].trim(), v: m[2].replace(/。$/, '') } : { k: '', v: x }); return; }
        out.goals.push(m ? { label: m[1].trim(), text: m[2].replace(/。$/, ''), sub: [] } : { label: '', text: x, sub: [] });
      });
    } else if (s.title === '部門'){
      const tk = ztKv(s.pre); out.hiko = tk['統括'] || '';
      out.tou = { kakari: ztNarabi(tk['係']), yakuwari: ztNarabi(tk['役割']), shigoto: tk['仕事'] || '', yakume: tk };
      s.parts.forEach(x => {
        const kv = ztKv(x.lines), b = kv['部長'] || '', m = b.match(/^([^（(]+)(?:[（(](.*)[)）])?$/);
        out.bumon[x.title] = { name: m ? m[1].trim() : b, yurai: m && m[2] ? m[2] : '', kakari: ztNarabi(kv['係']), yakuwari: ztNarabi(kv['役割']), shigoto: kv['仕事'] || '', yakume: kv };
      });
    } else out.notes.push({ title: s.title, body: [s.pre.join('\n'), ...s.parts.map(x => '### ' + x.title + '\n' + x.lines.join('\n'))].join('\n').trim() });
  });
  return out;
}

async function ztMsLoad(){
  const r = await window.office.zentaiGet().catch(e => ({ ok: false, error: String(e) }));
  if (r && r.ok && r.json && !r.json.error){ ZT.ms = r.json.ms || []; ZT.now = r.json.now || 0; ZT.err = ''; }
  else ZT.err = (r && ((r.json && r.json.error) || r.error)) || 'つながりません';
}
async function ztLoad(){
  await Promise.all([rsLoad(), ztMsLoad(), ztSkLoad()]);
  const d = RS.docs.find(x => x.id === ZT_DOC);
  if (d && d.text) ZT.doc = ztParse(d.text);
  return !!ZT.doc;
}
const ztMiss = () => '<div class="pg"><div class="pg-note">全体の戦略は、まだ書かれていません。</div></div>';

const ztIc = (b) => b && b.ic ? '<img class="og-ic ic-' + b.page + '" src="' + b.ic + '" alt="">' : '';
const ztBucho = (key) => ((ZT.doc && ZT.doc.bumon[key]) || {}).name || '未定';
const ztRole = (key) => key + '部長';

function ztOrgHtml(facts){
  if (!ZT.doc) return '<div class="hm-empty">全体の戦略がまだ読めません</div>';

  const person = (name, role, who) => '<div class="og-p"><div class="og-nm">' + escHtml(name) + '</div><div class="og-rl rl-' + who.page + '">' + escHtml(role) + '</div></div>';

  const col = (cls, attr, who, name, role, rows, kakari, bkey) => '<div class="' + cls + '"' + attr + '><div class="og-who">' + ztIc(who) + person(name, role, who) + '</div>'
    + (rows.length ? '<div class="og-f">' + rows.map(r => '<div><span>' + r[0] + '</span><span class="v">' + r[1] + '</span></div>').join('') + '</div>' : '')
    + (kakari && kakari.length ? '<div class="og-ks">' + kakari.map(k => ztKakariBtn(bkey, k.name, 'og-k')).join('') + '</div>' : '') + '</div>';
  return '<div class="og"><div class="og-top">' + ZT_ME + '<span class="og-v"></span>'
    + col('og-col og-hk', ' data-page="bztoukatsu" title="押すと統括を開きます"', ZT_HIKO, ZT.doc.hiko || 'ひこ', '統括', facts ? facts('統括') : [], ztKakariAru(ZT.doc.tou), ZT_TOU) + '<span class="og-v"></span></div>'
    + '<div class="og-row">' + ZT_BUMON.map(b => {
      const bu = ZT.doc.bumon[b.key] || { kakari: [] };
      return col('og-col', ' data-page="' + b.page + '" title="押すと' + escAttr(b.key) + 'を開きます"', b, bu.name || '未定', ztRole(b.key), facts ? facts(b.key) : [], ztKakariAru(bu), b.key);
    }).join('') + '</div></div>';
}

const btTaskGet = async () => { const r = await window.office.kaigiGet().catch(() => null); return r && r.ok && r.json ? r.json : null; };

const btTsukaenai = (t) => t && t.tsukaenai ? '<div class="kg-tk-h kg-tk-ng">使えなかった道具：' + escHtml(t.tsukaenai) + '</div>' : '';
function btTaskSec(key, d){
  const ms = d && d.task_ms, ts = ((d && d.task) || []).filter(t => t.bumon === key);
  const head = '<h3 class="zt-h">タスク' + (ms ? '<small>' + escHtml(ms.no + '番 ' + ms.title) + '</small>' : '') + '</h3>';
  if (!ts.length) return '<section id="bt-task" data-key="' + escAttr(key) + '">' + head + '<div class="pg-note">' + (d ? 'タスクはまだありません。タスクが決まると、ここに出ます。' : 'タスクを読めませんでした。') + '</div></section>';
  const n = (a, st) => a.filter(t => st === '待ち' ? !!t.matsu : t.state === st && !t.matsu).length, sunda = n(ts, '済んだ');
  const hoka = [['やっている', 'やっています'], ['パッチワークスへ', '答え待ち'], ['できなかった', 'できなかった'], ['待ち', 'タスク待ち'], ['まだ', 'まだ']].filter(x => n(ts, x[0])).map(x => x[1] + ' ' + n(ts, x[0])).join('・');
  const sum = '<div class="bt-tsum"><b>済んだ ' + sunda + ' / ' + ts.length + '</b><span class="bt-bar"><i style="width:' + Math.round(sunda * 100 / ts.length) + '%"></i></span>' + (hoka ? '<span class="bt-thoka">' + escHtml(hoka) + '</span>' : '') + '</div>';
  const who = []; ts.forEach(t => { if (!who.includes(t.tantou)) who.push(t.tantou); });
  const rows = who.map(w => { const a = ts.filter(t => t.tantou === w);
    return '<div class="bt-tg"><div class="bt-tgh"><span class="og-k">' + escHtml(w) + '</span><span class="bt-tgn">済んだ ' + n(a, '済んだ') + ' / ' + a.length + '</span></div><div class="bt-tgs">'
      + a.map(t => { const st = kgSt(t);
        return '<div class="kg-tk"><span class="kg-tk-t"><span class="kg-ts ' + st[0] + '">' + (st[0] === 'yatte' ? '<span class="dot"></span>' : '') + st[1] + '</span>' + escHtml(t.text) + '</span><span class="kg-tk-m"><span class="kg-tk-d">' + escHtml(kgHi(t)) + '</span></span>'
          + (t.hitokoto ? '<div class="kg-tk-h">' + escHtml(t.hitokoto) + '</div>' : '') + btTsukaenai(t) + (typeof kgSaki === 'function' ? kgSaki(t) : '') + '</div>'; }).join('') + '</div></div>'; }).join('');
  return '<section id="bt-task" data-key="' + escAttr(key) + '">' + head + '<div class="zt-box bt-tbox">' + sum + rows + '</div></section>';
}

function btSeika(x, i, hitoNashi){
  return '<details class="kg-fold tk-seika"><summary><b>' + escHtml(x.dai) + '</b>' + (x.hi ? '<span class="bt-km-i">' + escHtml(x.hi) + '</span>' : '') + '</summary>'
    + '<div class="rl-md kg-md">' + (x.hitokoto && !(hitoNashi && i === 0) ? '<p class="tk-hito">' + escHtml(x.hitokoto) + '</p>' : '') + (x.hon ? rlMd(x.hon) : '<p>本文はありません。</p>') + '</div></details>';
}
function btTouSec(r){
  const t = r && r.ok && r.json;
  const ok = !!(t && t.ok), seika = ok ? (t.seika || []) : [], j = (a) => a.filter(Boolean).join('・');
  const ateF = {}; if (ok) [...(t.teiki || []), ...(t.task || [])].forEach(x => { if (x.folder) ateF[x.name] = x.folder; });
  const noSeika = (name) => { const a = seika.filter(x => x.ate === name);
    return a.length ? (a[0].hitokoto ? '<div class="tk-hito">' + escHtml(a[0].hitokoto) + '</div>' : '') + '<div class="tk-list">' + a.map((x, i) => btSeika(x, i, true)).join('') + '</div>' : ''; };
  const row = (name, meta, extra) => '<div class="bt-k"><span class="bt-kt"><b>' + escHtml(name) + '</b>' + (meta ? '<span class="bt-km">' + escHtml(meta) + '</span>' : '') + (extra || '') + '</span></div>';
  const sec = (h, sm, rows, nai) => '<section><h3 class="zt-h">' + h + '<small>' + sm + '</small></h3>'
    + (rows === null ? '<div class="pg-note">読めませんでした。</div>' : rows.length ? '<div class="zt-box bt-ks">' + rows.join('') + '</div>' : '<div class="pg-note">' + nai + '</div>') + '</section>';
  const folder = (f) => { const a = seika.filter(x => (x.folder || ateF[x.ate] || '') === f.name);
    return '<div class="bt-k"><details class="kg-fold tk-folder"><summary><b>' + escHtml(f.name) + '</b><span class="bt-km-i">' + (a.length ? a.length + '件' : '空') + '</span>' + (f.basho ? '<span class="bt-km">' + escHtml(f.basho) + '</span>' : '') + '</summary>'
      + (a.length ? '<div class="tk-list">' + a.map(x => btSeika(x)).join('') + '</div>' : '<div class="bt-km">このフォルダの成果物は、まだありません。</div>') + '</details></div>'; };
  return sec('スケジュールタスク', '何度もやる物', ok ? (t.teiki || []).map(x => row(x.name, j([x.itsu, x.hajime && '初回 ' + x.hajime, x.jotai, x.skill && 'スキル ' + x.skill, x.folder && 'フォルダ ' + x.folder]), noSeika(x.name))) : null, 'スケジュールタスクは、まだありません。')
    + sec('タスク', 'やれば終わる物', ok ? (t.task || []).map(x => row(x.name, j([x.jotai, x.hi, x.skill && 'スキル ' + x.skill, x.folder && 'フォルダ ' + x.folder]), noSeika(x.name))) : null, 'タスクは、まだありません。')
    + sec('フォルダ', '押すと、中の成果物が並びます', ok ? (t.folder || []).map(folder) : null, 'フォルダは、まだありません。');
}
async function renderBumon(key){
  if (!await ztLoad()) return ztMiss();

  const tou = key === ZT_TOU, meta = tou ? ZT_HIKO : ZT_BUMON.find(b => b.key === key);
  const bu = tou ? Object.assign({ name: ZT.doc.hiko || 'ひこ', kakari: [], yakuwari: [], shigoto: '', yakume: {} }, ZT.doc.tou || {}) : (ZT.doc.bumon[key] || { kakari: [], yakuwari: [] });
  const head = '<div class="bt-head"><div class="bt-who"><div class="bt-row"><div class="og-who">' + ztIc(meta) + '<div class="og-p"><div class="og-nm">' + escHtml(bu.name || '未定') + '</div><div class="og-rl rl-' + meta.page + '">' + escHtml(tou ? ZT_TOU : ztRole(key)) + '</div></div></div>'
    + '</div>' + (bu.shigoto ? '<div class="bt-job">仕事：' + escHtml(bu.shigoto) + '</div>' : '')

    + ((bu.yakuwari || []).length ? '<div class="og-ks bt-yk">' + bu.yakuwari.map(k => '<span class="og-k" title="' + escAttr((bu.yakume || {})[k] || '') + '">' + escHtml(k) + '</span>').join('') + '</div>' : '') + '</div></div>';

  const mine = await window.office.toukatsuGet(meta.slug).catch(() => null);
  return '<div class="pg zt-pg"><div class="zt">' + head + btTouSec(mine) + '</div></div>';
}

const ZT_KAKARI = { bumon: '', name: '' };
try { Object.assign(ZT_KAKARI, JSON.parse(sessionStorage.getItem('ztKakari') || '{}')); } catch {}
function ztKakariBtn(bumon, name, cls){
  return '<a href="#" class="' + cls + ' og-k-a" data-action="kakari-open" data-bumon="' + escAttr(bumon) + '" data-name="' + escAttr(name) + '" title="押すと' + escAttr(name) + 'を開きます">' + escHtml(name) + '</a>';
}
document.addEventListener('click', (ev) => {
  const a = ev.target.closest && ev.target.closest('[data-action="kakari-open"]'); if (!a) return;
  ev.preventDefault(); ev.stopPropagation();
  ZT_KAKARI.bumon = a.dataset.bumon || ''; ZT_KAKARI.name = a.dataset.name || '';
  try { sessionStorage.setItem('ztKakari', JSON.stringify(ZT_KAKARI)); } catch {}
  PAGES.kakari.title = ZT_KAKARI.name || '係';
  openPage('kakari');
});
async function renderKakari(){
  if (!await ztLoad()) return ztMiss();
  const key = ZT_KAKARI.bumon, name = ZT_KAKARI.name, tou = key === ZT_TOU;
  PAGES.kakari.title = name || '係'; const ti = document.getElementById('page-title'); if (ti) ti.textContent = PAGES.kakari.title;
  const bu = tou ? Object.assign({ name: ZT.doc.hiko || 'ひこ' }, ZT.doc.tou || {}) : (ZT.doc.bumon[key] || null);
  const kk = bu ? ztKakariAru(bu).find(k => k.name === name) : null;
  if (!kk) return '<div class="pg"><div class="pg-note">その係は、今ありません。係は、タスクやスキルが出て来た時に作ります。</div></div>';
  const meta = tou ? ZT_HIKO : ZT_BUMON.find(b => b.key === key), page = tou ? 'bztoukatsu' : meta.page;
  const [d] = await Promise.all([btTaskGet(), (typeof dgLoad === 'function' ? dgLoad() : null)]);
  const head = '<div class="bt-head"><div class="bt-who"><div class="bt-row"><div class="og-who">' + ztIc(meta) + '<div class="og-p"><div class="og-nm">' + escHtml(name) + '</div>'
    + '<div class="og-rl rl-' + meta.page + '"><a href="#" class="rl-a" data-page="' + page + '">' + escHtml(tou ? '統括' : key) + '</a>・' + escHtml(tou ? '統括 ' + bu.name : '部長 ' + (bu.name || '未定')) + '</div></div></div></div>'
    + '<div class="bt-job">役目：' + escHtml(kk.text || '未定') + '</div><div class="bt-job">スキル：<code>' + escHtml(kk.skill) + '</code></div></div></div>';
  const ts = ((d && d.task) || []).filter(x => x.bumon === key && x.tantou === name);
  const task = '<section><h3 class="zt-h">タスク' + (d && d.task_ms ? '<small>' + escHtml(d.task_ms.no + '番 ' + d.task_ms.title) + '</small>' : '') + '</h3>'
    + (ts.length ? '<div class="zt-box bt-tbox">' + ts.map(x => { const st = kgSt(x); return '<div class="kg-tk"><span class="kg-tk-t"><span class="kg-ts ' + st[0] + '">' + st[1] + '</span>' + escHtml(x.text) + '</span>'
        + (x.hitokoto ? '<div class="kg-tk-h">' + escHtml(x.hitokoto) + '</div>' : '') + btTsukaenai(x) + '</div>'; }).join('') + '</div>'
      : '<div class="pg-note">' + (d ? 'この係のタスクはまだありません。タスクが決まると、ここに出ます。' : 'タスクを読めませんでした。') + '</div>') + '</section>';
  const kumi = ((typeof DG !== 'undefined' && DG && DG.kumi) || []).filter(k => String(k.dare || '').split('・').includes(name));
  const dougu = '<section><h3 class="zt-h">渡している道具<small>タスクで、この係に渡す物（道具箱）</small></h3>'
    + (kumi.length ? '<div class="zt-box zt-note dg-box">' + kumi.map(k => '<div class="dg-row"><code class="dg-name">' + escHtml(k.name) + '</code><span class="dg-about">' + escHtml(k.tools.map(x => x.name).join('・')) + '</span></div>').join('') + '</div>'
      : '<div class="pg-note">この係に渡している道具は、ありません。</div>') + '</section>';
  return '<div class="pg zt-pg"><div class="zt">' + head + task + dougu + '</div></div>';
}
