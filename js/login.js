
(function(){
  const box = document.getElementById('login');
  const form = document.getElementById('login-form');
  const msg = document.getElementById('login-msg');
  const APP = (document.body.dataset.app || '').split(/\s+/).filter(Boolean);

  function loadScripts(list){
    return list.reduce((p, src) => p.then(() => new Promise((res, rej) => {
      const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error(src + ' を読めませんでした'));
      document.body.appendChild(s);
    })), Promise.resolve());
  }
  let started = false;
  async function start(){
    if (started) return; started = true;
    box.classList.add('hidden');
    document.querySelector('.app').classList.remove('hidden');
    await window.office.kigyoLoad();
    await loadScripts(APP);
  }
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const email = form.email.value.trim(), password = form.password.value;
    if (!email || !password){ msg.textContent = 'メールアドレスとパスワードを入れてください'; return; }
    msg.textContent = 'ログインしています…';
    const r = await window.office.auth.login(email, password);
    if (!r.ok){ msg.textContent = 'ログインできませんでした（メールアドレスかパスワードが違います）'; return; }
    msg.textContent = '';
    start();
  });
  if (window.office.auth.demo) document.getElementById('login-demo').classList.remove('hidden');
  window.office.auth.user().then(u => { if (u) start(); else box.classList.remove('hidden'); });
})();
