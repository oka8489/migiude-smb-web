
(function(){
  const MADA = () => window.office.auth.demo ? '先にホームの左上から会社を登録してください' : 'このログインは、まだ会社につながっていません（会社の登録はパッチワークスがします）';
  const name = document.getElementById('set-co-name'), logo = document.getElementById('set-co-logo');
  const fill = async () => {
    const k = window.office.kigyo(); if (name && document.activeElement !== name) name.value = k ? k.name : '';
    const u = await window.office.auth.user(); const el = document.getElementById('set-user'); if (el) el.textContent = u ? (u.email || '') + ' でログインしています' : '';
  };
  document.getElementById('btn-settings').addEventListener('click', fill);
  document.getElementById('set-co-save').addEventListener('click', async () => {
    const v = name.value.trim(); if (!v) return uiToast('会社名を入れてください');
    if (!window.office.kigyo()) return uiToast(MADA());
    const r = await window.office.kigyoNaosu({ name: v });
    if (!r.ok) return uiToast('⚠ 保存できませんでした：' + r.error);
    uiToast('会社名を保存しました'); refreshCompanies();
  });

  logo.addEventListener('change', () => {
    const f = logo.files && logo.files[0]; if (!f) return;
    if (!window.office.kigyo()) { logo.value = ''; return uiToast(MADA()); }
    const img = new Image(), url = URL.createObjectURL(f);
    img.onload = async () => {
      const n = 160, c = document.createElement('canvas'), r = Math.min(n / img.width, n / img.height, 1);
      c.width = Math.round(img.width * r); c.height = Math.round(img.height * r);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      const res = await window.office.kigyoNaosu({ logo: c.toDataURL('image/png') });
      logo.value = '';
      if (!res.ok) return uiToast('⚠ ロゴを保存できませんでした：' + res.error);
      uiToast('ロゴを保存しました'); refreshCompanies();
    };
    img.onerror = () => { URL.revokeObjectURL(url); uiToast('絵を読めませんでした'); };
    img.src = url;
  });
  document.getElementById('set-logout').addEventListener('click', async () => { await window.office.auth.logout(); location.reload(); });
})();

if (window.innerWidth < 760 && typeof setSideCollapsed === 'function') setSideCollapsed(true);
