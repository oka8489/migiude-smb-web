
const RS = { docs: [] };
async function rsLoad(){
  const r = await window.office.docsGet().catch(() => null);
  if (r && r.ok && r.json && r.json.docs) RS.docs = r.json.docs;
}

function snParse(text){
  const out = { lead: [], steps: [] }; let st = null, part = null;
  String(text || '').split('\n').forEach(line => {
    let m;
    if (/^#\s+/.test(line)) return;
    if ((m = line.match(/^##\s+(.*)$/))){ const t = m[1].trim(), n = t.match(/^(\d+)[.．、]\s*(.*)$/); st = { no: n ? n[1] : '', title: n ? n[2] : t, parts: [], pre: [] }; part = null; out.steps.push(st); return; }
    if (st && (m = line.match(/^###\s+(.*)$/))){ part = { title: m[1].trim(), lines: [] }; st.parts.push(part); return; }
    (part ? part.lines : st ? st.pre : out.lead).push(line);
  });
  return out;
}

function rlInline(t){
  const re = /\[([^\]\n]+)\]\((https?:\/\/[^\s()]+)\)/g; let out = '', i = 0, m;
  while ((m = re.exec(String(t))) !== null){ out += rlInline1(String(t).slice(i, m.index)) + '<a href="#" class="rl-a" data-action="ch-open" data-url="' + escAttr(m[2]) + '">' + escHtml(m[1]) + '</a>'; i = re.lastIndex; }
  return out + rlInline1(String(t).slice(i));
}
function rlInline1(t){ return escHtml(t).replace(/https?:\/\/[A-Za-z0-9\-._~:/?#@!$&;=%+,*()\[\]]+/g, u => '<a href="#" class="rl-a" data-action="ch-open" data-url="' + u + '">' + u + '</a>').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<code>$1</code>'); }

function rlDouga(html){
  const base = window.__OKANO_WEB__ ? '' : 'http://localhost:8092';
  html = String(html).replace(/絵[：:]\s*([a-z0-9][a-z0-9_-]{0,39})\s*(?=<\/(?:p|li|b)>)/g, (m, n) => m + '<img class="rl-e" alt="" loading="lazy" src="' + base + '/__e/' + n + '">');
  return String(html).replace(/動画[：:]\s*([a-z0-9][a-z0-9_-]{0,39})\s*(?=<\/(?:p|li|b)>)/g, (m, n) => m + '<video class="rl-douga" controls preload="metadata" src="' + base + '/__douga/' + n + '"></video>');
}
function rlMd(text){
  const out = []; let list = false, table = [], code = null;
  const flushT = () => { if (!table.length) return; const rows = table.filter(r => !/^\|[\s:|-]+\|$/.test(r)).map(r => r.replace(/^\||\|$/g, '').split('|').map(c => c.trim()));
    out.push('<table class="rl-tb">' + rows.map((r, i) => '<tr>' + r.map(c => (i ? '<td>' : '<th>') + rlInline(c) + (i ? '</td>' : '</th>')).join('') + '</tr>').join('') + '</table>'); table = []; };
  const endL = () => { if (list){ out.push('</ul>'); list = false; } };
  let m0;
  String(text).split('\n').forEach(line => {
    const l = line.replace(/\s+$/, '');
    if (code){ if (/^\s*```/.test(l)){ const pre = '<pre class="ch-pre rl-code' + (code.sub ? ' sub' : '') + '">' + escHtml(code.lines.join('\n')) + '</pre>'; out.push(list ? '<li class="rl-cli">' + pre + '</li>' : pre); code = null; } else code.lines.push(l.slice(Math.min(code.ind, l.length - l.trimStart().length))); return; }
    if ((m0 = l.match(/^(\s*)```/))){ flushT(); code = { ind: m0[1].length, sub: m0[1].length > 0, lines: [] }; return; }
    if (/^\|.*\|$/.test(l)){ endL(); table.push(l); return; } flushT();
    let m;
    if ((m = l.match(/^(#{1,4})\s+(.*)$/))){ endL(); const n = Math.min(m[1].length + 1, 5); out.push('<h' + n + ' class="rl-h' + m[1].length + '">' + rlInline(m[2]) + '</h' + n + '>'); return; }
    if ((m = l.match(/^\s*(?:[-*]|(\d+)\.)\s+(.*)$/))){ if (!list){ out.push('<ul>'); list = true; } const cls = [/^\s{2,}/.test(l) ? 'sub' : '', /^\s{4,}/.test(l) ? 'sub2' : '', (m[1] != null || /^(\*\*)?\d+\.\s/.test(m[2])) ? 'num' : ''].filter(Boolean).join(' ');
      out.push('<li' + (cls ? ' class="' + cls + '"' : '') + '>' + (m[1] != null ? '<span class="rl-n">' + m[1] + '.</span>' : '') + rlInline(m[2]) + '</li>'); return; }
    endL(); if (l.trim()) out.push('<p>' + rlInline(l) + '</p>');
  });
  if (code){ const pre = '<pre class="ch-pre rl-code">' + escHtml(code.lines.join('\n')) + '</pre>'; out.push(list ? '<li class="rl-cli">' + pre + '</li>' : pre); }
  endL(); flushT();
  return out.join('');
}
document.addEventListener('click', (ev) => {
  const b = ev.target.closest && ev.target.closest('[data-action="ch-open"]');
  if (b && b.dataset.url){ ev.preventDefault(); window.office.openExternal(b.dataset.url); }
});
