
const SK = { kigyo: 'patchworks', d: null, err: '', bun: {}, ki: {}, at: 0, plg: null, sel: null };

const SK_AIDA = 60000;
async function skLoad(){
  if (SK.d && !SK.d.mada && SK.d.kigyo === SK.kigyo && Date.now() - SK.at < SK_AIDA) return;
  const r = await window.office.skillGet(SK.kigyo).catch(e => ({ ok: false, error: String(e) }));
  if (r && r.ok && r.json && (r.json.skills || r.json.mada)){ SK.d = r.json; SK.err = ''; SK.at = Date.now(); }
  else { SK.d = null; SK.err = (r && (r.error || (r.json && r.json.error))) || '読めませんでした'; }
}
const skInput = (sid, key) => ((SK.d && SK.d.inputs) || []).find(x => x.skill_id === sid && x.koumoku === key) || {};
const skUmatta = (s) => s.inputs.filter(i => { const v = skInput(s.id, i.key); return (v.nakami || '').trim() || (v.basho || '').trim(); }).length;

const SK_OKIBA = [['freee', 'freee'], ['mail', 'メール'], ['drive', 'ドライブ'], ['nas', 'NAS'], ['obsidian', 'Obsidian'], ['supabase', 'Supabase'], ['url', 'URL'], ['app', 'このアプリ']];
const SK_CHOUSA = [['mi', '未調査'], ['shirabeta', '調べた'], ['kakunin', '確認済み']];
const SK_MAKASERU = [['teian', '提案まで'], ['shounin', '承認の後に実行'], ['jikkou', '実行まで']];
const skLbl = (list, v) => (list.find(x => x[0] === v) || [v, v || '—'])[1];
const skOpts = (list, v) => list.map(x => '<option value="' + escAttr(x[0]) + '"' + (x[0] === v ? ' selected' : '') + '>' + escHtml(x[1]) + '</option>').join('');
const skHakoName = (h) => ((SK.d && SK.d.hako_name) || {})[h] || h;

function skKigyoSel(){
  const d = SK.d;
  return (d.kigyos || []).length > 1 ? '<div class="sk-kigyo"><span class="sk-l">会社</span><select id="sk-kigyo">' + d.kigyos.map(k => '<option value="' + escAttr(k.id) + '"' + (k.id === d.kigyo ? ' selected' : '') + '>' + escHtml(k.name) + '</option>').join('') + '</select></div>' : '';
}
function skMada(){
  if (!SK.d) return '<div class="pg-note">⚠ スキルを読めませんでした（' + escHtml(SK.err) + '）</div>';
  if (SK.d.mada) return '<div class="pg-note">スキルの設定は、まだ使えません（' + escHtml(SK.d.mada) + '）。</div>';
  return '';
}

const skDodai = () => { const x = SK.d && SK.d.dodai; return x && !x.mada ? x : null; };

function skKiri(s){
  const dd = skDodai(); if (!dd) return { hako: s.hako[0], node: [], action: [], tsunagari: [] };
  const hako = s.hako.find(h => dd.kiriguchi.some(k => k.hako === h && k.skill_id === s.id)) || s.hako[0];
  const k = dd.kiriguchi.filter(x => x.hako === hako && x.skill_id === s.id);
  const node = k.filter(x => x.shurui === 'node').map(x => Object.assign({ tsukai: x.tsukaikata }, dd.node.find(n => n.hako === hako && n.id === x.kata_id) || { id: x.kata_id, name: x.kata_id, setsumei: '', okiba: '' }));
  node.sort((a, b) => (a.tsukai === 'yomu' ? 0 : 1) - (b.tsukai === 'yomu' ? 0 : 1));
  const action = k.filter(x => x.shurui === 'action').map(x => dd.action.find(a => a.hako === hako && a.id === x.kata_id) || { id: x.kata_id, name: x.kata_id, node: '', setsumei: '', makaseru: 'teian' });
  const tsunagari = k.filter(x => x.shurui === 'tsunagari').map(x => dd.tsunagari.find(t => t.hako === hako && t.id === x.kata_id)).filter(Boolean);
  return { hako, node, action, tsunagari };
}
const skBasho = (hako, node) => (skDodai() ? skDodai().basho : []).filter(b => b.hako === hako && b.node === node);
const skShounin = (hako, action) => (skDodai() ? skDodai().shounin : []).find(x => x.hako === hako && x.action === action) || null;

function skChousa(hako, node){
  const bs = skBasho(hako, node); if (!bs.length) return 'mi';
  return SK_CHOUSA.map(x => x[0]).find(c => bs.some(b => (b.chousa || 'mi') === c)) || 'mi';
}
const skMakaseru = (hako, a) => { const x = skShounin(hako, a.id); return (x && x.makaseru) || a.makaseru || 'teian'; };

function skHan(s, hako){
  const dd = skDodai(); if (!dd) return '';
  const hs = dd.han.filter(x => x.hako === hako && x.skill_id === s.id && x.joutai !== 'yameta');
  const num = (v) => String(v).split('.').map(Number);
  hs.sort((a, b) => { const x = num(a.han), y = num(b.han); return (y[0] - x[0]) || ((y[1] || 0) - (x[1] || 0)); });
  const J = { tsukuru: '作り中', tameshi: '試し版', kakutei: '確定' };
  return hs.length ? (J[hs[0].joutai] || hs[0].joutai) + ' ' + hs[0].han : '';
}

function skZu(s, kr){
  const fuda = (n) => '<span class="kg-fuda kg-' + skChousa(kr.hako, n.id) + '" data-kg-node="' + escAttr(kr.hako + '/' + n.id) + '" title="' + escAttr(n.setsumei || '') + '">' + escHtml(n.name) + '<small>' + escHtml(skLbl(SK_CHOUSA, skChousa(kr.hako, n.id))) + '</small></span>';
  const mado = (a) => '<span class="kg-fuda kg-mado" data-kg-action="' + escAttr(kr.hako + '/' + a.id) + '" title="' + escAttr(a.setsumei || '') + '">' + escHtml(a.name) + '<small>' + escHtml(skLbl(SK_MAKASERU, skMakaseru(kr.hako, a))) + '</small></span>';
  const col = (h, body) => '<div class="kg-col"><div class="kg-h">' + h + '</div><div class="kg-fudas">' + (body || '<span class="kg-nai">なし</span>') + '</div></div>';
  const ya = '<span class="kg-ya" aria-hidden="true">→</span>';
  const nm = (id) => (kr.node.find(n => n.id === id) || { name: id }).name;
  const tsuna = kr.tsunagari.length ? '<div class="kg-tsuna"><span class="sk-l">つながり</span>' + kr.tsunagari.map(t => '<span class="kg-t">' + escHtml(nm(t.moto)) + '<i>' + escHtml(t.name) + '</i>' + escHtml(nm(t.saki)) + '</span>').join('') + '</div>' : '';
  return '<div class="kg-zu">' + col('読む', kr.node.filter(n => n.tsukai === 'yomu').map(fuda).join('')) + ya
    + '<div class="kg-col kg-mid"><div class="kg-sk">' + escHtml(s.name) + '</div></div>' + ya
    + col('作る', kr.node.filter(n => n.tsukai !== 'yomu').map(fuda).join('')) + ya
    + col('窓口', kr.action.map(mado).join('')) + '</div>' + tsuna
    + '<div class="kg-hanrei"><span class="kg-fuda kg-mi">未調査</span><span class="kg-fuda kg-shirabeta">調べた</span><span class="kg-fuda kg-kakunin">確認済み</span><span class="kg-hn">物の札の色は、在り処の覚え書き（node_basho）の調べた状態</span></div>';
}

function skBashoTb(kr){
  const tr = (n, b, i) => '<tr class="sk-bs-row" data-hako="' + escAttr(kr.hako) + '" data-node="' + escAttr(n.id) + '" data-moto="' + escAttr(b ? b.okiba : '') + '" data-moto-basho="' + escAttr(b ? (b.basho || '') : '') + '"' + (b ? '' : ' data-kimae="' + escAttr(n.okiba || 'obsidian') + '"') + '>'
    + (i ? '<th class="sk-bs-tsuzuki"><small>' + escHtml(n.name) + 'の' + (i + 1) + 'つ目</small></th>'
      : '<th><div>' + escHtml(n.name) + '</div><small>' + (n.tsukau === null ? '' : n.tsukau ? (n.tsukau.length ? escHtml(n.tsukau.join('・')) : 'どのスキルもまだ使っていません') : (n.tsukai === 'yomu' ? '読む' : '作る')) + '</small>' + (n.setsumei ? '<div class="sk-in-setsu">' + escHtml(n.setsumei) + '</div>' : '')
        + '<div><button type="button" class="sk-btn sk-bs-tasu" data-action="sk-basho-tasu" data-hako="' + escAttr(kr.hako) + '" data-node="' + escAttr(n.id) + '">＋在り処を足す</button></div></th>')
    + '<td><select class="sk-bs" data-f="okiba">' + skOpts(SK_OKIBA, (b && b.okiba) || n.okiba || 'obsidian') + '</select></td>'
    + '<td><input class="sk-bs" data-f="basho" maxlength="1000" value="' + escAttr((b && b.basho) || '') + '" placeholder="フォルダ・URL・表の名前"><div class="sk-in-st"></div></td>'
    + '<td><select class="sk-bs" data-f="chousa">' + skOpts(SK_CHOUSA, (b && b.chousa) || 'mi') + '</select></td>'
    + '<td>' + (b ? '<button type="button" class="sk-btn sk-bs-kesu" data-action="sk-basho-kesu" title="この在り処を外す">外す</button>' : '') + '</td></tr>';
  const rows = kr.node.map(n => { const bs = skBasho(kr.hako, n.id); return bs.length ? bs.map((b, i) => tr(n, b, i)).join('') : tr(n, null, 0); }).join('');
  return rows ? '<div class="dc-scroll"><table class="rl-tb sk-in-tb sk-bs-tb"><tr><th>情報</th><th>置き場</th><th>在り処</th><th>調べた状態</th><th></th></tr>' + rows + '</table></div>' : '<div class="pg-note">物はまだありません。</div>';
}

const skHakos = () => { const hs = (SK.d.hakos || []).slice(); (SK.d.skills || []).forEach(s => s.hako.forEach(h => { if (hs.indexOf(h) < 0) hs.push(h); })); return hs; };
const skDodaiMada = () => '<div class="pg-note">⚠ データの土台（型・切り口・在り処・承認の決まり）は、まだ出せません（' + escHtml((SK.d.dodai && SK.d.dodai.mada) || '読めませんでした') + '）。</div>';
const skBox = (h, sub, body) => '<section class="sk-settei"><h3 class="zt-h dg-bh">' + h + (sub ? '<small>' + sub + '</small>' : '') + '</h3><div class="zt-box zt-note dg-box">' + body + '</div></section>';

const SK_SENRYAKU = { name: '戦略', setsumei: '全体の戦略（会社の目的と計画）', okiba: 'app', basho: '決まりの文書「全体の戦略」（kimari/zentai.md）', kigyo: 'patchworks' };

const skGaiyou = (s) => { const t = String(s.setsumei || '').replace(/\s+/g, ' ').trim(); const m = t.match(/^.*?(?:[。．！？]|[.!?](?=\s|$))/); return (m ? m[0] : t).trim(); };
const skHakoHan = (s, kr) => { const han = skHan(s, kr.hako); return (s.hako.length > 1 ? '両方' : skHakoName(s.hako[0])) + 'の箱' + (han ? '・' + han : ''); };

const skPlgName = (h) => ((SK.d.plugin || {})[h] || {}).name || skHakoName(h);
const skPlgSetsu = (h) => ((SK.d.plugin || {})[h] || {}).setsumei || '';
const skPlgSkills = (h) => (SK.d.skills || []).filter(s => s.hako.includes(h));
function skIchiranHtml(){
  const m = skMada(); if (m) return m;
  const d = SK.d, hs = skHakos();
  if (SK.plg && !hs.includes(SK.plg)) SK.plg = null;
  const s = SK.plg && SK.sel && skPlgSkills(SK.plg).find(x => x.id === SK.sel);
  if (s) return skPageHtml(s);
  SK.sel = null;
  if (SK.plg) return skPlgPageHtml(SK.plg);
  if (!hs.length) return skKigyoSel() + '<div class="pg-note">この会社で使うプラグインは、まだありません。</div>';
  return skKigyoSel() + (d.chui ? '<div class="pg-note">⚠ ' + escHtml(d.chui) + '</div>' : '')
    + '<div class="sk-men-lead">この会社で使うプラグインです。押すと、中に入っているスキル・コマンド・MCP などが見られます。</div>'
    + '<div class="zt-box zt-note dg-box sk-ichi">' + hs.map(h => '<button type="button" class="sk-ichi-gyo sk-plg-gyo" data-action="sk-plg" data-hako="' + escAttr(h) + '" title="押すと、このプラグインのページを開きます">'
      + '<span class="sk-ichi-name">' + escHtml(skPlgName(h)) + '</span><span class="sk-ichi-gaiyou">' + (skPlgSetsu(h) ? escHtml(skPlgSetsu(h)) : '<span class="kg-nai">説明はまだありません</span>') + '</span>'
      + '<span class="sk-ichi-kazu">スキル ' + skPlgSkills(h).length + '</span><span class="sk-ichi-ya" aria-hidden="true">›</span></button>').join('') + '</div>';
}

const SK_BUHIN = [['commands', 'コマンド', '/名前 で呼ぶ決まった手順（commands/）'], ['agents', 'エージェント', '仕事を任せる下の係（agents/）'], ['hooks', 'フック', '決まった時に自動で動く（hooks/）'],
  ['@mcp', 'MCP', 'プラグインが足すつなぎ口。効くのは一番上の .mcp.json だけ']];

const SK_BUNRUI = { smb: [
  ['経理・資金', [
    [['month-end-prep', 'close-month'], '会計ソフトと決済サービスの入金の突合、月次締め、損益の説明文。close-month は資金繰り予測の更新と締めパックの配布まで'],
    [['cash-flow-snapshot'], '30/60/90日の資金繰り予測'],
    [['ap-processor', 'pay-the-bills'], '受領請求書の読み取り、勘定科目付け、インボイス登録番号の照合、支払い前の資金確認、総合振込データの準備（承認なしには登録も支払いもしない）'],
    [['invoice-chase'], '期日超過の請求書の督促メールの下書き（顧客の入金履歴に合わせて語調を変える三段階）'],
    [['payroll-prep', 'plan-payroll'], '勤怠の集計と異常のフラグ、給料日までの資金繰りの確認（足りなければ督促の下書き）'],
    [['tax-season-organizer', 'tax-prep'], '顧問税理士に渡す資料、納税資金の見積もり、法定調書・支払調書の準備（税務アドバイスではない）']]],
  ['営業', [
    [['lead-finder', 'grow-pipeline'], '今の顧客から理想顧客像を導き、見込み客の順位付きリストを作成。grow-pipeline は営業メールと CRM への記録まで'],
    [['lead-triage', 'call-list', 'speed-to-lead'], '問い合わせの採点と順位付け、今日の架電リストと時間の確保、新しい問い合わせへの返信の下書き（自分では送らない）'],
    [['outreach-composer'], '経営者本人の送信済みメールから文体を学んだ営業メールとフォローアップ（送信は承認待ち）'],
    [['crm-autopilot'], 'メール・予定・通話の文字起こしから CRM（顧客管理システム）の連絡先と商談を更新、止まった商談のフォローアップの下書き'],
    [['proposal-builder'], '商談の文字起こし・メモ・現場写真から提案書・見積書・業務仕様書。承認後に電子契約へ'],
    [['reactivate'], '買わなくなった顧客を見つけて順位付けし、掘り起こしのメッセージを下書き（承認した物だけ送る）']]],
  ['マーケ', [
    [['content-strategy', 'canva-creator', 'social-content-engine'], '販売データからの30日販促ブリーフ、ブリーフからのキャンペーン実行（Canva デザイン・投稿文）、続けて回す投稿カレンダー'],
    [['ad-manager'], '広告の成果の分析、予算・配信先・クリエイティブの変更の提案、承認した変更だけ広告アカウントで実行'],
    [['seo-ai-visibility'], '検索と AI の回答の両方で見つけてもらえるかの診断と直し'],
    [['review-reputation'], '口コミと問い合わせをテーマにまとめ、返信を下書き（承認待ち）'],
    [['growth-pulse', 'marketing-monday'], '集客と販促が回っているかを一枚で、口コミと競合も合わせた週次の成長ブリーフ']]],
  ['経営管理', [
    [['business-pulse', 'monday-brief'], '手元資金・売上・パイプライン（商談の進み）の横断スナップショット、保存済みレポートと今週の予定を合わせた月曜朝のブリーフ'],
    [['report-builder', 'report-pack'], '定例レポートの定義と保存、同じレポートの再実行（自動のスケジューラは無い）'],
    [['inbox-manager'], '受信箱の仕分け、返信の下書き、依頼と期限の抜き出し、担当のスキルへの引き渡し']]],
  ['人事・法務・その他', [
    [['job-post-builder', 'hiring-screener'], '求人票・面接ガイド・内定通知書のひな形、応募書類の採点と返信の下書き、面接の日程と入社手続き'],
    [['contract-review'], 'NDA・基本契約書・業務委託契約書などの簡易レビューと修正案（法的助言ではない）'],
    [['grant-rfp-writer'], '補助金・助成金・入札の案件の探索、Go/No-Go 判定、申請書の下書き、採択後の締切の追跡'],
    [['inventory-planner', 'restock'], '販売速度から欠品予定日と発注数量、発注書と仕入先へのメールの下書き、動いていない在庫の報告'],
    [['ticket-deflector'], '顧客の問い合わせへの返信の下書き。承認があれば決済サービス経由で返金も実行']]],
  ['基盤', [
    [['smb-onboard', 'smb-router', 'brand-style'], '初期設定と聞き取り、合うスキルへの案内係、ブランドの見た目と出力形式の設定'],
    [['build-agent', 'build-connector'], '繰り返しの手作業のスキル化、公式コネクタが無いツールの Zapier 経由の接続']]],
] };
const skIchiGyo = (x) => '<button type="button" class="sk-ichi-gyo" data-action="sk-page" data-skill="' + escAttr(x.id) + '" title="押すと、このスキルのページを開きます">'
  + '<span class="sk-ichi-name">' + escHtml(x.name) + '</span><span class="sk-ichi-gaiyou">' + (skGaiyou(x) ? escHtml(skGaiyou(x)) : '<span class="kg-nai">概要はまだありません</span>') + '</span><span class="sk-ichi-ya" aria-hidden="true">›</span></button>';

function skBunruiHtml(h, xs){
  const aru = {}, deta = {}; xs.forEach(x => { aru[x.id] = x; });
  const nm = (id) => '<button type="button" class="sk-bn-nm" data-action="sk-page" data-skill="' + escAttr(id) + '" title="押すと、このスキルのページを開きます">' + escHtml(aru[id].name) + '</button>';
  const kumi = SK_BUNRUI[h].map(b => {
    const gyo = b[1].map(g => { const ids = g[0].filter(id => aru[id]); ids.forEach(id => { deta[id] = 1; });
      return ids.length ? '<div class="sk-bn-gyo"><span class="sk-bn-nms">' + ids.map(nm).join('<span class="sk-bn-sl">/</span>') + '</span><span class="sk-bn-setsu">' + escHtml(g[1]) + '</span></div>' : ''; }).join('');
    const kazu = b[1].reduce((n, g) => n + g[0].filter(id => aru[id]).length, 0);
    return gyo ? '<h6 class="sk-bn-h">' + escHtml(b[0]) + '<small>' + kazu + '本</small></h6><div class="sk-ichi sk-bn">' + gyo + '</div>' : ''; }).join('');
  const hoka = xs.filter(x => !deta[x.id]);
  return kumi + (hoka.length ? '<h6 class="sk-bn-h">そのほか<small>' + hoka.length + '本。まだ分類に入れていない物</small></h6><div class="sk-ichi">' + hoka.map(skIchiGyo).join('') + '</div>' : '');
}
function skPlgPageHtml(h){
  const xs = skPlgSkills(h);
  setTimeout(skPageYomu, 0);
  const ki = (folder) => '<div class="sk-ki" data-hako="' + escAttr(h) + '" data-zentai="1" data-folder="' + escAttr(folder) + '">読んでいます…</div>';
  const tatamu = (folder, label, setsu) => '<details class="sk-plg" data-hako="' + escAttr(h) + '"><summary>' + escHtml(label) + '<small>' + escHtml(setsu) + '</small></summary>' + ki(folder) + '</details>';
  return '<div class="sk-modoru"><button type="button" class="sk-btn" data-action="sk-plg-modoru">‹ プラグインの一覧へ戻る</button></div>' + skKigyoSel()
    + skBox(escHtml(skPlgName(h)), 'プラグイン・GitHub ' + escHtml(skHakoName(h)) + 'の箱',
      (skPlgSetsu(h) ? '<div class="sk-about">' + escHtml(skPlgSetsu(h)) + '</div>' : '')

      + '<div class="pg-note">この画面は、GitHub の箱にある物を出しています。AI に入っているか（claude.ai のアカウント・各PC）は、ここでは分かりません。オントロジー＞繋がったもの の「プラグイン」を見てください。</div>'
      + '<h5 class="dg-kumi dg-ko">スキル<small>' + xs.length + '本。押すと、そのスキルのページ</small></h5>'
      + (xs.length ? (SK_BUNRUI[h] ? skBunruiHtml(h, xs) : '<div class="sk-ichi">' + xs.map(skIchiGyo).join('') + '</div>') : '<div class="sk-list sk-nai">なし</div>')
      + SK_BUHIN.map(b => '<h5 class="dg-kumi dg-ko">' + escHtml(b[1]) + '<small>' + escHtml(b[2]) + '</small></h5>' + ki(b[0])).join('')
      + '<h5 class="dg-kumi dg-ko">共通で読むファイル<small>スキルが読みに行く物。開いた時に読みます</small></h5>'
      + tatamu('shared', 'shared/', SK_FOLDER_SETSU.shared)
      + '<h5 class="dg-kumi dg-ko">作る人のための物<small>パッチワークスが足した物・取り込み元の写し。スキルは読みません</small></h5>'
      + SK_FOLDER.filter(f => f !== 'shared').map(f => tatamu(f, f + '/', SK_FOLDER_SETSU[f])).join('')
      + '<h5 class="dg-kumi dg-ko">plugin.json・README など<small>プラグインの名札と説明、試験問題（skill-tameshi）ほか</small></h5>'
      + tatamu('@hoka', 'そのほかのファイル', 'plugin.json・README・NOTICE・skill-tameshi など'));
}
document.addEventListener('click', (ev) => {
  const t = ev.target.closest && ev.target.closest('[data-action="sk-plg"], [data-action="sk-plg-modoru"]'); if (!t) return;
  SK.plg = t.dataset.action === 'sk-plg' ? t.dataset.hako : null; SK.sel = null;
  skDraw();
  const pb = document.getElementById('page-body'); if (pb && pb.scrollTo) pb.scrollTo(0, 0); window.scrollTo(0, 0);
});

const SK_FOLDER = ['shared', 'hinagata', 'upstream'];
const SK_FOLDER_SETSU = { shared: 'どのスキルも読む共通の決まり', hinagata: '新しいスキルと試験を作る時の雛形（パッチワークスが足した物）', upstream: '取り込み元（small-business-jp）の写し' };

const SK_BUHIN_DIR = ['commands', 'agents', 'hooks'];
const skFolderFiles = (files, folder) => folder === '@mcp' ? files.filter(f => f.path === '.mcp.json')
  : folder === '@hoka' ? files.filter(f => f.path !== '.mcp.json' && !SK_FOLDER.concat(SK_BUHIN_DIR).some(x => f.path.startsWith(x + '/')))
  : files.filter(f => f.path.startsWith(folder + '/'));
document.addEventListener('toggle', (ev) => { const d = ev.target; if (d && d.classList && d.classList.contains('sk-plg') && d.open) skPageYomu(); }, true);

const skShared = (text) => { const out = []; String(text || '').replace(/(?:\.\.\/)*shared\/([A-Za-z0-9_.-]+\.md)/g, (_, f) => { if (out.indexOf(f) < 0) out.push(f); return _; }); return out; };
function skKimariHtml(hako, text){
  const fs = skShared(text);
  return fs.length ? fs.map(f => skFlHtml(hako, '', { name: 'shared/' + f, path: 'shared/' + f, size: null }, true)).join('')
    : '<div class="sk-list sk-nai">SKILL.md に、shared/ の決まりの名前はありません。</div>';
}

function skPageHtml(s){
  const d = SK.d, kr = skKiri(s);
  const kname = ((d.kigyos || []).find(k => k.id === d.kigyo) || {}).name || d.kigyo || '';
  setTimeout(skPageYomu, 0);
  return '<div class="sk-modoru"><button type="button" class="sk-btn" data-action="sk-modoru">‹ ' + escHtml(skPlgName(SK.plg || s.hako[0])) + ' へ戻る</button></div>' + skKigyoSel()
    + skBox(escHtml(s.name), escHtml(skHakoHan(s, kr)), skMotoHtml(s, kr)
      + '<div class="pg-note">この会社だけの設定（使う道具・呼び方・承認する人など）は、このアプリには置きません。Obsidian の保管庫の「会社／' + escHtml(kname || '会社の名前') + '／スキルの設定／' + escHtml(s.id) + '」に文で書きます。スキルは始める前にそれを読みます。</div>');
}
function skMotoHtml(s, kr){
  const ki = s.hako.map(h => (s.hako.length > 1 ? '<div class="sk-ki-h">' + escHtml(skHakoName(h)) + 'の箱</div>' : '')
    + '<div class="sk-ki" data-hako="' + escAttr(h) + '" data-skill="' + escAttr(s.id) + '">読んでいます…</div>').join('');
  const kimari = s.hako.map(h => (s.hako.length > 1 ? '<div class="sk-ki-h">' + escHtml(skHakoName(h)) + 'の箱</div>' : '')
    + '<div class="sk-kimari" data-hako="' + escAttr(h) + '" data-skill="' + escAttr(s.id) + '">読んでいます…</div>').join('');
  return '<div class="sk-men-lead">どの会社でも同じ土台です。直すと GitHub に直しの下書きが出て、main に入れるのは確かめてからです。</div>'
    + (s.setsumei ? '<div class="sk-about">' + escHtml(s.setsumei) + '</div>' : '')
    + (s.chigau ? '<div class="pg-note">⚠ スモールと建設の箱で、インプットの項目が食い違っています（ひこが揃えます）</div>' : '')
    + '<h5 class="dg-kumi dg-ko">切り口<small>何を読み・何を書くか</small></h5>' + skKiriLines(s, kr)
    + (skDodai() ? '<h5 class="dg-kumi dg-ko">切り口の図<small>札の色と窓口の幅は、この会社の今の設定</small></h5>' + skZu(s, kr) : skDodaiMada())
    + '<h5 class="dg-kumi dg-ko">スキルのフォルダ<small>GitHub の main にある全ファイル。押すと中身、「直す」で直しの下書き</small></h5>' + ki
    + '<h5 class="dg-kumi dg-ko">読む共通の決まり<small>SKILL.md が名前を書いている shared/ の物。プラグイン全体の木と同じファイル</small></h5>' + kimari;
}

document.addEventListener('click', (ev) => {
  const t = ev.target.closest && ev.target.closest('[data-action="sk-page"], [data-action="sk-modoru"]'); if (!t) return;
  SK.sel = t.dataset.action === 'sk-page' ? t.dataset.skill : null;
  skDraw();
  const pb = document.getElementById('page-body'); if (pb && pb.scrollTo) pb.scrollTo(0, 0); window.scrollTo(0, 0);
});

function skLead(text, label, sub){
  return '<div class="sk-lead"><span class="sk-lead-l">' + escHtml(label || 'この画面で決める事') + '</span><span class="sk-lead-t">' + escHtml(text) + (sub ? '<small>' + escHtml(sub) + '</small>' : '') + '</span></div>';
}

const skNm = (xs) => xs.length ? escHtml(xs.join('・')) : '<span class="kg-nai">なし</span>';
function skKiriLines(s, kr){
  const nm = (id) => (kr.node.find(n => n.id === id) || { name: id }).name;
  const yomu = kr.node.filter(n => n.tsukai === 'yomu').map(n => n.name), kaku = kr.node.filter(n => n.tsukai !== 'yomu').map(n => n.name);
  const row = (l, v) => '<div class="sk-kiri-r"><span class="sk-l">' + l + '</span><span>' + v + '</span></div>';
  return '<div class="sk-kiri">' + row('共通で読む', escHtml(SK_SENRYAKU.name) + '<small>（' + escHtml(SK_SENRYAKU.setsumei) + '。全スキル）</small>') + row('読む', skNm(yomu)) + row('書く', skNm(kaku))
    + (kr.tsunagari.length ? row('つながり', escHtml(kr.tsunagari.map(t => nm(t.moto) + '→' + nm(t.saki) + '（' + t.name + '）').join('・'))) : '')
    + row('窓口', skNm(kr.action.map(a => a.name + '（' + skLbl(SK_MAKASERU, skMakaseru(kr.hako, a)) + '）'))) + '</div>';
}
const skKiriMijikai = (s) => { const kr = skKiri(s), y = kr.node.filter(n => n.tsukai === 'yomu').map(n => n.name), k = kr.node.filter(n => n.tsukai !== 'yomu').map(n => n.name);
  return (y.length || k.length) ? '読む ' + (y.join('・') || 'なし') + ' → 書く ' + (k.join('・') || 'なし') : ''; };

const SK_MODE = { ichiran: skIchiranHtml };
const skRoot = async (mode, head) => { await skLoad(); return '<div class="pg">' + (head || '') + '<div id="sk-root" data-mode="' + mode + '">' + SK_MODE[mode]() + '</div></div>'; };
const skRenderIchiran = () => { SK.plg = null; SK.sel = null; return skRoot('ichiran'); };
const skDraw = () => { const r = document.getElementById('sk-root'); if (r) r.innerHTML = (SK_MODE[r.dataset.mode] || skIchiranHtml)(); };

document.addEventListener('change', async (ev) => {
  const t = ev.target; if (!t) return;
  if (t.id === 'sk-kigyo'){ SK.kigyo = t.value; await skLoad(); skDraw(); }
});

async function skBashoHozon(tr){
  const g = (f) => (tr.querySelector('[data-f="' + f + '"]') || {}).value || '';
  const st = tr.querySelector('.sk-in-st'), moto = tr.dataset.moto || '', motoBasho = tr.dataset.motoBasho || '';
  const b = { kigyo: SK.d.kigyo, hako: tr.dataset.hako, node: tr.dataset.node, okiba: g('okiba'), moto_okiba: moto, basho: g('basho').trim(), moto_basho: motoBasho, chousa: g('chousa') };
  const dd = skDodai(); if (!dd) return;
  const onaji = (x, o, bs) => x.hako === b.hako && x.node === b.node && x.okiba === o && (x.basho || '') === bs;
  const v = moto ? dd.basho.find(x => onaji(x, moto, motoBasho)) : null;
  if (v && v.okiba === b.okiba && (v.basho || '') === b.basho && (v.chousa || 'mi') === b.chousa) return;
  if (!v && !b.basho && b.chousa === 'mi' && !moto && tr.dataset.kimae === b.okiba) return;
  if (!v || (v.okiba !== b.okiba || (v.basho || '') !== b.basho)){
    if (dd.basho.some(x => onaji(x, b.okiba, b.basho))){ if (st) st.textContent = '⚠ 同じ在り処がもう有ります'; return; }
  }
  if (st) st.textContent = '保存しています…';
  const r = await window.office.skillBasho(b).catch(e => ({ ok: false, error: String(e) }));
  const j = r && r.json;
  if (r && r.ok && j && j.ok){
    const mae = (moto && dd.basho.find(x => onaji(x, moto, motoBasho))) || {};
    dd.basho = dd.basho.filter(x => !(moto && onaji(x, moto, motoBasho)) && !onaji(x, b.okiba, b.basho));
    dd.basho.push({ hako: b.hako, node: b.node, okiba: b.okiba, basho: b.basho, chousa: b.chousa, naoshita_at: j.naoshita_at, sagashikata: mae.sagashikata, sagashi_koumoku: mae.sagashi_koumoku, mitsukaranai: mae.mitsukaranai });
    tr.dataset.moto = b.okiba; tr.dataset.motoBasho = b.basho; tr.dataset.kimae = b.okiba;
    const td = tr.lastElementChild; if (td && !td.querySelector('.sk-bs-kesu')) td.innerHTML = '<button type="button" class="sk-btn sk-bs-kesu" data-action="sk-basho-kesu" title="この在り処を外す">外す</button>';
    if (st) st.textContent = '保存しました';
    skBashoIro(b.hako, b.node);
  } else if (st) st.textContent = '⚠ 保存できませんでした（' + ((j && j.error) || (r && r.error) || '') + '）';
}

function skBashoIro(hako, node){
  const c = skChousa(hako, node);
  document.querySelectorAll('[data-kg-node="' + CSS.escape(hako + '/' + node) + '"]').forEach(el => { el.className = 'kg-fuda kg-' + c; const sm = el.querySelector('small'); if (sm) sm.textContent = skLbl(SK_CHOUSA, c); });
}

document.addEventListener('click', async (ev) => {
  const t = ev.target.closest && ev.target.closest('[data-action="sk-basho-tasu"], [data-action="sk-basho-kesu"]'); if (!t) return;
  if (t.dataset.action === 'sk-basho-tasu'){
    const fold = document.querySelector('.sk-naosu-fold'); if (fold){ fold.open = true; SK.naosuAke = true; }
    const sel = '.sk-bs-row[data-hako="' + CSS.escape(t.dataset.hako) + '"][data-node="' + CSS.escape(t.dataset.node) + '"]';
    const rows = [...((fold || document).querySelectorAll(sel))]; if (!rows.length) return;
    const last = rows[rows.length - 1], nr = last.cloneNode(true);
    nr.dataset.moto = ''; nr.dataset.motoBasho = '';
    const th = nr.querySelector('th'); th.className = 'sk-bs-tsuzuki'; th.innerHTML = '<small>' + escHtml((rows[0].querySelector('th div') || {}).textContent || '') + 'の' + (rows.length + 1) + 'つ目</small>';
    nr.querySelector('[data-f="basho"]').value = ''; nr.querySelector('[data-f="chousa"]').value = 'mi';
    nr.dataset.kimae = nr.querySelector('[data-f="okiba"]').value;
    const st = nr.querySelector('.sk-in-st'); if (st) st.textContent = '';
    nr.lastElementChild.innerHTML = '';
    last.after(nr); nr.scrollIntoView({ block: 'center' }); nr.querySelector('[data-f="okiba"]').focus();
    return;
  }
  const tr = t.closest('.sk-bs-row'), dd = skDodai(); if (!tr || !dd || !tr.dataset.moto) return;
  const motoBasho = tr.dataset.motoBasho || '';
  if (!window.confirm('この在り処（' + skLbl(SK_OKIBA, tr.dataset.moto) + (motoBasho ? '：' + motoBasho : '') + '）を外しますか')) return;
  const st = tr.querySelector('.sk-in-st'); if (st) st.textContent = '外しています…';
  const b = { kigyo: SK.d.kigyo, hako: tr.dataset.hako, node: tr.dataset.node, okiba: tr.dataset.moto, basho: motoBasho, chousa: 'mi', kesu: true };
  const r = await window.office.skillBasho(b).catch(e => ({ ok: false, error: String(e) }));
  const j = r && r.json;
  if (r && r.ok && j && j.ok){
    dd.basho = dd.basho.filter(x => !(x.hako === b.hako && x.node === b.node && x.okiba === b.okiba && (x.basho || '') === motoBasho));
    SK.naosuAke = true; skDraw(); skBashoIro(b.hako, b.node);
  } else if (st) st.textContent = '⚠ 外せませんでした（' + ((j && j.error) || (r && r.error) || '') + '）';
});
document.addEventListener('focusout', (ev) => {
  const t = ev.target; if (!t || !t.classList || t.tagName === 'SELECT') return;
  if (t.classList.contains('sk-bs')) skBashoHozon(t.closest('tr'));
}, true);
document.addEventListener('change', (ev) => {
  const t = ev.target; if (!t || !t.classList || t.tagName !== 'SELECT') return;
  if (t.classList.contains('sk-bs')) skBashoHozon(t.closest('tr'));
});

const skKb = (n) => n >= 1024 ? Math.round(n / 1024) + ' KB' : (n || 0) + ' B';
function skFlHtml(hako, sid, f, zentai){
  return '<details class="sk-naka sk-gh sk-fl" data-hako="' + escAttr(hako) + '" data-skill="' + escAttr(sid) + '"' + (zentai ? ' data-zentai="1"' : '') + ' data-file="' + escAttr(f.path) + '"><summary><span class="sk-fl-n">' + escHtml(f.name) + '</span>' + (f.size == null ? '' : '<small>' + skKb(f.size) + '</small>') + '</summary><div class="sk-bun"></div></details>';
}
function skKiHtml(hako, sid, files, zentai, folder){
  const root = { dirs: {}, files: [] }, strip = folder && folder !== '@hoka' ? folder + '/' : '';
  files.forEach(f => { const parts = f.path.slice(strip.length).split('/'); let nd = root;
    parts.slice(0, -1).forEach(p => { nd = nd.dirs[p] || (nd.dirs[p] = { dirs: {}, files: [] }); });
    nd.files.push({ name: parts[parts.length - 1], path: f.path, size: f.size }); });
  const count = (nd) => nd.files.length + Object.values(nd.dirs).reduce((a, x) => a + count(x), 0);
  const draw = (nd) => nd.files.map(f => skFlHtml(hako, sid, f, zentai)).join('') + Object.keys(nd.dirs).sort((a, b) => a.localeCompare(b)).map(k => '<details class="sk-dir"><summary><span class="sk-fl-n">' + escHtml(k) + '/</span><small>' + count(nd.dirs[k]) + '件</small></summary><div class="sk-dir-naka">' + draw(nd.dirs[k]) + '</div></details>').join('');
  return '<div class="sk-ki-top"><span class="sk-fl-n">' + (zentai ? escHtml(skHakoName(hako)) + 'の箱 ' + (strip ? escHtml(strip) : folder === '@mcp' ? '一番上の .mcp.json' : '一番上（スキル・部品・4つのフォルダの外）') : 'skills/' + escHtml(sid) + '/') + '</span><small>' + files.length + '件</small></div>' + draw(root);
}

function skPageYomu(){
  document.querySelectorAll('.sk-ki:not([data-yonda])').forEach(async (box) => {
    if (box.closest('details.sk-plg:not([open])')) return;
    box.dataset.yonda = '1';
    const hako = box.dataset.hako, zentai = box.dataset.zentai === '1', sid = zentai ? '' : box.dataset.skill, key = hako + '/' + (zentai ? '@zentai' : sid);
    const first = zentai ? 'README.md' : 'SKILL.md';
    let files = SK.ki[key], chui = '';
    if (!files || !SK.bun[key + '/' + first]){
      const r = await window.office.skillGithub(hako, sid, first, zentai).catch(e => ({ ok: false, error: String(e) }));
      const j = r && r.ok && r.json;
      if (!j || !j.ok){ delete box.dataset.yonda; box.innerHTML = '<div class="pg-note">⚠ ' + (zentai ? 'プラグイン全体' : 'スキルのフォルダ') + 'を読めませんでした（' + escHtml((j && j.error) || (r && r.error) || '理由は分かりません') + '）</div>'; return; }
      SK.bun[key + '/' + first] = j;
      files = j.files || [{ path: first, size: (j.text || '').length }];
      if (j.files) SK.ki[key] = files; else chui = j.ki_chui || 'フォルダの一覧を読めなかったので、1つだけ出しています';
    }
    const folder = box.dataset.folder || '', mine = zentai && folder ? skFolderFiles(files, folder) : files;
    if (zentai && folder === '@mcp') return skMcpHtml(box, hako, files);
    if (zentai && folder && !mine.length){
      box.innerHTML = '<div class="sk-list sk-nai">なし</div>'; return; }
    box.innerHTML = skKiHtml(hako, sid, mine, zentai, folder) + (chui ? '<div class="pg-note">⚠ ' + escHtml(chui) + '</div>' : '');
    skKimariYomu();
  });
  skKimariYomu();
}

const skMcpNames = (text) => { let j; try { j = JSON.parse(text || ''); } catch (e) { return null; }
  const m = j && typeof j === 'object' ? (j.mcpServers && typeof j.mcpServers === 'object' ? j.mcpServers : j) : null;
  return m && !Array.isArray(m) ? Object.keys(m).filter(k => /^[A-Za-z0-9_.@-]{1,80}$/.test(k)) : null; };
async function skMcpHtml(box, hako, files){
  const all = files.filter(f => /(^|\/)\.mcp\.json$/.test(f.path)), root = all.find(f => f.path === '.mcp.json'), hoka = all.filter(f => f !== root);
  const yomu = async (path) => { const key = hako + '/@zentai/' + path; let x = SK.bun[key];
    if (!x){ const r = await window.office.skillGithub(hako, '', path, true).catch(e => ({ ok: false, error: String(e) })); x = r && r.ok && r.json && r.json.ok ? r.json : null; if (x) SK.bun[key] = x; }
    return x ? skMcpNames(x.text) : null; };
  const names = await Promise.all(all.map(f => yomu(f.path)));
  const nm = (f) => names[all.indexOf(f)];
  const list = (xs) => xs == null ? '<span class="kg-nai">中身を読めませんでした</span>' : xs.length ? escHtml(xs.length + '：' + xs.join('・')) : '<span class="kg-nai">サーバーは書かれていません</span>';
  const moto = (p) => p.startsWith('upstream/') ? '取り込み元（' + p.split('/')[1] + '）の写し' : 'プラグインの一番上ではない所';
  box.innerHTML = '<div class="sk-kiri">'
    + '<div class="sk-kiri-r"><span class="sk-l">プラグインとして</span><span>' + (root ? '使う。' + list(nm(root)) : 'なし<small>（一番上に .mcp.json がありません）</small>') + '</span></div>'
    + hoka.map(f => '<div class="sk-kiri-r"><span class="sk-l">定義あり・使っていない</span><span>' + escHtml(f.path) + '<small>（' + escHtml(moto(f.path)) + '。プラグインとしては読まれません）</small><br>' + list(nm(f)) + '</span></div>').join('')
    + '</div>' + all.map(f => skFlHtml(hako, '', { name: f.path, path: f.path, size: f.size }, true)).join('');
}

function skKimariYomu(){
  document.querySelectorAll('.sk-kimari:not([data-yonda])').forEach(box => {
    const x = SK.bun[box.dataset.hako + '/' + box.dataset.skill + '/SKILL.md']; if (!x) return;
    box.dataset.yonda = '1'; box.innerHTML = skKimariHtml(box.dataset.hako, x.text);
  });
}
function skBunHtml(box, x, file){
  const md = /\.md$/i.test(file || 'SKILL.md');
  const m = md && x.text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/), head = m ? m[1] : '', body = m ? m[2] : x.text;
  box.innerHTML = '<div class="sk-moto">GitHub の ' + escHtml(x.repo) + ' の main にある ' + escHtml(file || 'SKILL.md') + ' です。</div>'
    + (head ? '<pre class="sk-head">' + escHtml(head) + '</pre>' : '') + (md ? '<div class="rl-md kg-md">' + rlMd(body) + '</div>' : '<pre class="sk-head sk-pre">' + escHtml(body) + '</pre>')
    + '<div class="sk-bun-btns"><button type="button" class="sk-btn" data-action="sk-naosu-hiraku">直す</button></div>';
}
const skZentai = (d) => d.dataset.zentai === '1';
const skFileKey = (d) => d.dataset.hako + '/' + (skZentai(d) ? '@zentai' : d.dataset.skill) + '/' + (d.dataset.file || (skZentai(d) ? 'README.md' : 'SKILL.md'));
document.addEventListener('toggle', async (ev) => {
  const d = ev.target; if (!d || !d.classList || !d.classList.contains('sk-gh') || !d.open || d.dataset.yonda) return;
  d.dataset.yonda = '1';
  const box = d.querySelector('.sk-bun'), key = skFileKey(d), file = d.dataset.file || 'SKILL.md';
  if (SK.bun[key]) return skBunHtml(box, SK.bun[key], file);
  box.textContent = '読んでいます…';
  const r = await window.office.skillGithub(d.dataset.hako, skZentai(d) ? '' : d.dataset.skill, file, skZentai(d)).catch(e => ({ ok: false, error: String(e) }));
  const j = r && r.ok && r.json;
  if (!j || !j.ok){ delete d.dataset.yonda; box.innerHTML = '<div class="pg-note">⚠ 読めませんでした（' + escHtml((j && j.error) || (r && r.error) || '理由は分かりません') + '）</div>'; return; }
  SK.bun[key] = j;
  skBunHtml(box, j, file);
}, true);
document.addEventListener('click', async (ev) => {
  const a = ev.target.closest && ev.target.closest('[data-action^="sk-naosu"]'); if (!a) return;
  const d = a.closest('.sk-gh'); if (!d) return;
  const box = d.querySelector('.sk-bun'), key = skFileKey(d), file = d.dataset.file || 'SKILL.md', x = SK.bun[key]; if (!x) return;
  const act = a.dataset.action;
  if (act === 'sk-naosu-hiraku'){
    box.innerHTML = '<div class="sk-moto">' + escHtml(file) + ' を書きかえて「直しの下書きを出す」を押すと、GitHub に直しの下書きが出ます。main に入れるのは、ひこが確かめてからです。</div>'
      + '<textarea class="sk-bun-ta" rows="18">' + escHtml(x.text) + '</textarea>'
      + '<input class="sk-bun-memo" maxlength="300" placeholder="直した理由（ひと言）">'
      + '<div class="sk-bun-btns"><button type="button" class="upbtn" data-action="sk-naosu-dasu">直しの下書きを出す</button><button type="button" class="sk-btn" data-action="sk-naosu-yameru">やめる</button></div><div class="sk-in-st"></div>';
    return;
  }
  if (act === 'sk-naosu-yameru') return skBunHtml(box, x, file);
  if (act === 'sk-naosu-dasu'){
    const st = box.querySelector('.sk-in-st'); a.disabled = true; st.textContent = '出しています…';
    const r = await window.office.skillNaosu({ hako: d.dataset.hako, skill: skZentai(d) ? '' : d.dataset.skill, file, zentai: skZentai(d), text: box.querySelector('.sk-bun-ta').value, sha: x.sha, memo: box.querySelector('.sk-bun-memo').value }).catch(e => ({ ok: false, error: String(e) }));
    const j = r && r.json;
    if (r && r.ok && j && j.ok){
      box.innerHTML = '<div class="sk-moto">' + escHtml(file) + ' の直しの下書きを出しました。ひこが確かめて main に入れます。</div>' + (j.url ? '<a href="#" class="rl-a" data-action="ch-open" data-url="' + escAttr(j.url) + '">GitHub で直しの下書きを見る</a>' : '');
      delete d.dataset.yonda; delete SK.bun[key];
    } else { a.disabled = false; st.textContent = '⚠ 出せませんでした（' + ((j && j.error) || (r && r.error) || '') + '）'; }
  }
});
