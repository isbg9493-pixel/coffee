/* brew.js — 레시피 엔진, "오늘" 탭(원두로 추천), "레시피" 탭(목록·상세·편집) */
'use strict';
const DRIP = { v60: 'V60', origami: '오리가미', kalita: '칼리타 웨이브', switch: '하리오 스위치', orea: '오레아', chemex: '케멕스', melitta: '멜리타', clever: '클레버' };
const RT = { light: '약배전', medium: '중배전', dark: '강배전' };
const GL = {
  bloom: ['뜸', '원두량의 2~3배 물로 가루 전체를 적시고 기다리는 단계. 가스가 빠져야 뒤의 물이 고르게 스며들어요.'],
  spiral: ['나선형 붓기', '가운데에서 시작해 바깥으로 원을 키웠다가 다시 가운데로. 필터 벽에는 직접 붓지 않아요.'],
  circle: ['서클 푸어', '원을 그리며 조금 세게. 물살이 가루를 휘저어 단맛과 바디가 올라가요.'],
  center: ['센터 푸어', '가운데 500원 동전 크기 안에만 낮게. 깔끔하고 가벼운 맛이 나요.'],
  fast: ['빠르게 붓기', '굵은 물줄기로 짧게 부어 가루를 한 번에 적시기.'],
  swirl: ['스월', '드리퍼를 잡고 수평으로 2~3번 빙글 돌리기. 표면이 평평해져요.'],
  stir: ['젓기', '스푼으로 한 방향 한 번, 반대 방향 한 번 살짝 젓기.'],
  shake: ['흔들기', '드리퍼를 2초쯤 가볍게 흔들어 평평하게.'],
  melo: ['멜로드립', '물을 넓게 흩뿌리는 도구. 없으면 주둥이를 최대한 낮게, 가늘게.'],
  open: ['스위치 열기', '레버를 올려 물이 바로 빠지게. 일반 드리퍼처럼 여과돼요.'],
  close: ['스위치 닫기', '레버를 내려 물을 가두기. 가루가 잠겨 우러나요(침출).'],
  temp: ['온도 낮추기', '주전자에 찬물을 조금 더하고 온도계로 확인. 낮은 온도는 쓴맛이 덜 나와요.'],
  cut: ['커팅', '물이 다 빠지기 전에 드리퍼를 빼기. 끝의 쓰고 떫은 부분을 버려요.'],
  bypass: ['바이패스', '진한 원액에 물(또는 얼음)을 섞어 농도 맞추기.'],
  wait: ['기다리기', '다음 물은 표면 물이 거의 빠져 가루가 살짝 드러날 때. 시간은 기준이에요.'] };
const FL = { thin: '가늘게', mid: '중간 굵기', thick: '굵게' };
const HT = { low: '낮게 2~3cm', mid: '5cm쯤', high: '높게 8cm쯤' };
const okUrl = u => typeof u === 'string' && /^https:\/\/[^\s"'<>]+$/.test(u);

/* ---------- 레시피 저장소 ---------- */
let R0 = {}, R = {}, ORDER = [];
function cleanRecipe(d, id) {
  const num = (v, a, b, def) => { v = +v; return Number.isFinite(v) && v >= a && v <= b ? v : def; };
  const roastMap = (o, a, b) => { if (!o || typeof o !== 'object') return null; const r = {}; for (const k of ['light', 'medium', 'dark']) { const v = +o[k]; if (!Number.isFinite(v) || v < a || v > b) return null; r[k] = v; } return r; };
  const drip = (Array.isArray(d.drip) ? d.drip : []).filter(k => DRIP[k]);
  if (!drip.length || !Array.isArray(d.steps) || !d.steps.length) return null;
  return {
    id, n: str(d.n, 30) || '레시피', by: str(d.by, 60), drip, ver: !!d.ver, ice: !!d.ice,
    dose: num(d.dose, 5, 100, 15), water: num(d.water, 30, 1200, 250), temp: num(d.temp, 60, 100, 93), c: num(d.c, 5, 40, 22),
    fixedTemp: !!d.fixedTemp, noRoastGrind: !!d.noRoastGrind, refDose: d.refDose ? num(d.refDose, 5, 100, 0) : 0,
    doseRoast: roastMap(d.doseRoast, 5, 100), tempRoast: roastMap(d.tempRoast, 60, 100), cRoast: roastMap(d.cRoast, 5, 40),
    bypass: d.bypass ? num(d.bypass, 0, 600, 0) : 0, iceG: d.iceG ? num(d.iceG, 0, 400, 0) : 0, outG: d.outG ? num(d.outG, 0, 1200, 0) : 0,
    cNote: str(d.cNote, 200), why: str(d.why, 400), pre: str(d.pre, 240), note: str(d.note, 400),
    src: Array.isArray(d.src) && okUrl(d.src[0]) ? [d.src[0], str(d.src[1], 40) || '출처'] : null,
    tags: (Array.isArray(d.tags) ? d.tags : []).map(t => str(t, 10)).slice(0, 6),
    taste: (Array.isArray(d.taste) ? d.taste : []).filter(k => TASTE[k] && k !== 'bal').slice(0, 3),
    mine: !!d.mine, edited: !!d.edited, base: d.base && typeof d.base === 'string' ? d.base : '', added: str(d.added, 10),
    steps: d.steps.slice(0, 16).map(s => ({ t: s.t == null ? null : num(s.t, 0, 900, 0), g: s.g == null ? null : num(s.g, 0, 1200, null), a: str(s.a, 40), d: str(s.d, 260),
      m: (Array.isArray(s.m) ? s.m : []).filter(k => GL[k]), fl: FL[s.fl] ? s.fl : '', h: HT[s.h] ? s.h : '', dur: str(s.dur, 20), plus: !!s.plus }))
  };
}
function applyRecipes() {
  R = {}; ORDER = [];
  const mine = Store.get('myRecipes', {}), hidden = new Set(Store.get('hidden', []));
  Object.values(R0).forEach(r => { if (hidden.has(r.id)) return; const ov = mine['ov_' + r.id]; R[r.id] = ov ? (cleanRecipe(ov, r.id) || r) : r; ORDER.push(r.id); });
  Object.entries(mine).forEach(([k, v]) => { if (k.startsWith('ov_')) return; const r = cleanRecipe(v, k); if (r) { R[k] = r; ORDER.unshift(k); } });
}
const hasCard = id => !!R0[id];
const cardSrc = id => `img/recipes/${id}.png`;
const dripsOf = id => R[id].drip;
/* 맛 기준: 레시피마다 taste(최대 3개)를 달아 두고, 고른 맛에 맞는 레시피를 앞에 + 분쇄도·온도를 살짝 조정 */
const TASTE = { bal: '균형', acid: '산미·향', sweet: '단맛', body: '바디·진하게', clean: '깔끔' };
const TADJ = { /* g: 분쇄(+굵게) t: 온도 */
  acid: { g: 1, t: 1, w: '산미·향 살리기' }, sweet: { g: -1, t: 0, w: '단맛 더 우리기' },
  body: { g: -1, t: 1, w: '바디·진하게' }, clean: { g: 1, t: -2, w: '깔끔하게' } };
const T46 = ['tetsu46', 'tetsu46_video_hot', 'tetsu46_video_ice'];
const tasteOf = r => (r && Array.isArray(r.taste) ? r.taste : []).filter(k => TASTE[k] && k !== 'bal');
const tasteHit = (r, t) => !!(t && t !== 'bal' && tasteOf(r).includes(t));
const tasteChips = r => tasteOf(r).length ? `<span class="tchips">${tasteOf(r).map(k => `<span class="tc t-${k}">${TASTE[k]}</span>`).join('')}</span>` : '';
const fits = (r, drip, ice) => r.drip.includes(drip) && (ice ? (r.ice || !r.outG) : !r.ice);
const roastFit = (r, roast) => { const dk = (r.tags || []).includes('강배전'); return !roast ? 0 : dk ? (roast === 'dark' ? .6 : roast === 'light' ? -1.2 : 0) : 0; };
const listFor = (drip, ice, taste, roast) => ORDER.filter(id => fits(R[id], drip, ice)).map((id, i) => ({ id, i, s: (R[id].ice === !!ice ? 2 : 0) + roastFit(R[id], roast) + (tasteHit(R[id], taste) ? 1 + (tasteOf(R[id])[0] === taste ? .5 : 0) : 0) })).sort((a, b) => b.s - a.s || a.i - b.i).map(x => x.id);
/* 4:6 계열: 앞 40%를 나누는 비율로 산미·단맛 방향을 바꿔요 (첫 물 많이 = 산미, 적게 = 단맛) */
function build46(r, steps, taste) {
  if (!T46.includes(r.id) || !['acid', 'sweet'].includes(taste) || steps.length < 2 || steps[0].g == null || steps[1].g == null) return { steps, msg: '' };
  const forty = steps[1].g, first = forty * (taste === 'acid' ? .58 : .42), out = steps.map(s => Object.assign({}, s)); out[0].g = first;
  return { steps: out, msg: `4:6 앞 40%를 ${Math.round(first)}g + ${Math.round(forty - first)}g로 나눴어요 (${taste === 'acid' ? '첫 물을 많이 → 산미' : '첫 물을 적게 → 단맛'}).` };
}
const build = (r, f) => r.steps.map(s => Object.assign({}, s, { g: s.g == null ? null : s.g * f }));

/* ---------- 시간 풀이 ----------
   표의 시간 = 그 물을 "붓기 시작"하는 시각. 타이머는 첫 물(뜸물)을 붓기 시작하는 순간 같이 눌러요.
   붓는 시간(dur)이 적혀 있으면 그대로, 없으면 붓는 양으로 어림해요(약 6g/초, 빠르게 붓기는 10g/초). */
const TIMER_RULE = '첫 물(뜸물)을 붓기 시작하는 순간 타이머도 같이 눌러요. 뜸물을 다 붓고 누르는 게 아니에요. 아래 시간은 모두 그 물을 붓기 "시작"하는 시각이에요.';
function pourAmt(steps, i) {
  const s = steps[i]; if (!s || s.g == null) return null; if (s.plus) return s.g;
  let prev = 0; for (let j = i - 1; j >= 0; j--) if (steps[j].g != null && !steps[j].plus) { prev = steps[j].g; break; }
  return Math.max(0, s.g - prev);
}
function nextT(steps, i) { for (let j = i + 1; j < steps.length; j++) if (steps[j].t != null) return steps[j].t; return null; }
/** 이 단계에서 물을 붓는 데 걸리는 초 { sec, est: 어림했으면 true } — 붓는 단계가 아니면 sec 0 */
function pourSec(steps, i) {
  const s = steps[i]; if (!s || s.t == null || s.g == null) return { sec: 0, est: false };
  const n = String(s.dur || '').match(/\d+/g), nt = nextT(steps, i), gap = nt != null ? nt - s.t : Infinity;
  if (n) return { sec: Math.max(1, Math.min(Math.max(...n.map(Number)), gap)), est: false };
  const amt = pourAmt(steps, i) || 0, rate = (s.m || []).includes('fast') ? 10 : 6;
  return { sec: Math.max(3, Math.min(Math.round(amt / rate), 40, gap - 3)), est: true };
}
/** "0:45에 붓기 시작 → 120g까지 약 12초 동안 (0:57쯤 다 붓기) → 1:30까지 기다리기" */
function timeLine(steps, i) {
  const s = steps[i]; if (!s || s.t == null) return '';
  const nt = nextT(steps, i), out = [];
  if (s.g != null) {
    const { sec, est } = pourSec(steps, i), e = s.t + sec;
    out.push(`${mmss(s.t)}에 붓기 시작`);
    out.push(`${s.plus ? Math.round(s.g) + 'g' : Math.round(s.g) + 'g까지'} ${est ? '약 ' : ''}${sec}초 동안 (${mmss(e)}쯤 다 붓기)`);
    if (nt != null) { if (nt - e >= 3) out.push(`${mmss(nt)}까지 기다리기`); }
    else out.push('물이 다 빠질 때까지 기다리기');
  } else {
    if (nt == null) return '';
    out.push(`${mmss(s.t)}에 시작`, `다음 단계는 ${mmss(nt)}`);
  }
  return out.join(' → ');
}

const DENSE = ['geisha', 'heirloom', 'sl28', 'sidra', 'pinkb', 'sudan', 'chiroso'];
function baseC(r, roast) { if (r.cRoast) return r.cRoast[roast]; let c = r.c; if (!r.noRoastGrind) { if (roast === 'medium') c += 1; if (roast === 'dark') c += 2; } return c; }
function grindFor(p, rid, ice, taste) {
  const r = R[rid]; let c = baseC(r, p.roast); const adj = []; const add = (d, w) => { if (d) { c += d; adj.push([d, w]); } };
  if (!r.cRoast && !r.noRoastGrind && p.roast !== 'light') adj.push([p.roast === 'dark' ? 2 : 1, RT[p.roast]]);
  if (p.proc === 'n') add(1, '내추럴, 잘 우러나요'); else if (p.proc === 'a') add(1, '무산소 발효, 잘 우러나요');
  if (p.roast === 'light' && p.proc === 'w' && ([1, 2, 7].includes(p.origin) || DENSE.includes(p.vid))) add(-1, '단단한 고지대 원두');
  if (p.decaf) add(1, '디카페인, 미분이 많아요');
  if (ice && !r.ice && !r.bypass) add(-2, '아이스, 진하게');
  if (TADJ[taste] && !T46.includes(rid)) add(TADJ[taste].g, TADJ[taste].w);
  const hist = Store.get('hist', []);
  const last = hist.find(h => h.key === p.key && h.recipe === rid && !!h.ice === !!ice && typeof h.c === 'number');
  if (last) { const d = { sour: -1, good: 0, bitter: 1 }[last.fb] || 0; c = last.c + d; adj.length = 0; adj.push([d, `지난번 ${last.c}클릭${last.fb === 'sour' ? '이 셨다고 해서' : last.fb === 'bitter' ? '이 썼다고 해서' : '을 그대로'}`]); }
  return { c: Math.max(5, Math.min(40, c)), adj };
}
function tempFor(p, r, taste) { let t = r.tempRoast ? r.tempRoast[p.roast] : r.temp; if (!r.tempRoast && !r.fixedTemp) { if (p.roast === 'medium') t -= 3; if (p.roast === 'dark') t -= 6; } if (p.decaf && !r.fixedTemp) t -= 2; if (TADJ[taste] && !r.fixedTemp) t += TADJ[taste].t; return Math.min(100, t); }
const doseOf = (r, roast) => r.doseRoast ? r.doseRoast[roast] : r.dose;

function stepsHTML(r, steps, iceG) {
  let prev = 0;
  const rows = steps.map((s, i) => {
    let w = '';
    if (s.g != null) { if (s.plus) w = `<span class="d">+${Math.round(s.g)}g</span>`; else { const d = Math.round(s.g) - prev; prev = Math.round(s.g); w = `<span class="d">+${d}g</span><small>누적 ${prev}g</small>`; } }
    const tags = (s.m || []).filter(k => GL[k] && !['wait', 'bloom'].includes(k)).map(k => `<span class="m">${GL[k][0]}</span>`)
      .concat(s.fl ? [`<span>물줄기 ${FL[s.fl]}</span>`] : []).concat(s.h ? [`<span>높이 ${HT[s.h]}</span>`] : []).concat(s.dur ? [`<span>${esc(s.dur)}</span>`] : []);
    const ps = pourSec(steps, i), tl = timeLine(steps, i);
    return `<li class="step"><span class="t">${s.t == null ? '추출 후' : mmss(s.t)}${ps.sec ? `<small>~${mmss(s.t + ps.sec)}</small>` : ''}</span><span class="a"><b>${esc(s.a)}</b>${s.d ? `<div class="dd">${esc(s.d)}</div>` : ''}${tl ? `<div class="tl">⏱ ${esc(tl)}</div>` : ''}${tags.length ? `<div class="mt">${tags.join('')}</div>` : ''}</span><span class="w">${w}</span></li>`;
  }).join('');
  const used = [...new Set(steps.flatMap(s => s.m || []))].filter(k => GL[k]);
  const hasT = steps.some(s => s.t != null);
  return `${hasT ? `<p class="trule"><b>⏱ 타이머 언제 눌러?</b> ${esc(TIMER_RULE)} 시각 아래 작은 <b>~0:55</b> 같은 숫자는 그때까지 다 부으면 된다는 뜻이에요. 레시피 시간이 지나도 물이 덜 빠졌으면 다 빠질 때까지 기다리면 돼요.</p>` : ''}<ol class="steps">
   ${r.pre ? `<li class="step"><span class="t">준비</span><span class="a">${esc(r.pre)}</span><span class="w"></span></li>` : ''}
   ${iceG ? `<li class="step"><span class="t">준비</span><span class="a">서버에 얼음 담기</span><span class="w"><span class="d">${iceG}g</span></span></li>` : ''}
   ${rows}</ol>
   ${used.length ? `<details class="gl"><summary>이 레시피의 붓는 방식</summary><dl>${used.map(k => `<dt>${GL[k][0]}</dt><dd>${GL[k][1]}</dd>`).join('')}<dt>높이</dt><dd>주둥이에서 커피 표면까지 거리. 높을수록 물살이 세져요.</dd></dl></details>` : ''}`;
}
const badgeOf = r => r.mine ? '<span class="badge">내 레시피</span>' : r.edited ? '<span class="badge">직접 수정</span>' : `<span class="badge${r.ver ? ' v' : ''}">${r.ver ? '출처 확인' : '영상·정리본'}</span>`;
const srcHTML = r => r.src ? `<div class="src">출처: <a href="${r.src[0]}" target="_blank" rel="noopener">${esc(r.src[1])}</a></div>` : '';
function cardHTML(id) {
  if (!hasCard(id)) return '';
  const n = esc(R0[id].n);
  return `<details class="card-img" open><summary>한판 요약 카드</summary><img src="${cardSrc(id)}" data-big="${cardSrc(id)}" data-alt="${n}" alt="${n} 요약 카드" loading="lazy">
   <div class="tools"><button type="button" class="tbtn" data-bigbtn="${cardSrc(id)}" data-alt="${n}">크게 보기</button><a class="tbtn" href="${cardSrc(id)}" download="${n}.png">이미지 저장</a></div>${R[id] !== R0[id] ? '<p class="note">카드는 원래 레시피 기준이에요.</p>' : ''}</details>`;
}

/* ======================= 오늘 탭 ======================= */
const Brew = (() => {
  let st = Object.assign({ drip: 'v60', ice: false }, Store.get('prefs', {}));
  if (!DRIP[st.drip]) st.drip = 'v60';
  if (!TASTE[st.taste]) st.taste = 'bal';
  st.roast = 'auto'; st.rid = null; st.dose = null; st.fb = null;
  let cur = null;
  const keep = () => Store.set('prefs', { drip: st.drip, ice: st.ice, taste: st.taste });
  const ALIAS = { 1: ['에티오피아', 'ethiopia', '예가체프', '구지', '시다마', '시다모', '하라', '게뎁', '게데오'], 2: ['케냐', 'kenya'], 3: ['르완다', 'rwanda'], 4: ['예멘', 'yemen', '모카'], 5: ['과테말라', 'guatemala', '안티구아'], 6: ['코스타리카', 'costa rica', '타라주'], 7: ['파나마', 'panama', '보케테'], 8: ['콜롬비아', 'colombia', '후일라', '우일라', '나리뇨', '카우카'], 9: ['브라질', 'brazil', '산토스', '세하도'], 10: ['인도네시아', 'indonesia', '만델링', '수마트라', '자바', '토라자'], 11: ['페루', 'peru'], 12: ['온두라스', 'honduras'], 13: ['에콰도르', 'ecuador'] };
  function parseLocal(text) {
    const T = text.toLowerCase();
    let origin = 0; for (const [k, a] of Object.entries(ALIAS)) if (a.some(w => T.includes(w))) { origin = +k; break; }
    const proc = /무산소|애너로빅|anaerobic|카보닉|발효|이스트|모스토/.test(T) ? 'a' : /내추럴|natural|건식/.test(T) ? 'n' : /허니|honey|펄프드/.test(T) ? 'h' : /습식탈각|wet.?hull/.test(T) ? 'g' : /워시드|washed|수세/.test(T) ? 'w' : '';
    const variety = Object.keys(VK).filter(k => k.length >= 2 && T.includes(k)).sort((a, b) => b.length - a.length)[0] || '';
    const roast = /강배전|다크 ?로스트|dark|풀시티|이탈리안|프렌치 로스트|스타벅스/.test(T) ? 'dark' : /중배전|미디엄|medium|시티/.test(T) ? 'medium' : /약배전|라이트|light/.test(T) ? 'light' : '';
    return { name: text.slice(0, 60), origin, proc, variety, roast, notes: text, decaf: /디카페인|decaf/.test(T), blend: /블렌드|blend/.test(T) };
  }
  function drawOpts() {
    $('drips').innerHTML = Object.entries(DRIP).map(([k, n]) => `<button type="button" class="opt" data-d="${k}" aria-pressed="${st.drip === k}">${n}</button>`).join('');
    $('opts').innerHTML = [['hot', '핫', !st.ice], ['ice', '아이스', st.ice]].map(([k, n, on]) => `<button type="button" class="opt" data-t="${k}" aria-pressed="${on}">${n}</button>`).join('') +
      '<span class="gap"></span>' + [['auto', '배전 자동'], ['light', '약배전'], ['medium', '중배전'], ['dark', '강배전']].map(([k, n]) => `<button type="button" class="opt" data-r="${k}" aria-pressed="${st.roast === k}">${n}</button>`).join('');
    document.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { st.drip = b.dataset.d; st.rid = null; st.dose = null; keep(); drawOpts(); if (cur) show(); });
    document.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { st.ice = b.dataset.t === 'ice'; st.rid = null; st.dose = null; keep(); drawOpts(); if (cur) show(); });
    $('tastes').innerHTML = Object.entries(TASTE).map(([k, n]) => `<button type="button" class="opt" data-ta="${k}" aria-pressed="${st.taste === k}">${n}</button>`).join('');
    document.querySelectorAll('[data-ta]').forEach(b => b.onclick = () => { st.taste = b.dataset.ta; st.rid = null; st.dose = null; keep(); drawOpts(); if (cur) show(); });
    const RN = { auto: '배전 자동', light: '약배전', medium: '중배전', dark: '강배전' };
    $('condsum').textContent = [DRIP[st.drip], st.ice ? '아이스' : '핫', RN[st.roast], TASTE[st.taste]].join(' · ');
    document.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { st.roast = b.dataset.r; drawOpts(); if (cur) { cur.p = profile(Object.assign({}, cur.base, st.roast === 'auto' ? {} : { roast: st.roast })); st.dose = null; show(); } });
  }
  function tasteMsg(r, t, m46) {
    const hit = tasteHit(r, t), a = TADJ[t], parts = [];
    if (m46) parts.push(m46); else if (a) parts.push(`분쇄 ${a.g > 0 ? '1클릭 굵게' : '1클릭 곱게'}${a.t && !r.fixedTemp ? `, 온도 ${a.t > 0 ? '+' : ''}${a.t}°C` : ''}로 맞췄어요.`);
    if (!hit) { const alt = listFor(st.drip, st.ice, t, cur && cur.p.roast).find(id => tasteHit(R[id], t)); parts.push(alt && alt !== r.id ? `이 레시피는 ${tasteOf(r).map(k => TASTE[k]).join('·') || '균형'} 쪽이에요. "${R[alt].n}"이 ${TASTE[t]}에 더 맞아요.` : `이 드리퍼엔 ${TASTE[t]} 전용 레시피가 없어서 분쇄·온도로만 맞췄어요.`); }
    else parts.push(`이 레시피가 원래 ${TASTE[t]} 쪽이에요.`);
    return parts.join(' ');
  }
  function setBean(base, note, rid) {
    cur = { base, note }; cur.p = profile(Object.assign({}, base, st.roast === 'auto' ? {} : { roast: st.roast }));
    st.rid = rid || null; st.dose = null; st.fb = null; show();
  }
  function show() {
    if (!cur) return;
    const p = cur.p, list = listFor(st.drip, st.ice, st.taste, cur.p.roast);
    if (!list.length) { $('out').innerHTML = `<p class="note">이 드리퍼·온도에 맞는 레시피가 없어요. 다른 드리퍼를 고르거나 레시피 탭에서 만들어 주세요.</p>`; return; }
    if (!st.rid || !list.includes(st.rid)) st.rid = list[0];
    const r = R[st.rid], ice = st.ice, base = doseOf(r, p.roast);
    if (!st.dose) st.dose = base;
    const f = st.dose / (r.refDose || base), g = grindFor(p, st.rid, ice, st.taste), T = tempFor(p, r, st.taste), T0 = tempFor(p, r);
    const b46 = build46(r, build(r, f), st.taste);
    let steps = b46.steps, iceG = r.iceG ? sc(r.iceG, f) : 0, total = sc(r.water, f) + (r.bypass ? sc(r.bypass, f) : 0);
    const conv = ice && !r.ice && !r.bypass;
    if (conv) { steps = steps.map(s => s.g != null ? Object.assign({}, s, { g: s.g * .6 }) : s); iceG = Math.round(total * .4); total = Math.round(total * .6); }
    const totalTime = steps.reduce((m, s) => s.t != null ? Math.max(m, s.t) : m, 0);
    const d = DBY[p.origin], pp = P[p.proc], v = p.vid && VBY[p.vid];
    const tags = [d ? d[1].split(' ')[0] : (p.blend ? '블렌드' : ''), pp ? pp.n : '', v ? v.n : p.variety, RT[p.roast] + (st.roast === 'auto' ? ' (추정)' : ''), p.decaf ? '디카페인' : ''].filter(Boolean);
    $('out').innerHTML = `
    <section class="hero" aria-label="오늘의 한 잔">
     <div class="hk">${esc(p.roaster || '오늘의 한 잔')}${wpBadge(cur.base)}</div>
     <div class="nm">${esc(p.name)}</div><div class="tg">${tags.map(esc).join(' · ')}</div>
     ${p.notes && p.notes !== p.name ? `<div class="tg">${esc(p.notes)}</div>` : ''}
     <div class="big3"><div><span>분쇄</span><b>${g.c}</b><small>코만단테</small></div><div><span>물</span><b>${T}°</b><small>${T !== T0 ? `${T > T0 ? '+' : ''}${T - T0}°C 맛 기준` : 'C'}</small></div><div><span>${iceG ? '얼음' : '비율'}</span><b>${iceG ? iceG + 'g' : '1:' + (Math.round(total / st.dose * 10) / 10)}</b><small>${st.dose}g · ${total}g</small></div></div>
     <div class="hrec">추천 레시피 <b>${esc(r.n)}${conv ? ' 아이스' : ''}</b> · ${esc(r.by)}</div>
     <button type="button" class="go" id="bmgo">레시피 따라 내리기</button>
     ${cur.note ? `<div class="note">${esc(cur.note)}</div>` : ''}
     ${cur.base && cur.base.buy ? `<a class="link sm" href="${esc(linkOf(buyUrl(cur.base)))}" target="_blank" rel="noopener">${isPick(cur.base) ? `${esc(PICK.label)} 상품 보기 →` : cur.base.sold ? '언스페셜티 상품 페이지 (판매 종료) →' : '언스페셜티에서 보기 →'}</a>` : ''}</section>
    <section><div class="hrow"><h2>분쇄도</h2><button type="button" class="link" data-go="grind">변환기 열기</button></div>
     ${grindTiles(g.c)}
     ${g.adj.length ? `<div class="adj">${g.adj.map(([d, w]) => `<span class="chip">${d > 0 ? '+' + d : d < 0 ? d : '±0'} ${esc(w)}</span>`).join('')}</div>` : ''}
     ${r.cNote ? `<div class="note">${esc(r.cNote)}</div>` : ''}</section>
    <section class="rhead">
     <div class="rtabs" role="group" aria-label="레시피">${list.map(id => `<button type="button" class="opt${tasteHit(R[id], st.taste) ? ' tmatch' : ''}" data-rid="${id}" aria-pressed="${id === st.rid}">${esc(R[id].n)}</button>`).join('')}</div>
     <div class="hrow"><h2>${esc(r.n)}${conv ? ' 아이스' : ''}</h2>${badgeOf(r)}</div>
     <div class="by">${esc(r.by)}</div>${tasteChips(r)}
     <div class="facts">
      <div class="fact"><span>원두</span><div class="dose"><button type="button" id="dm" aria-label="원두 1g 줄이기">−</button><b>${st.dose}g</b><button type="button" id="dp" aria-label="원두 1g 늘리기">+</button></div></div>
      <div class="fact"><span>${r.outG ? '받을 양' : r.bypass ? '총 물' : '물'}</span><b>${r.outG ? sc(r.outG, f) : total}g</b></div>
      <div class="fact"><span>온도</span><b>${T}°C</b>${T !== T0 ? `<small>${T > T0 ? '+' : ''}${T - T0}°C 맛 기준</small>` : ''}</div>
      <div class="fact"><span>${iceG ? '얼음' : '시간'}</span><b>${iceG ? iceG + 'g' : mmss(totalTime)}</b></div></div>
     ${r.why ? `<div class="why">${esc(r.why)}${conv ? ' 아이스는 뜨거운 물을 60%만 쓰고 40%는 서버의 얼음으로 채워요.' : ''}</div>` : ''}
     ${st.taste !== 'bal' ? `<div class="tnote"><b>${TASTE[st.taste]}</b> ${esc(tasteMsg(r, st.taste, b46.msg))}</div>` : ''}
     ${stepsHTML(r, steps, iceG)}
     ${r.note ? `<p class="tip">${esc(r.note)}</p>` : ''}
     ${cardHTML(st.rid)}${srcHTML(r)}</section>
    <section><div class="hrow"><h2>마셔 보니</h2><span class="note">다음에 이 원두를 내릴 때 반영해요</span></div>
     <div class="fb">${[['sour', '셨어요', '1클릭 곱게'], ['good', '좋았어요', '그대로'], ['bitter', '썼어요', '1클릭 굵게']].map(([k, n, s]) => `<button type="button" data-fb="${k}" aria-pressed="${st.fb === k}">${n}<small>${s}</small></button>`).join('')}</div>
     <div class="msg" id="fbmsg" role="status"></div></section>`;
    document.querySelectorAll('#out [data-rid]').forEach(b => b.onclick = () => { st.rid = b.dataset.rid; st.dose = null; show(); });
    $('dm').onclick = () => { st.dose = Math.max(5, st.dose - 1); show(); };
    $('dp').onclick = () => { st.dose = Math.min(100, st.dose + 1); show(); };
    document.querySelectorAll('#out [data-fb]').forEach(b => b.onclick = () => saveBrew(b.dataset.fb, g.c));
    document.querySelectorAll('#out [data-go]').forEach(b => b.onclick = () => App.tab(b.dataset.go));
    $('bmgo').onclick = () => BrewMode.open({ title: r.n + (conv ? ' 아이스' : ''), sub: `${DRIP[st.drip]} · ${p.name}`, c: g.c, T, dose: st.dose, total: total + (iceG || 0), iceG, pre: r.pre, steps, onFb: fb => saveBrew(fb, g.c) });
  }
  function saveBrew(fb, c) {
    st.fb = fb; const p = cur.p;
    document.querySelectorAll('#out [data-fb]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.fb === fb)));
    const hist = Store.get('hist', []);
    hist.unshift({ key: p.key, name: p.name, roaster: p.roaster || '', origin: p.origin || 0, proc: p.proc || '', variety: p.variety || '', roast: p.roast, decaf: !!p.decaf, blend: !!p.blend, notes: str(p.notes, 200), drip: st.drip, recipe: st.rid, ice: st.ice, dose: st.dose, c, fb, createdAt: Date.now() });
    if (Store.set('hist', hist.slice(0, 200))) $('fbmsg').textContent = fb === 'good' ? '기록했어요. 다음에도 같은 분쇄도로 알려 줄게요.' : `기록했어요. 다음엔 ${fb === 'sour' ? c - 1 : c + 1}클릭으로 알려 줄게요.`;
    drawHist();
  }
  const FBN = { sour: '셨음', good: '좋음', bitter: '썼음' };
  function drawHist() {
    const hist = Store.get('hist', []); $('histsec').hidden = !hist.length;
    $('hist').innerHTML = hist.slice(0, 12).map((h, i) => { const d = new Date(h.createdAt || 0); return `<li><button type="button" data-h="${i}"><span class="d">${d.getMonth() + 1}/${d.getDate()}</span><span class="h">${esc(h.name)}</span><span class="r">${h.c}클릭 · ${FBN[h.fb] || ''}</span></button></li>`; }).join('');
    $('hist').querySelectorAll('[data-h]').forEach(b => b.onclick = () => { const h = hist[+b.dataset.h]; if (!h) return; if (DRIP[h.drip]) st.drip = h.drip; st.ice = !!h.ice; drawOpts(); setBean(h, '지난 기록에서 불러왔어요.', R[h.recipe] ? h.recipe : null); top(); });
  }
  const top = () => { try { $('out').scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { } };
  function drawPick() {
    const el = $('wpick'); if (!el) return;
    if (!pickOn()) { el.innerHTML = ''; return; }
    const bs = BEANS.filter(isPick);
    el.innerHTML = `<details class="wpick"><summary><span class="badge wp">${esc(PICK.label)}</span> ${esc(PICK.roaster || '')} 원두 ${bs.length}개 <small>${esc((PICK.from || '').slice(5).replace('-', '/'))}~${esc((PICK.to || '').slice(5).replace('-', '/'))}</small></summary>
      <div class="wplist">${bs.map(b => `<button type="button" class="fbean" data-wp="${b.pid}">${esc(b.name)}<span>${esc(b.notes || '레시피 보기')} →</span></button>`).join('')}</div>
      <a class="link sm" href="${esc(linkOf(PICK.url))}" target="_blank" rel="noopener">언스페셜티 월픽 상품 보기 →</a></details>`;
    el.querySelectorAll('[data-wp]').forEach(x => x.onclick = () => { const b = BEANS.find(m => m.pid === +x.dataset.wp); if (b) { setBean(b, `${PICK.label} 원두예요.`); top(); } });
  }
  /* ---------- 원두 검색 드롭다운: 글자를 칠 때마다 원두 DB에서 바로 찾아 보여 줘요 ---------- */
  const NORM = [[/게샤/g, '게이샤'], [/에얼룸/g, '에어룸'], [/가샤/g, '게이샤'], [/내츄럴/g, '내추럴'], [/워쉬드/g, '워시드'], [/무산소/g, '애너로빅'], [/디카프/g, '디카페인']];
  const norm = s => NORM.reduce((t, [a, b]) => t.replace(a, b), String(s || '').toLowerCase()).replace(/[\s·,()\[\]/._-]+/g, '');
  let HAY = null, dd = { list: [], i: -1 };
  const hayOf = b => HAY.get(b) || '';
  function buildHay() {
    HAY = new Map(BEANS.map(b => { const d = DBY[b.origin], p = P[b.proc]; return [b, norm([b.roaster, b.name, b.variety, b.notes, d ? d[1] : '', p ? p.n : '', b.decaf ? '디카페인' : '', b.blend ? '블렌드' : '', b.pk, isPick(b) ? PICK.label + '월픽' : ''].join(' '))]; }));
  }
  function search(text) {
    if (!HAY) buildHay();
    const toks = String(text).split(/\s+/).map(norm).filter(Boolean); if (!toks.length) return [];
    const nameN = b => norm(b.roaster + b.name), whole = norm(text);
    return BEANS.filter(b => toks.every(t => hayOf(b).includes(t))).map(b => {
      const nm = nameN(b); let s = 0;
      if (nm.includes(whole)) s += 20; if (norm(b.name).startsWith(toks[0]) || norm(b.roaster).startsWith(toks[0])) s += 10;
      s += toks.filter(t => nm.includes(t)).length * 3; if (isPick(b)) s += 6; if (b.sold) s -= 8;
      return { b, s };
    }).sort((x, y) => y.s - x.s).map(x => x.b);
  }
  function mark(str, toks) {
    let h = esc(str); toks.forEach(t => { if (t.length < 1) return; const re = new RegExp(t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'); h = h.replace(re, m => `<mark>${m}</mark>`); }); return h;
  }
  function drawDrop() {
    const ul = $('qdrop'), q = $('q'), text = q.value.trim();
    const all = text ? search(text) : []; dd.list = all.slice(0, 30); if (dd.i >= dd.list.length) dd.i = dd.list.length - 1;
    if (!text) { ul.hidden = true; if (!dd.composing) setA(q, 'aria-expanded', 'false'); return; }
    const toks = [...new Set(text.split(/\s+/).filter(Boolean).flatMap(t => [t, NORM.reduce((x, [r, w]) => x.replace(r, w), t)]))].map(t => esc(t));
    ul.innerHTML = dd.list.map((b, i) => { const d = DBY[b.origin], p = P[b.proc]; return `<li role="option" id="qo${i}" aria-selected="${i === dd.i}" data-qi="${i}" class="${b.sold ? 'sold' : ''}">
      <span class="qr"><span>${mark(b.roaster, toks)}</span>${wpBadge(b)}</span><span class="qn">${mark(b.name, toks)}</span>
      <span class="qm">${esc([d ? d[1].split(' ')[0] : (b.blend ? '블렌드' : ''), p ? p.n : '', b.variety, b.decaf ? '디카페인' : ''].filter(Boolean).join(' · '))}${b.notes ? ' — ' + mark(b.notes, toks) : ''}</span></li>`; }).join('')
      + (all.length > dd.list.length ? `<li class="qmore" aria-hidden="true">${all.length - dd.list.length}개 더 있어요. 단어를 더 넣어 보세요.</li>` : '')
      + (!all.length ? `<li class="qmore" aria-hidden="true">DB에 없는 원두예요. 그대로 "레시피 보기"를 누르면 적은 단어로 산지·가공을 잡아 줄게요.</li>` : '');
    ul.hidden = false;
    /* 한글 조합 중에는 입력칸의 속성을 건드리지 않아요 — 사파리(아이폰·맥)는 글자를 만드는 도중에 입력칸 속성이 바뀌면
       조합이 끊겨서 '커피'가 'ㅋㅓㅍㅣ'처럼 낱자로 갈라져 써졌어요. 조합이 끝나면(compositionend) 다시 맞춰요 */
    if (!dd.composing) {
      setA(q, 'aria-expanded', 'true');
      setA(q, 'aria-activedescendant', dd.i >= 0 ? 'qo' + dd.i : null);
    }
  }
  /** 속성이 실제로 바뀔 때만 건드리기 (null = 지우기) */
  function setA(el, k, v) {
    if (v == null) { if (el.hasAttribute(k)) el.removeAttribute(k); }
    else if (el.getAttribute(k) !== v) el.setAttribute(k, v);
  }
  const closeDrop = () => { $('qdrop').hidden = true; $('q').setAttribute('aria-expanded', 'false'); dd.i = -1; };
  function choose(b) {
    $('q').value = labelOf(b); closeDrop(); $('msg').textContent = '';
    setBean(b, b.sold ? (b.notes ? '지금은 몰에서 안 팔지만 예전 정보 그대로 썼어요.' : '지난 월픽 원두예요. 컵노트는 상품명에서 산지·가공만 읽었어요.') : isPick(b) ? `${PICK.label} 원두예요.` : '언스페셜티 원두 정보 그대로 썼어요.');
    $('q').blur(); $('qgo').hidden = true; top();
  }
  function initDrop() {
    const q = $('q'), ul = $('qdrop'); HAY = null;
    q.addEventListener('compositionstart', () => { dd.composing = true; });
    q.addEventListener('compositionend', () => { dd.composing = false; drawDrop(); });
    q.addEventListener('input', () => { if ($('msg').textContent) $('msg').textContent = ''; dd.i = -1; drawDrop(); });
    q.addEventListener('focus', () => { if (q.value.trim()) drawDrop(); });
    q.addEventListener('keydown', e => {
      if (e.isComposing || e.keyCode === 229) return;   // 한글 조합 중 Enter·화살표는 IME 몫
      if (ul.hidden || !dd.list.length) { if (e.key === 'Escape') closeDrop(); return; }
      if (e.key === 'ArrowDown') { e.preventDefault(); dd.i = (dd.i + 1) % dd.list.length; drawDrop(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); dd.i = dd.i <= 0 ? dd.list.length - 1 : dd.i - 1; drawDrop(); }
      else if (e.key === 'Enter' && dd.i >= 0) { e.preventDefault(); choose(dd.list[dd.i]); }
      else if (e.key === 'Escape') { e.preventDefault(); closeDrop(); }
    });
    /* 손가락을 대자마자 고르면 스크롤이 안 돼요 → 떼었을 때(click)만 고르고, 움직였으면 스크롤로 봐요.
       마우스는 pointerdown 기본 동작을 막아 입력칸 포커스를 유지해요 (터치는 막지 않아야 스크롤이 돼요). */
    let down = null;
    ul.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, moved: false }; if (e.pointerType === 'mouse') e.preventDefault(); });
    ul.addEventListener('pointermove', e => { if (down && (Math.abs(e.clientX - down.x) > 8 || Math.abs(e.clientY - down.y) > 8)) down.moved = true; });
    ul.addEventListener('pointercancel', () => { if (down) down.moved = true; });
    ul.addEventListener('click', e => { const li = e.target.closest('[data-qi]'); if (!li || (down && down.moved)) { down = null; return; } down = null; const b = dd.list[+li.dataset.qi]; if (b) choose(b); });
    /* 목록을 스크롤하면 키보드를 내려서 목록을 더 넓게 보여 줘요 */
    ul.addEventListener('scroll', () => { if (document.activeElement === q && !dd.composing && down) q.blur(); }, { passive: true });   // 손가락으로 목록을 밀 때만(글자 칠 때 목록이 바뀌어 생긴 스크롤로 키보드가 닫히지 않게)
    document.addEventListener('pointerdown', e => { if (!e.target.closest('.qwrap')) closeDrop(); });
  }
  function init() {
    drawOpts(); drawHist();
    $('condbtn').onclick = () => { const open = $('condp').hidden; $('condp').hidden = !open; $('condbtn').setAttribute('aria-expanded', String(open)); $('condbtn').textContent = open ? '닫기' : '바꾸기'; };
    /* 버튼을 보이고 숨기는 것도 한글 조합이 끝난 뒤에 해요 (조합 중에 화면이 바뀌면 낱자로 갈라질 수 있어요) */
    const qv = () => { if (!dd.composing) $('qgo').hidden = !$('q').value.trim(); }; $('q').addEventListener('input', qv); $('q').addEventListener('compositionend', () => { $('qgo').hidden = !$('q').value.trim(); });
    drawPick(); initDrop();
    $('ask').addEventListener('submit', e => {
      e.preventDefault(); closeDrop(); const text = $('q').value.trim();
      if (!text) { $('msg').textContent = '원두 이름이나 봉투 문구를 적어 주세요.'; $('q').focus(); return; }
      const hit = BEANS.find(b => labelOf(b) === text) || BEANS.find(b => b.name === text);
      if (hit) setBean(hit, hit.sold ? (hit.notes ? '지금은 몰에서 안 팔지만 예전 정보 그대로 썼어요.' : '지난 월픽 원두예요. 컵노트는 상품명에서 산지·가공만 읽었어요.') : '언스페셜티 원두 정보 그대로 썼어요.'); else setBean(parseLocal(text), '적어 준 단어로 원두를 파악했어요. 산지·가공·배전이 다르면 위 칩으로 바꿔 주세요.');
      top();
    });
    const ex = onSale().find(b => b.origin === 1 && b.proc === 'w') || BEANS[0];
    if (ex) setBean(ex, '예시 원두예요. 위에 내 원두를 적어 보세요.');
  }
  return { init, setBean, show, pick(id) { st.rid = id; st.dose = null; if (cur) show(); }, refresh: () => { if (cur) show(); }, setPrefs(drip, ice) { if (DRIP[drip]) st.drip = drip; st.ice = !!ice; keep(); drawOpts(); } };
})();

/* ======================= 레시피 탭 ======================= */
const Recipes = (() => {
  let rs = { drip: 'all', tag: 'all', taste: 'all', q: '', id: null, dose: null, roast: 'light' }, ED = null, DELASK = false;
  const TAGS = ['입문', '간편', '핫', '아이스', '손님', '원액', '게이샤', '강배전', '고운분쇄', '1인분', '단맛'];
  const body = () => $('rbody');
  /* ---------- 영상으로 추가: 자막 → 레시피 편집 폼 ---------- */
  let IMP = null;
  function drawImport() {
    const bm = RX.bookmarklet();
    body().innerHTML = `
    <button type="button" class="back" id="iback">← 레시피 목록</button>
    <section class="ed imp"><h2>영상으로 레시피 추가</h2>
     <p class="note">유튜브 자막을 읽어서 원두·물·온도·분쇄도·붓는 단계를 자동으로 채워 줘요. 채운 뒤 편집 화면에서 확인하고 저장하면 돼요.</p>
     <div class="f"><label for="i_url">영상 링크</label><div class="irow"><input id="i_url" type="url" inputmode="url" placeholder="https://youtu.be/…" value="${esc(IMP.url || '')}"><a class="tbtn" id="i_open" target="_blank" rel="noopener">유튜브 열기</a></div></div>
     <ol class="isteps">
      <li>"유튜브 열기"로 영상을 열고, 북마크의 <b>☕ 커피앱으로 보내기</b>를 눌러요 → 이 화면으로 자막이 바로 들어와요.</li>
      <li>또는 <b>스크립트 추출</b> 북마클릿으로 복사한 글을 아래에 붙여넣어도 돼요 (■ 제목 · 링크 형식 그대로 OK).</li></ol>
     <div class="f"><label for="i_text">자막·스크립트</label><textarea id="i_text" class="itext" placeholder="여기에 붙여넣기">${esc(IMP.text || '')}</textarea></div>
     <div class="tools"><button type="button" class="tbtn" id="i_paste">클립보드에서 붙여넣기</button><button type="button" class="go" id="i_go">자동으로 채우기</button></div>
     <div class="err" id="i_err" role="alert"></div>
     <details class="set bmk"><summary>☕ 커피앱으로 보내기 북마크 만들기</summary>
      <p class="note"><b>맥·PC:</b> 아래 버튼을 북마크바로 끌어다 놓으면 끝이에요.</p>
      <p><a class="bmlink" id="i_bm" href="#">☕ 커피앱으로 보내기</a></p>
      <p class="note"><b>아이폰·아이패드 사파리:</b> ① 아무 페이지나 북마크 추가 → 이름을 "☕ 커피앱으로 보내기"로 ② 아래 "코드 복사" → ③ 북마크 편집에서 주소를 지우고 붙여넣기. 유튜브 앱 말고 사파리에서 영상을 열고 주소창에 북마크 이름을 쳐서 실행해요.</p>
      <div class="tools"><button type="button" class="tbtn" id="i_copy">코드 복사</button></div>
      <p class="note">앱(GitHub Pages)이 유튜브 자막을 직접 받으면 브라우저가 막아요. 그래서 유튜브 화면에서 자막을 받아 이 앱으로 넘겨 주는 방식이에요. 자막은 클립보드에도 같이 복사돼요.</p></details>
    </section>`;
    const setOpen = () => { const u = $('i_url').value.trim(); $('i_open').href = /^https:\/\//.test(u) ? linkOf(u) : 'https://www.youtube.com/'; };
    setOpen(); $('i_url').oninput = () => { IMP.url = $('i_url').value; setOpen(); };
    $('i_text').oninput = () => { IMP.text = $('i_text').value; };
    $('i_bm').setAttribute('href', bm); $('i_bm').onclick = e => { e.preventDefault(); toast('클릭 말고 북마크바로 끌어다 놓아 주세요.'); };
    $('i_copy').onclick = async () => { try { await navigator.clipboard.writeText(bm); toast('북마클릿 코드를 복사했어요.'); } catch (e) { $('i_err').textContent = '복사가 막혔어요. 북마크바로 끌어다 놓는 방법을 써 주세요.'; } };
    $('i_paste').onclick = async () => { try { const t = await navigator.clipboard.readText(); if (t) { $('i_text').value = IMP.text = t; const u = RX.unwrap(t).url; if (u && !$('i_url').value) { $('i_url').value = IMP.url = u; setOpen(); } } } catch (e) { $('i_err').textContent = '클립보드를 못 읽었어요. 입력칸을 길게 눌러 붙여넣어 주세요.'; } };
    $('i_go').onclick = () => runImport();
    $('iback').onclick = () => { IMP = null; draw(); };
  }
  function runImport(meta) {
    const text = IMP.text || '', url = (IMP.url || '').trim();
    const r = RX.parse(text, Object.assign({ url: /^https:\/\//.test(url) ? url : '' }, meta || IMP.meta || {}));
    if (r.empty) { const e = $('i_err'); if (e) e.textContent = '자막이 너무 짧아요. 영상 자막(스크립트)을 붙여넣어 주세요.'; return; }
    IMP = null; ED = { id: null, data: r.form, from: r.found.join(' · ') + (r.more ? ` · 영상 ${r.more + 1}개 중 첫 번째만 읽었어요` : '') }; draw();
    try { $('paneRec').scrollIntoView({ block: 'start' }); } catch (e) { }
  }
  function importText(p) {
    IMP = { url: p ? p.url : '', text: p ? p.text : '', meta: p ? { title: p.title, author: p.author, url: p.url } : null }; ED = null; rs.id = null;
    if (p && p.text) runImport(IMP.meta); else draw();
  }
  function recIds() {
    const q = rs.q.trim().toLowerCase();
    return ORDER.filter(id => { const r = R[id]; return (rs.drip === 'all' || r.drip.includes(rs.drip)) && (rs.taste === 'all' || tasteHit(r, rs.taste)) && (rs.tag === 'all' || (rs.tag === '아이스' ? r.ice : rs.tag === '핫' ? !r.ice : (r.tags || []).includes(rs.tag))) && (!q || (r.n + ' ' + r.by).toLowerCase().includes(q)); });
  }
  function recRows(ids) {
    return ids.map(id => { const r = R[id], dose = doseOf(r, 'light'); return `<li><button type="button" data-open="${id}">
      ${hasCard(id) ? `<img class="rthumb" src="${cardSrc(id)}" data-big="${cardSrc(id)}" data-alt="${esc(r.n)}" alt="${esc(r.n)} 카드 크게 보기" loading="lazy">` : '<span class="rthumb ph">☕</span>'}
      <span class="rtxt"><span class="rn">${esc(r.n)}${r.ice ? '<span class="badge ice">아이스</span>' : ''}${badgeOf(r)}</span>
      <span class="rb">${esc(r.by)}</span>${tasteChips(r)}
      <span class="rf">${r.drip.map(k => DRIP[k]).join(', ')} · ${dose}g · ${r.outG ? '받기 ' + r.outG : '물 ' + (r.water + (r.bypass || 0))}g · ${r.tempRoast ? r.tempRoast.light : r.temp}°C · 코만단테 ${baseC(r, 'light')}</span></span></button></li>`; }).join('') || '<li class="empty">조건에 맞는 레시피가 없어요.</li>';
  }
  function bindRec() { body().querySelectorAll('[data-open]').forEach(b => b.onclick = () => open(b.dataset.open)); }
  function draw() {
    if (IMP) return drawImport();
    if (ED) return drawEditor();
    if (rs.id && R[rs.id]) return drawDetail();
    rs.id = null;
    const ids = recIds();
    const hidden = Store.get('hidden', []).filter(id => R0[id]);
    body().innerHTML = `
     <div class="row" role="group" aria-label="드리퍼">${[['all', '전체']].concat(Object.entries(DRIP)).map(([k, n]) => `<button type="button" class="opt" data-rd="${k}" aria-pressed="${rs.drip === k}">${n}</button>`).join('')}</div>
     <div class="row" role="group" aria-label="맛">${[['all', '모든 맛']].concat(Object.entries(TASTE).filter(([k]) => k !== 'bal')).map(([k, n]) => `<button type="button" class="opt sm" data-rta="${k}" aria-pressed="${rs.taste === k}">${n}</button>`).join('')}</div>
     <div class="row" role="group" aria-label="태그">${['all'].concat(TAGS).map(k => `<button type="button" class="opt sm" data-rt="${k}" aria-pressed="${rs.tag === k}">${k === 'all' ? '모든 태그' : k}</button>`).join('')}</div>
     <div class="box"><input id="rq" type="search" placeholder="레시피·바리스타 이름 검색" value="${esc(rs.q)}" aria-label="레시피 검색"></div>
     <div class="hrow"><h2 id="rcount">레시피 ${ids.length}개</h2><span class="tools"><button type="button" class="tbtn" id="rimp">영상으로 추가</button><button type="button" class="tbtn" id="rnew">새 레시피</button></span></div>
     <ul class="rlist" id="rlist">${recRows(ids)}</ul>
     ${hidden.length ? `<details class="set"><summary>숨긴 기본 레시피 ${hidden.length}개</summary><ul class="rlist">${hidden.map(id => `<li class="hidrow"><span>${esc(R0[id].n)}</span><button type="button" class="tbtn" data-restore="${id}">되돌리기</button></li>`).join('')}</ul></details>` : ''}`;
    body().querySelectorAll('[data-rd]').forEach(b => b.onclick = () => { rs.drip = b.dataset.rd; draw(); });
    body().querySelectorAll('[data-rt]').forEach(b => b.onclick = () => { rs.tag = b.dataset.rt; draw(); });
    body().querySelectorAll('[data-rta]').forEach(b => b.onclick = () => { rs.taste = b.dataset.rta; draw(); });
    /* 검색칸은 그대로 두고 목록만 다시 그려요 — 칠 때마다 화면 전체를 새로 그리면 입력칸이 새로 만들어져서
       한글 조합이 끊기고 '감사'가 'ㄱㅏㅁㅅㅏ'로 써졌어요 */
    $('rq').oninput = e => { rs.q = e.target.value; const ids2 = recIds(); $('rcount').textContent = `레시피 ${ids2.length}개`; $('rlist').innerHTML = recRows(ids2); bindRec(); };
    bindRec();
    body().querySelectorAll('[data-restore]').forEach(b => b.onclick = () => { Store.set('hidden', Store.get('hidden', []).filter(x => x !== b.dataset.restore)); applyRecipes(); draw(); toast('되돌렸어요.'); });
    $('rnew').onclick = () => { ED = { id: null, data: blankForm() }; draw(); };
    $('rimp').onclick = () => { IMP = { url: '', text: '' }; draw(); };
  }
  function open(id) { rs.id = id; rs.dose = null; rs.roast = 'light'; DELASK = false; draw(); try { $('paneRec').scrollIntoView({ block: 'start' }); } catch (e) { } }
  function drawDetail() {
    const r = R[rs.id], p = profile({ roast: rs.roast }); p.taste = [3, 3, 3];
    const base = doseOf(r, rs.roast); if (!rs.dose) rs.dose = base;
    const f = rs.dose / (r.refDose || base), c = baseC(r, rs.roast), T = tempFor(p, r), steps = build(r, f);
    const total = sc(r.water, f) + (r.bypass ? sc(r.bypass, f) : 0), totalTime = steps.reduce((m, s) => s.t != null ? Math.max(m, s.t) : m, 0);
    const isBuiltin = !!R0[rs.id];
    body().innerHTML = `
    <button type="button" class="back" id="rback">← 레시피 목록</button>
    <section class="rhead">
     <div class="hrow"><h2>${esc(r.n)}</h2>${badgeOf(r)}</div>
     <div class="by">${esc(r.by)} · ${r.drip.map(k => DRIP[k]).join(', ')}${r.ice ? ' · 아이스' : ''}</div>${tasteChips(r)}
     ${cardHTML(rs.id)}
     <div class="tools"><button type="button" class="tbtn" id="redit">수정</button><button type="button" class="tbtn" id="rcopy">복사해서 새로</button>${r.edited ? '<button type="button" class="tbtn" id="rrevert">원래대로</button>' : ''}<button type="button" class="tbtn danger" id="rdel">${isBuiltin ? '숨기기' : '삭제'}</button></div>
     ${DELASK ? `<div class="confirm" role="alert"><span>${isBuiltin ? '목록에서 숨겨요. 나중에 되돌릴 수 있어요.' : '이 레시피를 지울까요? 되돌릴 수 없어요.'}</span><button type="button" class="tbtn danger" id="rdelok">${isBuiltin ? '숨기기' : '삭제'}</button><button type="button" class="tbtn" id="rdelno">취소</button></div>` : ''}
     <div class="row" role="group" aria-label="배전도">${Object.entries(RT).map(([k, n]) => `<button type="button" class="opt" data-rr="${k}" aria-pressed="${rs.roast === k}">${n}</button>`).join('')}</div>
     <div class="facts">
      <div class="fact"><span>원두</span><div class="dose"><button type="button" id="rdm" aria-label="원두 1g 줄이기">−</button><b>${rs.dose}g</b><button type="button" id="rdp" aria-label="원두 1g 늘리기">+</button></div></div>
      <div class="fact"><span>${r.outG ? '받을 양' : r.bypass ? '총 물' : '물'}</span><b>${r.outG ? sc(r.outG, f) : total}g</b></div>
      <div class="fact"><span>온도</span><b>${T}°C</b></div>
      <div class="fact"><span>${r.iceG ? '얼음' : '시간'}</span><b>${r.iceG ? sc(r.iceG, f) + 'g' : mmss(totalTime)}</b></div></div>
     ${grindTiles(c, c !== r.c ? '배전 반영' : '레시피 기준')}
     ${r.cNote ? `<div class="note">${esc(r.cNote)}</div>` : ''}
     ${r.why ? `<div class="why">${esc(r.why)}</div>` : ''}
     ${stepsHTML(r, steps, r.iceG ? sc(r.iceG, f) : 0)}
     ${r.note ? `<p class="tip">${esc(r.note)}</p>` : ''}${srcHTML(r)}
    </section>
    <div class="rbtns"><button type="button" class="go" id="rbm">따라 내리기</button><button type="button" class="useit" id="ruse">이 레시피를 내 원두에 맞추기</button></div>`;
    $('rbm').onclick = () => BrewMode.open({ title: r.n, sub: `${r.drip.map(k => DRIP[k]).join(', ')} · ${RT[rs.roast]}`, c, T, dose: rs.dose, total: total + (r.iceG ? sc(r.iceG, f) : 0), iceG: r.iceG ? sc(r.iceG, f) : 0, pre: r.pre, steps });
    $('rback').onclick = () => { rs.id = null; DELASK = false; draw(); };
    body().querySelectorAll('[data-rr]').forEach(b => b.onclick = () => { rs.roast = b.dataset.rr; rs.dose = null; drawDetail(); });
    $('rdm').onclick = () => { rs.dose = Math.max(5, rs.dose - 1); drawDetail(); };
    $('rdp').onclick = () => { rs.dose = Math.min(100, rs.dose + 1); drawDetail(); };
    $('ruse').onclick = () => useRecipe(rs.id);
    $('redit').onclick = () => { ED = { id: rs.id, data: toForm(rs.id) }; draw(); };
    $('rcopy').onclick = () => { const d = toForm(rs.id); d.n = (d.n + ' 복사본').slice(0, 30); ED = { id: null, data: d }; draw(); };
    const rv = $('rrevert'); if (rv) rv.onclick = () => { const m = Store.get('myRecipes', {}); delete m['ov_' + rs.id]; Store.set('myRecipes', m); applyRecipes(); drawDetail(); toast('원래 레시피로 되돌렸어요.'); };
    $('rdel').onclick = () => { DELASK = true; drawDetail(); };
    const ok = $('rdelok'); if (ok) ok.onclick = () => {
      if (isBuiltin) { const h = Store.get('hidden', []); h.push(rs.id); Store.set('hidden', [...new Set(h)]); toast('숨겼어요.'); }
      else { const m = Store.get('myRecipes', {}); delete m[rs.id]; Store.set('myRecipes', m); toast('지웠어요.'); }
      DELASK = false; rs.id = null; applyRecipes(); draw(); };
    const no = $('rdelno'); if (no) no.onclick = () => { DELASK = false; drawDetail(); };
  }
  function useRecipe(id) {
    const r = R[id]; const p = Store.get('prefs', {}); const drip = r.drip.includes(p.drip) ? p.drip : r.drip[0];
    Brew.setPrefs(drip, r.ice); App.tab('brew'); Brew.pick(id);
  }

  /* ---------- 편집 ---------- */
  const tIn = s => s == null ? '' : mmss(s);
  function parseTime(v) { v = String(v || '').trim(); if (v === '') return NaN; const m = v.match(/^(\d{1,2}):(\d{2})$/); if (m) return +m[1] * 60 + (+m[2]); return /^\d+$/.test(v) ? +v : NaN; }
  function blankForm() { return { n: '', by: '', drip: [rs.drip !== 'all' ? rs.drip : 'v60'], ice: false, dose: 20, water: 300, temp: 93, c: 24, bypass: 0, tempRoast: null, fixedTemp: false, why: '', pre: '', note: '', cNote: '', srcUrl: '', srcName: '', tags: [],
    steps: [{ t: 0, g: 40, a: '뜸', d: '', m: ['bloom', 'spiral'], fl: 'mid', h: 'mid', dur: '' }, { t: 40, g: 300, a: '본 추출', d: '', m: ['spiral'], fl: 'mid', h: 'mid', dur: '' }, { t: 180, g: null, a: '끝', d: '', m: ['wait'], fl: '', h: '', dur: '' }] }; }
  function toForm(id) { const r = R[id]; return { n: r.n, by: r.by, drip: r.drip.slice(), ice: r.ice, dose: r.dose, water: r.water, temp: r.temp, c: r.c, bypass: r.bypass || 0, tempRoast: r.tempRoast ? Object.assign({}, r.tempRoast) : null, doseRoast: r.doseRoast, cRoast: r.cRoast, refDose: r.refDose, iceG: r.iceG, outG: r.outG, noRoastGrind: r.noRoastGrind,
    fixedTemp: r.fixedTemp, why: r.why, pre: r.pre, note: r.note, cNote: r.cNote, srcUrl: r.src ? r.src[0] : '', srcName: r.src ? r.src[1] : '', tags: (r.tags || []).slice(), taste: tasteOf(r).slice(), ver: r.ver, mine: r.mine,
    steps: r.steps.map(s => Object.assign({}, s, { m: s.m.slice() })) }; }
  const v = id => { const el = $(id); return el ? el.value : ''; };
  function readForm() {
    const d = ED.data; d.n = v('e_n').trim(); d.by = v('e_by').trim(); d.ice = $('e_ice').checked;
    d.dose = v('e_dose'); d.water = v('e_water'); d.temp = v('e_temp'); d.c = v('e_c'); d.bypass = v('e_bypass');
    d.tempRoast = $('e_troast').checked ? { light: v('e_tl'), medium: v('e_tm'), dark: v('e_td') } : null;
    d.fixedTemp = $('e_fixed').checked; d.why = v('e_why').trim(); d.pre = v('e_pre').trim(); d.note = v('e_note').trim(); d.cNote = v('e_cnote').trim(); d.srcUrl = v('e_srcu').trim(); d.srcName = v('e_srcn').trim();
    d.steps.forEach((s, i) => { s.tRaw = v('s_t_' + i); s.gRaw = v('s_g_' + i); s.a = v('s_a_' + i).trim(); s.d = v('s_d_' + i).trim(); s.fl = v('s_fl_' + i); s.h = v('s_h_' + i); s.dur = v('s_dur_' + i).trim(); });
  }
  const optSel = (map, val, blank) => `<option value="">${blank}</option>` + Object.entries(map).map(([k, n]) => `<option value="${k}"${k === val ? ' selected' : ''}>${n}</option>`).join('');
  function drawEditor() {
    const d = ED.data, tv = s => s.tRaw != null ? s.tRaw : tIn(s.t), gv = s => s.gRaw != null ? s.gRaw : (s.g == null ? '' : Math.round(s.g)), tr = d.tempRoast;
    body().innerHTML = `
    <button type="button" class="back" id="eback">← 취소하고 돌아가기</button>
    <section class="ed"><h2>${ED.id ? '레시피 수정' : '새 레시피'}</h2>
     ${ED.from ? `<div class="tnote"><b>자막에서 읽은 값</b> ${esc(ED.from)}. 숫자·시간을 영상과 비교해서 고친 뒤 저장해 주세요.</div>` : ''}
     ${ED.id && R0[ED.id] ? '<p class="note">기본 레시피를 수정하면 내 버전으로 바뀌어요. 언제든 "원래대로"로 되돌릴 수 있어요.</p>' : ''}
     <div class="f"><label for="e_n">이름</label><input id="e_n" maxlength="30" value="${esc(d.n)}" placeholder="내 V60 레시피"></div>
     <div class="f"><label for="e_by">만든 사람·설명</label><input id="e_by" maxlength="60" value="${esc(d.by)}" placeholder="유튜브 ○○ 채널"></div>
     <div><div class="lbl">드리퍼</div><div class="mchips">${Object.entries(DRIP).map(([k, n]) => `<button type="button" data-edrip="${k}" aria-pressed="${d.drip.includes(k)}">${n}</button>`).join('')}</div></div>
     <label class="chk"><input type="checkbox" id="e_ice"${d.ice ? ' checked' : ''}> 아이스 전용</label>
     <div><div class="lbl">맛 방향 (최대 3개)</div><div class="mchips">${Object.entries(TASTE).filter(([k]) => k !== 'bal').map(([k, n]) => `<button type="button" data-etaste="${k}" aria-pressed="${(d.taste || []).includes(k)}">${n}</button>`).join('')}</div></div>
     <div class="three"><div class="f"><label for="e_dose">원두 g</label><input id="e_dose" type="number" inputmode="decimal" value="${esc(d.dose)}"></div>
      <div class="f"><label for="e_water">물 g</label><input id="e_water" type="number" inputmode="numeric" value="${esc(d.water)}"></div>
      <div class="f"><label for="e_c">코만단테</label><input id="e_c" type="number" inputmode="numeric" value="${esc(d.c)}"></div></div>
     <div class="two"><div class="f"><label for="e_temp">물 온도 °C</label><input id="e_temp" type="number" inputmode="numeric" value="${esc(d.temp)}"></div>
      <div class="f"><label for="e_bypass">추출 후 섞는 물 g</label><input id="e_bypass" type="number" inputmode="numeric" value="${esc(d.bypass || '')}" placeholder="없으면 비워요"></div></div>
     <label class="chk"><input type="checkbox" id="e_troast"${tr ? ' checked' : ''}> 배전도마다 온도 다르게</label>
     <div class="three" id="e_trow"${tr ? '' : ' hidden'}>${[['e_tl', '약배전', 'light'], ['e_tm', '중배전', 'medium'], ['e_td', '강배전', 'dark']].map(([i, n, k]) => `<div class="f"><label for="${i}">${n}</label><input id="${i}" type="number" value="${esc(tr ? tr[k] : d.temp)}"></div>`).join('')}</div>
     <label class="chk"><input type="checkbox" id="e_fixed"${d.fixedTemp ? ' checked' : ''}> 온도 고정 (배전도·디카페인에 따라 자동으로 낮추지 않기)</label>
     <div class="f"><label for="e_why">이 레시피의 원리</label><textarea id="e_why" maxlength="400">${esc(d.why)}</textarea></div>
     <div class="f"><label for="e_pre">시작 전 준비</label><textarea id="e_pre" maxlength="240" placeholder="필터 린싱, 얼음 준비 등">${esc(d.pre)}</textarea></div>
     <div class="hrow"><h2>단계</h2><span class="cnt">시간은 0:45처럼, 물은 누적 g</span></div>
     ${d.steps.map((s, i) => `<div class="srow">
      <div class="sh"><span>${i + 1}단계</span><span class="btns"><button type="button" data-sup="${i}" aria-label="위로">↑</button><button type="button" data-sdown="${i}" aria-label="아래로">↓</button><button type="button" data-sdel="${i}" aria-label="단계 지우기">✕</button></span></div>
      <div class="two"><div class="f"><label for="s_t_${i}">시작 시간</label><input id="s_t_${i}" inputmode="numeric" value="${esc(tv(s))}" placeholder="0:45 (비우면 추출 후)"></div>
       <div class="f"><label for="s_g_${i}">${s.plus ? '섞는 물 g' : '누적 물 g'}</label><input id="s_g_${i}" type="number" inputmode="numeric" value="${esc(gv(s))}" placeholder="안 부으면 비워요"></div></div>
      <div class="f"><label for="s_a_${i}">제목</label><input id="s_a_${i}" maxlength="40" value="${esc(s.a)}"></div>
      <div class="f"><label for="s_d_${i}">설명</label><textarea id="s_d_${i}" maxlength="260">${esc(s.d)}</textarea></div>
      <div><div class="lbl">붓는 방식</div><div class="mchips">${Object.entries(GL).map(([k, g]) => `<button type="button" data-sm="${i}:${k}" aria-pressed="${s.m.includes(k)}">${g[0]}</button>`).join('')}</div></div>
      <div class="three"><div class="f"><label for="s_fl_${i}">물줄기</label><select id="s_fl_${i}">${optSel(FL, s.fl, '없음')}</select></div>
       <div class="f"><label for="s_h_${i}">높이</label><select id="s_h_${i}">${optSel(HT, s.h, '없음')}</select></div>
       <div class="f"><label for="s_dur_${i}">붓는 시간</label><input id="s_dur_${i}" maxlength="20" value="${esc(s.dur)}" placeholder="10초"></div></div></div>`).join('')}
     <div class="tools"><button type="button" class="tbtn" id="e_addstep">단계 추가</button></div>
     <div class="f"><label for="e_note">팁·변형</label><textarea id="e_note" maxlength="400">${esc(d.note)}</textarea></div>
     <div class="f"><label for="e_cnote">분쇄도 메모</label><textarea id="e_cnote" maxlength="200">${esc(d.cNote)}</textarea></div>
     <div class="two"><div class="f"><label for="e_srcn">출처 이름</label><input id="e_srcn" maxlength="40" value="${esc(d.srcName)}"></div>
      <div class="f"><label for="e_srcu">출처 링크</label><input id="e_srcu" type="url" inputmode="url" value="${esc(d.srcUrl)}" placeholder="https://"></div></div>
     <div class="err" id="e_err" role="alert"></div>
     <button type="button" class="go" id="e_save">저장</button></section>`;
    const re = fn => () => { readForm(); fn(); drawEditor(); };
    $('eback').onclick = () => { ED = null; draw(); };
    body().querySelectorAll('[data-etaste]').forEach(b => b.onclick = re(() => { const k = b.dataset.etaste, a = ED.data.taste = ED.data.taste || [], i = a.indexOf(k); if (i >= 0) a.splice(i, 1); else if (a.length < 3) a.push(k); }));
    body().querySelectorAll('[data-edrip]').forEach(b => b.onclick = re(() => { const k = b.dataset.edrip, a = ED.data.drip, i = a.indexOf(k); if (i >= 0) a.splice(i, 1); else a.push(k); }));
    $('e_troast').onchange = () => { $('e_trow').hidden = !$('e_troast').checked; };
    body().querySelectorAll('[data-sm]').forEach(b => b.onclick = re(() => { const [i, k] = b.dataset.sm.split(':'), m = ED.data.steps[+i].m, j = m.indexOf(k); if (j >= 0) m.splice(j, 1); else m.push(k); }));
    body().querySelectorAll('[data-sup]').forEach(b => b.onclick = re(() => { const i = +b.dataset.sup, a = ED.data.steps; if (i > 0) [a[i - 1], a[i]] = [a[i], a[i - 1]]; }));
    body().querySelectorAll('[data-sdown]').forEach(b => b.onclick = re(() => { const i = +b.dataset.sdown, a = ED.data.steps; if (i < a.length - 1) [a[i + 1], a[i]] = [a[i], a[i + 1]]; }));
    body().querySelectorAll('[data-sdel]').forEach(b => b.onclick = re(() => { const a = ED.data.steps; if (a.length > 1) a.splice(+b.dataset.sdel, 1); }));
    $('e_addstep').onclick = re(() => { ED.data.steps.push({ t: null, tRaw: '', g: null, gRaw: '', a: '', d: '', m: [], fl: 'mid', h: 'mid', dur: '' }); });
    body().querySelectorAll('input,textarea,select').forEach(el => el.addEventListener('input', () => { $('e_err').textContent = ''; }));
    $('e_save').onclick = save;
  }
  const numIn = (x, a, b) => { const n = +x; return String(x).trim() !== '' && Number.isFinite(n) && n >= a && n <= b ? n : null; };
  function save() {
    readForm(); const d = ED.data, err = m => { $('e_err').textContent = m; $('e_err').scrollIntoView({ block: 'center' }); };
    if (!d.n) return err('이름을 적어 주세요.');
    if (!d.drip.length) return err('드리퍼를 하나 이상 골라 주세요.');
    const dose = numIn(d.dose, 5, 100), water = numIn(d.water, 30, 1200), temp = numIn(d.temp, 60, 100), c = numIn(d.c, 5, 40);
    if (dose == null) return err('원두는 5~100g 사이로 넣어 주세요.');
    if (water == null) return err('물은 30~1200g 사이로 넣어 주세요.');
    if (temp == null) return err('물 온도는 60~100°C 사이로 넣어 주세요.');
    if (c == null) return err('코만단테 클릭은 5~40 사이로 넣어 주세요.');
    const bypass = String(d.bypass).trim() === '' ? 0 : numIn(d.bypass, 0, 600); if (bypass == null) return err('섞는 물은 0~600g 사이로 넣거나 비워 주세요.');
    let tempRoast = null; if (d.tempRoast) { tempRoast = {}; for (const [k, n] of [['light', '약배전'], ['medium', '중배전'], ['dark', '강배전']]) { const x = numIn(d.tempRoast[k], 60, 100); if (x == null) return err(n + ' 온도를 60~100°C 사이로 넣어 주세요.'); tempRoast[k] = x; } }
    if (d.srcUrl && !okUrl(d.srcUrl)) return err('출처 링크는 https://로 시작하는 주소로 넣어 주세요.');
    const steps = []; let lastT = -1, lastG = 0;
    for (let i = 0; i < d.steps.length; i++) {
      const s = d.steps[i], no = (i + 1) + '단계';
      if (!s.a) return err(no + ' 제목을 적어 주세요.');
      const t = String(s.tRaw).trim() === '' ? null : parseTime(s.tRaw);
      if (t !== null && !Number.isFinite(t)) return err(no + ' 시간은 0:45나 45처럼 적어 주세요.');
      if (t !== null && t > 900) return err(no + ' 시간은 15분 안으로 넣어 주세요.');
      if (t !== null && t < lastT) return err(no + ' 시간이 앞 단계보다 빨라요.');
      const g = String(s.gRaw).trim() === '' ? null : numIn(s.gRaw, 0, 1200);
      if (String(s.gRaw).trim() !== '' && g == null) return err(no + ' 물 양은 숫자로 넣어 주세요.');
      if (t === null && !s.plus && g != null) return err(no + '는 시간이 없어요. 물을 붓는 단계엔 시간을 넣어 주세요.');
      if (!s.plus && g != null) { if (g < lastG) return err(no + ' 누적 물이 앞 단계보다 적어요.'); if (g > water) return err(no + ` 누적 물(${g}g)이 전체 물(${water}g)보다 많아요.`); lastG = g; }
      if (t !== null) lastT = t;
      steps.push({ t, g, a: s.a, d: s.d, m: s.m.filter(k => GL[k]), fl: FL[s.fl] ? s.fl : '', h: HT[s.h] ? s.h : '', dur: s.dur, plus: !!s.plus });
    }
    const doc = { n: d.n, by: d.by, drip: d.drip, ice: d.ice, dose, water, temp, c, bypass, tempRoast, doseRoast: d.doseRoast, cRoast: d.cRoast, refDose: d.refDose, iceG: d.iceG, outG: d.outG, noRoastGrind: d.noRoastGrind, fixedTemp: d.fixedTemp,
      why: d.why, pre: d.pre, note: d.note, cNote: d.cNote, src: d.srcUrl ? [d.srcUrl, d.srcName] : null, tags: d.tags, taste: d.taste || [], ver: false, steps, added: today() };
    const m = Store.get('myRecipes', {}); let key, openId;
    if (!ED.id) { doc.mine = true; key = 'u_' + Date.now().toString(36); openId = key; }
    else if (R0[ED.id]) { doc.edited = true; doc.base = ED.id; key = 'ov_' + ED.id; openId = ED.id; }
    else { doc.mine = !!d.mine; key = ED.id; openId = ED.id; }
    m[key] = doc; if (!Store.set('myRecipes', m)) return;
    applyRecipes(); ED = null; rs.id = openId; rs.dose = null; draw(); toast('저장했어요.');
  }
  return { draw, open, useRecipe, importText };
})();
