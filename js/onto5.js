
const ONTO5_ZU_SVG = `<svg viewBox='0 0 820 215' xmlns='http://www.w3.org/2000/svg' role='img'><title>オントロジー5 AIに自分で判断できるようになる材料（情報、資料）を渡す</title><desc>4つの渡し方から AI へ矢印。① SaaS・アプリで渡す（名刺・メール・freee・スケジュールなど）、② フォルダで渡す（会社情報・過去の成果物など）、③ データベースで渡す（Supabase など）、④ 会話で渡す（覚え書き）</desc><defs><marker id='ah-o5' viewBox='0 0 10 10' refX='8' refY='5' markerWidth='7' markerHeight='7' orient='auto-start-reverse'><path d='M2 1L8 5L2 9' fill='none' stroke='context-stroke' stroke-width='1.5'/></marker></defs>`
  + `<g class='c-gray'><rect x='5' y='15' width='195' height='78' rx='10' stroke-width='1.5'/><text class='th' x='102.5' y='40' text-anchor='middle'>① SaaS・アプリで渡す</text><text class='ts' x='102.5' y='62' text-anchor='middle'>名刺・メール・freee・</text><text class='ts' x='102.5' y='80' text-anchor='middle'>スケジュールなど</text></g>`
  + `<g class='c-gray'><rect x='210' y='15' width='195' height='78' rx='10' stroke-width='1.5'/><text class='th' x='307.5' y='40' text-anchor='middle'>② フォルダで渡す</text><text class='ts' x='307.5' y='62' text-anchor='middle'>会社情報・</text><text class='ts' x='307.5' y='80' text-anchor='middle'>過去の成果物など</text></g>`
  + `<g class='c-gray'><rect x='415' y='15' width='195' height='78' rx='10' stroke-width='1.5'/><text class='th' x='512.5' y='40' text-anchor='middle'>③ データベースで渡す</text><text class='ts' x='512.5' y='62' text-anchor='middle'>Supabase など</text></g>`
  + `<g class='c-gray'><rect x='620' y='15' width='195' height='78' rx='10' stroke-width='1.5'/><text class='th' x='717.5' y='40' text-anchor='middle'>④ 会話で渡す</text><text class='ts' x='717.5' y='62' text-anchor='middle'>覚え書き</text></g>`
  + `<path class='o1-sen' d='M102.5 95 L102.5 130 L320 130 L320 153' marker-end='url(#ah-o5)'/>`
  + `<path class='o1-sen' d='M307.5 95 L307.5 115 L380 115 L380 153' marker-end='url(#ah-o5)'/>`
  + `<path class='o1-sen' d='M512.5 95 L512.5 115 L440 115 L440 153' marker-end='url(#ah-o5)'/>`
  + `<path class='o1-sen' d='M717.5 95 L717.5 130 L500 130 L500 153' marker-end='url(#ah-o5)'/>`
  + `<g class='c-teal'><rect x='280' y='155' width='260' height='50' rx='10' stroke-width='1.5'/><text class='th' x='410' y='185' text-anchor='middle'>AI</text></g>`
  + `</svg>`;

const ONTO5_BA_SVG = `<svg viewBox='0 0 820 560' xmlns='http://www.w3.org/2000/svg' role='img'><title>オントロジー5 ビフォーアフター</title><desc>ビフォー：会社の事をAIに渡していない。利用者が会社の情報・決まり・過去の成果物・考え方を自分で取りに行き、ひこ（AI）とは何度もやり取りする。ひこは会社の事を知らず、判断が毎回変わる。アフター：オントロジーで会社の事を渡した。利用者は頼むだけ・結果を確かめる。ひこは4つを読んで判断の基準にし、自分で判断して進め、分からない時だけ聞く。やり取りは行き1本・帰り1本。</desc><defs><marker id='ah-o5b' viewBox='0 0 10 10' refX='8' refY='5' markerWidth='7' markerHeight='7' orient='auto-start-reverse'><path d='M2 1L8 5L2 9' fill='none' stroke='context-stroke' stroke-width='1.5'/></marker></defs>`
  + `<rect class='o1-ten' x='5' y='5' width='810' height='255' rx='12'/><text class='th' x='20' y='30'>ビフォー：会社の事をAIに渡していない</text>`
  + `<g class='c-gray'><rect x='25' y='60' width='150' height='38' rx='8' stroke-width='1.5'/><text class='t' x='100' y='84' text-anchor='middle'>会社の情報</text></g>`
  + `<g class='c-gray'><rect x='25' y='108' width='150' height='38' rx='8' stroke-width='1.5'/><text class='t' x='100' y='132' text-anchor='middle'>決まり</text></g>`
  + `<g class='c-gray'><rect x='25' y='156' width='150' height='38' rx='8' stroke-width='1.5'/><text class='t' x='100' y='180' text-anchor='middle'>過去の成果物</text></g>`
  + `<g class='c-gray'><rect x='25' y='204' width='150' height='38' rx='8' stroke-width='1.5'/><text class='t' x='100' y='228' text-anchor='middle'>考え方</text></g>`
  + `<text class='o5-kakunin' x='235' y='70' text-anchor='middle'>確認</text><text class='o5-kakunin' x='400' y='60' text-anchor='middle'>判断</text><text class='o5-kakunin' x='565' y='85' text-anchor='middle'>会話</text><g class='c-purple'><rect x='290' y='70' width='220' height='170' rx='10' stroke-width='1.5'/><text class='th' x='400' y='100' text-anchor='middle'>利用者</text><text class='ts' x='400' y='135' text-anchor='middle'>自分で情報を探す</text><text class='ts' x='400' y='165' text-anchor='middle'>毎回、指示・説明</text><text class='ts' x='400' y='195' text-anchor='middle'>質問に答え続ける</text></g>`
  + `<path class='o1-sen' d='M290 95 L178 79' marker-end='url(#ah-o5b)'/>`
  + `<path class='o1-sen' d='M290 135 L178 127' marker-end='url(#ah-o5b)'/>`
  + `<path class='o1-sen' d='M290 175 L178 175' marker-end='url(#ah-o5b)'/>`
  + `<path class='o1-sen' d='M290 215 L178 223' marker-end='url(#ah-o5b)'/>`
  + `<g class='c-gray'><rect x='620' y='90' width='180' height='130' rx='10' stroke-width='1.5'/><text class='th' x='710' y='122' text-anchor='middle'>ひこ（AI）</text><text class='ts' x='710' y='155' text-anchor='middle'>会社の事を知らない</text><text class='ts' x='710' y='182' text-anchor='middle'>判断が毎回変わる</text></g>`
  + `<path class='o1-sen' d='M510 100 L617 100' marker-end='url(#ah-o5b)'/>`
  + `<path class='o1-sen' d='M620 122 L513 122' marker-end='url(#ah-o5b)'/>`
  + `<path class='o1-sen' d='M510 144 L617 144' marker-end='url(#ah-o5b)'/>`
  + `<path class='o1-sen' d='M620 166 L513 166' marker-end='url(#ah-o5b)'/>`
  + `<path class='o1-sen' d='M510 188 L617 188' marker-end='url(#ah-o5b)'/>`
  + `<path class='o1-sen' d='M620 210 L513 210' marker-end='url(#ah-o5b)'/>`
  + `<rect class='o1-ten' x='5' y='280' width='810' height='275' rx='12'/><text class='th' x='20' y='305'>アフター：オントロジーで会社の事を渡した</text>`
  + `<g class='c-purple'><rect x='25' y='360' width='190' height='100' rx='10' stroke-width='1.5'/><text class='th' x='120' y='390' text-anchor='middle'>利用者</text><text class='ts' x='120' y='418' text-anchor='middle'>頼むだけ</text><text class='ts' x='120' y='442' text-anchor='middle'>結果を確かめる</text></g>`
  + `<text class='o5-kakunin' x='266' y='375' text-anchor='middle'>会話</text><text class='o5-kakunin' x='430' y='348' text-anchor='middle'>判断</text><text class='o5-kakunin' x='585' y='335' text-anchor='middle'>確認</text><g class='c-teal'><rect x='320' y='360' width='220' height='100' rx='10' stroke-width='1.5'/><text class='th' x='430' y='390' text-anchor='middle'>ひこ（AI）</text><text class='ts' x='430' y='418' text-anchor='middle'>自分で判断して進める</text><text class='ts' x='430' y='442' text-anchor='middle'>分からない時だけ聞く</text></g>`
  + `<path class='o1-sen' d='M215 390 L317 390' marker-end='url(#ah-o5b)'/><path class='o1-sen' d='M320 430 L218 430' marker-end='url(#ah-o5b)'/>`
  + `<g class='c-green'><rect x='625' y='322' width='170' height='38' rx='8' stroke-width='1.5'/><text class='t' x='710' y='346' text-anchor='middle'>会社の情報</text></g>`
  + `<g class='c-green'><rect x='625' y='368' width='170' height='38' rx='8' stroke-width='1.5'/><text class='t' x='710' y='392' text-anchor='middle'>決まり</text></g>`
  + `<g class='c-green'><rect x='625' y='414' width='170' height='38' rx='8' stroke-width='1.5'/><text class='t' x='710' y='438' text-anchor='middle'>過去の成果物</text></g>`
  + `<g class='c-green'><rect x='625' y='460' width='170' height='38' rx='8' stroke-width='1.5'/><text class='t' x='710' y='484' text-anchor='middle'>考え方</text></g>`
  + `<path class='o1-or' d='M625 341 L545 375' marker-end='url(#ah-o5b)'/>`
  + `<path class='o1-or' d='M625 387 L545 400' marker-end='url(#ah-o5b)'/>`
  + `<path class='o1-or' d='M625 433 L545 425' marker-end='url(#ah-o5b)'/>`
  + `<path class='o1-or' d='M625 479 L545 450' marker-end='url(#ah-o5b)'/>`
  + `<text class='ts' x='710' y='522' text-anchor='middle'>AIが読んで判断の基準にする</text>`
  + `</svg>`;

const ONTO5_KOUMOKU = [
  ['① SaaS・アプリで渡す', '名刺、メール、freee、スケジュールなど'],
  ['② フォルダで渡す', '会社情報、過去の成果物など'],
  ['③ データベースで渡す', 'Supabase など'],
  ['④ 会話で渡す', '覚え書き'],
];

const ONTO5_RAKU = ['いちいち指示しなくていい。会社の情報・決まり・過去の成果物を知っているので、ひこが自分で判断して進める', '聞かれる事が減る。分かる事はひこが自分で決め、分からない時だけ聞いてくる', '判断がぶれない。決まった事や前の判断を見て、毎回同じ基準で決める'];
function renderOnto5(){
  return '<div class="o1-midashi"><span class="o1-no">オントロジー5</span><b>AIに自分で判断できるようになる材料（情報、資料）を渡す</b></div>'
    + '<div class="o1-settei"><div class="o1-settei-h">利用者が楽になる事</div><ol>' + ONTO5_RAKU.map(x => '<li>' + escHtml(x) + '</li>').join('') + '</ol>'
    + '<div class="hm-kz sz-zu"><div class="hm-kz-in sz-zu-in o1-zu">' + ONTO5_BA_SVG + '</div></div></div>'
    + '<div class="hm-kz sz-zu"><div class="hm-kz-in sz-zu-in o1-zu">' + ONTO5_ZU_SVG + '</div></div>'
    + ONTO5_KOUMOKU.map(x => '<div class="o1-settei"><div class="o1-settei-h">' + escHtml(x[0]) + '</div><div>' + escHtml(x[1]) + '</div></div>').join('');
}

let ONTO5_IMA = '';
function renderOnto5Ko(n){
  const x = ONTO5_KOUMOKU[n - 1];
  return '<div class="o1-midashi"><span class="o1-no">オントロジー5-' + n + '</span><b>' + escHtml(x[0].replace(/^[①②③④]\s*/, '')) + '</b></div>'
    + '<div class="o1-settei"><div>' + escHtml(x[1]) + '</div></div>';
}
function renderOnto5Page(){
  const kiri = '<div class="jh-tabs o1-kiri">' + [['', 'オントロジー5'], ['1', '5-1'], ['2', '5-2'], ['3', '5-3'], ['4', '5-4']].map(x => '<button type="button" class="jh-tab' + (x[0] === ONTO5_IMA ? ' on' : '') + '" data-onto5="' + x[0] + '">' + x[1] + '</button>').join('') + '</div>';
  return kiri + (ONTO5_IMA ? renderOnto5Ko(Number(ONTO5_IMA)) : renderOnto5());
}
document.addEventListener('click', (ev) => {
  const b = ev.target.closest && ev.target.closest('[data-onto5]'); if (!b) return;
  ONTO5_IMA = b.dataset.onto5; if (typeof openPage === 'function') openPage('sekkei');
});
