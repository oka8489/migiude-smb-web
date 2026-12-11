
const ONTO1_ZU_SVG = `<svg viewBox='0 0 760 340' xmlns='http://www.w3.org/2000/svg' role='img'><title>オントロジー1 AIにPCとストレージを渡す</title><desc>スマホ・ノートPC（利用者）とひこ（Duet）が会話。クラウドの中に Claude専用PC（ひこ（Duet））と GitHub（右腕アプリ）、ひこと GitHub は①で両向き。ローカルの中に AI専用PC（AI専用PC・ひこ（プロジェクト）・④ 会社¥c_名前）と NAS（X: 会社データ・Y: 個人データ・Z: AI社員）、AI専用PC と NAS は③で両向き。GitHub から AI専用PC へ ②リポジトリを取る。ひこから AI専用PC へ ⑤⑥セッション。利用者から NAS へ 作業</desc><defs><marker id='ah-o1' viewBox='0 0 10 10' refX='8' refY='5' markerWidth='7' markerHeight='7' orient='auto-start-reverse'><path d='M2 1L8 5L2 9' fill='none' stroke='context-stroke' stroke-width='1.5'/></marker></defs>`
  + `<rect class='o1-ten' x='240' y='92' width='510' height='96' rx='12'/><text class='ts' x='740' y='110' text-anchor='end'>クラウド</text>`
  + `<rect class='o1-ten' x='5' y='212' width='505' height='122' rx='12'/><text class='ts' x='16' y='231'>ローカル</text>`
  + `<g class='c-purple'><rect x='270' y='15' width='230' height='50' rx='10' stroke-width='1.5'/><text class='th' x='385' y='45' text-anchor='middle'>スマホ・ノートPC（利用者）</text></g>`
  + `<path class='o1-sen' d='M385 67 L385 116' marker-start='url(#ah-o1)' marker-end='url(#ah-o1)'/><text class='ts' x='396' y='88'>会話</text>`
  + `<g class='c-teal'><rect x='270' y='118' width='230' height='50' rx='10' stroke-width='1.5'/><text class='th' x='385' y='139' text-anchor='middle'>Claude専用PC</text><text class='ts' x='385' y='158' text-anchor='middle'>ひこ（Duet）</text></g>`
  + `<g class='c-gray'><rect x='560' y='118' width='175' height='50' rx='10' stroke-width='1.5'/><text class='th' x='647' y='140' text-anchor='middle'>GitHub</text><text class='ts' x='647' y='159' text-anchor='middle'>右腕アプリ</text></g>`
  + `<path class='o1-sen' d='M502 143 L558 143' marker-start='url(#ah-o1)' marker-end='url(#ah-o1)'/><text class='th' x='530' y='134' text-anchor='middle'>①</text>`
  + `<path class='o1-sen' d='M385 170 L385 236' marker-end='url(#ah-o1)'/><text class='th' x='396' y='207'>⑤⑥ セッション</text>`
  + `<g class='c-teal'><rect x='270' y='238' width='230' height='84' rx='10' stroke-width='1.5'/><text class='th' x='385' y='261' text-anchor='middle'>AI専用PC</text><text class='t' x='385' y='283' text-anchor='middle'>ひこ（プロジェクト）</text><text class='ts' x='385' y='306' text-anchor='middle'>④ 会社¥c_&lt;名前&gt;</text></g>`
  + `<g class='c-gray'><rect x='20' y='238' width='200' height='84' rx='10' stroke-width='1.5'/><text class='th' x='120' y='258' text-anchor='middle'>NAS</text><text class='ts' x='120' y='278' text-anchor='middle'>X: 会社データ</text><text class='ts' x='120' y='296' text-anchor='middle'>Y: 個人データ</text><text class='ts' x='120' y='314' text-anchor='middle'>Z: AI社員</text></g>`
  + `<path class='o1-sen' d='M222 280 L268 280' marker-start='url(#ah-o1)' marker-end='url(#ah-o1)'/><text class='th' x='245' y='272' text-anchor='middle'>③</text>`
  + `<path class='o1-sen' d='M647 170 L647 270 L502 270' marker-end='url(#ah-o1)'/><text class='th' x='520' y='296'>② リポジトリを取る</text>`
  + `<path class='o1-sen' d='M268 40 L120 40 L120 236' marker-end='url(#ah-o1)'/><text class='th' x='130' y='140'>作業</text>`
  + `</svg>`;

const ONTO1_PC1_ZU_SVG = `<svg viewBox='0 0 700 300' xmlns='http://www.w3.org/2000/svg' role='img'><title>オントロジー1 PC1台の場合</title><desc>点線の枠「ローカル」に利用者のノートPC（ひこ（プロジェクト））、右に利用者。利用者からノートPCへ作業。利用者とひこ（Duet）が会話（スマホ・ノートPCから）。点線の枠「クラウド」に Claude専用PC（ひこ（Duet））、GitHub（右腕アプリ）。ひこからノートPCへ ②③ローカル作業（セッション）。ひことGitHubは ① で両向き、GitHubからノートPCへ ①リポジトリ（文字は線の右）</desc><defs><marker id='ah-o1p' viewBox='0 0 10 10' refX='8' refY='5' markerWidth='7' markerHeight='7' orient='auto-start-reverse'><path d='M2 1L8 5L2 9' fill='none' stroke='context-stroke' stroke-width='1.5'/></marker></defs>`
  + `<rect class='o1-ten' x='6' y='8' width='206' height='98' rx='12'/><text class='ts' x='16' y='24'>ローカル</text>`
  + `<rect class='o1-ten' x='270' y='180' width='404' height='110' rx='12'/><text class='ts' x='664' y='196' text-anchor='end'>クラウド</text>`
  + `<g class='c-teal'><rect x='16' y='32' width='186' height='60' rx='10' stroke-width='1.5'/><text class='th' x='109' y='56' text-anchor='middle'>利用者のノートPC</text><text class='ts' x='109' y='78' text-anchor='middle'>ひこ（プロジェクト）</text></g>`
  + `<g class='c-purple'><rect x='290' y='40' width='180' height='44' rx='10' stroke-width='1.5'/><text class='th' x='380' y='67' text-anchor='middle'>利用者</text></g>`
  + `<path class='o1-sen' d='M288 62 L206 62' marker-end='url(#ah-o1p)'/><text class='th' x='249' y='52' text-anchor='middle'>作業</text>`
  + `<path class='o1-sen' d='M380 86 L380 204' marker-start='url(#ah-o1p)' marker-end='url(#ah-o1p)'/><text class='ts' x='390' y='110'>会話</text><text class='ts' x='390' y='128'>（スマホ・ノートPCから）</text>`
  + `<g class='c-teal'><rect x='290' y='208' width='180' height='50' rx='10' stroke-width='1.5'/><text class='th' x='380' y='229' text-anchor='middle'>Claude専用PC</text><text class='ts' x='380' y='248' text-anchor='middle'>ひこ（Duet）</text></g>`
  + `<g class='c-gray'><rect x='510' y='208' width='150' height='50' rx='10' stroke-width='1.5'/><text class='th' x='585' y='229' text-anchor='middle'>GitHub</text><text class='ts' x='585' y='248' text-anchor='middle'>右腕アプリ</text></g>`
  + `<path class='o1-sen' d='M472 233 L506 233' marker-start='url(#ah-o1p)' marker-end='url(#ah-o1p)'/><text class='th' x='489' y='222' text-anchor='middle'>①</text>`
  + `<path class='o1-sen' d='M288 233 L109 233 L109 96' marker-end='url(#ah-o1p)'/><text class='th' x='119' y='160'>②③ ローカル作業（セッション）</text>`
  + `<path class='o1-sen' d='M585 206 L585 18 L170 18 L170 28' marker-end='url(#ah-o1p)'/><text class='th' x='595' y='150'>① リポジトリ</text>`
  + `</svg>`;

const ONTO1_GAMEN_SVG = `<svg viewBox='0 0 640 320' xmlns='http://www.w3.org/2000/svg' role='img'><title>Claudeアプリで作業フォルダを足す所</title><desc>Claudeアプリの窓。左にセッションの一覧、下に入力欄。入力欄の左下の「＋」を押すとメニューが出る。ローカルフォルダで作業を選ぶと横に出る、フォルダを追加を押す</desc><defs><marker id='ah-o1g' viewBox='0 0 10 10' refX='8' refY='5' markerWidth='7' markerHeight='7' orient='auto-start-reverse'><path d='M2 1L8 5L2 9' fill='none' stroke='context-stroke' stroke-width='1.5'/></marker></defs>`
  + `<rect class='o1-sen' x='10' y='10' width='620' height='300' rx='10'/><text class='ts' x='26' y='33'>Claudeアプリ</text><path class='o1-sen' d='M10 46 L630 46 M160 46 L160 310'/>`
  + `<text class='ts' x='85' y='74' text-anchor='middle'>セッションの一覧</text>`
  + `<g class='c-gray'><rect x='180' y='244' width='430' height='52' rx='10' stroke-width='1.5'/><text class='ts' x='242' y='276'>← 1 入力欄の左下の「＋」を押す</text>`
  + `<g class='c-purple'><rect x='192' y='260' width='30' height='26' rx='6' stroke-width='1.5'/><text class='th' x='207' y='279' text-anchor='middle'>＋</text></g></g>`
  + `<path class='o1-sen' d='M207 258 L207 226' marker-end='url(#ah-o1g)'/>`
  + `<g class='c-gray'><rect x='180' y='96' width='215' height='126' rx='10' stroke-width='1.5'/><text class='ts' x='196' y='126'>ファイルまたは写真を追加</text><text class='ts' x='196' y='158'>スラッシュコマンド</text>`
  + `<g class='c-purple'><rect x='188' y='174' width='199' height='32' rx='6' stroke-width='1.5'/><text class='t' x='196' y='195'>2 ローカルフォルダで作業 ＞</text></g></g>`
  + `<path class='o1-sen' d='M389 190 L405 190' marker-end='url(#ah-o1g)'/>`
  + `<g class='c-gray'><rect x='407' y='136' width='205' height='86' rx='10' stroke-width='1.5'/><text class='ts' x='422' y='163'>c_&lt;名前&gt;</text>`
  + `<g class='c-purple'><rect x='415' y='180' width='189' height='32' rx='6' stroke-width='1.5'/><text class='t' x='423' y='201'>3 フォルダを追加</text></g></g>`
  + `</svg>`;

const ONTO1_SETTEI = [["① Duetのリポジトリ（ひこ（Duet） ⇄ GitHub）","",[],"","",""],["② PCのリポジトリ（GitHub → PC）","",[],"","",""],["③ NAS（PC ⇄ NAS）","",[],"","",""],["④ フォルダ（PC）","",[],"","",""],["⑤ プロジェクト設定（ひこ（プロジェクト） → PC）","",[],"","",""],["⑥ セッション（ひこ（Duet） → PC）","",[],"","",""]];
const ONTO1_SHITA = "";
const ONTO1_SAIGO = "";

const ONTO1_PC1_SETTEI = [["① リポジトリをつなげ、右腕アプリをインストールする（ひこ（Duet） ⇄ GitHub → ノートPC）","",[],"","",""],["② プロジェクト設定（ひこ（プロジェクト） → ノートPC）","",[],"","",""],["③ セッション（ひこ（Duet） → ノートPC）","",[],"","",""]];
const ONTO1_PC1_SHITA = "";

function ontoBox(x){
  return '<div class="o1-settei"><div class="o1-settei-h">' + escHtml(x[0]) + '</div>'
    + (x[1] ? '<div>' + escHtml(x[1]) + '</div>' : '')
    + '<ol>' + x[2].map(s => '<li>' + escHtml(s) + '</li>').join('') + '</ol>'
    + (x[3] ? '<div class="o1-soe">' + escHtml(x[3]) + '</div>' : '')
    + ontoShashin(x[4]) + ontoGamen(x[5]) + '</div>';
}

function ontoGamen(p){
  return p ? '<figure class="o1-shashin o1-gamen"><div class="hm-kz">' + (p[2] ? ONTO1_GAMEN_SVG.replace('c_&lt;名前&gt;', escHtml(p[2])) : ONTO1_GAMEN_SVG) + '</div><figcaption>' + escHtml(p[1]) + '</figcaption></figure>' : '';
}

function ontoShashin(p){
  return p ? '<figure class="o1-shashin' + (p[2] === 'chiisai' ? ' o1-shashin-chiisai' : '') + '"><img src="' + escAttr(p[0]) + '" alt="' + escAttr(p[1]) + '" loading="lazy"><figcaption>' + escHtml(p[1]) + '</figcaption></figure>' : '';
}

const ONTO1_PAGES = [['pc1', 'PC1台の場合'], ['ai', 'AIにPCを与える場合']];
let ONTO1_IMA = 'pc1';

const ONTO1_RAKU = ['PCの操作をしなくていい。スマホやノートPCからひこに話せば、ひこがPCで作業を始める', 'ひこ用にファイルを写したり送ったりしなくていい。利用者とひこが同じフォルダのファイルを使う', 'AIにPCを与える場合は、ひこはAI専用PCで作業する。利用者のPCを開いたままにしておかなくていい'];
function renderOnto1(){
  const kiri = '<div class="jh-tabs o1-kiri">' + ONTO1_PAGES.map(x => '<button type="button" class="jh-tab' + (x[0] === ONTO1_IMA ? ' on' : '') + '" data-onto1="' + x[0] + '">' + x[1] + '</button>').join('') + '</div>';
  const naka = ONTO1_IMA === 'ai'
    ? '<div class="hm-kz sz-zu"><div class="hm-kz-in sz-zu-in o1-zu">' + ONTO1_ZU_SVG + '</div></div>'
      + ONTO1_SETTEI.map(ontoBox).join('') + '<div class="o1-matome">' + escHtml(ONTO1_SHITA) + '</div>' + '<div class="o1-matome">' + escHtml(ONTO1_SAIGO) + '</div>'
    : '<div class="hm-kz sz-zu"><div class="hm-kz-in sz-zu-in o1-zu">' + ONTO1_PC1_ZU_SVG + '</div></div>'
      + ONTO1_PC1_SETTEI.map(ontoBox).join('') + '<div class="o1-matome">' + escHtml(ONTO1_PC1_SHITA) + '</div>';
  return '<div class="o1-midashi"><span class="o1-no">オントロジー1</span><b>AIにPCとストレージを渡す</b></div>'
    + '<div class="o1-settei"><div class="o1-settei-h">利用者が楽になる事</div><ol>' + ONTO1_RAKU.map(x => '<li>' + escHtml(x) + '</li>').join('') + '</ol></div>'
    + kiri + naka;
}
document.addEventListener('click', (ev) => {
  const b = ev.target.closest && ev.target.closest('[data-onto1]'); if (!b) return;
  ONTO1_IMA = b.dataset.onto1; if (typeof openPage === 'function') openPage('sekkei');
});
