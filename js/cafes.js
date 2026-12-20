/* cafes.js — 커피 맛집 리스트 (영상 기준) + 내가 추가한 카페 + 가봤어요/가볼래요 표시
   - 메뉴(m)·리뷰 요약(hi/lo)·출처(src)는 tools/cafes.py의 INFO에서 와요 (블로그·매거진에서 확인된 것만, 원문 대신 요약)
   - 사진은 남의 사진을 퍼 오지 않고: 네이버 지도·구글 지도·블로그 리뷰 바로가기 + 내가 찍은 사진(이 기기 IndexedDB에만 저장) */
'use strict';
const CafePhotos = (() => {
  const DB = 'ct-photos', OS = 'cafe', MAX = 6;
  let dbp = null;
  const open = () => dbp || (dbp = new Promise((res, rej) => { try { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore(OS); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); } catch (e) { rej(e); } }));
  async function get(key) { try { const db = await open(); return await new Promise(res => { const q = db.transaction(OS).objectStore(OS).get(key); q.onsuccess = () => res(Array.isArray(q.result) ? q.result : []); q.onerror = () => res([]); }); } catch (e) { return []; } }
  async function put(key, arr) { const db = await open(); return new Promise((res, rej) => { const t = db.transaction(OS, 'readwrite'); arr.length ? t.objectStore(OS).put(arr, key) : t.objectStore(OS).delete(key); t.oncomplete = () => res(true); t.onerror = () => rej(t.error); }); }
  /* 긴 변 1000px JPEG로 줄여서 저장 (폰 사진 그대로면 금방 꽉 차요) */
  function shrink(file) {
    return new Promise((res, rej) => {
      const url = URL.createObjectURL(file), img = new Image();
      img.onload = () => { const s = Math.min(1, 1000 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', .78)); };
      img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('img')); }; img.src = url;
    });
  }
  async function add(key, files) {
    const cur = await get(key), room = MAX - cur.length; if (room <= 0) return { added: 0, full: true };
    let added = 0; for (const f of [...files].filter(f => /^image\//.test(f.type)).slice(0, room)) { try { cur.push({ src: await shrink(f), at: Date.now() }); added++; } catch (e) { } }
    await put(key, cur); return { added, full: cur.length >= MAX };
  }
  async function del(key, i) { const cur = await get(key); cur.splice(i, 1); await put(key, cur); }
  return { get, add, del, MAX };
})();

const Cafes = (() => {
  let LIST = [], st = { g: 'all', q: '', mark: 'all', info: 'all' };
  const marks = () => Store.get('cafeMarks', {});
  const keyOf = c => c.n + '|' + c.c;
  const place = c => c.n + (c.c && c.c !== '-' && !c.c.includes('확인') ? ' ' + c.c.split(' ')[0] : '');
  const mapUrl = c => 'https://map.naver.com/p/search/' + encodeURIComponent(place(c));
  const gmapUrl = c => 'https://www.google.com/maps/search/' + encodeURIComponent(place(c) + (c.g === '해외' ? '' : ' 카페'));
  const blogUrl = c => 'https://search.naver.com/search.naver?where=blog&query=' + encodeURIComponent(place(c) + ' 메뉴 후기');
  const hasInfo = c => !!((c.m && c.m.length) || c.hi || c.lo || c.nt);
  function all() { return LIST.concat(Store.get('myCafes', []).map(c => Object.assign({ mine: true }, c))); }
  function infoHTML(c) {
    if (!hasInfo(c)) return '';
    const menu = (c.m || []).map(([n, p, sig]) => `<li><span class="mn">${esc(n)}${sig ? `<span class="msig">${sig === '시그니처' ? '시그니처' : '대표'}</span>` : ''}</span><span class="mp">${p ? esc(p) : '<small>가격 확인</small>'}</span></li>`).join('');
    const src = (c.src || []).filter(okUrl).slice(0, 3).map((u, i) => `<a href="${esc(u)}" target="_blank" rel="noopener">출처${(c.src || []).length > 1 ? ' ' + (i + 1) : ''}</a>`).join(' · ');
    return `<details class="cinfo"><summary>메뉴${c.m && c.m.length ? ' ' + c.m.length : ''} · 리뷰 요약</summary>
      ${menu ? `<ul class="cmenu">${menu}</ul>` : ''}
      ${c.hi ? `<div class="crv hi"><b>좋았다는 평</b>${esc(c.hi)}</div>` : ''}
      ${c.lo ? `<div class="crv lo"><b>아쉽다는 평</b>${esc(c.lo)}</div>` : ''}
      ${c.nt ? `<div class="crv nt">${esc(c.nt)}</div>` : ''}
      <p class="src">${c.asof ? esc(c.asof) + ' 기준, ' : ''}블로그·매거진 글을 요약했어요. 메뉴·가격은 바뀔 수 있어요.${src ? ' ' + src : ''}</p></details>`;
  }
  function cafeList(A, M) {
    const q = st.q.trim().toLowerCase();
    return A.filter(c => (st.g === 'all' || c.g === st.g) && (st.mark === 'all' || M[keyOf(c)] === st.mark) && (st.info === 'all' || hasInfo(c)) && (!q || (c.n + c.c + c.d + (c.m || []).map(x => x[0]).join('')).toLowerCase().includes(q)));
  }
  function cafeRows(list, M) {
    return list.map(c => { const k = keyOf(c), m = M[k]; return `<li class="citem${c.off ? ' off' : ''}">
      <div class="chead"><b>${esc(c.n)}</b>${c.off ? '<span class="badge">영업 종료 언급</span>' : ''}${c.chk ? '<span class="badge" title="자동 자막에서 뽑은 이름이라 철자가 다를 수 있어요">이름 확인</span>' : ''}${c.mine ? '<span class="badge v">내가 추가</span>' : ''}</div>
      <div class="cmeta">${esc(c.g)} · ${esc(c.c)}${c.k ? ' · ' + esc(c.k) : ''}</div>
      ${c.d ? `<div class="notes">${esc(c.d)}</div>` : ''}
      ${infoHTML(c)}
      <div class="cph" data-ph="${esc(k)}"></div>
      <div class="bact">
       <button type="button" class="tbtn sm" data-mk="${esc(k)}" data-v="w" aria-pressed="${m === 'w'}">가볼래요</button>
       <button type="button" class="tbtn sm" data-mk="${esc(k)}" data-v="v" aria-pressed="${m === 'v'}">가봤어요</button>
       <label class="tbtn sm phadd">내 사진<input type="file" accept="image/*" multiple data-phadd="${esc(k)}" hidden></label>
       ${c.yt ? `<a class="tbtn sm" href="${esc(c.yt)}" target="_blank" rel="noopener">영상</a>` : ''}
       ${c.mine ? `<button type="button" class="tbtn sm danger" data-cdel="${esc(c.id)}">삭제</button>` : ''}</div>
      <div class="clinks"><span>사진·메뉴·리뷰 보기</span><a href="${mapUrl(c)}" target="_blank" rel="noopener">네이버 지도</a><a href="${gmapUrl(c)}" target="_blank" rel="noopener">구글 지도</a><a href="${blogUrl(c)}" target="_blank" rel="noopener">블로그 후기</a></div></li>`; }).join('') || '<li class="empty">조건에 맞는 카페가 없어요.</li>';
  }
  function bindRows() {
    $('clist').querySelectorAll('[data-mk]').forEach(b => b.onclick = () => { const M2 = marks(), k = b.dataset.mk; if (M2[k] === b.dataset.v) delete M2[k]; else M2[k] = b.dataset.v; Store.set('cafeMarks', M2); draw(); });
    $('clist').querySelectorAll('[data-cdel]').forEach(b => b.onclick = () => { if (!confirm('이 카페를 지울까요?')) return; Store.set('myCafes', Store.get('myCafes', []).filter(c => c.id !== b.dataset.cdel)); draw(); });
    $('clist').querySelectorAll('[data-phadd]').forEach(inp => inp.onchange = async () => {
      const k = inp.dataset.phadd; if (!inp.files || !inp.files.length) return;
      try { const r = await CafePhotos.add(k, inp.files); toast(r.added ? `사진 ${r.added}장을 저장했어요.${r.full ? ` (한 곳에 ${CafePhotos.MAX}장까지)` : ''}` : `한 곳에 ${CafePhotos.MAX}장까지 넣을 수 있어요.`); }
      catch (e) { toast('사진을 저장하지 못했어요. 저장 공간을 확인해 주세요.'); }
      inp.value = ''; drawPhotos(k);
    });
    $('clist').querySelectorAll('[data-ph]').forEach(el => drawPhotos(el.dataset.ph));
  }
  function draw() {
    const M = marks(), A = all();
    const groups = [...new Set(A.map(c => c.g))];
    const list = cafeList(A, M);
    const nVisit = Object.values(M).filter(v => v === 'v').length, nWant = Object.values(M).filter(v => v === 'w').length;
    $('cafeBody').innerHTML = `
     <div class="stats"><span><b>${A.length}</b>곳</span><span><b>${nVisit}</b>가봤어요</span><span><b>${nWant}</b>가볼래요</span></div>
     <div class="row" role="group" aria-label="지역">${['all'].concat(groups).map(g => `<button type="button" class="opt" data-cg="${esc(g)}" aria-pressed="${st.g === g}">${g === 'all' ? '전체' : esc(g)}</button>`).join('')}</div>
     <div class="row" role="group" aria-label="표시">${[['all', '모두'], ['w', '가볼래요'], ['v', '가봤어요']].map(([k, n]) => `<button type="button" class="opt sm" data-cm="${k}" aria-pressed="${st.mark === k}">${n}</button>`).join('')}<span class="gap"></span><button type="button" class="opt sm" data-ci="1" aria-pressed="${st.info !== 'all'}">메뉴 정보 있는 곳</button></div>
     <div class="box"><input id="cq" type="search" placeholder="카페·동네·메뉴 검색" value="${esc(st.q)}" aria-label="카페 검색"></div>
     <ul class="clist" id="clist">${cafeRows(list, M)}</ul>
     <details class="set"><summary>카페 직접 추가</summary>
      <form class="ed" id="cadd" novalidate>
       <div class="f"><label for="ca_n">이름</label><input id="ca_n" maxlength="40" required></div>
       <div class="two"><div class="f"><label for="ca_g">지역</label><input id="ca_g" maxlength="10" list="cglist" placeholder="통영"><datalist id="cglist">${groups.map(g => `<option value="${esc(g)}">`).join('')}</datalist></div>
        <div class="f"><label for="ca_c">동네</label><input id="ca_c" maxlength="20" placeholder="강구안"></div></div>
       <div class="f"><label for="ca_d">메모</label><input id="ca_d" maxlength="80" placeholder="필터 커피가 맛있음"></div>
       <div class="err" id="ca_err" role="alert"></div><button type="submit" class="go">추가</button></form></details>
     <p class="note">영상 속 카페 이름은 자동 자막에서 뽑은 것도 있어요. "이름 확인" 표시는 지도·영상으로 한 번 확인해 주세요. 영업 정보는 바뀔 수 있어요.<br>카페 사진은 다른 사람 사진이라 앱에 담지 않고 지도·블로그로 연결해요. "내 사진"으로 올린 사진은 이 기기에만 저장되고 백업 파일에는 안 들어가요.</p>`;
    document.querySelectorAll('[data-cg]').forEach(b => b.onclick = () => { st.g = b.dataset.cg; draw(); });
    document.querySelectorAll('[data-cm]').forEach(b => b.onclick = () => { st.mark = b.dataset.cm; draw(); });
    document.querySelectorAll('[data-ci]').forEach(b => b.onclick = () => { st.info = st.info === 'all' ? 'has' : 'all'; draw(); });
    /* 검색칸은 그대로 두고 목록만 다시 그려요 — 입력칸을 새로 만들면 한글 조합이 끊겨 'ㄱㅏㅁㅅㅏ'처럼 써져요 */
    $('cq').oninput = e => { st.q = e.target.value; const M2 = marks(); $('clist').innerHTML = cafeRows(cafeList(all(), M2), M2); bindRows(); };
    bindRows();
    $('cadd').onsubmit = e => {
      e.preventDefault(); const n = $('ca_n').value.trim(); if (!n) { $('ca_err').textContent = '이름을 적어 주세요.'; return; }
      const my = Store.get('myCafes', []); my.unshift({ id: 'c' + Date.now().toString(36), n, g: $('ca_g').value.trim() || '내 카페', c: $('ca_c').value.trim() || '-', d: $('ca_d').value.trim(), k: '카페' });
      if (Store.set('myCafes', my)) { toast('추가했어요.'); draw(); } };
  }
  async function drawPhotos(k) {
    const el = [...document.querySelectorAll('[data-ph]')].find(x => x.dataset.ph === k); if (!el) return;
    const ph = await CafePhotos.get(k);
    el.innerHTML = ph.map((p, i) => `<span class="phw"><img src="${p.src}" alt="내가 찍은 사진 ${i + 1}" data-big="${p.src}" data-alt="${esc(k.split('|')[0])} 사진" loading="lazy"><button type="button" class="phx" data-phdel="${i}" aria-label="사진 지우기">✕</button></span>`).join('');
    el.hidden = !ph.length;
    el.querySelectorAll('[data-phdel]').forEach(b => b.onclick = async () => { if (!confirm('이 사진을 지울까요?')) return; await CafePhotos.del(k, +b.dataset.phdel); drawPhotos(k); });
  }
  return { init(list) { LIST = list; }, draw };
})();
