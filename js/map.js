/* map.js — 커피 맛지도: 산지·가공·품종 + 판매 원두 + 내가 마셔본 원두 기록 */
'use strict';
const TasteMap = (() => {
  let st = Object.assign({ r: 'all', p: 'all', t: false }, Store.get('mapState', {})); st.o = null;
  let recs = Store.get('mapRecs', []), editing = null, rating = 0, drawn = false;
  const css = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
  const saveSt = () => Store.set('mapState', { r: st.r, p: st.p, t: st.t });
  const recsOf = o => recs.filter(r => r.origin === o);
  const tasted = d => recsOf(d[0]).length > 0;
  const meter = (label, v, c) => `<div class="m">${label} ${v}<span class="t"><span class="f" style="width:${v * 20}%;background:${c}"></span></span></div>`;
  const stars = n => '★'.repeat(n || 0) + '☆'.repeat(5 - (n || 0));
  const M = () => onSale().filter(b => !b.blend && DBY[b.origin]);
  let FARMS = { farms: [] };
  const farmBeans = f => { let re; try { re = new RegExp(f.m); } catch (e) { return []; } return onSale().filter(b => re.test(b.name) && (!f.o || b.origin === f.o)); };
  function farms() {
    const el = $('mfarms'); if (!el || !FARMS.farms.length) return;
    el.innerHTML = `<div class="hrow"><h2>2026 핫한 원두 농장</h2><span class="cnt">대회 성적·경매가 기준 · ${esc(FARMS.asof)}</span></div>
     <p class="tip">${esc(FARMS.tip)}</p>
     <div class="farms">${FARMS.farms.map((f, i) => { const bs = farmBeans(f); return `<article class="farm" id="farm-${i}">
      <div class="fhead"><span class="fcc">${esc(f.cc)}</span><span class="badge v">${esc(f.badge)}</span></div>
      <h3>${esc(f.n)}</h3>${f.who ? `<div class="by">${esc(f.who)}</div>` : ''}
      <p class="notes">${esc(f.d)}</p>
      ${f.pick && okUrl(f.pick[1]) ? `<a class="fpick" href="${f.pick[1]}" target="_blank" rel="noopener"><b>가성비 픽</b> ${esc(f.pick[0])}</a>` : ''}
      ${bs.length ? `<div class="fsell"><b>지금 언스페셜티 판매 중 ${bs.length}개</b>${bs.slice(0, 4).map(b => `<button type="button" class="fbean" data-brew="${b.pid}">${esc(b.roaster)} · ${esc(b.name)}${wpBadge(b)}<span>레시피 보기 →</span></button>`).join('')}</div>` : ''}
      <div class="bact">${okUrl(f.us) ? `<a class="tbtn sm" href="${f.us}" target="_blank" rel="noopener">언스페셜티에서 찾기</a>` : ''}${okUrl(f.nv) ? `<a class="tbtn sm" href="${f.nv}" target="_blank" rel="noopener">최저가 비교</a>` : ''}${f.o ? `<button type="button" class="tbtn sm" data-forig="${f.o}">산지 맛 보기</button>` : ''}</div></article>`; }).join('')}</div>
     <p class="note">출처: ${esc(FARMS.src)}</p>`;
    el.querySelectorAll('[data-brew]').forEach(x => x.onclick = () => { const b = BEANS.find(m => m.pid === +x.dataset.brew); if (b) { App.tab('brew'); Brew.setBean(b, '2026 핫한 농장에서 고른 원두예요.'); } });
    el.querySelectorAll('[data-forig]').forEach(x => x.onclick = () => { st.o = +x.dataset.forig; render(); $('mlist').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  }
  function vlink(s) { return String(s || '').split(/\s*[,/]\s*/).map(tok => { const id = VK[tok.replace(/\(.*?\)/g, '').trim().toLowerCase()]; return id ? `<button type="button" class="vl" data-v="${id}">${esc(tok)}</button>` : esc(tok); }).join(', '); }
  function visible(d) {
    if (st.o !== null) return d[0] === st.o;
    if (st.r !== 'all' && d[3] !== st.r) return false;
    if (st.p !== 'all' && !d[5].some(x => x[0] === st.p) && !recsOf(d[0]).some(r => r.proc === st.p) && !M().some(b => b.origin === d[0] && b.proc === st.p)) return false;
    if (st.t && !tasted(d)) return false;
    return true;
  }
  function chips() {
    $('mrchips').innerHTML = [['all', '전체 대륙']].concat(Object.entries(REG).map(([k, r]) => [k, r.n])).map(([k, n]) => `<button class="opt" data-mr="${k}" aria-pressed="${st.r === k && st.o === null}">${k !== 'all' ? `<span class="sw" style="background:var(${REG[k].c})"></span>` : ''}${n}</button>`).join('') + `<button class="opt" id="mtchip" aria-pressed="${st.t}">마셔본 곳만</button>`;
    $('mpchips').innerHTML = [['all', '모든 가공']].concat(Object.entries(P).map(([k, p]) => [k, p.n])).map(([k, n]) => `<button class="opt" data-mp="${k}" aria-pressed="${st.p === k}">${k !== 'all' ? `<span class="sq" style="background:${P[k].c}"></span>` : ''}${n}</button>`).join('');
    document.querySelectorAll('[data-mr]').forEach(b => b.onclick = () => { st.r = b.dataset.mr; st.o = null; saveSt(); render(); });
    document.querySelectorAll('[data-mp]').forEach(b => b.onclick = () => { st.p = b.dataset.mp; saveSt(); render(); });
    $('mtchip').onclick = () => { st.t = !st.t; st.o = null; saveSt(); render(); };
  }
  const recHTML = r => { const p = P[r.proc]; return `<div class="rec"><div class="rb"><div class="rn">${esc(r.roaster)}${r.roaster && r.name ? ' · ' : ''}${esc(r.name)}</div>
    <div class="rm">${r.variety ? `<span>${vlink(r.variety)}</span>` : ''}${p ? `<span><span class="sq" style="background:${p.c}"></span> ${p.n}</span>` : ''}${r.rating ? `<span class="star">${stars(r.rating)}</span>` : ''}${r.date ? `<span>${esc(r.date)}</span>` : ''}</div>
    ${r.memo ? `<div class="memo">${esc(r.memo)}</div>` : ''}</div><button class="tbtn sm" data-edit="${esc(r.id)}">수정</button></div>`; };
  function market(d) {
    const list = M().filter(b => b.origin === d[0] && (st.p === 'all' || b.proc === st.p)); if (!list.length) return '';
    return `<details class="mk2"><summary>언스페셜티 판매 원두 ${list.length}개</summary><p class="src">${esc(BEANS_META.updated || '')} 기준이에요. 품절·가격은 사이트에서 확인해 주세요.</p>${list.map(b => { const p = P[b.proc]; return `<div class="beanrow"><div class="br">${esc(b.roaster)}</div><div class="bn">${esc(b.name)}${wpBadge(b)}</div>
      <div class="tags">${p ? `<span><span class="sq" style="background:${p.c}"></span> ${p.n}</span>` : ''}${b.variety ? `<span>${vlink(b.variety)}</span>` : ''}${b.decaf ? '<span class="dc">디카페인</span>' : ''}</div><div class="notes">${esc(b.notes)}</div>
      <div class="bact"><button type="button" class="tbtn sm" data-brew="${b.pid}">레시피 보기</button><button type="button" class="tbtn sm" data-bean="${b.pid}">마셔봤어요</button></div></div>`; }).join('')}</details>`;
  }
  function render() {
    chips();
    let html = '', last = '';
    D.filter(visible).forEach(d => {
      const r = REG[d[3]];
      if (d[3] !== last) { last = d[3]; html += `<section class="region"><h2><span class="sw big" style="background:var(${r.c})"></span>${r.n}</h2><p>${r.d}</p></section>`; }
      const ps = d[5].filter(x => st.p === 'all' || x[0] === st.p), mine = recsOf(d[0]).filter(x => st.p === 'all' || x.proc === st.p);
      html += `<article class="ocard"><div class="ct"><span class="num" style="background:var(${r.c})">${d[0]}</span>${d[1]}${recsOf(d[0]).length ? `<span class="tasted">${recsOf(d[0]).length}잔</span>` : ''}</div>${d[6] ? `<div class="var"><b>대표 품종</b> ${vlink(d[6])}</div>` : ''}${(fs => fs.length ? `<div class="var"><b>2026 핫한 농장</b> ${fs.map(([f, i]) => `<button type="button" class="vl" data-farm="${i}">${esc(f.n)}</button>`).join(', ')}</div>` : '')(FARMS.farms.map((f, i) => [f, i]).filter(([f]) => f.o === d[0]))}` +
        ps.map(x => { const p = P[x[0]]; return `<div class="pr"><div class="ph"><span class="sq" style="background:${p.c}"></span>${p.n}</div><div class="meters">${meter('바디', x[1], p.c)}${meter('산미', x[2], p.c)}${meter('향', x[3], p.c)}</div><div class="notes">${x[4]}</div></div>`; }).join('') +
        market(d) + `<div class="mine">${mine.length ? `<h3>내가 마셔본 원두</h3>${mine.map(recHTML).join('')}` : ''}<button class="addsm" data-add="${d[0]}">이 산지 원두 기록하기</button></div></article>`;
    });
    const others = recs.filter(r => r.origin === 0 && (st.p === 'all' || r.proc === st.p));
    if (others.length && st.o === null && st.r === 'all') html += `<section class="region"><h2>그 밖의 산지</h2></section><article class="ocard">${others.map(r => `<div class="note">${esc(r.other || '기타')}</div>` + recHTML(r)).join('')}</article>`;
    if (!html) html = '<div class="empty">이 조합에 해당하는 산지가 없어요.</div>';
    if (st.o !== null) html += `<button class="opt" id="mback">전체 산지 보기</button>`;
    const L = $('mlist'); L.innerHTML = html;
    const back = $('mback'); if (back) back.onclick = () => { st.o = null; render(); };
    L.querySelectorAll('[data-add]').forEach(b => b.onclick = () => openForm(null, +b.dataset.add));
    L.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => openForm(recs.find(r => r.id === b.dataset.edit)));
    L.querySelectorAll('[data-v]').forEach(b => b.onclick = () => showVar(b.dataset.v));
    L.querySelectorAll('[data-farm]').forEach(b => b.onclick = () => { const el = $('farm-' + b.dataset.farm); if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); el.classList.add('hl'); setTimeout(() => el.classList.remove('hl'), 1600); } });
    L.querySelectorAll('[data-bean]').forEach(x => x.onclick = () => { const b = BEANS.find(m => m.pid === +x.dataset.bean); if (b) { openForm(null, b.origin); $('f-proc').value = b.proc || ''; $('f-roaster').value = b.roaster; $('f-name').value = b.name; $('f-var').value = b.variety || ''; $('f-memo').value = '컵노트: ' + b.notes; } });
    L.querySelectorAll('[data-brew]').forEach(x => x.onclick = () => { const b = BEANS.find(m => m.pid === +x.dataset.brew); if (b) { App.tab('brew'); Brew.setBean(b, '맛지도에서 고른 원두예요.'); } });
    if (window.d3) { d3.selectAll('#map .mk').attr('opacity', d => visible(d) ? 1 : .22); d3.selectAll('#map .ring').attr('opacity', d => tasted(d) ? 1 : 0); }
    stats();
  }
  function stats() {
    const n = new Set(recs.filter(r => r.origin > 0).map(r => r.origin)).size, rs = new Set(recs.map(r => (r.roaster || '').trim()).filter(Boolean)).size;
    const vs = new Set(recs.flatMap(r => String(r.variety || '').split(/[,/]/)).map(s => s.trim()).filter(Boolean)).size;
    $('mstats').innerHTML = `<span><b>${n}</b>/${D.length} 산지</span><span><b>${recs.length}</b>원두</span><span><b>${rs}</b>로스터리</span><span><b>${vs}</b>품종</span>`;
  }
  function guides() {
    $('mguide').innerHTML = Object.values(P).map(p => `<div class="pi"><div class="ph"><span class="sq" style="background:${p.c}"></span><b>${p.n}</b></div><div class="how">${p.how}</div><div class="lv">${['깔끔함', '단맛', '바디', '발효향'].map((l, i) => meter(l, p.lv[i], p.c)).join('')}</div><div class="notes">${p.d}</div></div>`).join('');
    $('mvguide').innerHTML = '<p class="note">같은 산지·가공이라도 품종에 따라 향의 화려함과 바디가 달라져요.</p>' + Object.entries(FAM).map(([k, f]) => `<div class="fam">${f[0]}<span>${f[1]}</span></div>` +
      VARS.filter(v => v.f === k).map(v => { const n = M().filter(b => b.variety && b.variety.split(/\s*,\s*/).some(x => VK[x.toLowerCase()] === v.id)).length; return `<div class="vcard" id="v-${v.id}"><div class="vn">${v.n}</div><div class="how">${v.how}</div><div class="meters">${meter('바디', v.v[0], '#8a5a3c')}${meter('산미', v.v[1], '#8a5a3c')}${meter('향', v.v[2], '#8a5a3c')}</div><div class="notes">${v.no}</div><div class="where">주요 산지: ${v.w}${n ? ` · 판매 원두 ${n}개` : ''}</div></div>`; }).join('')).join('');
  }
  function showVar(id) { $('mvg').open = true; const el = $('v-' + id); if (!el) return; el.scrollIntoView({ behavior: 'smooth', block: 'center' }); el.classList.add('hl'); setTimeout(() => el.classList.remove('hl'), 1600); }
  async function drawMap() {
    const el = $('map'); if (!window.d3 || !window.topojson) { el.innerHTML = ''; return; }
    let topo; try { topo = await loadJSON('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json'); } catch (e) { el.innerHTML = '<p class="note">지도를 불러오지 못했어요. 아래 목록은 그대로 쓸 수 있어요.</p>'; return; }
    el.innerHTML = '';
    const W = 360, H = 185, byName = {}; D.forEach(d => byName[d[2]] = d);
    const svg = d3.select(el).append('svg').attr('viewBox', `0 0 ${W} ${H}`).attr('role', 'img').attr('aria-label', '커피 생산국 세계지도');
    const proj = d3.geoNaturalEarth1().fitExtent([[2, 4], [W - 2, H - 4]], { type: 'MultiPoint', coordinates: [[-108, 32], [138, 32], [-108, -30], [138, -30]] });
    const path = d3.geoPath(proj), y1 = proj([0, 23.4])[1], y2 = proj([0, -23.4])[1];
    svg.append('rect').attr('x', 0).attr('y', y1).attr('width', W).attr('height', y2 - y1).attr('fill', css('--ink')).attr('opacity', .04);
    [y1, y2].forEach(y => svg.append('line').attr('x1', 0).attr('x2', W).attr('y1', y).attr('y2', y).attr('stroke', css('--mute')).attr('stroke-dasharray', '2 3').attr('stroke-width', .6));
    svg.append('g').selectAll('path').data(topojson.feature(topo, topo.objects.countries).features).join('path').attr('d', path).attr('stroke', css('--bg')).attr('stroke-width', .4)
      .attr('fill', f => { const d = byName[f.properties.name]; return d ? css(REG[d[3]].t) : css('--land'); });
    const g = svg.append('g').selectAll('g').data(D).join('g').attr('class', 'mk').attr('tabindex', 0).attr('role', 'button').attr('aria-label', d => d[1] + ' 보기').attr('transform', d => { const p = proj(d[4]); return `translate(${p[0]},${p[1]})`; });
    const pick = (e, d) => { st.o = st.o === d[0] ? null : d[0]; render(); $('mlist').scrollIntoView({ behavior: 'smooth', block: 'start' }); };
    g.on('click', pick).on('keydown', (e, d) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(e, d); } });
    g.append('circle').attr('r', 13).attr('fill', 'transparent');
    g.append('circle').attr('class', 'ring').attr('r', 10.5).attr('fill', 'none').attr('stroke', css('--ink')).attr('stroke-width', 1.6).attr('opacity', 0);
    g.append('circle').attr('r', 7.5).attr('fill', d => css(REG[d[3]].c)).attr('stroke', css('--bg')).attr('stroke-width', 1.5);
    g.append('text').text(d => d[0]).attr('text-anchor', 'middle').attr('dy', '.36em');
    render();
  }
  /* ---------- 기록 폼 ---------- */
  function drawStars() { $('f-stars').innerHTML = [1, 2, 3, 4, 5].map(i => `<button type="button" role="radio" aria-checked="${i === rating}" aria-label="${i}점" class="${i <= rating ? 'on' : ''}" data-s="${i}">★</button>`).join(''); $('f-stars').querySelectorAll('button').forEach(b => b.onclick = () => { const v = +b.dataset.s; rating = rating === v ? 0 : v; drawStars(); }); }
  function openForm(rec, origin) {
    editing = rec || null; $('dlgt').textContent = rec ? '기록 수정' : '원두 기록하기';
    $('f-origin').value = String(rec ? rec.origin : (origin || st.o || 1)); $('f-other').value = rec?.other || ''; $('f-otherwrap').hidden = $('f-origin').value !== '0';
    $('f-proc').value = rec?.proc || ''; $('f-roaster').value = rec?.roaster || ''; $('f-name').value = rec?.name || ''; $('f-var').value = rec?.variety || '';
    $('f-date').value = rec?.date || today(); $('f-memo').value = rec?.memo || ''; rating = rec?.rating || 0; drawStars(); $('f-err').textContent = '';
    $('f-cancel').textContent = rec ? '삭제' : '취소'; $('f-cancel').dataset.mode = rec ? 'del' : 'cancel';
    const dlg = $('dlg'); if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
  }
  const closeForm = () => { const dlg = $('dlg'); if (dlg.open) { typeof dlg.close === 'function' ? dlg.close() : dlg.removeAttribute('open'); } };
  function initForm() {
    $('f-origin').innerHTML = D.map(d => `<option value="${d[0]}">${d[1]}</option>`).join('') + '<option value="0">기타 산지</option>';
    $('f-proc').innerHTML = '<option value="">모름</option>' + Object.entries(P).map(([k, p]) => `<option value="${k}">${p.n}</option>`).join('');
    $('varlist').innerHTML = VARS.flatMap(v => [v.n, ...v.al.filter(a => /[가-힣]/.test(a))]).map(n => `<option value="${esc(n)}">`).join('');
    $('f-origin').onchange = () => { $('f-otherwrap').hidden = $('f-origin').value !== '0'; };
    $('dlg').addEventListener('click', e => { if (e.target === $('dlg')) closeForm(); });
    $('f-cancel').onclick = () => {
      if ($('f-cancel').dataset.mode !== 'del' || !editing) return closeForm();
      if (!confirm('이 기록을 삭제할까요?')) return;
      recs = recs.filter(r => r.id !== editing.id); Store.set('mapRecs', recs); closeForm(); render(); };
    $('frm').addEventListener('submit', e => {
      e.preventDefault();
      const origin = +$('f-origin').value, roaster = $('f-roaster').value.trim(), name = $('f-name').value.trim(), other = $('f-other').value.trim();
      if (!roaster && !name) { $('f-err').textContent = '로스터리나 원두 이름 중 하나는 적어 주세요.'; return; }
      if (origin === 0 && !other) { $('f-err').textContent = '산지 이름을 적어 주세요.'; return; }
      const body = { id: editing ? editing.id : 'm' + Date.now().toString(36), origin, other: origin === 0 ? other : '', proc: $('f-proc').value, roaster, name, variety: $('f-var').value.trim(), date: $('f-date').value || '', rating, memo: $('f-memo').value.trim(), createdAt: editing?.createdAt || Date.now() };
      recs = editing ? recs.map(r => r.id === editing.id ? body : r) : [body].concat(recs);
      if (Store.set('mapRecs', recs)) { closeForm(); render(); toast('기록했어요.'); }
    });
    $('mfab').onclick = () => openForm(null, st.o || 1);
  }
  return { setFarms(x) { if (x && Array.isArray(x.farms)) FARMS = x; }, show() { if (!drawn) { drawn = true; recs = Store.get('mapRecs', []); guides(); farms(); initForm(); render(); drawMap(); } else { recs = Store.get('mapRecs', []); render(); } } };
})();
