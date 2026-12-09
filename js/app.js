/* app.js — 탭 이동, 데이터 로드, 백업 */
'use strict';
const App = (() => {
  const PANES = { brew: 'paneBrew', rec: 'paneRec', grind: 'paneGrind', quiz: 'paneQuiz', map: 'paneMap', cafe: 'paneCafe' };
  let ready = false, CN = 0;
  /* 아래 탭은 4개(오늘·레시피·분쇄도·탐색). 탐색 안에 취향·맛지도·카페가 있어요 */
  const SUB = ['quiz', 'map', 'cafe'];
  function tab(k) {
    if (k === 'explore') k = Store.get('sub', 'quiz');
    if (!PANES[k]) k = 'brew';
    const ex = SUB.includes(k);
    Object.entries(PANES).forEach(([key, id]) => { $(id).hidden = key !== k; });
    ['brew', 'rec', 'grind', 'explore'].forEach(t => $('tab-' + t).setAttribute('aria-selected', String(t === k || (t === 'explore' && ex))));
    $('tab-explore').setAttribute('aria-controls', PANES[ex ? k : 'quiz']);
    $('subnav').hidden = !ex;
    $('subnav').querySelectorAll('[data-sub]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.sub === k)));
    if (ex) Store.set('sub', k);
    Store.set('tab', k);
    if (!ready) return;
    if (k === 'rec') Recipes.draw();
    if (k === 'grind') drawGrind();
    if (k === 'quiz') Quiz.draw();
    if (k === 'map') TasteMap.show();
    if (k === 'cafe') Cafes.draw();
    window.scrollTo(0, 0);
  }
  async function start() {
    ['brew', 'rec', 'grind', 'explore'].forEach(k => $('tab-' + k).onclick = () => tab(k));
    $('subnav').querySelectorAll('[data-sub]').forEach(b => b.onclick = () => tab(b.dataset.sub));
    const d = new Date(), days = ['일', '월', '화', '수', '목', '금', '토'];
    $('date').textContent = `${d.getMonth() + 1}월 ${d.getDate()}일 ${days[d.getDay()]}요일`;
    try {
      const [rec, beans, cafes, farms] = await Promise.all([loadJSON('data/recipes.json'), loadJSON('data/beans.json'), loadJSON('data/cafes.json'), loadJSON('data/farms.json').catch(() => null)]);
      rec.forEach(r => { const c = cleanRecipe(r, r.id); if (c) R0[r.id] = c; });
      BEANS = beans.beans.map(beanObj); BEANS_META = { updated: beans.updated, source: beans.source }; PICK = beans.pick || null;
      Cafes.init(cafes); CN = cafes.length; TasteMap.setFarms(farms);
    } catch (e) {
      $('loadErr').hidden = false; $('loadErr').textContent = '데이터를 불러오지 못했어요. 인터넷 연결을 확인하고 새로고침해 주세요. (파일을 직접 열면 안 되고 GitHub Pages 주소로 열어야 해요)'; console.error(e); return;
    }
    applyRecipes(); initGrind(); Brew.init(); Quiz.init();
    ready = true; tab(Store.get('tab', 'brew'));
    RX.listen(p => { tab('rec'); Recipes.importText(p); if (p) toast('영상 자막을 받았어요. 확인하고 저장해 주세요.'); });
    $('foot').innerHTML = `원두 정보: <a href="${MK_URL}" target="_blank" rel="noopener">언스페셜티</a> ${esc(BEANS_META.updated)} 기준 판매 중 ${onSale().length}개 + 지난 원두 ${BEANS.length - onSale().length}개 · 레시피 ${Object.keys(R0).length}개 · 카페 ${CN}곳<br>분쇄도 근거: K-Ultra는 입자 분석기 실측 비교(코만단테 23 ≈ 6.8, 40 ≈ 12.0), 코만단테 클릭당 약 30μm, EK43 대응값(「홈카페 졸업 가이드북」), 영상 실측 비교. 레시피·카페는 안스타 유튜브 영상과 공개 자료를 정리했어요.`;
    $('bk_out').onclick = () => { const blob = new Blob([JSON.stringify(Store.dump(), null, 1)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `오늘의커피-백업-${today()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
    $('bk_in').onchange = async e => { const f = e.target.files && e.target.files[0]; if (!f) return; try { Store.load(JSON.parse(await f.text())); toast('백업을 불러왔어요. 새로고침할게요.'); setTimeout(() => location.reload(), 900); } catch (x) { toast('이 파일은 오늘의 커피 백업이 아니에요.'); } e.target.value = ''; };
  }
  return { tab, start };
})();
document.addEventListener('DOMContentLoaded', App.start);
