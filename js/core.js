/* core.js — 공용 데이터·유틸·저장소 (다른 파일보다 먼저 로드) */
'use strict';
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const str = (v, n) => String(v == null ? '' : v).slice(0, n);
const clamp = (v, a = 1, b = 5) => Math.max(a, Math.min(b, v));
const sc = (g, f) => Math.round(g * f);
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

/* ---------- 저장소 (localStorage, 키 앞에 ct.) ---------- */
const Store = {
  get(k, def) { try { const v = localStorage.getItem('ct.' + k); return v == null ? def : JSON.parse(v); } catch (e) { return def; } },
  set(k, v) { try { localStorage.setItem('ct.' + k, JSON.stringify(v)); return true; } catch (e) { toast('저장 공간이 부족해요. 설정에서 백업 후 정리해 주세요.'); return false; } },
  keys: ['hist', 'prefs', 'myRecipes', 'hidden', 'mapRecs', 'mapState', 'quiz', 'cafeMarks', 'myCafes', 'grind', 'grindMode', 'tab', 'sub'],
  dump() { const o = {}; this.keys.forEach(k => { const v = this.get(k, null); if (v != null) o[k] = v; }); return { app: 'today-coffee', v: 1, at: new Date().toISOString(), data: o }; },
  load(obj) { if (!obj || obj.app !== 'today-coffee' || typeof obj.data !== 'object') throw new Error('bad'); this.keys.forEach(k => { if (k in obj.data) this.set(k, obj.data[k]); }); }
};
function toast(msg) {
  let t = $('toast'); if (!t) return;
  t.textContent = msg; t.hidden = false; clearTimeout(toast._t);
  toast._t = setTimeout(() => { t.hidden = true; }, 2600);
}

/* ---------- 산지·가공·품종 (커피 맛지도에서 가져옴) ---------- */
const REG = {
  a: { n: '아프리카·중동', c: '--af', t: '--af-t', d: '꽃·과일향, 밝고 강한 산미' },
  m: { n: '중남미', c: '--am', t: '--am-t', d: '초콜릿·캐러멜·견과, 균형형' },
  s: { n: '아시아', c: '--as', t: '--as-t', d: '흙·허브, 산미 낮고 묵직함' } };
const P = {
  w: { n: '워시드', c: '#2a78d6', how: '과육을 벗기고 물로 씻어 건조', lv: [5, 2, 2, 1], d: '깔끔한 산미, 산지 고유의 맛이 선명' },
  h: { n: '허니', c: '#d99400', how: '끈적한 점액질을 일부 남긴 채 건조', lv: [3, 4, 3, 2], d: '단맛과 산미의 균형' },
  n: { n: '내추럴', c: '#e2622f', how: '열매째 통째로 햇볕에 건조', lv: [2, 4, 4, 4], d: '잼 같은 과일향, 묵직한 단맛' },
  a: { n: '무산소 발효', c: '#6250d6', how: '밀폐 탱크에서 산소 없이 발효', lv: [2, 5, 4, 5], d: '와인·향신료처럼 독특한 향, 호불호 있음' },
  g: { n: '습식탈각', c: '#1a9f70', how: '덜 마른 상태에서 껍질을 벗김', lv: [1, 2, 5, 3], d: '흙내음, 아주 묵직함 (인도네시아 대표)' } };
const D = [
  [1, '에티오피아 예가체프', 'Ethiopia', 'a', [39, 8], [['w', 2, 5, 5, '자스민, 레몬, 홍차'], ['n', 3, 4, 5, '블루베리, 딸기잼, 와인']], '에어룸(재래종), 74110, 74112'],
  [2, '케냐 AA', 'Kenya', 'a', [38, -1], [['w', 3, 5, 4, '블랙커런트, 자몽, 토마토']], 'SL28, SL34, 루이루 11, 바티안'],
  [3, '르완다', 'Rwanda', 'a', [28, -4], [['w', 3, 4, 3, '붉은 사과, 오렌지, 홍차']], '레드 버번'],
  [4, '예멘 모카', 'Yemen', 'a', [47, 16], [['n', 4, 3, 4, '건과일, 와인, 다크초콜릿']], '우다이니, 타파히 등 예멘 재래종'],
  [5, '과테말라 안티구아', 'Guatemala', 'm', [-96, 19], [['w', 4, 3, 3, '다크초콜릿, 스모키, 향신료']], '버번, 카투라, 카투아이'],
  [6, '코스타리카', 'Costa Rica', 'm', [-86, 9], [['w', 3, 4, 3, '시트러스, 깔끔한 단맛'], ['h', 3, 3, 4, '꿀, 흑설탕, 살구']], '카투라, 카투아이, 비야 사르치'],
  [7, '파나마 게이샤', 'Panama', 'm', [-78, 7], [['w', 2, 4, 5, '자스민, 베르가못, 복숭아'], ['n', 3, 3, 5, '열대과일, 딸기, 꿀']], '게이샤, 카투라'],
  [8, '콜롬비아', 'Colombia', 'm', [-73, 2], [['w', 3, 3, 3, '캐러멜, 붉은 과일, 견과'], ['a', 4, 3, 5, '와인, 시나몬, 열대과일']], '카스티요, 카투라, 핑크 버번'],
  [9, '브라질', 'Brazil', 'm', [-48, -14], [['n', 4, 1, 2, '초콜릿, 땅콩, 고소함'], ['h', 3, 2, 3, '캐러멜, 아몬드, 밀크초콜릿']], '문도 노보, 옐로 버번, 카투아이'],
  [11, '페루', 'Peru', 'm', [-75, -10], [['w', 3, 3, 3, '캐러멜, 견과, 부드러운 시트러스']], '티피카, 카투라, 버번, 게이샤'],
  [12, '온두라스', 'Honduras', 'm', [-86, 15.5], [['w', 3, 3, 3, '캐러멜, 사과, 밀크초콜릿']], '카투아이, 파라이네마, 버번'],
  [13, '에콰도르', 'Ecuador', 'm', [-82, -2], [['w', 3, 4, 4, '꽃, 열대과일, 꿀']], '시드라, 티피카, 버번'],
  [10, '인도네시아 만델링', 'Indonesia', 's', [100, 1], [['g', 5, 1, 3, '흙내음, 허브, 카카오']], '아텡, 팀팀, 시가라룽']];
const DBY = {}; D.forEach(d => DBY[d[0]] = d);
const FAM = { e: ['에티오피아 재래 계열', '향이 화려하고 산미가 밝음'], t: ['티피카 계열', '깔끔하고 섬세한 단맛'], b: ['버번 계열', '단맛이 진하고 균형이 좋음'], x: ['교배종', '병에 강하고 수확량이 많음, 맛은 무난한 편'], r: ['다른 종', '아라비카가 아닌 커피'] };
const VARS = [
  { id: 'geisha', n: '게이샤', f: 'e', how: '에티오피아 게샤 숲에서 온 재래종, 파나마에서 유명해짐', v: [2, 4, 5], no: '자스민, 베르가못, 복숭아, 홍차', w: '파나마, 콜롬비아, 에티오피아', al: ['게샤', 'geisha', 'gesha', '게샤 1931'] },
  { id: 'heirloom', n: '에어룸', f: 'e', how: '에티오피아 토종 품종들을 묶어 부르는 이름 (74110, 74112 등)', v: [2, 5, 5], no: '꽃, 레몬, 베리', w: '에티오피아', al: ['에어룸(재래종)', '재래종', 'heirloom', '74110', '74112', '74158', '쿠루메', 'kurume', '에얼룸', '에티오피아 재래종', 'landrace', '월리쇼', '데가'] },
  { id: 'sidra', n: '시드라', f: 'e', how: '에콰도르에서 나온 품종, 에티오피아계로 추정', v: [3, 4, 5], no: '꽃, 열대과일, 꿀', w: '에콰도르, 콜롬비아', al: ['sidra'] },
  { id: 'typica', n: '티피카', f: 't', how: '아라비카의 가장 오래된 갈래 중 하나', v: [3, 3, 3], no: '깔끔한 단맛, 꽃, 견과', w: '자메이카, 하와이, 중남미', al: ['typica', '티피카 메호라도'] },
  { id: 'maragogype', n: '마라고지페', f: 't', how: '티피카 돌연변이, 생두가 아주 큼', v: [2, 3, 3], no: '꽃, 허브, 가벼운 단맛', w: '니카라과, 멕시코', al: ['마라고지프', 'maragogype', 'maragogipe'] },
  { id: 'bourbon', n: '버번', f: 'b', how: '레위니옹섬(옛 부르봉섬)에서 퍼진 품종', v: [3, 3, 3], no: '캐러멜, 붉은 과일, 초콜릿', w: '과테말라, 르완다, 엘살바도르', al: ['레드 버번', 'bourbon', 'red bourbon'] },
  { id: 'yellowb', n: '옐로 버번', f: 'b', how: '노랗게 익는 버번', v: [3, 2, 3], no: '꿀, 견과, 밀크초콜릿', w: '브라질', al: ['yellow bourbon'] },
  { id: 'pinkb', n: '핑크 버번', f: 'b', how: '분홍빛으로 익는 품종, 최근 에티오피아계라는 연구도 있음', v: [3, 4, 4], no: '꽃, 리치, 자몽', w: '콜롬비아', al: ['pink bourbon', '핑크버번'] },
  { id: 'sl28', n: 'SL28·SL34', f: 'b', how: '케냐 스콧 연구소에서 고른 품종', v: [3, 5, 4], no: '블랙커런트, 자몽, 토마토', w: '케냐', al: ['sl28', 'sl34', 'sl-28', 'sl-34', '바티안'] },
  { id: 'caturra', n: '카투라', f: 'b', how: '버번의 키 작은 돌연변이', v: [3, 4, 3], no: '시트러스, 캐러멜', w: '콜롬비아, 코스타리카, 과테말라', al: ['caturra', '옐로 카투라', 'yellow caturra'] },
  { id: 'villa', n: '비야 사르치', f: 'b', how: '코스타리카의 버번 돌연변이', v: [3, 4, 3], no: '꿀, 시트러스, 깔끔함', w: '코스타리카', al: ['villa sarchi'] },
  { id: 'pacamara', n: '파카마라', f: 'b', how: '파카스와 마라고지페의 교배, 생두가 큼', v: [4, 4, 4], no: '허브, 열대과일, 초콜릿', w: '엘살바도르, 과테말라', al: ['pacamara'] },
  { id: 'mundo', n: '문도 노보', f: 'x', how: '티피카와 버번의 자연 교배', v: [4, 2, 2], no: '초콜릿, 견과, 고소함', w: '브라질', al: ['문도노보', 'mundo novo'] },
  { id: 'catuai', n: '카투아이', f: 'x', how: '카투라와 문도 노보의 교배', v: [3, 3, 2], no: '견과, 초콜릿, 무난함', w: '브라질, 중남미', al: ['catuai'] },
  { id: 'castillo', n: '카스티요·콜롬비아', f: 'x', how: '병에 강하게 만든 콜롬비아 교배종 (로부스타 피 일부)', v: [4, 3, 2], no: '초콜릿, 견과, 묵직함', w: '콜롬비아', al: ['카스티요', '콜롬비아', 'castillo', 'colombia'] },
  { id: 'catimor', n: '아텡·팀팀 (카티모르 계열)', f: 'x', how: '병에 강한 교배종, 수마트라·베트남에서 많이 키움', v: [5, 1, 2], no: '흙내음, 허브, 카카오', w: '인도네시아, 베트남', al: ['아텡', '팀팀', '시가라룽', '카티모르', 'ateng', 'timtim', 'catimor'] },
  { id: 'sudan', n: '수단 루메', f: 'e', how: '에티오피아·수단 국경 지대의 재래종, 콜롬비아에서 다시 주목받음', v: [2, 4, 5], no: '꽃, 열대과일, 와인', w: '콜롬비아', al: ['sudan rume'] },
  { id: 'chiroso', n: '치로소', f: 'e', how: '콜롬비아 안티오키아에서 발견된 에티오피아계 품종', v: [2, 4, 5], no: '꽃, 복숭아, 레몬캔디', w: '콜롬비아', al: ['chiroso'] },
  { id: 'ombligon', n: '옴블리곤', f: 'e', how: '콜롬비아 우일라에서 퍼진 품종, 열매 끝이 배꼽처럼 튀어나옴', v: [3, 4, 4], no: '체리, 딸기, 사탕 같은 단맛', w: '콜롬비아', al: ['ombligon'] },
  { id: 'parainema', n: '파라이네마', f: 'x', how: '온두라스에서 개발한 병에 강한 교배종, 의외로 향이 좋음', v: [3, 4, 3], no: '꽃, 청포도, 사과', w: '온두라스', al: ['parainema'] },
  { id: 'milenio', n: '밀레니오', f: 'x', how: '에티오피아계와 사치모르를 교배한 F1 하이브리드', v: [3, 4, 4], no: '열대과일, 블랙커런트, 단맛', w: '코스타리카, 중미', al: ['milenio', '밀레니엄'] },
  { id: 'robusta', n: '로부스타', f: 'r', how: '카네포라 종, 카페인이 아라비카의 약 두 배', v: [5, 1, 1], no: '쓴맛, 곡물, 다크초콜릿', w: '베트남, 인도네시아, 브라질', al: ['robusta', '카네포라', 'canephora'] }];
const VK = {}; VARS.forEach(v => [v.n, ...v.al].forEach(a => { VK[a.toLowerCase()] = v.id; }));
const VBY = {}; VARS.forEach(v => VBY[v.id] = v);
const varOf = s => { if (!s) return null; for (const tok of String(s).split(/\s*[,/]\s*/)) { const k = tok.replace(/\(.*?\)/g, '').trim().toLowerCase(); if (VK[k]) return VK[k]; } return null; };

/* ---------- 맛 분류 ---------- */
const CAT = {
  fl: ['꽃향', ['꽃', '플로럴', '자스민', '장미', '로즈', '백합', '목련', '아카시아', '히비스커스', '캐모마일', '금목서', '부케', '라벤더', '바이올렛', '양귀비']],
  ci: ['시트러스', ['레몬', '라임', '오렌지', '자몽', '감귤', '베르가못', '베르가모트', '클레멘타인', '금귤', '시트러스', '유자', '만다린', '포멜로', '청귤']],
  be: ['베리', ['베리', '딸기', '블루베리', '라즈베리', '크랜베리', '블랙베리', '블랙커런트', '체리', '석류', '구스베리']],
  tr: ['열대과일', ['열대', '트로피', '망고', '파인애플', '패션', '백향과', '구아바', '리치', '키위', '람부탄']],
  st: ['과일', ['복숭아', '백도', '황도', '살구', '자두', '사과', '포도', '머스캣', '머스켓', '참외', '매실', '피치', '허니듀', '건포도', '건과일', '말린 과일', '건자두', '토마토', '배', '멜론', '무화과', '모과']],
  te: ['차·허브', ['홍차', '블랙티', '얼그레이', '녹차', '우롱', '백차', '허브', '레몬그라스', '바질', '민트', '로즈마리', '루이보스', '티라이크', '타임']],
  ch: ['초콜릿·견과', ['초콜릿', '카카오', '코코아', '견과', '아몬드', '호두', '헤이즐넛', '땅콩', '캐슈', '마카다미아', '잣', '누룽지', '곡물', '보리', '팝콘', '토스트', '비스킷', '구운빵', '고소', '구운 밤', '너티', '몰트']],
  sw: ['단맛', ['캐러멜', '카라멜', '꿀', '설탕', '슈가', '슈거', '사탕수수', '바닐라', '호박엿', '캔디', '사탕', '고구마', '시럽', '허니', '조청', '버터스카치', '연유', '메이플', '흑당']],
  wi: ['와인·발효', ['와인', '와이니', '샴페인', '럼', '발효', '체리콕', '요거트', '스키틀즈', '트위즐러', '진저에일', '꼬냑', '리큐르']],
  sm: ['스모키·스파이스', ['스모키', '스모크', '흙', '풀바디', '헤비', '쌉쌀', '묵직', '스파이스', '향신료', '시나몬', '정향', '아니스']] };
const catsOf = s => { const t = String(s || ''); return Object.keys(CAT).filter(k => CAT[k][1].some(w => t.includes(w))); };
function tasteOfCats(c, text) {
  const h = k => c.includes(k) ? 1 : 0, T = String(text || '');
  let a = 3 + 0.7 * (h('ci') + h('be') + h('tr')) + 0.3 * h('st') - 0.8 * h('ch') - 0.5 * h('sm') - 0.3 * h('sw');
  let b = 3 + 0.6 * h('ch') + 0.8 * h('sm') + 0.3 * h('sw') + 0.3 * h('wi') - 0.5 * h('fl') - 0.4 * h('te') - 0.3 * h('ci');
  let r = 3 + 0.8 * h('fl') + 0.5 * h('tr') + 0.4 * h('wi') + 0.3 * h('te') - 0.4 * h('ch');
  if (/낮은 산미|산미[가는]? ?(약|적|없|낮)/.test(T)) a -= 1.5;
  if (/산미[가는]? ?(강|높|밝|좋)|새콤|상큼/.test(T)) a += 1;
  if (/클린컵|깔끔|가벼|클린/.test(T)) b -= 0.4;
  if (/묵직|진한|바디감? ?(강|좋|무거)|헤비|풀바디/.test(T)) b += 0.8;
  return [clamp(b), clamp(a), clamp(r)];
}
const avg = list => [0, 1, 2].map(i => list.reduce((s, x) => s + x[i], 0) / list.length);
function originTaste(o, proc) { const d = DBY[o]; if (!d) return null; const x = d[5].find(e => e[0] === proc) || d[5][0]; return [x[1], x[2], x[3]]; }
function guessRoast(blend, notes) {
  if (!blend) return 'light';
  if (/헤비|풀바디|스모키|스모크|짙은|군고구마|다크 로스트/.test(notes)) return 'dark';
  const c = catsOf(notes);
  if (c.includes('ch') && !c.some(x => ['fl', 'ci', 'be', 'tr'].includes(x))) return 'medium';
  return c.includes('ch') ? 'medium' : 'light';
}
function profile(o) {
  const p = Object.assign({ roaster: '', name: '', origin: 0, proc: '', variety: '', notes: '', decaf: false, blend: false, roast: '' }, o);
  p.cats = catsOf(p.notes); p.vid = varOf(p.variety);
  if (!['light', 'medium', 'dark'].includes(p.roast)) p.roast = guessRoast(p.blend, p.notes);
  const src = [tasteOfCats(p.cats, p.notes)], ot = originTaste(p.origin, p.proc); if (ot) src.push(ot); if (p.vid) src.push(VBY[p.vid].v);
  p.taste = avg(src);
  p.key = String(p.name || '').replace(/\s+/g, '').toLowerCase();
  return p;
}

/* ---------- 원두 카탈로그 ---------- */
let BEANS = [], BEANS_META = {}, PICK = null;
/* 월픽: 기간(from~to)이 지나면 자동으로 표시 안 함 (갱신이 밀려도 지난 월픽이 남지 않게) */
const pickOn = () => !!(PICK && PICK.label && (!PICK.to || today() <= PICK.to) && (!PICK.from || today() >= PICK.from));
const beanObj = a => ({ pid: a[0], roaster: a[1], name: a[2], origin: a[3], proc: a[4], variety: a[5], notes: a[6], decaf: !!a[7], blend: !!a[8], wp: !!a[9], buy: a[10] || a[0], sold: !!a[11], pk: a[12] || '' });
const onSale = () => BEANS.filter(b => !b.sold);
const isPick = b => !!(b && b.wp && pickOn());
const wpBadge = b => isPick(b) ? `<span class="badge wp">${esc(PICK.label)}</span>` : b && b.sold ? `<span class="badge off">${b.pk ? esc(b.pk) + ' · ' : ''}판매 종료</span>` : '';
const linkOf = u => typeof u === 'string' && /^https:\/\/[^\s"'<>]+$/.test(u) ? u : MK_URL;
const buyUrl = b => b && b.buy ? `https://unspecialty.com/product/detail.html?product_no=${encodeURIComponent(b.buy)}` : MK_URL;
const labelOf = b => `${b.roaster} ${b.name}`;
const MK_URL = 'https://unspecialty.com/product/all_beans.html?cate_no=85';

/* ---------- 데이터 불러오기 ---------- */
async function loadJSON(path) { const r = await fetch(path, { cache: 'no-cache' }); if (!r.ok) throw new Error(path + ' ' + r.status); return r.json(); }

/* ---------- 이미지 크게 보기 (레시피 카드) ---------- */
function viewImg(src, alt) {
  let lb = $('lb');
  if (!lb) {
    lb = document.createElement('div'); lb.id = 'lb'; lb.className = 'lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true');
    lb.innerHTML = '<div class="lbbar"><span class="lbhint">이미지를 누르면 확대·축소돼요</span><a class="lbbtn" id="lbsave" download>저장</a><button type="button" class="lbbtn" id="lbx" aria-label="닫기">닫기</button></div><div class="lbscroll" id="lbscroll"><img id="lbimg" alt=""></div>';
    document.body.appendChild(lb);
    const close = () => { lb.hidden = true; document.body.classList.remove('noscroll'); };
    $('lbx').onclick = close;
    $('lbscroll').onclick = e => { if (e.target.id === 'lbscroll') close(); };
    $('lbimg').onclick = () => lb.classList.toggle('zoom');
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !lb.hidden) close(); });
  }
  lb.classList.remove('zoom'); $('lbimg').src = src; $('lbimg').alt = alt || ''; $('lbsave').href = src; $('lbsave').setAttribute('download', (alt || '레시피 카드') + '.png');
  lb.hidden = false; document.body.classList.add('noscroll'); $('lbscroll').scrollTop = 0;
}
document.addEventListener('click', e => {
  const bt = e.target.closest && e.target.closest('[data-bigbtn]');
  if (bt) { e.preventDefault(); viewImg(bt.dataset.bigbtn, bt.dataset.alt); return; }
  const im = e.target.closest && e.target.closest('img[data-big]');
  if (!im) return; e.preventDefault(); e.stopPropagation(); viewImg(im.dataset.big, im.dataset.alt || im.alt);
}, true);
