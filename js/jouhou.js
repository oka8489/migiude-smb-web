
const SOU = {
  manager: { title: 'オントロジー',
    tabs: [['tsunagari', '繋がったもの', () => renderTsunagari()], ['junban', '導入の順番', () => skRenderJunban()], ['sekkei', '設計', () => renderSekkei()]] },
  skills: { title: 'プラグイン', tabs: [['ichiran', 'プラグインの一覧', () => skRenderIchiran()]] },
};
const SOU_IMA = {};
async function renderSou(sou, tab){
  const L = SOU[sou];
  if (tab) SOU_IMA[sou] = tab;
  const t = L.tabs.find(x => x[0] === SOU_IMA[sou]) || L.tabs[0];
  const btn = (x) => '<button type="button" class="jh-tab' + (x[0] === t[0] ? ' on' : '') + '" data-page="' + x[0] + '">' + x[1] + '</button>';
  const ato = L.tabs.filter(x => x[3]);
  const tabs = '<div class="jh-tabs">' + L.tabs.filter(x => !x[3]).map(btn).join('') + (ato.length ? '<span class="jh-kugiri"></span>' + ato.map(btn).join('') : '') + '</div>';
  return String(await t[2]()).replace(/^<div class="pg[^"]*"[^>]*>/, m => m + tabs);
}

async function renderKaisha(){
  const zt = String(await renderZentai());
  return zt.replace(/^<div class="pg[^"]*">/, m => m + skLead('会社の目的と計画（全体の戦略）。全スキルが、仕事の前に読みます。', 'この画面で見る物') + '<h3 class="zt-h dg-bh jh-dai">戦略<small>全体の戦略。全スキルが読みます</small></h3>');
}

const TG_MIDASHI = ['デバイス', 'ストレージ', 'リポジトリ', 'データベース', '覚え書き', 'SaaS', 'アプリ', 'MCP', 'プラグイン'];
function tgParse(text){
  const out = {}; let cur = null;
  String(text || '').split('\n').forEach(line => {
    let m;
    if ((m = line.match(/^##\s+(.*)$/))){ cur = m[1].trim(); out[cur] = out[cur] || []; return; }
    if (cur && (m = line.match(/^\s*[-*]\s+(?:\*\*(.+?)\*\*)?\s*[：:]?\s*(.*)$/))) out[cur].push({ name: (m[1] || '').trim(), hito: (m[2] || '').trim() });
  });
  return out;
}
async function renderTsunagari(){
  await rsLoad();
  const d = (RS.docs || []).find(x => x.id === 'tsunagatta');
  if (!d || !d.text) return '<div class="pg"><div class="pg-note">繋がったものは、まだありません。</div></div>';
  const g = tgParse(d.text);
  const midashi = TG_MIDASHI.concat(Object.keys(g).filter(k => !TG_MIDASHI.includes(k)));

  const gyo = (x) => '<div class="tg-gyo"><span class="tg-na">' + escHtml(x.name) + '</span><span class="tg-hi">' + escHtml(x.hito) + '</span></div>';
  const box = (h) => { const xs = g[h] || []; return skBox(escHtml(h), xs.length + 'つ', xs.length ? xs.map(gyo).join('') : '<div class="pg-note">まだありません。</div>'); };
  return '<div class="pg">' + skLead('AI につながっている物の一覧。中身は道具に置いたままで、どの情報がどこにあるかは、スキルが要る時につないで在り処の覚え書きに書きます。', 'この画面で見る物', '直す時は ひこ に言ってください（一覧は kimari/tsunagatta.md）')
    + midashi.map(box).join('') + '</div>';
}

const SEKKEI_PAGES = [['o1', 'オントロジー1', () => renderOnto1()], ['o2', 'オントロジー2', () => renderOnto2()], ['o3', 'オントロジー3', () => renderOnto3()], ['o4', 'オントロジー4', () => renderOnto4()], ['o5', 'オントロジー5', () => renderOnto5Page()]];
let SEKKEI_IMA = 'o1';
async function renderSekkei(){
  const t = SEKKEI_PAGES.find(x => x[0] === SEKKEI_IMA) || SEKKEI_PAGES[0];
  const kiri = SEKKEI_PAGES.length < 2 ? '' : '<div class="jh-tabs">' + SEKKEI_PAGES.map(x => '<button type="button" class="jh-tab' + (x === t ? ' on' : '') + '" data-sekkei="' + x[0] + '">' + x[1] + '</button>').join('') + '</div>';
  return '<div class="pg">' + skLead('設計。会社にAI社員を入れる時の、つなぎ方の図と設定の手順。', 'この画面で見る物', '直す時は ひこ に言ってください（絵と文は js/onto1.js〜onto5.js、AI社員が読む文は kimari/onto1.md〜onto5.md）')
    + kiri + t[2]() + '</div>';
}
document.addEventListener('click', (ev) => {
  const b = ev.target.closest && ev.target.closest('[data-sekkei]'); if (!b) return;
  SEKKEI_IMA = b.dataset.sekkei; if (SEKKEI_IMA === 'o5' && typeof ONTO5_IMA !== 'undefined') ONTO5_IMA = ''; if (typeof openPage === 'function') openPage('sekkei');
});
