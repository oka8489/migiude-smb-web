
const HD_KISO = ['デバイス', 'ストレージ', 'リポジトリ', 'データベース', '覚え書き'];
const HD_SOTO = ['SaaS', 'アプリ', 'MCP'];
const HD = { tg: {}, skills: [], plugin: '', shain: [] };

async function hdLoad(){
  await Promise.all([rsLoad().catch(() => null), ztLoad().catch(() => false)]);
  const d = (RS.docs || []).find(x => x.id === 'tsunagatta');
  HD.tg = d && d.text ? tgParse(d.text) : {};
  const r = await window.office.skillGet().catch(() => null), j = r && r.ok && r.json;
  HD.skills = j && Array.isArray(j.skills) ? j.skills : [];
  HD.plugin = j && j.hako_name ? (j.hako_name.smb || Object.values(j.hako_name)[0] || '') : '';
  const z = ZT.doc;
  HD.shain = z ? [z.hiko ? { name: z.hiko, yaku: '統括' } : null].concat(ZT_BUMON.map(b => z.bumon[b.key] && z.bumon[b.key].name ? { name: z.bumon[b.key].name, yaku: b.key } : null)).filter(Boolean) : [];
}

const hdN = (k) => (HD.tg[k] || []).length;
function hdNaka(items, kara){
  if (!items.length) return '<div class="hd-kara">' + escHtml(kara) + '</div>';
  const mie = items.slice(0, 6).map(x => '<li>' + escHtml(x) + '</li>').join('');
  return '<ul class="hd-ul">' + mie + (items.length > 6 ? '<li class="hd-hoka">ほか ' + (items.length - 6) + '件</li>' : '') + '</ul>';
}
function hdDai(id, title, setsu, kazu, tani, items, kara, page){
  return '<button type="button" class="hd-dai' + (kazu ? ' on' : '') + '" id="' + id + '" data-page="' + page + '">'
    + '<div class="hd-dai-h"><span class="hd-dai-t">' + title + '</span><span class="hd-kazu">' + kazu + '<small>' + tani + '</small></span></div>'
    + '<div class="hd-setsu">' + setsu + '</div>' + hdNaka(items, kara) + '</button>';
}
function hdHtml(){
  const soto = [].concat(...HD_SOTO.map(k => (HD.tg[k] || []).map(x => x.name || x.hito)));
  const skNames = HD.skills.map(s => s.name || s.id).filter(Boolean);
  const kiso = HD_KISO.map(k => ({ k, n: hdN(k), items: (HD.tg[k] || []).map(x => x.name || x.hito) }));
  const zenbu = kiso.reduce((a, x) => a + x.n, 0) + soto.length;
  const ue = [
    hdDai('hd-shain', 'AI社員', '会社の仕事を受け持つ', HD.shain.length, '人', HD.shain.map(s => s.name + '（' + s.yaku + '）'), 'まだいません', 'bztoukatsu'),
    hdDai('hd-skill', 'プラグイン・スキル', (HD.plugin ? escHtml(HD.plugin) + 'の' : '') + '仕事のやり方', skNames.length, 'つ', skNames, 'まだ入っていません', 'skills'),
    hdDai('hd-soto', '外とのつながり', 'SaaS・アプリ・MCP', soto.length, 'つ', soto, 'まだつながっていません', 'manager'),
  ].join('');
  const tile = (x) => '<button type="button" class="hd-tile' + (x.n ? ' on' : '') + '" data-page="manager"><span class="hd-tile-t">' + x.k + '</span><span class="hd-tile-n">' + x.n + '</span>'
    + '<span class="hd-tile-s">' + (x.n ? escHtml(x.items.slice(0, 2).join('、')) + (x.n > 2 ? ' ほか' : '') : 'まだ') + '</span></button>';

  const W = 1000, H = 140, ux = [W / 6, W / 2, W * 5 / 6];
  const sen = [];
  kiso.forEach((x, i) => {
    const bx = (i + 0.5) / kiso.length * W;
    ux.forEach((tx, j) => {
      const off = (i - (kiso.length - 1) / 2) * 14;
      sen.push('<path class="hd-sen' + (x.n ? ' on' : '') + '" d="M' + bx + ',' + H + ' C' + bx + ',' + (H * 0.45) + ' ' + (tx + off) + ',' + (H * 0.55) + ' ' + (tx + off) + ',0"/>');
    });
  });
  return '<div class="hd">'
    + (zenbu ? '<div class="hd-sum"><span class="hd-sum-n">' + zenbu + '</span><span class="hd-sum-t">件のデータと道具が、AI社員につながっています</span></div>'
        : '<div class="hd-sum"><span class="hd-sum-t">会社のデータと道具は、まだAI社員につながっていません</span></div>')
    + '<div class="hd-ue">' + ue + '</div>'
    + '<svg class="hd-svg" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" aria-hidden="true">' + sen.join('') + '</svg>'
    + '<div class="hd-kiso"><div class="hd-kiso-h">会社のデータ</div><div class="hd-tiles">' + kiso.map(tile).join('') + '</div></div>'
    + (zenbu ? '' : '<div class="hd-tsugi">最初は「オントロジー」の「導入の順番」から、会社のデータをつなぎます。</div>')
    + '</div>';
}
async function refreshHomeData(){
  await hdLoad().catch(() => null);
  const box = document.getElementById('hm-root'); if (box) box.innerHTML = hdHtml();
}
