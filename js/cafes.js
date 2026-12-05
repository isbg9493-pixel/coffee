/* cafes.js — 커피 맛집 리스트 (영상 기준) + 내가 추가한 카페 + 가봤어요/가볼래요 표시 */
'use strict';
const Cafes = (() => {
  let LIST = [], st = { g: 'all', q: '', mark: 'all' };
  const marks = () => Store.get('cafeMarks', {});
  const keyOf = c => c.n + '|' + c.c;
  const mapUrl = c => 'https://map.naver.com/p/search/' + encodeURIComponent(c.n + (c.c && c.c !== '-' && !c.c.includes('확인') ? ' ' + c.c.split(' ')[0] : ''));
  function all() { return LIST.concat(Store.get('myCafes', []).map(c => Object.assign({ mine: true }, c))); }
  function draw() {
    const M = marks(), q = st.q.trim().toLowerCase(), A = all();
    const groups = [...new Set(A.map(c => c.g))];
    const list = A.filter(c => (st.g === 'all' || c.g === st.g) && (st.mark === 'all' || M[keyOf(c)] === st.mark) && (!q || (c.n + c.c + c.d).toLowerCase().includes(q)));
    const nVisit = Object.values(M).filter(v => v === 'v').length, nWant = Object.values(M).filter(v => v === 'w').length;
    $('cafeBody').innerHTML = `
     <div class="stats"><span><b>${A.length}</b>곳</span><span><b>${nVisit}</b>가봤어요</span><span><b>${nWant}</b>가볼래요</span></div>
     <div class="row" role="group" aria-label="지역">${['all'].concat(groups).map(g => `<button type="button" class="opt" data-cg="${esc(g)}" aria-pressed="${st.g === g}">${g === 'all' ? '전체' : esc(g)}</button>`).join('')}</div>
     <div class="row" role="group" aria-label="표시">${[['all', '모두'], ['w', '가볼래요'], ['v', '가봤어요']].map(([k, n]) => `<button type="button" class="opt sm" data-cm="${k}" aria-pressed="${st.mark === k}">${n}</button>`).join('')}</div>
     <div class="box"><input id="cq" type="search" placeholder="카페·동네 검색" value="${esc(st.q)}" aria-label="카페 검색"></div>
     <ul class="clist">${list.map(c => { const k = keyOf(c), m = M[k]; return `<li class="citem${c.off ? ' off' : ''}">
      <div class="chead"><b>${esc(c.n)}</b>${c.off ? '<span class="badge">영업 종료 언급</span>' : ''}${c.chk ? '<span class="badge" title="자동 자막에서 뽑은 이름이라 철자가 다를 수 있어요">이름 확인</span>' : ''}${c.mine ? '<span class="badge v">내가 추가</span>' : ''}</div>
      <div class="cmeta">${esc(c.g)} · ${esc(c.c)}${c.k ? ' · ' + esc(c.k) : ''}</div>
      ${c.d ? `<div class="notes">${esc(c.d)}</div>` : ''}
      <div class="bact">
       <button type="button" class="tbtn sm" data-mk="${esc(k)}" data-v="w" aria-pressed="${m === 'w'}">가볼래요</button>
       <button type="button" class="tbtn sm" data-mk="${esc(k)}" data-v="v" aria-pressed="${m === 'v'}">가봤어요</button>
       <a class="tbtn sm" href="${mapUrl(c)}" target="_blank" rel="noopener">지도</a>
       ${c.yt ? `<a class="tbtn sm" href="${esc(c.yt)}" target="_blank" rel="noopener">영상</a>` : ''}
       ${c.mine ? `<button type="button" class="tbtn sm danger" data-cdel="${esc(c.id)}">삭제</button>` : ''}</div></li>`; }).join('') || '<li class="empty">조건에 맞는 카페가 없어요.</li>'}</ul>
     <details class="set"><summary>카페 직접 추가</summary>
      <form class="ed" id="cadd" novalidate>
       <div class="f"><label for="ca_n">이름</label><input id="ca_n" maxlength="40" required></div>
       <div class="two"><div class="f"><label for="ca_g">지역</label><input id="ca_g" maxlength="10" list="cglist" placeholder="통영"><datalist id="cglist">${groups.map(g => `<option value="${esc(g)}">`).join('')}</datalist></div>
        <div class="f"><label for="ca_c">동네</label><input id="ca_c" maxlength="20" placeholder="강구안"></div></div>
       <div class="f"><label for="ca_d">메모</label><input id="ca_d" maxlength="80" placeholder="필터 커피가 맛있음"></div>
       <div class="err" id="ca_err" role="alert"></div><button type="submit" class="go">추가</button></form></details>
     <p class="note">영상 속 카페 이름은 자동 자막에서 뽑은 것도 있어요. "이름 확인" 표시는 지도·영상으로 한 번 확인해 주세요. 영업 정보는 바뀔 수 있어요.</p>`;
    document.querySelectorAll('[data-cg]').forEach(b => b.onclick = () => { st.g = b.dataset.cg; draw(); });
    document.querySelectorAll('[data-cm]').forEach(b => b.onclick = () => { st.mark = b.dataset.cm; draw(); });
    $('cq').oninput = e => { st.q = e.target.value; const pos = e.target.selectionStart; draw(); const n = $('cq'); n.focus(); try { n.setSelectionRange(pos, pos); } catch (x) { } };
    document.querySelectorAll('[data-mk]').forEach(b => b.onclick = () => { const M2 = marks(), k = b.dataset.mk; if (M2[k] === b.dataset.v) delete M2[k]; else M2[k] = b.dataset.v; Store.set('cafeMarks', M2); draw(); });
    document.querySelectorAll('[data-cdel]').forEach(b => b.onclick = () => { if (!confirm('이 카페를 지울까요?')) return; Store.set('myCafes', Store.get('myCafes', []).filter(c => c.id !== b.dataset.cdel)); draw(); });
    $('cadd').onsubmit = e => {
      e.preventDefault(); const n = $('ca_n').value.trim(); if (!n) { $('ca_err').textContent = '이름을 적어 주세요.'; return; }
      const my = Store.get('myCafes', []); my.unshift({ id: 'c' + Date.now().toString(36), n, g: $('ca_g').value.trim() || '내 카페', c: $('ca_c').value.trim() || '-', d: $('ca_d').value.trim(), k: '카페' });
      if (Store.set('myCafes', my)) { toast('추가했어요.'); draw(); } };
  }
  return { init(list) { LIST = list; }, draw };
})();
