
const HM = { home: null };

async function hmLoad(r){
  if (r === undefined) r = await window.office.homeGet().catch(() => null);
  if (r && r.ok && r.json && !r.json.error){ HM.home = r.json; return true; }
  return false;
}

function hmFacts(){ return []; }
function hmRenderPlan(){
  const og = document.getElementById('hm-org'); if (og) og.innerHTML = ztOrgHtml(hmFacts);
  const box = document.getElementById('hm-plan');
  if (box && !(box.contains(document.activeElement) && document.activeElement.tagName === 'INPUT' && document.activeElement.type !== 'checkbox')) box.innerHTML = ztPlanHtml();
}

const HM_KZ_MADO = {
  main: '333 2 1124 745',
  hidari: '9 15 317 555',
  obsidian: '1464 15 317 457',
  kyoutsu: '1464 477 317 175',
};
function hmRenderKousei(){
  const box = document.getElementById('hm-kousei'); if (!box) return;
  if (box.querySelector('.hm-kz-main')) return;
  if (typeof KOUSEI_ZU_SVG === 'undefined'){ box.innerHTML = '<div class="hm-empty">構成図が読めません</div>'; return; }
  const mado = (k) => '<div class="hm-kz-' + k + '">' + KOUSEI_ZU_SVG.replace("viewBox='0 0 1790 865'", "viewBox='" + HM_KZ_MADO[k] + "'") + '</div>';
  const sync = typeof KOUSEI_ZU_SYNC_SVG === 'undefined' ? '' : '<div class="hm-kz-sync">' + KOUSEI_ZU_SYNC_SVG + '</div>';
  box.innerHTML = '<div class="hm-kz-in">' + mado('main')
    + '<div class="hm-kz-shita">'
    + '<div class="hm-kz-retsu">' + mado('hidari') + '</div>'
    + '<div class="hm-kz-retsu">' + mado('obsidian') + '</div>'
    + '<div class="hm-kz-retsu">' + sync + mado('kyoutsu') + '</div>'
    + '</div></div>';
}

function hmRenderAll(){ hmRenderPlan(); hmRenderKousei(); }
async function refreshHomeData(r){
  const [ok] = await Promise.all([hmLoad(r), ztLoad().catch(() => false)]);
  if (ok) hmRenderAll(); else { hmRenderPlan(); hmRenderKousei(); }
}
