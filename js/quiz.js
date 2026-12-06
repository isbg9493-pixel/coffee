/* quiz.js — MBTI처럼 커피 취향 4축 테스트 → 유형 + 원두·레시피 추천
 축: B 밝은 산미 ↔ D 깊은 바디 / F 꽃·차 향 ↔ S 달콤·고소 / C 깔끔(워시드) ↔ W 발효·과즙(내추럴·무산소) / R 정성 루틴 ↔ E 간편 */
'use strict';
const Quiz = (() => {
  const Q = [
    { q: '아침에 한 잔 고른다면?', o: [['자몽에이드', { bd: 2 }], ['바닐라 라떼', { bd: -2, fs: -1 }], ['얼그레이 홍차', { fs: 2, bd: 1 }], ['미숫가루', { bd: -2, fs: -2 }]] },
    { q: '과일 가게에서 먼저 손이 가는 건?', o: [['레몬·라임', { bd: 2, cw: 1 }], ['잘 익은 망고', { cw: -2, fs: -1 }], ['백도 복숭아', { fs: 1, cw: 1 }], ['건포도·무화과', { bd: -1, cw: -1, fs: -1 }]] },
    { q: '초콜릿을 고른다면?', o: [['카카오 85% 다크', { bd: -2 }], ['밀크 초콜릿', { fs: -2 }], ['라즈베리 초콜릿', { bd: 1, cw: -1 }], ['초콜릿은 별로', { fs: 2, bd: 1 }]] },
    { q: '좋아하는 향은?', o: [['자스민·꽃집 향', { fs: 2 }], ['갓 구운 빵·견과', { fs: -2, bd: -1 }], ['와인·발효 향', { cw: -2 }], ['비 온 뒤 숲·허브', { fs: 1, bd: -1 }]] },
    { q: '커피에서 신맛이 느껴지면?', o: [['상큼해서 좋아요', { bd: 2 }], ['조금은 괜찮아요', { bd: 1 }], ['거의 없었으면', { bd: -2 }], ['잘 모르겠어요', {}]] },
    { q: '마셨을 때 입안 느낌은?', o: [['물처럼 가볍고 맑게', { cw: 2, bd: 1 }], ['주스처럼 쥬시하게', { cw: -1, bd: 1 }], ['우유처럼 묵직하게', { bd: -2 }], ['실크처럼 부드럽게', { fs: -1 }]] },
    { q: '새로운 맛 앞에서 나는?', o: [['신기한 건 일단 먹어 봐요', { cw: -2 }], ['검증된 맛이 좋아요', { cw: 2 }], ['반반', {}]] },
    { q: '와인을 고른다면?', o: [['화이트·샴페인', { bd: 2, cw: 1, fs: 1 }], ['레드 와인', { bd: -1, cw: -1 }], ['내추럴 와인', { cw: -2 }], ['술은 잘 안 마셔요', {}]] },
    { q: '커피 내리는 시간은?', o: [['저울·타이머로 천천히가 행복', { re: 2 }], ['맛있으면 좋지만 간단하게', { re: -2 }], ['손님 오면 여러 잔을 한 번에', { re: -1, party: 1 }]] },
    { q: '실패했을 때 나는?', o: [['분쇄도 1클릭씩 바꿔 다시', { re: 2 }], ['그냥 우유 타서 마셔요', { re: -2, bd: -1 }]] },
    { q: '주로 마시는 온도는?', key: 'ice', o: [['따뜻하게', { ice: 0 }], ['아이스', { ice: 1 }], ['계절 따라', { ice: .5 }]] },
    { q: '집에 있는 드리퍼는?', key: 'drip', o: Object.entries(DRIP).map(([k, n]) => [n, { drip: k }]).concat([['아직 없어요', { drip: 'v60' }]]) },
    { q: '카페인은?', key: 'decaf', o: [['괜찮아요', { decaf: 0 }], ['디카페인만', { decaf: 1 }]] }];
  const NOUN = { BF: '꽃잎', BS: '과즙', DF: '홍차', DS: '초콜릿' };
  const TYPE_DESC = {
    B: '밝고 생기 있는 산미를 즐겨요', D: '깊고 묵직한 바디와 단맛을 좋아해요',
    F: '꽃·차 같은 화사한 향에 끌려요', S: '캐러멜·잼·견과 같은 달콤 고소함이 좋아요',
    C: '깨끗하고 투명한 컵을 원해요', W: '과즙 터지는 발효 향, 새로운 맛에 열려 있어요',
    R: '도구와 레시피를 바꿔 가며 맛을 다듬는 걸 즐겨요', E: '간단하게 내려도 맛있는 방법이 좋아요' };
  let ans = [], idx = 0, res = Store.get('quiz', null);

  function score() {
    const s = { bd: 0, fs: 0, cw: 0, re: 0, ice: 0, decaf: 0, party: 0, drip: 'v60' };
    ans.forEach((a, i) => { if (a == null) return; const o = Q[i].o[a][1]; Object.entries(o).forEach(([k, v]) => { if (k === 'drip') s.drip = v; else if (k === 'ice' || k === 'decaf') s[k] = v; else s[k] += v; }); });
    const n = v => Math.max(-1, Math.min(1, v / 5));
    const code = (s.bd >= 0 ? 'B' : 'D') + (s.fs >= 0 ? 'F' : 'S') + (s.cw >= 0 ? 'C' : 'W') + (s.re >= 0 ? 'R' : 'E');
    return { code, v: { bd: n(s.bd), fs: n(s.fs), cw: n(s.cw), re: n(s.re) }, ice: s.ice, decaf: !!s.decaf, party: s.party > 0, drip: s.drip, at: today() };
  }
  const typeName = code => `${code[2] === 'C' ? '맑은' : '와일드'} ${NOUN[code[0] + code[1]]} ${code[3] === 'R' ? '장인' : '산책자'}`;

  /* 원두 좌표: bd=(산미-바디)/4, fs=꽃·차·시트러스 - 단맛·초콜릿, cw=가공 */
  function beanVec(b) {
    const p = profile(b), c = p.cats, h = k => c.includes(k) ? 1 : 0;
    const bd = Math.max(-1, Math.min(1, (p.taste[1] - p.taste[0]) / 3));
    const fs = Math.max(-1, Math.min(1, (h('fl') + h('te') + .5 * h('ci') - h('sw') - h('ch') - .5 * h('be')) / 2));
    const cwP = { w: 1, h: .2, n: -.6, a: -1, g: -.3 }[b.proc];
    const cw = cwP != null ? cwP : (h('wi') || h('tr') ? -.5 : (/클린|깔끔/.test(b.notes) ? .6 : .2));
    return { bd, fs, cw, p };
  }
  function recommendBeans(r) {
    return onSale().filter(b => !r.decaf || b.decaf).map(b => {
      const x = beanVec(b), d = (r.v.bd - x.bd) ** 2 + (r.v.fs - x.fs) ** 2 + .8 * (r.v.cw - x.cw) ** 2;
      return { b, x, s: -d };
    }).sort((a, b) => b.s - a.s).slice(0, 6);
  }
  function recommendRecipes(r) {
    const ice = r.ice >= .75 ? true : r.ice <= .25 ? false : null;
    return ORDER.map(id => {
      const R_ = R[id], t = R_.tags || []; let s = 0;
      if (!R_.drip.includes(r.drip)) s -= 6;
      if (ice === true) s += R_.ice ? 4 : -2; else if (ice === false) s += R_.ice ? -6 : 1;
      if (r.code[3] === 'E') { if (t.includes('간편') || t.includes('입문') || t.includes('원액')) s += 3; if (R_.steps.length <= 4) s += 1; }
      else { if (R_.steps.length >= 5) s += 1; if (R_.ver) s += 1; if (t.includes('고운분쇄') || R_.drip.includes('switch')) s += 1; }
      if (r.code[0] === 'D') { if (t.includes('강배전') || t.includes('원액') || t.includes('단맛')) s += 2; if ((R_.tempRoast ? R_.tempRoast.light : R_.temp) <= 90) s += 1; }
      else { if (t.includes('게이샤') || t.includes('향')) s += 2; if (R_.temp >= 93) s += 1; }
      if (r.code[1] === 'S' && (t.includes('단맛') || R_.bypass)) s += 1;
      if (r.party && t.includes('손님')) s += 3;
      return { id, s };
    }).sort((a, b) => b.s - a.s).slice(0, 3).map(x => x.id);
  }
  const axisBar = (l, rr, v) => `<div class="axisrow"><span class="${v >= 0 ? 'on' : ''}">${l}</span><div class="axbar"><i style="left:${50 + v * 45}%"></i></div><span class="${v < 0 ? 'on' : ''}">${rr}</span></div>`;

  function draw() {
    const el = $('quizBody');
    if (idx >= Q.length || (res && idx === -1)) return drawResult(el);
    if (idx === -1) idx = 0;
    const q = Q[idx];
    el.innerHTML = `<div class="qprog"><span style="width:${idx / Q.length * 100}%"></span></div>
     <p class="cnt">${idx + 1} / ${Q.length}</p><h2 class="qq">${esc(q.q)}</h2>
     <div class="qopts">${q.o.map((o, i) => `<button type="button" class="qopt" data-a="${i}" aria-pressed="${ans[idx] === i}">${esc(o[0])}</button>`).join('')}</div>
     <div class="tools">${idx > 0 ? '<button type="button" class="tbtn" id="qprev">이전</button>' : ''}${res ? '<button type="button" class="tbtn" id="qcancel">지난 결과 보기</button>' : ''}</div>`;
    el.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { ans[idx] = +b.dataset.a; idx++; if (idx >= Q.length) { res = score(); Store.set('quiz', res); } draw(); try { $('paneQuiz').scrollIntoView({ block: 'start' }); } catch (e) { } });
    const pv = $('qprev'); if (pv) pv.onclick = () => { idx--; draw(); };
    const cc = $('qcancel'); if (cc) cc.onclick = () => { idx = -1; draw(); };
  }
  function drawResult(el) {
    const r = res, code = r.code, beans = recommendBeans(r), recs = recommendRecipes(r);
    el.innerHTML = `
     <section class="qres"><p class="cnt">나의 커피 유형</p><div class="qcode">${code.split('').map(c => `<b>${c}</b>`).join('')}</div>
      <h2>${typeName(code)}</h2>
      <ul class="qdesc">${code.split('').map(c => `<li>${TYPE_DESC[c]}</li>`).join('')}</ul>
      ${axisBar('B 밝은 산미', '깊은 바디 D', r.v.bd)}${axisBar('F 꽃·차 향', '달콤 고소 S', r.v.fs)}${axisBar('C 깔끔', '발효·과즙 W', r.v.cw)}${axisBar('R 정성 루틴', '간편 E', r.v.re)}
     </section>
     <section><div class="hrow"><h2>추천 원두</h2><span class="cnt">언스페셜티 ${esc(BEANS_META.updated || '')} 기준</span></div>
      <ul class="blist">${beans.map(({ b, x }) => { const d = DBY[b.origin], pp = P[b.proc]; return `<li><div class="bn">${esc(b.roaster)} · ${esc(b.name)}${wpBadge(b)}</div>
       <div class="tg">${[d ? d[1].split(' ')[0] : (b.blend ? '블렌드' : ''), pp ? pp.n : '', b.variety, b.decaf ? '디카페인' : ''].filter(Boolean).map(esc).join(' · ')}</div>
       <div class="notes">${esc(b.notes)}</div>
       <div class="bact"><button type="button" class="tbtn" data-brew="${b.pid}">이 원두로 레시피 보기</button><a class="tbtn" href="${esc(linkOf(buyUrl(b)))}" target="_blank" rel="noopener">${isPick(b) ? '월픽 상품' : '언스페셜티'}</a></div></li>`; }).join('')}</ul></section>
     <section><div class="hrow"><h2>추천 레시피</h2><span class="cnt">${esc(DRIP[r.drip])} · ${r.ice >= .75 ? '아이스' : r.ice <= .25 ? '핫' : '핫·아이스'}</span></div>
      <ul class="rlist">${recs.map(id => `<li><button type="button" data-rec="${id}">${hasCard(id) ? `<img class="rthumb" src="${cardSrc(id)}" data-big="${cardSrc(id)}" data-alt="${esc(R[id].n)}" alt="${esc(R[id].n)} 카드 크게 보기" loading="lazy">` : ''}<span class="rtxt"><span class="rn">${esc(R[id].n)}</span><span class="rb">${esc(R[id].by)}</span><span class="rf">${esc(R[id].why || '')}</span></span></button></li>`).join('')}</ul></section>
     <div class="tools"><button type="button" class="tbtn" id="qagain">다시 하기</button><button type="button" class="tbtn" id="qshare">결과 복사</button></div>`;
    el.querySelectorAll('[data-brew]').forEach(b => b.onclick = () => { const bean = BEANS.find(x => x.pid === +b.dataset.brew); if (!bean) return; Brew.setPrefs(r.drip, r.ice >= .75); App.tab('brew'); Brew.setBean(bean, '취향 테스트에서 추천한 원두예요.', recs.find(id => fits(R[id], r.drip, r.ice >= .75)) || null); });
    el.querySelectorAll('[data-rec]').forEach(b => b.onclick = () => { App.tab('rec'); Recipes.open(b.dataset.rec); });
    $('qagain').onclick = () => { ans = []; idx = 0; draw(); };
    $('qshare').onclick = async () => { const t = `나의 커피 유형: ${code} ${typeName(code)}\n` + code.split('').map(c => '· ' + TYPE_DESC[c]).join('\n'); try { await navigator.clipboard.writeText(t); toast('결과를 복사했어요.'); } catch (e) { toast('복사하지 못했어요.'); } };
  }
  return { draw, init() { idx = res ? -1 : 0; } };
})();
