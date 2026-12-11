
const ONTO2_ZU_SVG = `<svg viewBox='0 0 890 545' xmlns='http://www.w3.org/2000/svg' role='img'><title>オントロジー2 AIに道具（アプリ、SaaS）を操作させる</title><desc>スマホ・ノートPC（利用者）とひこ（Duet）が会話。ひこから3本の矢印で ①コネクタ（MCP、アプリ・SaaSを操作）・②ブラウザ操作（Claude in Chrome、クラウド／PCのChrome）・③画面操作（ComputerUse、PCのClaudeアプリ）。その下にそれぞれの相手：①アプリ・SaaS、②コネクタの無いサイト、③PCのアプリ。一番下に使う順番 ①→②→③、左が速い・確実、右が何にでも使える・遅い</desc><defs><marker id='ah-o2' viewBox='0 0 10 10' refX='8' refY='5' markerWidth='7' markerHeight='7' orient='auto-start-reverse'><path d='M2 1L8 5L2 9' fill='none' stroke='context-stroke' stroke-width='1.5'/></marker></defs>`
  + `<g class='c-purple'><rect x='345' y='15' width='230' height='50' rx='10' stroke-width='1.5'/><text class='th' x='460' y='45' text-anchor='middle'>スマホ・ノートPC（利用者）</text></g>`
  + `<path class='o1-sen' d='M460 67 L460 116' marker-start='url(#ah-o2)' marker-end='url(#ah-o2)'/><text class='ts' x='471' y='96'>会話</text>`
  + `<g class='c-teal'><rect x='345' y='118' width='230' height='50' rx='10' stroke-width='1.5'/><text class='th' x='460' y='148' text-anchor='middle'>ひこ（Duet）</text></g>`
  + `<path class='o1-sen' d='M400 170 L400 198 L160 198 L160 228' marker-end='url(#ah-o2)'/>`
  + `<path class='o1-sen' d='M460 170 L460 228' marker-end='url(#ah-o2)'/>`
  + `<path class='o1-sen' d='M520 170 L520 198 L745 198 L745 228' marker-end='url(#ah-o2)'/>`
  + `<g class='c-teal'><rect x='10' y='230' width='300' height='56' rx='10' stroke-width='1.5'/><text class='th' x='160' y='253' text-anchor='middle'>① コネクタ（MCP）</text><text class='ts' x='160' y='274' text-anchor='middle'>アプリ・SaaSを操作</text></g>`
  + `<g class='c-teal'><rect x='325' y='230' width='270' height='56' rx='10' stroke-width='1.5'/><text class='th' x='460' y='253' text-anchor='middle'>② ブラウザ操作（Claude in Chrome）</text><text class='ts' x='460' y='274' text-anchor='middle'>クラウド／PCのChrome</text></g>`
  + `<g class='c-teal'><rect x='610' y='230' width='270' height='56' rx='10' stroke-width='1.5'/><text class='th' x='745' y='253' text-anchor='middle'>③ 画面操作（ComputerUse）</text><text class='ts' x='745' y='274' text-anchor='middle'>PCのClaudeアプリ</text></g>`
  + `<path class='o1-sen' d='M160 288 L160 326' marker-end='url(#ah-o2)'/>`
  + `<path class='o1-sen' d='M460 288 L460 326' marker-end='url(#ah-o2)'/>`
  + `<path class='o1-sen' d='M745 288 L745 326' marker-end='url(#ah-o2)'/>`
  + `<g class='c-gray'><rect x='10' y='328' width='300' height='150' rx='10' stroke-width='1.5'/><text class='th' x='160' y='350' text-anchor='middle'>アプリ・SaaS（代表例）</text>`
  +   `<text class='ts' x='20' y='374'>メール・予定：Gmail・カレンダー／Outlook</text>`
  +   `<text class='ts' x='20' y='393'>ファイル：ドライブ／OneDrive／Box</text>`
  +   `<text class='ts' x='20' y='412'>チャット・会議：Slack／Teams／Zoom</text>`
  +   `<text class='ts' x='20' y='431'>会計：freee</text>`
  +   `<text class='ts' x='20' y='450'>顧客・契約：HubSpot／Docusign</text>`
  +   `<text class='ts' x='20' y='469'>資料・デザイン：Notion／Canva</text></g>`
  + `<g class='c-gray'><rect x='325' y='328' width='270' height='80' rx='10' stroke-width='1.5'/><text class='th' x='460' y='352' text-anchor='middle'>コネクタの無いサイト</text><text class='ts' x='460' y='374' text-anchor='middle'>ログインが要るサイトは</text><text class='ts' x='460' y='393' text-anchor='middle'>PCのChromeで</text></g>`
  + `<g class='c-gray'><rect x='610' y='328' width='270' height='98' rx='10' stroke-width='1.5'/><text class='th' x='745' y='352' text-anchor='middle'>PCのアプリ</text><text class='ts' x='745' y='374' text-anchor='middle'>デスクトップ版の会計ソフト・</text><text class='ts' x='745' y='393' text-anchor='middle'>社内の専用ソフトなど</text><text class='ts' x='745' y='412' text-anchor='middle'>ブラウザで使えない物</text></g>`
  + `<text class='th' x='445' y='503' text-anchor='middle'>使う順番 ①→②→③</text>`
  + `<path class='o1-sen' d='M12 513 L878 513' marker-end='url(#ah-o2)'/>`
  + `<text class='ts' x='12' y='536'>速い・確実</text><text class='ts' x='878' y='536' text-anchor='end'>何にでも使える・遅い</text>`
  + `</svg>`;

const ONTO2_SETTEI = [["① AIにアプリ・SaaSを操作させる（コネクタ）","",[],"","",""],["② AIにブラウザ操作（Claude in Chrome）をさせる","",[],"","",""],["③ AIに画面操作（ComputerUse）をさせる","",[],"","",""]];

const ONTO2_RAKU = ['メール・予定・ファイル・会計を、アプリごとに開かなくていい。ひこがコネクタで中身を直接読み書きする', 'コネクタの無いサイトでも、入力やボタン押しを自分でしなくていい。ひこがブラウザで操作する', 'お金や送信が知らないうちに動かない。支払い・送信・同意は、毎回本人が「はい」と言ってから'];
function renderOnto2(){
  return '<div class="o1-midashi"><span class="o1-no">オントロジー2</span><b>AIに道具（アプリ、SaaS）を操作させる</b></div>'
    + '<div class="o1-settei"><div class="o1-settei-h">利用者が楽になる事</div><ol>' + ONTO2_RAKU.map(x => '<li>' + escHtml(x) + '</li>').join('') + '</ol></div>'
    + '<div class="hm-kz sz-zu"><div class="hm-kz-in sz-zu-in o1-zu">' + ONTO2_ZU_SVG + '</div></div>'
    + ONTO2_SETTEI.map(ontoBox).join('');
}
