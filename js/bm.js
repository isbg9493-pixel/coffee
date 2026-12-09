/* bm.js — 따라 내리기 화면 (타이머 + 붓기 단계)
   오늘 탭 "레시피 따라 내리기", 레시피 상세 "따라 내리기"에서 열어요.
   BrewMode.open({ title, sub, c, T, dose, total, iceG, pre, steps, onFb })
   steps: [{ t: 초|null, g: 누적 g|null, plus: g가 더하는 양이면 true, a: 할 일, d: 설명 }] */
'use strict';
const BrewMode = (() => {
  const R0C = 2 * Math.PI * 84;          // 타이머 원 둘레 (반지름 84)
  let S = null, tick = null, lock = null, actx = null;

  const el = () => $('bm');
  const timed = () => S.steps.filter(s => s.t != null);
  const endT = () => Math.max(0, ...timed().map(s => s.t));
  const now = () => S.run ? S.acc + (Date.now() - S.t0) / 1000 : S.acc;
  function idxAt(sec) { let k = -1; S.steps.forEach((s, i) => { if (s.t != null && s.t <= sec) k = i; }); return k; }
  function say(s) {
    if (!s) return '';
    if (s.g == null) return s.a || '기다려요';
    return s.plus ? `${esc(s.a || '물')} <b>+${Math.round(s.g)}g</b>` : `<b>${Math.round(s.g)}g까지</b> 부어 줘`;
  }
  function beep() {
    try { navigator.vibrate && navigator.vibrate(180); } catch (e) { }
    if (!actx) return;
    try { const o = actx.createOscillator(), g = actx.createGain(); o.frequency.value = 880; g.gain.value = .08; o.connect(g); g.connect(actx.destination); o.start(); o.stop(actx.currentTime + .15); } catch (e) { }
  }
  async function wake(on) {
    try { if (on && 'wakeLock' in navigator && !lock) { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); } if (!on && lock) { await lock.release(); lock = null; } } catch (e) { lock = null; }
  }

  function frame() {
    const sec = now(), end = endT(), i = idxAt(sec), done = S.finished || (S.started && end > 0 && sec >= end + 2);
    if (i !== S.cur) { if (S.started && S.cur !== -2) beep(); S.cur = i; drawSteps(); }
    $('bmtime').textContent = mmss(Math.floor(sec));
    const p = end ? Math.min(1, sec / end) : 0;
    $('bmring').style.strokeDashoffset = String(R0C * (1 - p));
    const cur = S.steps[i], nxt = S.steps.slice(i + 1).find(s => s.t != null);
    let now1, sub;
    if (!S.started) { now1 = '준비됐으면 <b>시작</b>을 눌러 줘'; sub = S.steps[0] ? `첫 단계: ${esc(S.steps[0].a || '')}` : ''; }
    else if (done) { now1 = '<b>다 내렸어!</b> 맛은 어땠어?'; sub = ''; }
    else { now1 = say(cur) || '기다려요'; sub = nxt ? `다음 ${esc(nxt.a || '')} · ${Math.max(0, Math.ceil(nxt.t - sec))}초 뒤` : (S.steps.some(s => s.t == null) ? '물이 다 빠지면 끝' : ''); }
    $('bmnow').innerHTML = now1; $('bmnext').textContent = sub;
    $('bmend').hidden = !done; $('bmctl').hidden = !!done;
    $('bmplay').textContent = !S.started ? '시작' : S.run ? '일시정지' : '계속';
    $('bmskip').disabled = !S.started || !nxt;
    if (done && S.run) { S.acc = sec; S.run = false; S.finished = true; stopTick(); wake(false); beep(); drawSteps(); }
  }
  function drawSteps() {
    const list = [];
    if (S.pre) list.push(`<li class="bs pre"><span class="t">준비</span><span class="a">${esc(S.pre)}</span><span class="gw"></span></li>`);
    if (S.iceG) list.push(`<li class="bs pre"><span class="t">준비</span><span class="a">서버에 얼음 담기</span><span class="gw">${S.iceG}g</span></li>`);
    let prev = 0;
    S.steps.forEach((s, i) => {
      let g = '';
      if (s.g != null) { if (s.plus) g = `+${Math.round(s.g)}g`; else { g = `${Math.round(s.g)}g`; prev = Math.round(s.g); } }
      const cls = !S.started ? '' : S.finished ? ' done' : i < S.cur ? ' done' : i === S.cur ? ' now' : '';
      list.push(`<li class="bs${cls}"${i === S.cur ? ' aria-current="step"' : ''}><span class="t">${s.t == null ? '끝나면' : mmss(s.t)}</span><span class="a">${esc(s.a || '')}${s.d && i === S.cur ? `<small>${esc(s.d)}</small>` : ''}</span><span class="gw">${g}</span></li>`);
    });
    $('bmsteps').innerHTML = list.join('');
    const n = $('bmsteps').querySelector('.now'); if (n) try { n.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) { }
  }
  const stopTick = () => { if (tick) { clearInterval(tick); tick = null; } };
  function play() {
    if (!actx) try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { actx = null; }
    if (!S.started) { S.started = true; S.acc = 0; S.cur = -2; }
    if (S.run) { S.acc = now(); S.run = false; stopTick(); wake(false); }
    else { S.t0 = Date.now(); S.run = true; tick = setInterval(frame, 250); wake(true); }
    frame();
  }
  function skip() {
    const sec = now(), nxt = S.steps.find(s => s.t != null && s.t > sec + .01); if (!nxt) return;
    S.acc = nxt.t; S.t0 = Date.now(); frame();
  }
  function reset() { stopTick(); wake(false); Object.assign(S, { started: false, run: false, acc: 0, cur: -2, finished: false }); drawSteps(); frame(); }
  function close() {
    stopTick(); wake(false); el().hidden = true; document.body.classList.remove('noscroll');
    if (S && S.back) try { S.back.focus(); } catch (e) { }
    S = null;
  }
  function open(o) {
    S = Object.assign({ started: false, run: false, acc: 0, cur: -2, finished: false, back: document.activeElement }, o);
    S.steps = (o.steps || []).filter(s => s && (s.a || s.g != null));
    const k = Math.min(120, Math.max(0, kOf(o.c)));
    el().innerHTML = `
    <div class="bmin">
     <div class="bmtop"><button type="button" class="bmx" id="bmclose" aria-label="닫기"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>
      <div class="bmh"><small>${esc(o.sub || '')}</small><h2 id="bmt">${esc(o.title || '따라 내리기')}</h2></div><span class="bmx sp"></span></div>
     <div class="bmfacts"><div><span>코만단테</span><b>${o.c}</b></div><div><span>K-Ultra</span><b>${kFmt(k)}</b></div><div><span>원두</span><b>${o.dose}g</b></div><div><span>물</span><b>${o.T}°</b></div></div>
     <div class="bmclock"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="84" class="tr"/><circle cx="100" cy="100" r="84" class="pr" id="bmring" style="stroke-dasharray:${R0C};stroke-dashoffset:${R0C}"/></svg>
      <div class="bmc"><b id="bmtime">0:00</b><small>/ ${mmss(endT())}${o.total ? ` · ${o.total}g` : ''}</small></div></div>
     <p class="bmnow" id="bmnow" aria-live="polite"></p><p class="bmnext" id="bmnext"></p>
     <ol class="bmsteps" id="bmsteps"></ol>
     <div class="bmctl" id="bmctl"><button type="button" class="tbtn" id="bmreset">처음부터</button><button type="button" class="tbtn" id="bmskip">다음 단계</button><button type="button" class="go" id="bmplay">시작</button></div>
     <div class="bmend" id="bmend" hidden>${o.onFb ? `<div class="fb">${[['sour', '셨어요', '다음엔 1클릭 곱게'], ['good', '좋았어요', '그대로'], ['bitter', '썼어요', '다음엔 1클릭 굵게']].map(([k2, n, s]) => `<button type="button" data-bfb="${k2}">${n}<small>${s}</small></button>`).join('')}</div>` : ''}
      <div class="tools"><button type="button" class="tbtn" id="bmagain">한 번 더</button><button type="button" class="go" id="bmdone">닫기</button></div></div>
    </div>`;
    el().hidden = false; document.body.classList.add('noscroll');
    $('bmclose').onclick = close; $('bmdone').onclick = close; $('bmplay').onclick = play; $('bmskip').onclick = skip; $('bmreset').onclick = reset; $('bmagain').onclick = reset;
    el().querySelectorAll('[data-bfb]').forEach(b => b.onclick = () => { if (S && S.onFb) S.onFb(b.dataset.bfb); toast('기록했어요. 다음에 반영할게요.'); close(); });
    drawSteps(); frame(); $('bmplay').focus();
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && S) close(); });
  document.addEventListener('visibilitychange', () => { if (S && S.run && document.visibilityState === 'visible') { wake(true); frame(); } });
  return { open, close };
})();
