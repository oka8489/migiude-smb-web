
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

  return '<div class="hd" id="hd">'
    + (zenbu ? '<div class="hd-sum"><span class="hd-sum-n">' + zenbu + '</span><span class="hd-sum-t">件のデータと道具が、Claudeにつながっています</span></div>'
        : '<div class="hd-sum"><span class="hd-sum-t">会社のデータと道具は、まだClaudeにつながっていません</span></div>')
    + '<svg class="hd-svg" id="hd-svg" aria-hidden="true"></svg>'
    + '<div class="hd-ue">' + ue + '</div>'
    + '<div class="hd-naka"><span class="hd-yaji shita"></span><div class="hd-claude" id="hd-claude"><span class="hd-claude-t">Claude</span><span class="hd-claude-s">会社のデータと道具を受け取って、AI社員として働く</span></div><span class="hd-yaji ue"></span></div>'
    + '<div class="hd-kiso"><div class="hd-kiso-h">会社のデータ</div><div class="hd-tiles">' + kiso.map(tile).join('') + '</div></div>'
    + (zenbu ? '' : '<div class="hd-tsugi">最初は「オントロジー」の「導入の順番」から、会社のデータをつなぎます。</div>')
    + '</div>';
}

function hdSen(){
  const root = document.getElementById('hd'), svg = document.getElementById('hd-svg'), cl = document.getElementById('hd-claude');
  if (!root || !svg || !cl) return;

  const R = root.getBoundingClientRect(), z = (R.width / root.offsetWidth) || 1, W = root.offsetWidth, H = root.offsetHeight;
  const rel = (el) => { const b = el.getBoundingClientRect(); return { left: (b.left - R.left) / z, top: (b.top - R.top) / z, width: b.width / z, height: b.height / z, bottom: (b.bottom - R.top) / z }; };
  const C = rel(cl);
  svg.setAttribute('width', W); svg.setAttribute('height', H);
  svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
  if (getComputedStyle(svg).display === 'none') { svg.innerHTML = ''; return; }
  const cx = C.left + C.width / 2, ct = C.top, cb = C.bottom;
  const mk = '<defs><marker id="hd-ya" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="13" markerHeight="13" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="hd-ya"/></marker>'
    + '<marker id="hd-ya-on" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="13" markerHeight="13" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="hd-ya on"/></marker></defs>';
  const sen = [];
  const hiku = (el, ue) => {
    const B = rel(el), on = el.classList.contains('on');
    const n = ue ? root.querySelectorAll('.hd-dai').length : root.querySelectorAll('.hd-tile').length;
    const i = Array.prototype.indexOf.call(ue ? root.querySelectorAll('.hd-dai') : root.querySelectorAll('.hd-tile'), el);
    const x0 = B.left + B.width / 2, y0 = ue ? B.bottom : B.top;
    const x1 = cx + (i - (n - 1) / 2) * Math.min(26, C.width / (n + 1)), y1 = ue ? ct : cb;
    const m = (y0 + y1) / 2;
    sen.push('<path class="hd-sen' + (on ? ' on' : '') + '" marker-end="url(#hd-ya' + (on ? '-on' : '') + ')" d="M' + x0 + ',' + y0 + ' C' + x0 + ',' + m + ' ' + x1 + ',' + m + ' ' + x1 + ',' + y1 + '"/>');
  };
  root.querySelectorAll('.hd-dai').forEach(el => hiku(el, true));
  root.querySelectorAll('.hd-tile').forEach(el => hiku(el, false));
  svg.innerHTML = mk + sen.join('');
}
window.addEventListener('resize', () => { if (document.getElementById('hd')) hdSen(); });
async function refreshHomeData(){
  await hdLoad().catch(() => null);
  const box = document.getElementById('hm-root'); if (box) { box.innerHTML = hdHtml(); requestAnimationFrame(hdSen); }
}
