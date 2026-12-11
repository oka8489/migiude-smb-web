
const JB_SHURUI = { smb: 'スモールビジネス', kensetsu: '建設', ryouhou: 'スモールビジネス＋建設' };

function jbSusumi(){
  const d = SK.d, dd = skDodai(), k = (d.kigyos || []).find(x => x.id === d.kigyo) || {};
  const out = {};

  out[0] = k.id ? { jotai: 'tochu', lines: ['会社：' + (k.name || k.id), '型：' + (JB_SHURUI[k.gyoshu] || '未定'),
    '右腕アプリ側：AI社員の表 ' + (d.shain || []).length + '人・データの土台の表 ' + (dd ? '読める' : 'まだ読めない'), 'AI部長が自社の行を読めたかは、台帳に印が無いので数えていません'] } : { jotai: 'mada', lines: ['会社の行がありません'] };
  out[1] = { jotai: 'nashi', lines: ['台帳に表が無いので、ホームの構成図で見ます'] };
  if (!dd){ out[2] = out[3] = out[4] = { jotai: 'nashi', lines: ['データの土台の表を、まだ読めません'] }; }
  else {

    const ns = []; skHakos().forEach(h => dd.node.filter(n => n.hako === h).forEach(n => ns.push(n)));
    const c = { kakunin: 0, shirabeta: 0, mi: 0, nashi: 0 };
    ns.forEach(n => { if (!skBasho(n.hako, n.id).length) c.nashi++; else c[skChousa(n.hako, n.id)]++; });
    out[2] = { jotai: !ns.length ? 'mada' : c.kakunin === ns.length ? 'dekita' : (c.kakunin + c.shirabeta + c.mi) ? 'tochu' : 'mada',
      lines: ['型 ' + ns.length + '：確認済み ' + c.kakunin + '・調べた ' + c.shirabeta + '・未調査 ' + c.mi + '・在り処なし ' + c.nashi] };

    const sks = d.skills || [];
    let zen = 0;
    const rows = sks.map(s => {
      const kr = skKiri(s), sh = (d.tsukau || []).filter(x => x.skill_id === s.id).length, um = skUmatta(s), all = s.inputs.length;
      const ak = kr.action.filter(a => skShounin(kr.hako, a.id)).length;
      const ok = sh > 0 && um === all && ak === kr.action.length; if (ok) zen++;
      return (ok ? '✓ ' : '') + s.name + '：AI社員 ' + sh + '人・インプット ' + um + '/' + all + '・承認の決まり ' + ak + '/' + kr.action.length;
    });
    const nanika = (d.tsukau || []).length || (d.inputs || []).length || (dd.shounin || []).length;
    out[3] = { jotai: !sks.length ? 'mada' : zen === sks.length ? 'dekita' : nanika ? 'tochu' : 'mada', lines: sks.length ? ['スキル ' + sks.length + '：設定が揃った ' + zen].concat(rows) : ['スキルがまだありません'] };

    let kakutei = 0, ugoku = 0;
    const hrows = sks.map(s => { const kr = skKiri(s), hs = dd.han.filter(x => x.hako === kr.hako && x.skill_id === s.id && x.joutai !== 'yameta');
      const top = { kakutei: 3, tameshi: 2, tsukuru: 1 }, best = hs.reduce((a, x) => (top[x.joutai] || 0) > (top[a] || 0) ? x.joutai : a, '');
      if (best === 'kakutei') kakutei++; if (best) ugoku++;
      return s.name + '：' + (skHan(s, kr.hako) || '版なし'); });
    out[4] = { jotai: !sks.length ? 'mada' : kakutei === sks.length ? 'dekita' : ugoku ? 'tochu' : 'mada',
      lines: ['確定 ' + kakutei + '/' + sks.length].concat(hrows, ['本番で回った記録（shigoto_kiroku）は、このアプリの鍵では読めないので出していません']) };
  }
  out[5] = { jotai: 'nashi', lines: ['記録と採点の表は、このアプリの鍵では読めないので数えていません'] };
  return out;
}

const JB_DAN = [
  { no: '⓪', name: '会社を登録して型を選ぶ', nani: '右腕アプリの「会社の情報」の画面で、会社の行を作り、型（スモールビジネス・建設・両方）を選ぶ。型で、②で渡す情報と、使えるスキルの箱が決まる。会社ごとに行の鍵（その会社の人は自社の行だけを読み書きできる）を付ける。\nあわせて、右腕アプリとAIをつなぐ。右腕アプリで入れた中身（会社と型、②の在り処、③のスキルの設定、AI社員の表）を、その会社のAI部長が Supabase の自社の行から読めるようにする。右腕アプリは書く所、AI部長は読む側で、画面は見ない。AI部長に自社の行だけを読む鍵を渡し、1回読ませて中身が合っているかを確かめる。',
    dare: 'パッチワークス・ひこ（右腕アプリで）。会社の人は、つなぐ許しを出す', shirushi: '会社の行があり、型が決まっていて、AI部長が自社の行を読める', basho: '書く：右腕アプリ（Supabase の会社 kigyo・会社の人 member）／読む：AI部長（Claude Code）・ひこ',
    mada: 'AI部長に渡す読む鍵と、読めたかの印は、まだありません' },
  { no: '①', name: 'AIにPCとストレージを渡す', nani: 'オントロジー1（設計）の6段で組む（AIにPCを与える場合）。\n1. Duetのリポジトリ：ひこ（Duet）に 右腕アプリのリポジトリ を足す\n2. PCのリポジトリ：プロジェクト設定＞環境のリポジトリに1と同じ物を入れる\n3. NAS：各PCで NAS を X:（01.会社データ）・Y:（02.個人）・Z:（03.AI社員）のネットワークドライブにする\n4. フォルダ：C:¥migiude¥会社 の中に社員ごとに c_<名前> を作る\n5. プロジェクト設定：確認なしで使えるフォルダを 会社¥c_<名前> にする\n6. セッション：Duet から c_<名前> で開くセッションを立てて頼む\n機器を登録する時に、そのPCに入っているアプリ（Tekla・CAD・エクセル・会計ソフトのPC版など）も一緒に拾う。②でアプリの中のデータを渡す時に使う。',
    dare: 'パッチワークスが組む。会社の人は、機械と置き場を教えて、つなぐ許しを出す', shirushi: '6段が済み、Duet から PC の c_<名前> で開くセッションに仕事を頼めた。PCごとのアプリが分かっている', basho: '読む・書く：オントロジー＞設計＞オントロジー1', btn: ['sekkei', 'o1', 'オントロジー1を見る'] },
  { no: '②', name: '道具と情報をAIに渡す', nani: '型の共通の情報（取引先・人・案件など）が、この会社のどこにあるかを決めて渡す。渡すのは4つ。\n(1) クラウドの道具の中のデータ：SaaS（freee・Microsoft 365・Google など）。AIがコネクタ・メールの請求・会計の支払いから契約中の道具を洗い出し、コネクタでつないで、その中のデータ（freee の取引先、メール、カレンダーなど）を「道具と型の対応」で型に当てはめる。\n(2) PCのアプリ・自社のアプリの中のデータ：Tekla・CAD・エクセル・会計ソフトのPC版・台帳など。どのPCにどのアプリがあるかは①で拾った物を使う。コネクタが無ければ、そのPCの Claude Code で読むか、書き出したファイルを読む。\n(3) 道具の外のデータ：NAS・ドライブのフォルダ、PDF の書類、図面、過去の議事録。AIがフォルダを自分で見て、型ごとの在り処を当てはめる。\n(4) 会社の情報：戦略・社内の決まりなど、全スキルが読む物。\nどれも AI が先に自分で調べ、見つからない所・2か所にある所だけ会社の人に聞く。最初に1回集め、その後は増えた分を定期で読む。仕事のスキルは読むだけで、スキルごとには集めない。',
    dare: 'AI（ひこ・そのPCの Claude Code）が先に調べる。会社の人は、聞かれた所だけ答える', shirushi: '型の在り処が全部「確認済み」で、会社の情報（戦略・決まり）がある', basho: '読む：コネクタ・メール・会計・PCのアプリ・NAS・ドライブ／書く：在り処の覚え書き（node_basho）・会社の情報（スキル＞戦略）',
    mada: '道具とアプリの洗い出し・フォルダの見回り・「道具と型の対応」は、聞き取りスキルにまだ入っていません。会社の情報は今はパッチワークスの戦略だけで、会社ごとには数えていません', btn: ['page', 'tsunagari', '繋がったものを見る'] },
  { no: '③', name: 'スキルを個別設定する', nani: '聞き取りスキル（settei-kikitori）が、会社の人に1問ずつ聞いて、スキルごとに インプット欄・窓口の承認の決まり（任せる幅・承認する人・条件）・使うAI社員 の下書きを作る。まとめを見せて、答えた人の「はい」の後に入れる。分からない所は「未定」。\nあわせて、戦略を渡す。②で置いた会社の戦略（ビジョン・ミッション・ゴール・マイルストンなど）を、スキルが回る時に読めるようにする。',
    dare: 'AI（聞き取りスキル）が聞く。会社の人が答えて「はい」を出す', shirushi: '使うスキルごとに、AI社員が付き、インプット欄が埋まり、窓口に承認の決まりがあり、戦略を読める', basho: '読む：会社の戦略（スキル＞戦略）／書く：インプット欄（skill_input）・承認の決まり（action_shounin）・AI社員の表（skill_tsukau）',
    mada: '戦略を渡したかの印は台帳に無いので、進み具合には数えていません', btn: ['page', 'ichiran', 'スキルの一覧を見る'] },
  { no: '④', name: 'スキルを回す', nani: 'スキルは 参考（見本の書類で作る）→ 試験（試し版。見本で回して採点。社内だけ）→ 確定（配ってよい） の順に進める。会社では、最初は試験の会社で1回試してから本番で回す。AI部長は右腕アプリを見ず、Supabase の自社の行を読んで動く。',
    dare: 'AI部長（Claude Code）が回す。会社の人は、窓口で承認だけする', shirushi: 'スキルが確定になり、本番で1回回った', basho: '読む：スキルの版（skill_han）と②③の行／書く：1回ごとの記録（shigoto_kiroku）' },
  { no: '⑤', name: '記録と採点から直す', nani: '回した記録と、人が直した所を採点して、スキルを直す。直すのはパッチワークスのスキルだけで、会社の人はスキルを直さない。足りない情報が見つかったら②に戻って聞き直す。直した版は④の試験からやり直す。',
    dare: 'パッチワークス（ひこ）', shirushi: '直した版が試験を通って、確定になる', basho: '読む：記録（shigoto_kiroku）・採点（shiken_ten）／書く：GitHub のスキル・スキルの版（skill_han）' },
];
const JB_JOTAI = { dekita: 'できた', tochu: '途中', mada: 'まだ', nashi: '数えない' };
function skJunbanHtml(){
  const m = skMada(); if (m) return m;
  const su = jbSusumi();
  const chip = (x, i) => '<span class="jb-chip jb-' + su[i].jotai + '"><b>' + x.no + '</b>' + escHtml(x.name) + '<small>' + JB_JOTAI[su[i].jotai] + '</small></span>';
  const nagare = '<div class="jb-nagare">' + JB_DAN.map(chip).join('<span class="jb-ya" aria-hidden="true">→</span>') + '</div>'
    + '<div class="sk-in-setsu">⑤で直した版は④の試験に戻ります。足りない情報は②に戻って聞き直します。</div>';
  const row = (l, v) => '<div class="sk-kiri-r"><span class="sk-l">' + l + '</span><span>' + v + '</span></div>';
  const dan = JB_DAN.map((x, i) => { const s = su[i];
    const btn = x.btn ? '<div class="sk-kiri-btn"><button type="button" class="sk-btn" data-' + x.btn[0] + '="' + x.btn[1] + '">' + escHtml(x.btn[2]) + '</button></div>' : '';
    return skBox(x.no + ' ' + escHtml(x.name), JB_JOTAI[s.jotai],
      '<div class="sk-about">' + x.nani.split('\n').map(l => '<div>' + escHtml(l) + '</div>').join('') + '</div>'
      + '<div class="sk-kiri">' + row('誰が', escHtml(x.dare)) + row('終わった印', escHtml(x.shirushi)) + row('場所', escHtml(x.basho)) + '</div>'
      + (x.mada ? '<div class="pg-note">未定：' + escHtml(x.mada) + '</div>' : '')
      + '<div class="jb-susumi jb-' + s.jotai + '"><span class="sk-l">この会社の進み具合</span>' + s.lines.map(l => '<div>' + escHtml(l) + '</div>').join('') + '</div>' + btn); }).join('');
  return skKigyoSel() + skLead('会社にAI社員を入れる順番。上から順に進めます。進み具合は、選んだ会社の今の行から数えます。', 'この画面で見る物', '①と⑤は台帳に表が無い（またはこのアプリの鍵で読めない）ので、文だけです。')
    + nagare + dan;
}
SK_MODE.junban = skJunbanHtml;
const skRenderJunban = () => skRoot('junban');
