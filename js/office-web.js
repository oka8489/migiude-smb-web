
(function(){
  const CFG = window.MIGIUDE_CFG || {};
  const DEMO = !CFG.url || /[?&]demo=1\b/.test(location.search);
  const sb = DEMO ? null : window.supabase.createClient(CFG.url, CFG.key, { auth: { persistSession: true, autoRefreshToken: true } });
  const ok = (json) => ({ ok: true, status: 200, json });
  const ng = (e) => ({ ok: false, error: String((e && e.message) || e || 'エラー') });
  const now = () => new Date().toISOString().replace('T', ' ').slice(0, 19);
  const DOCS = [['zentai', '全体の戦略'], ['kaigi', 'タスクの決まり'], ['dougu', '道具'], ['kousei', '構成図'], ['tsunagatta', '繋がったもの']];
  const DARE = ['hiko', 'bisha', 'yata', 'ame', 'dai', 'kukuri'];
  const HAKO_NAME = { smb: 'スモールビジネス' };
  const HAKOS = ['smb'];

  function matomeru(rows){
    const out = {};
    rows.slice().sort((a, b) => (a.id + a.hako).localeCompare(b.id + b.hako)).forEach(r => {
      const s = out[r.id];
      if (!s){ out[r.id] = { id: r.id, name: r.name, setsumei: r.setsumei, hako: [r.hako], inputs: (r.inputs || []).slice(), chigau: false }; return; }
      s.hako.push(r.hako);
      const keys = s.inputs.map(x => x.key);
      if (keys.join() !== (r.inputs || []).map(x => x.key).join()){ s.chigau = true; s.inputs = s.inputs.concat((r.inputs || []).filter(x => !keys.includes(x.key))); }
    });
    return Object.values(out).sort((a, b) => String(a.name).localeCompare(String(b.name), 'ja'));
  }

  const demoKey = 'migiude-smb-demo';
  const demoDb = () => { try { return JSON.parse(localStorage.getItem(demoKey)) || {}; } catch { return {}; } };
  const demoPut = (db) => localStorage.setItem(demoKey, JSON.stringify(db));

  const auth = {
    async user(){
      if (DEMO) return demoDb().user || null;
      const { data } = await sb.auth.getSession();
      return (data && data.session && data.session.user) || null;
    },
    async login(email, password){
      if (DEMO){ const db = demoDb(); db.user = { id: 'demo', email }; demoPut(db); return { ok: true }; }
      const { error } = await sb.auth.signInWithPassword({ email, password });
      return error ? { ok: false, error: error.message } : { ok: true };
    },
    async logout(){
      if (DEMO){ const db = demoDb(); delete db.user; demoPut(db); return; }
      await sb.auth.signOut();
    },
    demo: DEMO,
  };

  let KIGYO = null;

  const ZENTAI_HAJIME = ['# 全体の戦略', '', '## 部門', '', '- 統括：ひこ', '',
    '### マーケ・営業', '', '- 部長：びしゃ（毘沙門天）', '', '### コンサル', '', '- 部長：やた（ヤタガラス）', '',
    '### 開発', '', '- 部長：あめ（アメノマヒトツ）', '', '### バックオフィス', '', '- 部長：だい（ダイコク）', '',
    '### カスタマーサクセス', '', '- 部長：くくり（ククリヒメ）', ''].join('\n');
  const hajimeNi = async () => { if (KIGYO && !(await docGet('doc', 'zentai'))) await docPut('doc', 'zentai', { text: ZENTAI_HAJIME }); };
  async function kigyoLoad(){
    if (DEMO){ KIGYO = demoDb().kigyo || null; return KIGYO; }
    const u = await auth.user(); if (!u){ KIGYO = null; return null; }
    const m = await sb.from('member').select('kigyo_id').eq('user_id', u.id).limit(1);
    if (m.error) throw m.error;
    const kid = m.data && m.data[0] && m.data[0].kigyo_id;
    if (!kid){ KIGYO = null; return null; }
    const k = await sb.from('kigyo').select('id, name').eq('id', kid).maybeSingle();
    if (k.error) throw k.error;
    if (!k.data){ KIGYO = null; return null; }
    KIGYO = { id: k.data.id, name: k.data.name, logo: '' };
    const st = (await docGet('settei', 'kaisha')) || {};
    if (st.name) KIGYO.name = st.name;
    if (st.logo) KIGYO.logo = st.logo;
    await hajimeNi();
    return KIGYO;
  }
  async function kigyoTsukuru(name){
    if (!DEMO) throw new Error('会社の登録はパッチワークスがします（このログインは、まだ会社につながっていません）');
    if (!name) throw new Error('会社名を入れてください');
    const db = demoDb(); db.kigyo = { id: 'demo-kigyo', name, logo: '' }; demoPut(db);
    await kigyoLoad(); await hajimeNi();
    return KIGYO;
  }
  async function kigyoNaosu(fields){
    if (!KIGYO) throw new Error('会社がまだありません');
    if (DEMO){ const db = demoDb(); Object.assign(db.kigyo, fields); demoPut(db); return kigyoLoad(); }
    const st = Object.assign((await docGet('settei', 'kaisha')) || {}, fields);
    await docPut('settei', 'kaisha', st);
    return kigyoLoad();
  }

  async function docGet(kind, key){
    if (!KIGYO) await kigyoLoad();
    if (!KIGYO) return null;
    if (DEMO){ const d = (demoDb().doc || {})[kind + '/' + key]; return d === undefined ? null : d; }
    const { data, error } = await sb.from('kigyo_doc').select('data').eq('kigyo_id', KIGYO.id).eq('kind', kind).eq('key', key).maybeSingle();
    if (error) throw error;
    return data ? data.data : null;
  }
  async function docList(kind){
    if (!KIGYO) await kigyoLoad();
    if (!KIGYO) return [];
    if (DEMO){ const all = demoDb().doc || {}; return Object.keys(all).filter(k => k.startsWith(kind + '/')).map(k => ({ key: k.slice(kind.length + 1), data: all[k] })); }
    const { data, error } = await sb.from('kigyo_doc').select('key, data').eq('kigyo_id', KIGYO.id).eq('kind', kind);
    if (error) throw error;
    return data || [];
  }
  async function docPut(kind, key, data){
    if (!KIGYO) throw new Error('会社がまだありません');
    if (DEMO){ const db = demoDb(); db.doc = db.doc || {}; db.doc[kind + '/' + key] = data; demoPut(db); return; }
    const { error } = await sb.from('kigyo_doc').upsert({ kigyo_id: KIGYO.id, kind, key, data, updated_at: new Date().toISOString() });
    if (error) throw error;
  }
  const wrap = (fn) => async (...a) => { try { return ok(await fn(...a)); } catch (e) { return ng(e); } };

  const ZENTAI_KARA = () => ({ ms: [], now: 0 });
  function zentaiNow(z){ z.now = (z.ms.find(m => !m.dekita) || {}).no || 0; return z; }
  function kpiDekita(k){
    if (k.mokuhyo === undefined || k.mokuhyo === null || k.mokuhyo === '') return String(k.ima || '').trim() === 'できた';
    const a = Number(String(k.ima || '').replace(/[^\d.]/g, '')), b = Number(String(k.mokuhyo).replace(/[^\d.]/g, ''));
    return isFinite(a) && isFinite(b) && b > 0 && a >= b;
  }

  window.office = {
    auth,
    kigyo: () => KIGYO,
    kigyoLoad: wrap(kigyoLoad),
    kigyoNaosu: wrap(kigyoNaosu),
    async api(method, path, body){
      try {
        if (path === '/api/companies'){
          if (method === 'GET'){
            const k = await kigyoLoad();
            return ok({ current: k ? k.id : '', companies: k ? { [k.id]: { name: k.name, type: '法人' } } : {} });
          }
          if (body && body.action === 'save'){ await kigyoTsukuru(String((body.fields && body.fields.name) || '').trim()); return ok({ ok: true }); }
          if (body && body.action === 'select') return ok({ ok: true });
        }
        return ok({ error: 'Webでは使えない口です：' + path });
      } catch (e) { return ok({ error: String(e.message || e) }); }
    },
    cfg: async () => ({ apiBase: '' }),
    appVersion: async () => '',
    appReload: async () => location.reload(),
    openExternal: async ({ url } = {}) => { if (/^https:\/\//.test(String(url || ''))) window.open(url, '_blank', 'noopener'); },

    docsGet: wrap(async () => {
      const rows = await docList('doc');
      return { docs: DOCS.map(([id, title]) => { const r = rows.find(x => x.key === id); const text = (r && r.data && r.data.text) || ''; return { id, title, kind: 'md', text, missing: !text }; }) };
    }),
    homeGet: wrap(async () => Object.assign({ now: now(), kaisha: { henji: [] } }, (await docGet('home', 'page')) || {}, { now: now() })),

    zentaiGet: wrap(async () => zentaiNow((await docGet('zentai', 'page')) || ZENTAI_KARA())),
    zentaiSave: wrap(async (key, b = {}) => {
      const z = (await docGet('zentai', 'page')) || ZENTAI_KARA(), no = Number(String(key).replace(/^m/, ''));
      const m = z.ms.find(x => x.no === no); if (!m) throw new Error('そのマイルストンはありません');
      if (b.itsu !== undefined) m.itsu = String(b.itsu); if (b.hajime !== undefined) m.hajime = String(b.hajime);
      await docPut('zentai', 'page', z);
      return { key, itsu: m.itsu, hajime: m.hajime };
    }),
    zentaiKpi: wrap(async (key, b = {}) => {
      const z = (await docGet('zentai', 'page')) || ZENTAI_KARA();
      const [mn, kn, ...rest] = String(key).replace(/^m/, '').split('.');
      const m = z.ms.find(x => x.no === Number(mn)), k = m && (m.kpi || []).find(x => x.no === Number(kn));
      if (!k) throw new Error('その KPI はありません');
      let t = k; rest.forEach(p => { const list = t.gyoshu || t.uchi || t.dan || []; const i = Number(p.replace(/^\D+/, '')) - 1; t = list[i] || t; });
      t.ima = String(b.ima === undefined ? '' : b.ima); t.at = now();
      k.dekita = kpiDekita(k); m.dekita = (m.kpi || []).length > 0 && m.kpi.every(x => x.dekita);
      await docPut('zentai', 'page', zentaiNow(z));
      return { key, ima: t.ima, at: t.at };
    }),

    kaigiGet: wrap(async () => Object.assign({ bumon: ['マーケ・営業', 'コンサル', '開発', 'カスタマーサクセス', 'バックオフィス'], task_ms: null, task: [] }, (await docGet('kaigi', 'page')) || {})),
    kaigiTask: wrap(async (id, sunda, kimeta) => {
      const p = (await docGet('kaigi', 'page')) || { task: [] }, t = (p.task || []).find(x => x.id === Number(id));
      if (!t) throw new Error('そのタスクはありません');
      if (sunda !== undefined && sunda !== null) t.state = sunda ? '済んだ' : 'まだ';
      if (kimeta !== undefined) t.kimeta = String(kimeta);
      await docPut('kaigi', 'page', p);
      return { ok: true };
    }),
    memoOne: wrap(async (path) => ({ text: ((await docGet('memo', String(path))) || {}).text || '' })),

    toukatsuGet: wrap(async (dare) => {
      const d = DARE.includes(dare) ? dare : 'hiko';
      return Object.assign({ ok: true, toki: '', teiki: [], task: [], folder: [], seika: [] }, (await docGet('shain', d)) || {});
    }),
    douguGet: wrap(async () => Object.assign({ kumi: [], soft: {}, script: {}, connector: [], dougu_skill: [], uchi_skill: [] }, (await docGet('dougu', 'page')) || {})),
    daichoGet: wrap(async () => (await docGet('daicho', 'page')) || {}),
    chizuGet: wrap(async () => (await docGet('chizu', 'page')) || {}),

    skillGet: wrap(async () => {
      const k = KIGYO || await kigyoLoad();
      const base = { kigyo: k ? k.id : '', kigyos: k ? [{ id: k.id, name: k.name }] : [], shain: [], skills: [], inputs: [], tsukau: [], chui: '',
        hakos: HAKOS, hako_name: HAKO_NAME, plugin: { smb: { name: 'migiude-smb', setsumei: '' } } };
      if (DEMO) return Object.assign(base, (await docGet('skill', 'page')) || {});
      if (!k) return Object.assign(base, { mada: '会社がまだ登録されていません' });
      const yomu = async (t, cols, f) => { const r = await f(sb.from(t).select(cols)); if (r.error) throw r.error; return r.data || []; };
      const hk = (q) => q.in('hako', HAKOS), jisha = (q) => q.eq('kigyo_id', k.id);
      const [skill, shain, inputs, tsukau] = await Promise.all([
        yomu('skill', 'hako,id,name,setsumei,inputs', hk),
        yomu('shain', 'id,name,yaku', (q) => jisha(q).order('jun').order('id')),
        yomu('skill_input', 'skill_id,koumoku,nakami,basho_shurui,basho,naoshita_hito,naoshita_at', jisha),
        yomu('skill_tsukau', 'skill_id,shain_id', jisha),
      ]);
      let dodai;
      try {
        const [kiriguchi, node, tsunagari, action, han, basho, shounin] = await Promise.all([
          yomu('skill_kiriguchi', 'hako,skill_id,shurui,kata_id,tsukaikata', hk),
          yomu('node_kata', 'hako,id,name,setsumei,okiba,koumoku,miwake', hk),
          yomu('tsunagari_kata', 'hako,id,moto,saki,name,kazu', hk),
          yomu('action_kata', 'hako,id,node,name,setsumei,makaseru', hk),
          yomu('skill_han', 'hako,skill_id,han,joutai', hk),
          yomu('node_basho', 'hako,node,okiba,basho,chousa,shirabeta_hito,naoshita_at,sagashikata,sagashi_koumoku,mitsukaranai', (q) => hk(jisha(q))),
          yomu('action_shounin', 'hako,action,shouninsha,makaseru,jouken,naoshita_at', (q) => hk(jisha(q))),
        ]);
        dodai = { kiriguchi, node, tsunagari, action, han, basho, shounin };
      } catch (e) { dodai = { mada: 'データの土台の表を読めませんでした（' + String(e.message || e) + '）' }; }
      return Object.assign(base, { shain, skills: matomeru(skill), inputs, tsukau, dodai });
    }),

    skillGithub: wrap(async (hako, skill, file, zentai) => {
      const f = String(file || (zentai ? 'README.md' : 'SKILL.md'));
      if (!CFG.skillBase) return { ok: false, error: 'スキルの文は、まだここでは読めません（スキルのリポジトリをつないだ後に読めます）' };
      if (!/^[\w.@/-]{1,300}$/.test(f) || f.includes('..') || !/^[\w-]{0,80}$/.test(String(skill || ''))) return { ok: false, error: 'ファイルの名前の形が違います' };
      const path = (zentai ? '' : 'skills/' + skill + '/') + f;
      const r = await fetch(CFG.skillBase.replace(/\/?$/, '/') + path, { cache: 'no-cache' });
      if (!r.ok) return { ok: false, error: 'ファイルが見つかりません（' + f + '）', file: f };
      return { ok: true, text: await r.text(), file: f };
    }),
    skillNaosu: async () => ok({ ok: false, error: 'スキルの文は、このアプリでは読むだけです' }),
    skillBasho: wrap(async (b = {}) => {
      if (!DEMO){
        const k = KIGYO || await kigyoLoad(); if (!k) throw new Error('会社がまだありません');
        const gyou = (q, okiba, basho) => q.eq('kigyo_id', k.id).eq('hako', b.hako).eq('node', b.node).eq('okiba', okiba).eq('basho', basho);
        if (!b.kesu){
          const d = await gyou(sb.from('node_basho').delete(), b.okiba, b.basho || ''); if (d.error) throw d.error;
          const i = await sb.from('node_basho').insert({ kigyo_id: k.id, hako: b.hako, node: b.node, okiba: b.okiba, basho: b.basho || '', chousa: b.chousa || 'mi' }); if (i.error) throw i.error;
        }
        const mo = b.moto_okiba || b.okiba, mb = b.moto_basho !== undefined ? (b.moto_basho || '') : (b.basho || '');
        if (b.kesu || mo !== b.okiba || mb !== (b.basho || '')){ const d = await gyou(sb.from('node_basho').delete(), mo, mb); if (d.error) throw d.error; }
        return { ok: true, naoshita_at: now() };
      }
      const p = (await docGet('skill', 'page')) || {};
      p.dodai = p.dodai || { basho: [], shounin: [] }; p.dodai.basho = p.dodai.basho || [];
      const same = (x, basho) => x.hako === b.hako && x.node === b.node && x.okiba === (b.moto_okiba || b.okiba) && (x.basho || '') === basho;
      p.dodai.basho = p.dodai.basho.filter(x => !same(x, b.moto_basho !== undefined ? (b.moto_basho || '') : (b.basho || '')));
      if (!b.kesu) p.dodai.basho.push({ hako: b.hako, node: b.node, okiba: b.okiba, basho: b.basho || '', chousa: b.chousa || 'mi' });
      await docPut('skill', 'page', p);
      return { ok: true, naoshita_at: now() };
    }),
  };
})();
