/* rx.js — 유튜브 영상 자막 → 레시피 자동 채우기
   1) 북마클릿 "☕ 커피앱으로 보내기": 유튜브 영상 페이지에서 누르면 자막을 받아 이 앱(#rx)을 열고 postMessage로 넘겨요.
      (GitHub Pages에서는 유튜브 자막을 직접 못 받아요 — 브라우저가 다른 사이트 요청을 막아서. 그래서 유튜브 쪽에서 받아 보내요)
   2) 붙여넣기: 기존 "스크립트 추출" 북마클릿 결과(■ 1. 제목 / https://youtu.be/… / 본문)나 그냥 자막 글을 붙여넣어도 돼요.
   3) parse(): 자막 속 숫자(그램·도·초·클릭·비율)와 단어(드리퍼·아이스·붓는 방식)를 읽어 레시피 편집 폼을 채워요. 규칙 기반이라 꼭 확인해야 해요. */
'use strict';
const RX = (() => {
  const APP = 'https://isbg9493-pixel.github.io/coffee/';
  const YT_ORIGINS = ['https://www.youtube.com', 'https://m.youtube.com', 'https://youtube.com', 'https://music.youtube.com'];

  /* ---------- 북마클릿 (유튜브에서 실행) ---------- */
  const BM_SRC = `(async()=>{const APP='${APP}',O='https://isbg9493-pixel.github.io';const q=new URLSearchParams(location.search);const id=q.get('v')||(location.pathname.match(/\\/(?:shorts|live|embed)\\/([\\w-]{11})/)||[])[1];if(!/youtube\\.com$/.test(location.hostname)||!id){alert('유튜브 영상 페이지에서 눌러 주세요');return}const w=window.open(APP+'#rx','_blank');const pr=window.ytInitialPlayerResponse;let title=document.title.replace(/ - YouTube$/,''),author='';if(pr&&pr.videoDetails&&pr.videoDetails.videoId===id){title=pr.videoDetails.title||title;author=pr.videoDetails.author||''}const dec=s=>{const t=document.createElement('textarea');t.innerHTML=s.replace(/<[^>]+>/g,'');return t.value.replace(/\\s+/g,' ').trim()};const tracks=r=>r&&r.captions&&r.captions.playerCaptionsTracklistRenderer&&r.captions.playerCaptionsTracklistRenderer.captionTracks||[];const pick=t=>{const f=(l,a)=>t.find(x=>(x.languageCode||'').split('-')[0]===l&&(x.kind==='asr')===a);return f('ko',false)||f('ko',true)||f('en',false)||f('en',true)||t[0]};const segs=async tr=>{if(!tr||!tr.baseUrl)return[];const u=new URL(tr.baseUrl,location.origin);u.searchParams.delete('fmt');const x=await(await fetch(location.origin+u.pathname+u.search,{credentials:'omit'})).text();const out=[];let m;const re=/<text\\b([^>]*)>([\\s\\S]*?)<\\/text>/g;while(m=re.exec(x)){const s=dec(m[2]);s&&out.push(s)}if(!out.length){const re2=/<p\\b([^>]*)>([\\s\\S]*?)<\\/p>/g;while(m=re2.exec(x)){const s=dec(m[2]);s&&out.push(s)}}return out};let S=[];try{const k=(window.ytcfg&&ytcfg.get&&ytcfg.get('INNERTUBE_API_KEY'))||'';const r=await(await fetch(location.origin+'/youtubei/v1/player?prettyPrint=false'+(k?'&key='+k:''),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({context:{client:{clientName:'ANDROID',clientVersion:'20.10.38',hl:'ko'}},videoId:id}),credentials:'omit'})).json();S=await segs(pick(tracks(r)))}catch(e){}if(!S.length){try{S=await segs(pick(tracks(pr&&pr.videoDetails&&pr.videoDetails.videoId===id?pr:null)))}catch(e){}}if(!S.length){alert('자막을 못 받았어요. 자막(자동 자막 포함)이 있는 영상인지 확인해 주세요');try{w&&w.close()}catch(e){}return}const text=S.join(' ');const data={ct:'rx',url:'https://youtu.be/'+id,title:title,author:author,text:text};try{await navigator.clipboard.writeText('■ '+title+'\\nhttps://youtu.be/'+id+'\\n\\n'+text)}catch(e){}let sent=false;window.addEventListener('message',e=>{if(e.origin===O&&e.data==='ct-rx-ready'&&!sent){sent=true;e.source.postMessage(data,O)}});setTimeout(()=>{if(!sent)alert('커피앱 창이 안 열렸으면 팝업을 허용해 주세요. 자막은 클립보드에 복사해 뒀어요 → 앱 레시피 탭 "영상으로 추가"에 붙여넣기')},9000)})();`;
  const bookmarklet = () => 'javascript:' + encodeURIComponent(BM_SRC);

  /* ---------- 앱 쪽: #rx로 열렸으면 유튜브 창에서 자막을 받아요 ---------- */
  function listen(onData) {
    if (location.hash !== '#rx') return;
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { }
    if (!window.opener) { toast('유튜브 창과 연결이 끊겼어요. 클립보드에 복사된 자막을 "영상으로 추가"에 붙여넣어 주세요.'); onData(null); return; }
    let got = false, n = 0;
    const onMsg = e => {
      if (got || !YT_ORIGINS.includes(e.origin) || !e.data || e.data.ct !== 'rx' || typeof e.data.text !== 'string') return;
      got = true; window.removeEventListener('message', onMsg);
      onData({ url: String(e.data.url || '').slice(0, 200), title: String(e.data.title || '').slice(0, 200), author: String(e.data.author || '').slice(0, 80), text: e.data.text.slice(0, 200000) });
    };
    window.addEventListener('message', onMsg);
    const ping = () => { if (got || ++n > 50) return; try { window.opener.postMessage('ct-rx-ready', '*'); } catch (e) { } setTimeout(ping, 400); };
    ping();
  }

  /* ---------- 붙여넣은 글 정리: 기존 스크립트 추출 북마클릿 형식도 읽어요 ---------- */
  function unwrap(raw) {
    let text = String(raw || '').replace(/\r/g, '');
    const blocks = text.split(/\n─{6,}\n/); text = blocks[0];
    const urlM = text.match(/https?:\/\/(?:youtu\.be\/|(?:www\.|m\.)?youtube\.com\/(?:watch\?v=|shorts\/|live\/))([\w-]{11})/);
    const titleM = text.match(/^■\s*(?:\d+\.\s*)?(.+)$/m);
    let body = text.replace(/^■.*$/m, '').replace(/https?:\/\/\S+/g, ' ');
    body = body.replace(/\[\d{1,2}:\d{2}(?::\d{2})?\]\s*/g, ' ').replace(/\[(음악|박수|웃음|Music|Applause)\]/gi, ' ').replace(/\s+/g, ' ').trim();
    return { url: urlM ? 'https://youtu.be/' + urlM[1] : '', title: titleM ? titleM[1].trim() : '', body, more: blocks.length - 1 };
  }

  /* ---------- 한글 숫자 → 숫자 (이백오십 그램 → 250 그램) ---------- */
  const KD = { 일: 1, 이: 2, 삼: 3, 사: 4, 오: 5, 육: 6, 칠: 7, 팔: 8, 구: 9 }, KU = { 십: 10, 백: 100, 천: 1000 };
  function kn(s) { let total = 0, cur = 0; for (const ch of s) { if (KD[ch]) cur = KD[ch]; else if (KU[ch]) { total += (cur || 1) * KU[ch]; cur = 0; } else return NaN; } return total + cur; }
  const normNum = t => t
    .replace(/([일이삼사오육칠팔구십백천]{1,6})\s*(?=(그램|도|초|분|클릭|g\b|씩))/g, (m, k) => { const v = kn(k); return Number.isFinite(v) && v > 0 ? String(v) : m; })
    .replace(/(\d)\s*,\s*(\d{3})/g, '$1$2');

  const DRIPKW = [['switch', /스위치|switch/i], ['clever', /클레버|clever/i], ['chemex', /케멕스|chemex/i], ['kalita', /칼리타|웨이브|kalita/i], ['origami', /오리가미|origami/i], ['orea', /오레아|orea/i], ['melitta', /멜리타|melitta/i], ['v60', /v60|브이 ?60|하리오|hario/i]];
  const TASTEKW = { acid: /산미|화사|향긋|플로럴|꽃향|과일향|산뜻/g, sweet: /단맛|달달|달콤|단 맛/g, body: /바디|진하|묵직|농도|질감/g, clean: /깔끔|클린|잡미|맑은/g };

  function parse(raw, meta) {
    const u = unwrap(raw), T = normNum(u.body), url = (meta && meta.url) || u.url, title = (meta && meta.title) || u.title;
    const found = [];
    /* 그램 */
    const G = []; let m; const reG = /(\d{1,4}(?:\.\d)?)\s*(?:g\b|그램|gram|ml|미리|밀리)/gi;
    while ((m = reG.exec(T))) { const after = T.slice(reG.lastIndex, reG.lastIndex + 8), before = T.slice(Math.max(0, m.index - 18), m.index); G.push({ v: +m[1], pos: m.index, until: /^\s*(정도\s*)?까지/.test(after), each: /^\s*씩/.test(after), before }); }
    /* 시간 (영상 시간이 아니라 말로 한 추출 시간) */
    const TM = []; const reT = /(\d{1,2})\s*분\s*(?:(\d{1,2})\s*초|(반))?|(\d{1,3})\s*초/g;
    while ((m = reT.exec(T))) { const s = m[4] != null ? +m[4] : +m[1] * 60 + (m[2] ? +m[2] : m[3] ? 30 : 0); if (s <= 900) TM.push({ s, pos: m.index }); }
    /* 원두량 */
    const dk = G.find(g => g.v >= 7 && g.v <= 40 && /원두|커피|가루|도징|빈/.test(g.before + T.slice(g.pos, g.pos + 14))) || G.find(g => g.v >= 7 && g.v <= 40 && !g.until && !g.each);
    let dose = dk ? dk.v : null;
    /* 비율 */
    const ratioM = T.match(/1\s*(?:대|:|對)\s*(\d{1,2}(?:\.\d)?)/); const ratio = ratioM ? +ratioM[1] : null;
    /* 얼음 */
    const iceCnt = (T.match(/아이스|얼음/g) || []).length, iceG = (G.find(g => /얼음/.test(g.before)) || {}).v || 0, ice = iceCnt >= 2;
    /* 붓는 물: "N그램까지"를 순서대로 */
    let pours = []; let last = 0;
    G.filter(g => g.until && g.v > 10 && g.v <= 1200).forEach(g => { if (g.v > last) { pours.push(g); last = g.v; } });
    if (pours.length < 2) { last = 0; const seq = []; G.filter(g => g.v >= 30 && g.v <= 1200 && !/얼음/.test(g.before) && g !== dk).forEach(g => { if (g.v > last) { seq.push(g); last = g.v; } }); if (seq.length > pours.length) pours = seq; }
    let water = pours.length ? pours[pours.length - 1].v : null;
    if (ratio && dose && (!water || water < dose * 5)) water = Math.round(dose * ratio);
    if (!dose && ratio && water) dose = Math.round(water / ratio);
    if (!dose) dose = 20; if (!water) water = Math.round(dose * (ratio || 15));
    /* 뜸 */
    const bi = T.search(/뜸|블루밍|bloom/i); let bloomG = null, bloomS = null;
    if (bi >= 0) { const g = G.find(x => x.pos > bi && x.pos - bi < 50 && x.v <= dose * 4 && x.v >= 10); if (g) bloomG = g.v; const t = TM.find(x => x.pos > bi && x.pos - bi < 60 && x.s <= 90); if (t) bloomS = t.s; }
    if (bloomG && pours.length && pours[0].v === bloomG) pours.shift();
    if (!bloomG && pours.length > 1 && pours[0].v <= dose * 3.5) bloomG = pours.shift().v;
    if (!bloomG) bloomG = Math.round(dose * 2);
    pours = pours.filter(p => p.v > bloomG && p.v <= water).slice(0, 7);
    if (!pours.length || pours[pours.length - 1].v < water) pours.push({ v: water, pos: T.length });
    /* 단계 + 시간 */
    const nearT = pos => { const c = TM.filter(x => Math.abs(x.pos - pos) < 45).sort((a, b) => Math.abs(a.pos - pos) - Math.abs(b.pos - pos))[0]; return c ? c.s : null; };
    const way = pos => { const nx = G.find(g => g.pos > pos + 2 && g.v > 10), w = T.slice(Math.max(0, pos - 12), Math.min(pos + 34, nx ? nx.pos : T.length)), k = []; if (/센터|가운데/.test(w)) k.push('center'); if (/나선|원을|동그랗|회오리/.test(w)) k.push('spiral'); if (/서클|가장자리/.test(w)) k.push('circle'); if (/스월|돌려|흔들/.test(w)) k.push('swirl'); if (/젓|저어|스푼/.test(w)) k.push('stir'); return k.length ? k : ['spiral']; };
    const steps = [{ t: 0, g: bloomG, a: '뜸', d: `${bloomG}g을 부어 가루를 고르게 적셔요.`, m: ['bloom', 'spiral'], fl: 'mid', h: 'mid', dur: '' }];
    let prevT = 0, prevWait = bloomS || 30;
    pours.forEach((p, i) => {
      let t = nearT(p.pos); if (t == null || t <= prevT || t > 600) t = prevT + (i === 0 ? prevWait : 30);
      steps.push({ t, g: p.v, a: pours.length === 1 ? '본 추출' : `${i + 1}차 붓기`, d: `${p.v}g까지 부어요.`, m: way(p.pos), fl: 'mid', h: 'mid', dur: '' }); prevT = t;
    });
    const endC = TM.filter(x => x.s > prevT && /마무리|끝|완료|빼|다 빠|떨어지|종료/.test(T.slice(x.pos, x.pos + 26))).pop();
    let endT = endC ? endC.s : null; if (!endT || endT <= prevT) endT = prevT + 60;
    steps.push({ t: endT, g: null, a: '끝', d: '물이 다 빠지면 드리퍼를 빼요.', m: ['wait'], fl: '', h: '', dur: '' });
    /* 온도 */
    const temps = []; const reD = /(\d{2,3})\s*(?:도|°|℃)/g; while ((m = reD.exec(T))) { const v = +m[1]; if (v >= 70 && v <= 100) temps.push(v); }
    const temp = temps.length ? temps.sort((a, b) => temps.filter(x => x === b).length - temps.filter(x => x === a).length)[0] : 93;
    /* 분쇄도 */
    let c = null, cNote = '';
    const cm = T.match(/(?:코만단테|커맨단테|코만|comandante)\D{0,12}(\d{1,2})\s*클릭/i) || T.match(/(\d{1,2})\s*클릭/);
    const km = T.match(/(?:k\s*-?\s*울트라|케이\s*울트라|k-?ultra)\D{0,8}(\d{1,2}(?:\.\d)?)/i);
    if (cm && +cm[1] >= 5 && +cm[1] <= 45) { c = +cm[1]; cNote = `영상 자막에서 "${cm[0].slice(-14)}"를 읽었어요.`; }
    else if (km && typeof cOfK === 'function') { const v = String(km[1]); const k = v.includes('.') ? Math.round(+v * 10) : +v * 10; c = Math.round(cOfK(k)); cNote = `영상 자막의 K-Ultra ${v}를 코만단테로 바꿨어요.`; }
    else { c = /곱게|가늘게|파인/.test(T) && !/굵게/.test(T) ? 21 : /굵게|코어스/.test(T) ? 27 : 24; cNote = '자막에 분쇄도 숫자가 없어서 표현으로 짐작했어요. 확인해 주세요.'; }
    /* 드리퍼·맛 */
    const drip = DRIPKW.filter(([, re]) => re.test(T + ' ' + title)).map(([k]) => k).slice(0, 2); if (!drip.length) drip.push('v60');
    const taste = Object.entries(TASTEKW).map(([k, re]) => [k, (T.match(re) || []).length]).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([k]) => k);
    const kwPos = T.search(/단맛|산미|바디|깔끔|쓴맛|향이|맛이/); const why = kwPos >= 0 ? '영상 속 말: "…' + T.slice(Math.max(0, kwPos - 50), kwPos + 70).trim() + '…"' : '';
    found.push(`원두 ${dose}g${dk ? '' : '(짐작)'}`, `물 ${water}g${ratio ? ` (1:${ratio})` : ''}`, `${temp}°C${temps.length ? '' : '(짐작)'}`, `코만단테 ${c}클릭${cm || km ? '' : '(짐작)'}`, `붓기 ${steps.length - 2}번`);
    if (ice) found.push('아이스');
    const form = { n: (title || '영상 레시피').replace(/\s*[|｜].*$/, '').replace(/[#\[\]【】]/g, '').trim().slice(0, 30), by: ((meta && meta.author) || '유튜브') + ' (영상 자막에서 가져옴)',
      drip, ice, dose, water, temp, c, bypass: 0, tempRoast: null, fixedTemp: false, why: why.slice(0, 400), pre: '', note: '자막에서 자동으로 채웠어요. 숫자와 단계를 영상과 꼭 비교해 주세요.',
      cNote, srcUrl: url, srcName: ((meta && meta.author) || '유튜브 영상').slice(0, 40), tags: ice ? ['아이스'] : ['핫'], taste, iceG: ice ? iceG : 0, steps };
    return { form, found, more: u.more, empty: T.length < 30 };
  }
  return { listen, parse, unwrap, bookmarklet, APP };
})();
