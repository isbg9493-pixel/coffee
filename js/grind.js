/* grind.js — 그라인더 환산과 분쇄도 탭
 계산은 모두 코만단테 C40 클릭을 거쳐서 해요.
 meas : 영상 실측 비교 「1zpresso K-Ultra Conversion Chart」 https://youtu.be/eUQYw5opdc8
        입자 분석기 실측: 코만단테 23클릭 ≈ 980μm ↔ K-Ultra 6.8 ≈ 960μm, 코만단테 40클릭 ≈ 1,100μm ↔ K-Ultra 12.0(120클릭, 최대) ≈ 1,100μm
 axis : 날 이동량 (코만단테 30μm/클릭, K-Ultra 20μm/클릭)
 range: 추출 방식별 권장 범위를 맞댐 (K클릭 ≈ 2.32×C + 23.9)
 EK43 : 「홈카페 졸업 가이드북」 대응값(EK 8.5 ↔ C 19.5, EK 14 ↔ C 28.5)을 직선으로 이음
 E80  : 홀츠클로츠 E80 (80단계, 1단계 ≈ 22μm). 에스프레소 4~15단계 ↔ C 8~14, 핸드드립 25~40단계 ↔ C 20~30
        두 범위의 가운데(E 9.5 ↔ C 11, E 32.5 ↔ C 25)를 직선으로 이음 → C 24 ≈ E 31 (판매처 "30단계 전후 ≈ 1,100μm"과 맞음)
        날 이동량 방식에서는 30μm ÷ 22μm로 환산 */
'use strict';
let GMODE = Store.get('grindMode', 'meas'); if (!['meas', 'axis', 'range'].includes(GMODE)) GMODE = 'meas';
const MK = (120 - 68) / (40 - 23), MB = 68 - MK * 23;
function umOf(c) { if (GMODE !== 'meas') return c * 30; if (c <= 23) return c * 970 / 23; return 970 + (c - 23) * 130 / 17; }
function cOfUm(u) { if (GMODE !== 'meas') return u / 30; if (u <= 970) return u * 23 / 970; return 23 + (u - 970) * 17 / 130; }
const kOfF = c => GMODE === 'meas' ? MK * c + MB : GMODE === 'axis' ? c * 30 / 20 : 2.32 * c + 23.9;
const cOfK = k => GMODE === 'meas' ? (k - MB) / MK : GMODE === 'axis' ? k * 20 / 30 : (k - 23.9) / 2.32;
const kOf = c => Math.round(kOfF(c));
const kFmt = k => `${Math.floor(k / 10)}.${k % 10}`;
const ekOfF = c => 8.5 + (c - 19.5) * 5.5 / 9, cOfEk = e => 19.5 + (e - 8.5) * 9 / 5.5;
const e80OfF = c => GMODE === 'axis' ? c * 30 / 22 : 9.5 + (c - 11) * 23 / 14;
const cOfE80 = e => GMODE === 'axis' ? e * 22 / 30 : 11 + (e - 9.5) * 14 / 23;
function kParse(v) { v = String(v).trim(); const m = v.match(/^(\d{1,2})(?:\.(\d))?$/); if (!m) return NaN; return +m[1] * 10 + (m[2] ? +m[2] : 0); }
const num = v => String(v).trim() === '' ? NaN : +v;
const GR = {
  comandante: { n: '코만단테 C40', u: '클릭', d: 1, lo: 0, hi: 50, info: () => '1클릭 30μm, 최대 50클릭', toC: v => v, fromC: c => c, fmt: v => String(Math.round(v)), parse: num, hint: () => '영점(완전히 닫은 상태)에서 연 클릭 수' },
  kultra: { n: '1Zpresso K-Ultra', u: '숫자.클릭', d: 1, lo: 0, hi: 120, info: () => (GMODE === 'meas' ? '입자 실측 기준 (코만단테 23 ≈ 6.8, 40 ≈ 12.0)' : GMODE === 'axis' ? '1클릭 20μm' : '추출 방식별 권장 범위로 환산') + ', 최대 120클릭(12.0)', toC: cOfK, fromC: kOfF, fmt: v => kFmt(Math.round(v)), parse: kParse, hint: v => { const k = Math.round(v); return `숫자 ${Math.floor(k / 10)}에서 ${k % 10}클릭 더 (영점부터 ${k}클릭)`; } },
  ek43: { n: '말코닉 EK43', u: '다이얼', d: .5, lo: 0, hi: 16, info: () => '가이드북 대응값 기준, 다이얼 0~16', toC: cOfEk, fromC: ekOfF, fmt: v => (Math.round(v * 2) / 2).toFixed(1), parse: num, hint: () => '다이얼 눈금 (0.5 단위로 반올림)' },
  e80: { n: '홀츠클로츠 E80', u: '단계', d: 1, lo: 1, hi: 80, info: () => (GMODE === 'axis' ? '1단계 22μm로 환산' : '권장 범위 맞춤 (드립 25~40, 에스프레소 4~15)') + ', 최대 80단계', toC: cOfE80, fromC: e80OfF, fmt: v => String(Math.round(v)), parse: num, hint: () => '다이얼 단계 (분쇄하면서 돌리기)' },
  micron: { n: '입자 크기 (μm)', u: 'μm', d: 30, info: () => GMODE === 'meas' ? '영상 실측값 사이를 이은 추정' : '코만단테 클릭 × 30μm', toC: cOfUm, fromC: umOf, fmt: v => String(Math.round(v / 10) * 10), parse: num, hint: () => '가루 크기 중간값 기준 대략값' } };
function grFmt(id, c) { const g = GR[id], v = g.fromC(c); if (g.lo != null && v < g.lo) return g.lo + ' 미만'; if (g.hi != null && v > g.hi) return g.hi + ' 초과'; return g.fmt(v); }
function grindTiles(c, sub) {
  const k = Math.min(120, Math.max(0, kOf(c))), kOver = kOf(c) > 120;
  return `<div class="grind">
   <div class="g"><span class="k">코만단테</span><span class="v">${c}<small>클릭</small></span><span class="s">${sub || '영점에서 연 클릭'}</span></div>
   <div class="g"><span class="k">K-Ultra</span><span class="v">${kFmt(k)}${kOver ? '<small>최대</small>' : ''}</span><span class="s">${kOver ? '최대로 열어도 조금 고와요' : `숫자 ${Math.floor(k / 10)}에서 ${k % 10}클릭`}${GMODE === 'meas' ? ' · 실측' : ''}</span></div>
   <div class="g"><span class="k">E80</span><span class="v">${grFmt('e80', c)}<small>단계</small></span><span class="s">홀츠클로츠 전동</span></div>
   <div class="g"><span class="k">EK43</span><span class="v">${grFmt('ek43', c)}</span><span class="s">≈ ${Math.round(umOf(c) / 10) * 10}μm</span></div></div>`;
}

/* ---------- 분쇄도 탭 ---------- */
const BANDS = [['터키식', 100, 200], ['에스프레소', 200, 400], ['모카포트', 400, 500], ['에어로프레스', 400, 700], ['V60', 500, 800], ['칼리타·케멕스', 600, 900], ['프렌치프레스', 800, 1200], ['콜드브루', 1000, 1400]];
let gs = Store.get('grind', null);
if (!gs || !GR[gs.from] || !GR[gs.to] || !(gs.c >= .5 && gs.c <= 50)) gs = { from: 'comandante', to: 'kultra', c: 22 };
const gOpts = sel => Object.entries(GR).map(([k, g]) => `<option value="${k}"${k === sel ? ' selected' : ''}>${g.n}</option>`).join('');
function drawGrind(skipIn) {
  const F = GR[gs.from], T = GR[gs.to], c = gs.c;
  $('g_from').value = gs.from; $('g_to').value = gs.to;
  $('g_mode').querySelectorAll('[data-gm]').forEach(b => b.setAttribute('aria-pressed', String(GMODE === b.dataset.gm)));
  $('g_modeh').textContent = GMODE === 'meas' ? '같은 원두를 두 그라인더로 갈아 입자 크기를 실제로 잰 비교 영상 기준이에요. 실제 굵기에 가장 가까워요.' : GMODE === 'axis' ? '클릭당 날 이동 거리(μm)로 바꿔요. 버 모양이 달라 실제 굵기는 다를 수 있어요.' : '제조사·자료의 추출 방식별 권장 범위를 맞대서 바꿔요.';
  $('g_fromi').textContent = F.info(); $('g_toi').textContent = T.info();
  $('g_inl').textContent = F.n + ' 설정'; $('g_inu').textContent = F.u;
  if (!skipIn) $('g_in').value = F.fmt(F.fromC(c));
  $('g_inh').textContent = F.hint(F.fromC(c)) + ` · ≈ ${Math.round(umOf(c) / 10) * 10}μm`;
  $('g_ton').textContent = T.n;
  $('g_out').textContent = grFmt(gs.to, c) + (gs.to === 'micron' ? 'μm' : gs.to === 'comandante' ? ' 클릭' : '');
  $('g_outh').textContent = T.hint(T.fromC(c));
  $('g_all').innerHTML = Object.entries(GR).map(([k, g]) => `<li><button type="button" data-gto="${k}" aria-current="${k === gs.to}"><span class="gn">${g.n}</span><b>${grFmt(k, c)}<small>${g.u}</small></b></button></li>`).join('');
  $('g_all').querySelectorAll('[data-gto]').forEach(b => b.onclick = () => { const k = b.dataset.gto; if (k === gs.from) gs.from = gs.to; gs.to = k; drawGrind(); });
  const um = umOf(c), lo = 100, hi = 1400, pct = v => Math.max(0, Math.min(100, (v - lo) / (hi - lo) * 100));
  $('g_bands').innerHTML = BANDS.map(([n, a, b]) => `<div class="band${um >= a && um <= b ? ' on' : ''}"><span>${n}</span><div class="btrack"><div class="bseg" style="left:${pct(a)}%;width:${pct(b) - pct(a)}%"></div><div class="bmark" style="left:calc(${pct(um)}% - 1px)"></div></div></div>`).join('') +
    `<div class="axis"><span></span><div><span>100μm</span><span>700</span><span>1400</span></div></div>`;
  Store.set('grind', gs);
}
function initGrind() {
  $('g_from').innerHTML = gOpts(gs.from); $('g_to').innerHTML = gOpts(gs.to);
  $('g_mode').innerHTML = [['meas', '영상 실측 비교'], ['axis', '날 이동량'], ['range', '추출 범위 맞춤']].map(([k, n]) => `<button type="button" class="opt" data-gm="${k}" aria-pressed="${GMODE === k}">${n}</button>`).join('');
  $('g_mode').querySelectorAll('[data-gm]').forEach(b => b.onclick = () => { GMODE = b.dataset.gm; Store.set('grindMode', GMODE); drawGrind(); if (window.Brew) Brew.refresh(); });
  const setGC = (c, skipIn) => { $('g_err').textContent = ''; if (!Number.isFinite(c)) return; if (c < .5 || c > 50) { $('g_err').textContent = '코만단테 1~50클릭 범위 안에서 계산해요.'; return; } gs.c = c; drawGrind(skipIn); };
  $('g_in').addEventListener('input', () => { const F = GR[gs.from], raw = $('g_in').value; if (raw.trim() === '') return; const v = F.parse(raw); if (!Number.isFinite(v)) { $('g_err').textContent = gs.from === 'kultra' ? 'K-Ultra는 7.5처럼 "숫자.클릭"으로 적어 주세요.' : '숫자로 적어 주세요.'; return; } setGC(F.toC(v), true); });
  $('g_in').addEventListener('blur', () => drawGrind());
  $('g_from').onchange = () => { const v = $('g_from').value; if (v === gs.to) gs.to = gs.from; gs.from = v; drawGrind(); };
  $('g_to').onchange = () => { const v = $('g_to').value; if (v === gs.from) gs.from = gs.to; gs.to = v; drawGrind(); };
  $('g_swap').onclick = () => { [gs.from, gs.to] = [gs.to, gs.from]; drawGrind(); };
  const step = dir => { const F = GR[gs.from]; let v = F.fromC(gs.c); v = gs.from === 'kultra' ? Math.round(v) + dir : gs.from === 'micron' ? Math.round(v / 10) * 10 + dir * 30 : Math.round(v / F.d) * F.d + dir * F.d; setGC(F.toC(v)); };
  $('g_minus').onclick = () => step(-1); $('g_plus').onclick = () => step(1);
}
