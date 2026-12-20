# 오늘의 커피 — 작업 규칙

광호의 개인 핸드드립 웹앱. "오늘의 커피"(분쇄도·레시피)와 "커피 맛지도"(산지·가공·원두 기록)를 합친 통합본이에요.
GitHub Pages로 배포: https://isbg9493-pixel.github.io/coffee/ (main 브랜치 루트)

## 구조
- `index.html` — 화면 뼈대, 하단 탭 4개(오늘·레시피·분쇄도·탐색). 탐색은 위쪽 버튼으로 취향·맛지도·카페를 고름(`#subnav`, 마지막 고른 곳 `ct.sub`)
- 오늘 탭 = "한 잔 카드": 원두 검색 → 조건 한 줄 요약(바꾸기로 펼침) → 결과 카드(분쇄·물·비율 큰 숫자 + 레시피 따라 내리기) → 자세한 분쇄도·레시피
- `css/app.css` — 디자인 토큰(Gowun Batang + IBM Plex Sans KR, 따뜻한 베이지·벽돌색), 라이트/다크
- `js/core.js` — 공용: 저장소(Store, localStorage `ct.` 접두사), 산지 D·가공 P·품종 VARS, 맛 분류 CAT, profile()
- `js/grind.js` — 코만단테 기준 그라인더 환산(K-Ultra·홀츠클로츠 E80·EK43·μm), 분쇄도 탭
- `js/brew.js` — 레시피 엔진(배전·가공·디카페인·피드백 반영), 오늘 탭, 레시피 탭(목록·상세·편집)
- `js/quiz.js` — 4축 취향 테스트(B/D·F/S·C/W·R/E) → 유형 이름, 원두·레시피 추천
- `js/map.js` — 맛지도(d3 + world-atlas CDN), 2026 핫한 농장 카드, 마셔본 원두 기록
- `js/bm.js` — 따라 내리기 화면(BrewMode.open): 타이머 원, "지금 Ng까지 부어 줘", 단계 자동 진행·진동·삐 소리·화면 꺼짐 방지, 단계마다 "붓는 중(~다 부을 시각)→기다리기" 구분, 레시피 시간이 지나도 타이머는 계속 흐르고 "다 내렸어"를 눌러야 멈춤(30분 넘으면 자동 정지), 끝나면 셨어요/좋았어요/썼어요 기록
- 시간 기준: 레시피 시간 = 그 물을 "붓기 시작"하는 시각, 타이머는 첫 물(뜸물) 붓기 시작과 동시에(brew.js TIMER_RULE). 붓는 시간은 `dur`, 없으면 양으로 어림(pourSec·timeLine)
- `js/rx.js` — 영상으로 레시피 추가: "☕ 커피앱으로 보내기" 북마클릿(유튜브에서 자막 받아 앱 `#rx`로 postMessage, 유튜브 origin만 받음) + 붙여넣은 스크립트(■ 제목/링크 형식 포함) 규칙 기반 파싱 → 레시피 편집 폼
- `js/cafes.js` — 커피 맛집 리스트, 가볼래요/가봤어요, 직접 추가, 메뉴·리뷰 요약(tools/cafe_info.py의 INFO), 내 사진(IndexedDB `ct-photos`, 기기에만·백업 제외), 네이버·구글 지도·블로그 바로가기
- `js/app.js` — 탭 이동, 데이터 로드, 백업·복원
- `data/*.json` — 생성 파일. 직접 고치지 말고 `tools/`의 파이썬을 고친 뒤 다시 생성
- `img/recipes/<id>.png` — 레시피 한판 요약 카드 (tools/cards.py로 생성)

## 데이터 수정 순서
1. `tools/recipes.py`·`tools/beans.py`·`tools/cafes.py`·`tools/farms.py`(2026 핫한 농장) 수정
2. 저장소 루트에서 `python3 tools/recipes.py && python3 tools/beans.py && python3 tools/cafes.py && python3 tools/farms.py && python3 tools/cards.py`
3. 레시피 id는 바꾸지 않기 (사용자의 수정본 `ov_<id>`·숨김·기록이 id에 묶여 있음)

## 규칙
- 빌드 도구 없이 순수 HTML/CSS/JS. 외부 라이브러리는 cdnjs·jsdelivr만.
- 사용자 데이터는 localStorage(`ct.*`)에만. 새 키를 만들면 `Store.keys`에 추가해 백업에 포함.
- 출력은 항상 `esc()`로 이스케이프. URL은 `okUrl()`로 https만 허용.
- 분쇄도 계산은 모두 코만단테 클릭을 거침. 레시피의 `c`는 약배전 기준 코만단테 클릭.
- 맛 기준: 레시피 `taste`(acid 산미·향 / sweet 단맛 / body 바디·진하게 / clean 깔끔, 최대 3개)는 tools/recipes.py가 설명 문구로 자동으로 달고 TASTE_FIX로 손봄. 오늘 탭 "원하는 맛"을 고르면 맞는 레시피가 앞으로 오고 분쇄 ±1·온도 ±1~2°C(TADJ) 조정, 4:6 계열은 앞 40% 나누는 비율을 바꿈
- 영상 자동자막에서 뽑은 레시피·카페 이름은 정확하지 않을 수 있음 → 카페는 `chk:true`, 레시피는 출처 영상 링크 유지.
- 원두 카탈로그는 언스페셜티 기준, 매월 1일·15일 06:48(KST) 예약 작업이 자동 갱신 (tools/beans.py의 B·PICK·PB 교체 → data/beans.json 재생성 → main에 push).
  - 판매 원두: https://unspecialty.com/product/all_beans.html?cate_no=85
  - 월픽: https://unspecialty.com/product/monthly_pick.html?cate_no=79 의 맨 위 "N월 커피 월픽" 상품 → PICK(label·pid·roaster·from·to·url), 그 상품 옵션 원두 → PB(번호 PICK.pid*1000+n)
  - 월픽 로스터리 원두와 PB는 beans.json에서 월픽=1 → 앱 곳곳에 "N월 월픽" 배지. PICK.to가 지나면 앱이 배지를 자동으로 숨김
  - OLD(판매 종료 보관함): 몰에서 사라진 원두도 이미 산 사람이 계속 고를 수 있게 절대 지우지 않음. B에서 빠진 원두·지난 달 PB는 OLD로 옮김(지난 월픽 옵션은 `opts(상품번호, 로스터리, "N월 월픽", [이름…])`)
  - 판매 종료 원두는 오늘 탭 검색·자동완성에만 나오고(회색 "판매 종료" 배지), 맛지도 판매 목록·농장·취향 추천에서는 빠짐(`onSale()`)
- 카페 사진은 남의 사진을 앱에 담지 않음(저작권) → 지도·블로그 링크 + 사용자가 찍은 사진만. 리뷰는 원문 복사 없이 요약, 확인된 것만 적고 모르면 비워 둠
- 코드 응답은 항상 파일 전체로, 반말 친근한 한국어 UI 문구 유지.

## 다음에 해 볼 것
- Firebase(Realtime DB·익명 로그인) 동기화: 지금은 기기별 저장 + 백업 파일로 옮기기
- 사용자 레시피도 카드 이미지를 브라우저 canvas로 만들기

## 디자인 기준 (2026-12-20 Apple 디자인 검토)
- 흰 글씨 버튼·배지는 배경 대비 4.5:1 이상. 밝은 초록·민트·주황·분홍 바탕에는 진한 글씨를 쓰거나 바탕을 어둡게 한다.
- 학생 화면에서 확대 막기(user-scalable=no, maximum-scale=1) 금지. 꼭 막아야 하면 이유를 이 파일에 적는다.
- 본문 글씨 16px 이상, 보조 글씨도 12px 이상(가능하면 13px).
- 교실 TV 화면 글씨는 clamp()로 화면 크기에 맞춰 키운다.
