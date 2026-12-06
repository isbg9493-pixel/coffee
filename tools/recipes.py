# 레시피 데이터 원본: python3 recipes.py → data/recipes.json
import json, os

def S(t, g, a, d='', m='', fl='', h='', dur='', plus=False):
    return {"t": t, "g": g, "a": a, "d": d, "m": m.split() if m else [], "fl": fl, "h": h, "dur": dur, "plus": plus}

def R(id, n, by, drip, dose, water, temp, c, steps, **kw):
    r = {"id": id, "n": n, "by": by, "drip": drip, "dose": dose, "water": water, "temp": temp, "c": c, "steps": steps}
    r.update(kw)
    return r

YT = "https://youtu.be/"
L = []

# ───────── 기존 "오늘의 커피" 기본 레시피 ─────────
L.append(R("tetsu46", "4:6 메소드", "테츠 카스야, 2016 월드 브루어스컵 우승", ["v60", "origami"], 20, 300, 93, 28, [
    S(0, 50, "뜸 겸 첫 물 (단맛·산미)", "가루 전체가 젖게 붓고 표면 물이 빠질 때까지 기다려요.", "bloom spiral", "mid", "mid", "10초 안팎"),
    S(45, 120, "두 번째 물", "첫 물과 합쳐 전체의 40%. 이 두 번의 비율이 산미와 단맛을 정해요.", "spiral", "mid", "mid", "10초 안팎"),
    S(90, 210, "농도 물", "여기부터 남은 60%를 같은 양으로 나눠 부어요. 나눌수록 진해져요.", "spiral", "mid", "mid"),
    S(135, 300, "마지막 물", "앞 물이 거의 빠지면 같은 방식으로.", "spiral", "mid", "mid"),
    S(210, None, "드리퍼 빼기", "3:30쯤 물이 다 빠지면 빼요.", "wait")],
    tempRoast={"light": 93, "medium": 88, "dark": 83}, ver=True,
    why="앞 40%의 두 번 나누는 비율로 맛의 방향을, 뒤 60%를 몇 번 나누느냐로 농도를 정해요.",
    cNote="원문은 \"중간보다 굵게\"라 코만단테 28클릭으로 잡았어요.",
    src=["https://honestcoffeeguide.com/brew-recipes/tetsu-kasuya-4-6-method/", "Honest Coffee Guide"], tags=["입문", "핫"]))

L.append(R("tetsu46_video_hot", "4:6 영상판 핫", "테츠 카스야 (유튜브 영상 기준)", ["v60", "origami"], 20, 300, 93, 30, [
    S(0, 50, "1번 물 (단맛 조절)", "50g을 5~6초 안에 빠르게. 가운데에서 바깥으로 원을 그리며 다 적셔요.", "bloom spiral fast", "thick", "mid", "5~6초"),
    S(45, 120, "2번 물 (단맛 조절)", "70g을 같은 방식으로. 1번과 합쳐 40%.", "spiral fast", "thick", "mid", "6~7초"),
    S(90, 180, "3번 물 (농도)", "60g. 앞 물이 거의 빠졌는지 보고 부어요.", "spiral fast", "thick", "mid"),
    S(135, 240, "4번 물 (농도)", "60g 같은 방식으로.", "spiral fast", "thick", "mid"),
    S(180, 300, "5번 물 (농도)", "마지막 60g. 젓거나 돌리지 않아요.", "spiral fast", "thick", "mid"),
    S(210, None, "드리퍼 빼기", "3:30쯤 물이 조금 남아 있어도 빼요.", "cut")],
    tempRoast={"light": 93, "medium": 88, "dark": 83},
    why="아주 굵게 갈고 빠르게 부어 물살로 섞는 방식이라 따로 젓지 않아도 깔끔해요. 첫 물이 적으면 단맛, 많으면 산미 쪽이에요.",
    cNote="프렌치프레스에 가까울 만큼 굵게. 45초 간격 안에 물이 거의 빠지면 맞는 굵기예요.",
    src=[YT + "ewqza63GXh0", "안스타 · 테츠 카스야"], tags=["핫"]))

L.append(R("tetsu46_video_ice", "4:6 영상판 아이스", "테츠 카스야 (유튜브 영상 기준)", ["v60", "origami"], 20, 150, 93, 26, [
    S(0, 30, "1번 물 (뜸 겸 단맛)", "30g을 붓고 드리퍼를 살짝 돌려요.", "bloom spiral swirl", "mid", "low"),
    S(45, 60, "2번 물", "30g. 붓고 살짝 돌려요.", "spiral swirl", "mid", "low"),
    S(90, 90, "3번 물 (농도)", "30g.", "spiral swirl", "mid", "low"),
    S(135, 120, "4번 물", "30g.", "spiral swirl", "mid", "low"),
    S(180, 150, "5번 물", "마지막 30g.", "spiral swirl", "mid", "low"),
    S(210, None, "섞고 마시기", "서버를 돌려 얼음과 섞어요.", "wait")],
    ice=True, iceG=150, pre="서버에 얼음 150g을 미리 깔아요.", tempRoast={"light": 93, "medium": 88, "dark": 83},
    why="뜨거운 물 절반, 얼음 절반. 4:6 원리 그대로 얼음 위로 바로 떨어뜨려 향을 지켜요.",
    cNote="핫보다 곱게, 일반 핸드드립보다 살짝 굵게.", tags=["아이스"]))

L.append(R("hoffmann", "호프만 V60", "제임스 호프만", ["v60", "origami"], 15, 250, 100, 22, [
    S(0, 30, "뜸", "원두 2배 물을 붓고 바로 드리퍼를 돌려 마른 덩어리가 없게. 0:45까지 기다려요.", "bloom spiral swirl", "mid", "mid", "5~10초"),
    S(45, 150, "첫 번째 큰 물", "1:15까지 30초 동안 전체의 60%를 원을 그리며.", "circle", "mid", "mid", "30초"),
    S(75, 250, "두 번째 큰 물", "1:45까지 나머지를 가운데로 부드럽게, 수위를 높게.", "center", "thin", "low", "30초"),
    S(105, None, "젓고 돌리기", "한 방향 한 번, 반대 방향 한 번 저은 뒤 살짝 돌려 평평하게.", "stir swirl"),
    S(210, None, "끝", "3:30쯤 다 빠지면 끝.", "wait")],
    ver=True, fixedTemp=True, why="크게 두 번 나눠 붓고 스월로 고르게 추출해요.", cNote="원문은 \"중간보다 곱게\"라 22클릭.",
    src=["https://honestcoffeeguide.com/brew-recipes/james-hoffmann-v60/", "Honest Coffee Guide"], tags=["핫"]))

L.append(R("hoffmann1cup", "호프만 1컵 V60", "제임스 호프만 \"A Better 1 Cup V60\"", ["v60", "origami"], 15, 250, 100, 22, [
    S(0, 50, "뜸", "10초 동안 50g, 바로 5초 동안 드리퍼를 돌려요.", "bloom spiral swirl", "mid", "mid", "10초"),
    S(45, 100, "두 번째 물", "가운데 위주로 원을 그리며 50g.", "spiral", "mid", "mid", "15초"),
    S(70, 150, "세 번째 물", "50g.", "spiral", "mid", "mid", "10초"),
    S(90, 200, "네 번째 물", "50g.", "spiral", "mid", "mid", "10초"),
    S(110, 250, "마지막 물", "50g. 붓고 드리퍼를 돌려 평평하게.", "spiral swirl", "mid", "mid", "10초"),
    S(180, None, "끝", "3:00쯤 끝.", "wait")],
    ver=True, fixedTemp=True, why="1인분은 물이 빨리 빠지기 쉬워 50g씩 다섯 번 나눠요.",
    src=["https://aeroprecipe.com/recipes/james-hoffmann-better-1-cup-v60-technique", "AeroPrecipe"], tags=["핫", "1인분"]))

L.append(R("hoffmann_immersion", "호프만 스위치 침출", "제임스 호프만 방식 (「홈카페 졸업 가이드북」)", ["switch", "clever"], 20, 300, 100, 26, [
    S(0, 300, "물 먼저 (닫힘)", "스위치를 닫고 뜨거운 물 300g을 한 번에.", "close fast", "thick", "mid"),
    S(10, None, "원두 넣고 젓기", "원두를 물 위에 붓고 3~4번 가볍게 저어요.", "stir"),
    S(180, None, "열기", "3~4분 뒤 스위치를 열어요.", "open"),
    S(240, None, "끝", "다 빠지면 끝.", "wait")],
    fixedTemp=True, why="물에 가루를 담가 우리는 방식이라 누가 내려도 일정해요.", tags=["간편", "핫"]))

L.append(R("bebrave", "비브레이브 198765", "비브레이브 (안스타 출연)", ["v60", "origami"], 18, 270, 93, 19, [
    S(0, 100, "첫 물 (뜸 없음)", "시작하자마자 100g. 뜸이 첫 물 안에 들어 있어요.", "spiral", "mid", "mid", "15초 안팎"),
    S(32, 190, "두 번째 물", "0:30~0:35에 90g.", "spiral", "mid", "mid"),
    S(65, 270, "마지막 물", "1:00~1:10, 수위가 빠지면 80g.", "spiral", "mid", "mid"),
    S(130, None, "드리퍼 빼기", "2:00~2:20에 빼요.", "cut")],
    ver=True, why="뜸 없이 첫 물을 크게 부어 초반 향을 뽑아요. 캐릭터가 선명하고 클린컵이 좋아요.",
    cNote="EK43 7.5~8.5 → 코만단테 약 19클릭.", note="내추럴은 10~20% 물을 더해(가수) 마셔요.",
    src=[YT + "iIvzsjICTvA", "안스타 · 비브레이브 1부"], tags=["핫", "향"]))

L.append(R("bebrave_ice", "비브레이브 아이스", "비브레이브 (안스타 출연)", ["v60", "origami"], 23, 180, 93, 18, [
    S(0, 70, "첫 물", "70g, 뜸 포함.", "spiral", "mid", "mid"),
    S(32, 130, "두 번째 물", "60g.", "spiral", "mid", "mid"),
    S(65, 180, "마지막 물", "50g.", "spiral", "mid", "mid"),
    S(110, None, "얼음 잔에", "1:40~2:00에 끝내고, 얼음 가득한 잔에 부어요.", "wait")],
    ice=True, why="원두를 늘리고 물을 줄여 진한 원액을 얼음에 바로 식혀요.", note="서버는 예열하지 않고 드리퍼만 예열해요. 5~10% 가수.",
    src=[YT + "iIvzsjICTvA", "안스타 · 비브레이브 1부"], tags=["아이스"]))

L.append(R("george", "조지 펑 온도 2단계", "조지 펑, 2025 월드 브루어스컵 우승", ["v60", "orea"], 15, 210, 96, 20, [
    S(0, 30, "뜸 (96°C)", "시계 반대 방향 세 바퀴, 6초.", "bloom circle", "thin", "low", "6초"),
    S(30, 120, "두 번째 물 (96°C)", "원을 그리며 10초 동안 90g.", "circle", "mid", "mid", "10초"),
    S(70, 210, "마지막 물 (80°C)", "주전자를 80°C로 식혀 가운데 아주 낮고 가늘게 90g.", "temp melo center", "thin", "low"),
    S(105, None, "끝", "1:45쯤 끝. 65°C까지 식혀 마셔요.", "wait")],
    ver=True, fixedTemp=True, why="앞은 뜨겁게 향을, 마지막은 80°C로 쓴맛을 막아요.",
    src=["https://www.slowpoursupply.co/blogs/journal/2025-world-brewers-cup-champion-george-pengs-solo-dripper-recipe", "Slow Pour Supply"], tags=["핫"]))

L.append(R("kalita255", "칼리타 2-5-5", "칼리타 웨이브 전통 방식", ["kalita"], 20, 100, 94, 25, [
    S(0, 40, "뜸", "원두 2배 물로 적시고 40초.", "bloom spiral", "thin", "low"),
    S(40, 100, "본 추출", "커피층 바로 위에서 가늘게, 가운데 위주로.", "center", "thin", "low"),
    S(120, None, "커팅", "2:00~3:30 사이 다 빠지기 전에 빼요.", "cut"),
    S(None, 100, "물 섞기", "같은 양의 물(아이스면 얼음)을 섞어요.", "bypass", plus=True)],
    bypass=100, why="진한 원액만 뽑고 물을 타서 뒤쪽 쓴맛을 걸러요.", tags=["원액", "핫"]))

L.append(R("martin", "오레아 V4 우승 레시피", "마틴 뷜플, 2024 월드 브루어스컵 우승", ["orea", "kalita"], 17, 270, 93, 23, [
    S(0, 60, "뜸", "멜로드립을 원형으로 움직이며.", "bloom melo circle", "mid", "low"),
    S(40, 120, "두 번째 물", "60g.", "melo circle", "mid", "low"),
    S(80, 170, "세 번째 물", "50g.", "melo circle", "mid", "low"),
    S(120, 270, "마지막 물", "100g.", "melo circle", "mid", "low"),
    S(140, None, "끝", "2:20~2:25 끝.", "wait")],
    ver=True, why="물살을 줄여 곱게 갈아도 잡미 없이 뽑아요.", cNote="원문: 코만단테 21~25클릭(490μm).",
    src=["https://europeancoffeetrip.com/winning-pour-over-recipe-martin-woelfl/", "European Coffee Trip"], tags=["핫"]))

L.append(R("tetsuSwitch", "스위치 하이브리드", "테츠 카스야", ["switch"], 20, 280, 93, 22, [
    S(0, 60, "뜸 (93°C, 열림)", "가운데에서 바깥으로. 기다리는 동안 주전자를 70°C로.", "open bloom spiral temp", "mid", "mid"),
    S(30, 120, "두 번째 물 (열림)", "나선형으로 60g.", "spiral", "mid", "mid"),
    S(75, 280, "세 번째 물 (70°C, 닫힘)", "닫고 바로 붓기.", "close spiral center", "mid", "mid"),
    S(105, None, "열기", "10초 뒤 열어요.", "open"),
    S(180, None, "끝", "3:00쯤 닫아서 끝.", "close")],
    ver=True, fixedTemp=True, why="앞은 뜨겁게 여과, 뒤는 70°C 침출로 단맛을 뽑아요.",
    src=["https://honestcoffeeguide.com/brew-recipes/tetsu-kasuya-hybrid-method/", "Honest Coffee Guide"], tags=["핫"]))

L.append(R("tetsu_devil", "카스야 악마의 레시피", "테츠 카스야 (안스타 재현)", ["switch"], 20, 280, 92, 20, [
    S(0, 60, "뜸 (열림)", "가운데부터 60g, 30초.", "open bloom spiral", "mid", "mid"),
    S(30, 120, "1차 추출 (여과)", "60g. 바로 주전자에 찬물 약 250g을 더해 70°C로.", "spiral temp", "mid", "mid"),
    S(75, 280, "침출 (닫힘, 70°C)", "1:15에 닫고 160g.", "close spiral center", "mid", "mid"),
    S(105, None, "2차 추출 (열림)", "1:45에 열어요.", "open"),
    S(150, None, "끝", "2:30쯤 드리퍼를 빼요.", "wait")],
    ver=True, fixedTemp=True, why="향은 뜨거운 여과로, 단맛은 70°C 침출로. 1차 물이 다 빠진 뒤 닫는 게 포인트예요.",
    cNote="코만단테 20클릭(약 1,000~1,100μm).", src=[YT + "AG4Iwiup7N8", "안스타 · 테츠 카스야"],
    note="포트에 물을 70%만 채우고 시작해야 찬물을 더할 공간이 있어요.", tags=["핫"]))

L.append(R("tetsu_2025_hot", "카스야 2025 핫", "테츠 카스야 2025 (「홈카페 졸업 가이드북」)", ["switch"], 20, 300, 90, 28, [
    S(0, 40, "뜸 (닫힘, 90°C)", "빠르게 40g.", "close bloom fast", "mid", "mid"),
    S(40, 120, "열면서 붓기", "80g.", "open spiral", "mid", "mid"),
    S(70, 200, "천천히 붓기", "80g. 다 부으면 주전자에 찬물 200g.", "spiral temp", "thin", "low"),
    S(130, 300, "닫고 붓기 (70~80°C)", "100g.", "close spiral", "mid", "mid"),
    S(165, None, "열기", "", "open"), S(210, None, "끝", "3:30쯤.", "wait")],
    fixedTemp=True, why="앞은 향, 뒤는 낮은 온도 침출로 단맛과 질감.", tags=["핫"]))

L.append(R("switchIce", "스위치 아이스 4-8-8", "정리본 레시피", ["switch"], 20, 200, 95, 20, [
    S(0, 40, "뜸 (닫힘)", "40초.", "close bloom spiral", "mid", "mid"),
    S(40, 120, "두 번째 물 (열림)", "열면서 80g, 살짝 돌려요.", "open circle swirl", "mid", "mid"),
    S(70, 200, "세 번째 물", "가운데에 살포시 80g.", "center", "thin", "low"),
    S(130, None, "얼음에", "2:10~2:30에 얼음 잔에.", "wait")],
    ice=True, why="침출로 농도, 센터 푸어로 깔끔함.", tags=["아이스"]))

L.append(R("ice_488_v60", "챔피언 아이스 40-80-80", "「홈카페 졸업 가이드북」(김승백 4:8:8)", ["v60", "origami"], 20, 200, 95, 20, [
    S(0, 40, "뜸", "빠르게 붓고 40초.", "bloom fast", "mid", "mid"),
    S(40, 120, "두 번째 물", "원을 그리며 활발하게 80g, 끝나면 돌려요.", "circle swirl", "mid", "mid"),
    S(70, 200, "세 번째 물", "가운데에 살포시 80g.", "center", "thin", "low"),
    S(130, None, "얼음 잔에", "2:10~2:30.", "wait")],
    ice=True, pre="뜨거운 물 80g으로 드리퍼·서버·주둥이를 데워요.", why="서클 푸어로 농도, 센터로 잡미 줄이기.", tags=["아이스"]))

L.append(R("kalita_cheat", "칼리타 치트키 원액", "「홈카페 졸업 가이드북」", ["kalita"], 20, 100, 92, 27, [
    S(0, 35, "뜸", "원두 1.5~2배, 서버에 또르륵 떨어질 때까지.", "bloom spiral", "thin", "low"),
    S(40, 100, "본 추출", "원두 5배까지, 벽이 무너지지 않게.", "center", "thin", "low"),
    S(120, None, "커팅", "원액 60~90ml가 되면 빼요.", "cut"),
    S(None, 90, "물 섞기", "핫 60~120g, 아이스는 얼음잔, 라떼는 우유 130~150g.", "bypass", plus=True)],
    bypass=90, doseRoast={"light": 25, "medium": 20, "dark": 20}, refDose=20, tempRoast={"light": 95, "medium": 92, "dark": 90},
    why="쓴맛이 나오기 전에 빼서 원액만. 핫·아이스·라떼 다 돼요.", tags=["원액", "라떼"]))

L.append(R("rao", "스콧 라오 V60", "스콧 라오", ["v60"], 20, 330, 97, 22, [
    S(0, 60, "뜸", "붓고 세게 돌려요. 40초.", "bloom spiral swirl", "thin", "low"),
    S(40, 200, "두 번째 물", "가늘게 200g까지, 아주 살짝 돌려요.", "spiral swirl", "thin", "low"),
    S(100, 330, "마지막 물", "70% 빠지면 330g까지.", "spiral swirl", "thin", "low"),
    S(255, None, "끝", "4:00~4:30.", "wait")],
    ver=True, pre="가루 가운데를 살짝 파서 둥지 모양을.", why="높은 추출로 진하고 단맛이 커요.",
    src=["https://www.hario.co.uk/blogs/hario-ambassadors/hario-v60-recipe-interview-with-hario-ambassador-scott-rao", "HARIO UK"], tags=["핫"]))

L.append(R("winton5", "매트 윈튼 5회 붓기", "매트 윈튼, 2021 월드 브루어스컵 우승", ["v60", "origami"], 20, 300, 93, 30, [
    S(0, 50, "뜸", "가운데 적시고 원을 그려 전체를. 35초.", "bloom center circle", "thick", "mid"),
    S(35, 120, "두 번째 물", "원을 그리며 빠르게 70g.", "circle fast", "thick", "high"),
    S(65, 180, "세 번째 물", "가루 드러나기 직전 60g.", "circle fast", "thick", "high"),
    S(95, 240, "네 번째 물", "60g.", "circle fast", "thick", "high"),
    S(125, 300, "마지막 물", "60g.", "circle fast", "thick", "high"),
    S(210, None, "끝", "서버를 돌려 섞어요.", "wait")],
    ver=True, why="굵게 갈고 빠르게 부어 매번 고르게 휘저어요.", src=["https://www.baristahustle.com/?p=373265", "Barista Hustle"], tags=["핫"]))

L.append(R("emiSwitch", "쉬운 스위치", "에미 후카호리 (MAME)", ["switch"], 14, 200, 93, 25, [
    S(0, 50, "뜸 (닫힘)", "50g, 30초.", "close bloom spiral", "mid", "mid"),
    S(30, 200, "열고 한 번에", "열고 1:10까지 150g.", "open center", "mid", "low", "40초"),
    S(140, None, "끝", "2:20쯤.", "wait")],
    ver=True, why="닫아서 뜸, 나머지는 한 번에 여과.", src=["https://europeancoffeetrip.com/easy-hario-switch-recipe-emi-fukahor/", "European Coffee Trip"], tags=["간편"]))

# ───────── 안스타 영상 레시피 ─────────
A20 = [S(0, 60, "뜸", "가운데부터 원을 그리며 60g, 30초.", "bloom spiral", "mid", "mid"),
       S(30, 140, "두 번째 물", "80g. 10cm 높이에서 얹듯이.", "spiral", "mid", "mid"),
       S(60, 220, "세 번째 물", "80g.", "spiral", "mid", "mid"),
       S(90, 300, "마지막 물", "80g.", "spiral", "mid", "mid"),
       S(150, None, "끝", "2:10~2:40에 다 빠지면 끝. 늦어도 3:20 안에.", "wait")]
L.append(R("ansta_20_hot", "안스타 6-8-8-8 (1~2인분)", "안스타", ["v60", "origami"], 20, 300, 92, 26, A20,
           why="물이 충분히 빠진 뒤 다음 물을 붓는 여과 중심 레시피라 굵게 갈아요. 젓지도 돌리지도 않아요.",
           cNote="1,000~1,100μm (EK43 14.5).", pre="찬물로 린싱해 필터를 붙이면 10~15초 빨라져요.",
           src=[YT + "uZs78TPm7ws", "안스타 · 2,4인분 레시피"], tags=["입문", "핫"]))
L.append(R("ansta_40_hot", "안스타 40g (4인분)", "안스타", ["v60", "kalita"], 40, 600, 86, 26, [
    S(0, 120, "뜸", "120g, 30초.", "bloom spiral", "mid", "mid"),
    S(30, 280, "두 번째 물", "160g.", "spiral", "mid", "mid"),
    S(60, 440, "세 번째 물", "160g.", "spiral", "mid", "mid"),
    S(90, 600, "마지막 물", "160g.", "spiral", "mid", "mid"),
    S(145, None, "끝", "2:20~2:30.", "wait")],
    why="양이 많아지면 드리퍼 안 온도가 6~8도 올라가서, 그대로 2배 하고 온도만 6도 낮췄어요.",
    src=[YT + "uZs78TPm7ws", "안스타 · 2,4인분 레시피"], tags=["손님", "핫"]))
L.append(R("ansta_40_ice", "안스타 40g 아이스", "안스타", ["v60", "kalita"], 40, 400, 86, 26, [
    S(0, 80, "뜸", "80g, 30초.", "bloom spiral", "mid", "mid"),
    S(30, 180, "두 번째 물", "100g.", "spiral", "mid", "mid"),
    S(60, 300, "세 번째 물", "120g.", "spiral", "mid", "mid"),
    S(90, 400, "마지막 물", "100g.", "spiral", "mid", "mid"),
    S(145, None, "얼음 잔에", "2:25쯤 끝내고 얼음 가득한 잔에.", "wait")],
    ice=True, why="1:10 비율로 진하게, 얼음 없이 내려 얼음 잔에 부어요.", src=[YT + "uZs78TPm7ws", "안스타"], tags=["손님", "아이스"]))
L.append(R("ansta_party80", "명절 8인분 대용량", "안스타", ["v60"], 80, 800, 84, 28, [
    S(0, 160, "뜸", "원두 2배 160g, 가운데부터 바깥까지 충분히. 1분.", "bloom spiral", "thick", "mid"),
    S(60, 800, "계속 붓기", "가운데부터 가득. 1cm쯤 내려가면 다시 붓기를 반복해 800g까지. 횟수 상관없어요.", "spiral", "thick", "mid"),
    S(270, None, "끝 (5분 안)", "5분이 넘으면 드리퍼를 빼요.", "cut"),
    S(None, 400, "물 섞기", "원액이라 물 400g을 섞어 저어요.", "bypass", plus=True)],
    bypass=400, tempRoast={"light": 86, "medium": 84, "dark": 82}, noRoastGrind=True,
    why="1:10 원액을 5분 안에 뽑고 희석하는 손님용 레시피. 대용량은 온도 유지력이 커서 90°C 넘으면 써져요.",
    cNote="EK43 15.5 (1,100~1,200μm).", note="하리오 02 플라스틱 + 기본 필터로 돼요. 전기포트가 없으면 서버로 몇 번 옮겨 2~3도씩 식혀요.",
    src=[YT + "VzM4fPVKXk0", "안스타 · 대용량 레시피"], tags=["손님", "원액"]))
L.append(R("ansta_dark25", "스타벅스·강배전 치트키", "안스타", ["kalita", "melitta", "v60"], 25, 250, 86, 24, [
    S(0, 50, "뜸", "가루가 충분히 젖을 만큼. 무게는 신경 안 써도 돼요. 30초.", "bloom center", "thin", "low"),
    S(30, 250, "가운데로 나눠 붓기", "500원 동전보다 조금 크게 가운데만. 물이 다 내려가기 전에 다시, 250g까지.", "center", "thin", "low"),
    S(100, None, "끝", "1:40쯤. 가수 안 해요.", "wait")],
    noRoastGrind=True, why="원두를 늘리고 비율을 1:10으로 줄여 앞쪽 단맛만 뽑아요. 작은 드리퍼가 좋아요.",
    cNote="900~1,000μm.", note="아이스는 90°C로 같은 비율, 얼음 가득한 잔에 부어요.",
    src=[YT + "vMHPgw6Ov8c", "안스타 · 스타벅스 원두"], tags=["강배전", "간편"]))
L.append(R("ansta_kalita2", "칼리타 진한 2인분", "안스타", ["kalita"], 20, 210, 95, 22, [
    S(0, 30, "뜸", "1:1.5로 30g, 1분. 서버에 방울이 거의 안 떨어질 정도로.", "bloom spiral", "thin", "low"),
    S(60, 90, "1차", "60g, 나선형으로 천천히.", "spiral", "thin", "low"),
    S(90, 150, "2차", "60g.", "spiral", "thin", "low"),
    S(120, 210, "3차", "60g.", "spiral", "thin", "low"),
    S(150, None, "커팅", "서버가 180ml쯤 되면 빼요.", "cut"),
    S(None, 120, "물 섞기", "300ml까지 희석. 묵직하게는 250~280.", "bypass", plus=True)],
    bypass=120, why="곱게, 높은 온도, 적은 물로 엑기스만 뽑아 희석해요. 강배전 블렌드에 좋아요.", tags=["강배전", "원액"]))

L.append(R("rec_world3", "세계대회 3위 데일리", "세계대회 3위 바리스타 (안스타 출연)", ["v60", "origami"], 15, 240, 94, 22, [
    S(0, 60, "뜸", "60g, 30~40초.", "bloom spiral", "mid", "mid"),
    S(38, 140, "두 번째 물", "80g.", "spiral", "mid", "mid"),
    S(75, 240, "마지막 물", "1:15쯤 240g까지.", "spiral", "mid", "mid"),
    S(80, None, "젓기", "스푼으로 앞뒤 세 번.", "stir"),
    S(125, None, "끝", "2:00~2:10에 끝나면 딱 좋아요.", "wait")],
    why="15g으로 매일 마시는 간단 레시피. 깔끔하고 장미·시트러스가 잘 살아요.", src=[YT + "-Q-78OoBThM", "안스타"], tags=["1인분", "핫"]))
L.append(R("ona5", "ONA 45g 5회 붓기", "ONA 커피 (사샤 세스틱의 카페)", ["v60"], 15, 225, 91, 23, [
    S(0, 45, "뜸", "45g, 30초.", "bloom spiral", "mid", "mid"),
    S(30, 90, "2번", "가루층이 마를 때쯤 45g.", "spiral", "mid", "mid"),
    S(60, 135, "3번", "45g.", "spiral", "mid", "mid"),
    S(95, 180, "4번", "45g.", "spiral", "mid", "mid"),
    S(130, 225, "5번", "45g.", "spiral", "mid", "mid"),
    S(200, None, "끝", "3:20쯤.", "wait")],
    why="시간 대신 가루층이 마를 때를 보고 붓는 4:6 스타일. 20g이면 60g씩 300g이에요.",
    note="89~92°C, 발효가 긴 커피는 1~2도 낮춰요.", src=[YT + "yo_1cafbBsQ", "안스타 · ONA 아이작"], tags=["핫"]))
L.append(R("kimsb_chemex", "김승백 케멕스", "김승백 국가대표 바리스타", ["chemex"], 20, 270, 90, 9, [
    S(0, 40, "뜸", "최대한 빨리 40g. 약 40초(강배전 30초).", "bloom fast", "thick", "mid"),
    S(40, 120, "1차 + 2초 교반", "빠르게 원을 그려 120g까지, 바로 2초만 흔들어요.", "circle fast shake", "thick", "mid"),
    S(80, 200, "센터 푸어", "주둥이를 아주 낮게, 가운데로만 200g까지.", "center", "thin", "low"),
    S(120, 270, "마지막 센터", "270g까지.", "center", "thin", "low"),
    S(160, None, "커팅", "약배전 2:40, 중배전 2:30, 강배전 2:20에 바로 걷어요.", "cut")],
    doseRoast={"light": 20, "medium": 22, "dark": 24}, tempRoast={"light": 90, "medium": 85, "dark": 80}, cRoast={"light": 9, "medium": 15, "dark": 20},
    why="쓴맛이 안 나는 가장 고운 분쇄 + 낮은 온도. 배전도·온도·분쇄도와 시간·비율만 바꾸고 붓는 법은 같아요.",
    cNote="코만단테(일반) 약배전 8~9, 중배전 15, 강배전 20클릭. 레드클릭스는 2배.",
    src=[YT + "vWRRBzKeiNo", "안스타 · 김승백"], tags=["핫", "고운분쇄"]))
L.append(R("chaneido", "놈코어 차네이도", "놈코어 (안스타 출연)", ["v60"], 15, 240, 93, 12, [
    S(0, 30, "뜸", "아주 가느다란 물줄기로 천천히 30g, 저어요.", "bloom stir", "thin", "low"),
    S(45, 240, "한 번에", "240g까지 붓고 저어요.", "spiral stir", "mid", "mid"),
    S(117, None, "끝", "2:00 안쪽.", "wait")],
    why="곱게 갈고 앞부분에 추출을 집중시켜 베리 같은 단맛과 질감을 살려요. 워시드는 비율을 높게, 내추럴은 낮게.",
    cNote="코만단테 레드클릭스 16 정도(일반 약 8)로 아주 곱게.", note="아이스: 22g/220g(1:10), 뜸 3배 1분, 나머지 붓고 얼음.",
    src=[YT + "6cRLOBljpQ4", "안스타 · 놈코어 2부"], tags=["핫", "고운분쇄"]))
L.append(R("ym_kalita", "YM 칼리타 4단 추출", "YM커피프로젝트", ["kalita", "melitta"], 20, 240, 89, 22, [
    S(0, 40, "뜸", "얇고 천천히 전체를 적셔 부풀 때까지 약 30초.", "bloom spiral", "thin", "low"),
    S(30, None, "1차", "7~10바퀴 얇게. 서버에 60ml가 떨어지면 다음.", "spiral", "thin", "low"),
    S(60, None, "2차", "조금 더 빠르게. 서버 100ml까지.", "spiral", "mid", "low"),
    S(90, None, "3차", "더 굵고 빠르게, 서버 150~160ml까지.", "spiral", "thick", "mid"),
    S(115, None, "4차", "서버 200ml까지, 드리퍼에 70% 남을 때 빼요.", "cut")],
    why="무게 대신 서버에 떨어진 양으로 추출. 단맛 60%, 꽃·과일 40% 느낌의 깔끔한 컵. 약 2:10.",
    note="연하게는 18~19g, 진하게는 25g. 아이스는 25~27g, 1차에 100ml 이상, 얼음 포함 300ml.",
    src=[YT + "8NPIUcRZ9V8", "안스타 · YM커피프로젝트 2부"], tags=["핫"]))
L.append(R("tammy_chop", "타미킴 챱챱", "타미 킴, 미국 브루어스컵 2위", ["switch", "v60"], 23, 232, 100, 34, [
    S(0, None, "스팟 드립", "10초 동안 16번 콕콕 떨어뜨리고 10초 기다려요.", "center", "thin", "low", "10초"),
    S(20, None, "가운데만", "20초 동안 가운데에만.", "center", "thin", "low", "20초"),
    S(40, None, "가장자리→가운데", "20초 동안 골고루. 1:00에 서버에 20g쯤.", "spiral", "thin", "low", "20초"),
    S(60, None, "천천히 원", "1:40까지 40초 동안 천천히 원을 돌려요.", "spiral", "thin", "low", "40초"),
    S(100, None, "왕창 붓기", "여기서부터 바이패스. 서버가 232g이 되면 바로 커팅.", "fast cut", "thick", "high")],
    outG=232, why="물이 중력으로만 스며들게 해 침출을 최소화하고, 끝은 일부러 바이패스해요. 범용성이 좋아요.",
    cNote="1,600μm 정도로 아주 굵게(시프팅).", note="아이스: 서버에 얼음 가득, 1:40까지만 내려 약 250ml.",
    src=[YT + "xKkWU4LmvaU", "안스타 · 타미킴"], tags=["핫"]))
L.append(R("center_washed", "센터커피 게이샤 워시드", "센터커피", ["v60"], 16, 270, 96, 19, [
    S(0, 40, "뜸", "가운데 위주로 40g, 서버를 잡고 2~3바퀴 저어요. 40초.", "bloom swirl", "mid", "mid"),
    S(40, 130, "수위 확보", "12~15바퀴, 뽀르르 소리 나게 가늘게 130g까지.", "spiral", "thin", "low"),
    S(70, 270, "센터 푸어", "1:45~1:50에 270g.", "center", "thin", "low"),
    S(110, None, "교반", "가볍게 두 바퀴.", "swirl"),
    S(140, None, "끝", "2:15~2:25.", "wait")],
    why="워시드는 1:17까지 높여 깨끗하게. 세라믹을 충분히 예열해요.", cNote="EK43 8.3 (코만단테 18~20).",
    src=[YT + "ktKOY_QzadM", "안스타 · 센터커피 1부"], tags=["게이샤", "핫"]))
L.append(R("center_natural", "센터커피 게이샤 내추럴", "센터커피", ["v60"], 16, 250, 96, 19, [
    S(0, 40, "뜸", "40g, 2~3바퀴. 40초.", "bloom swirl", "mid", "mid"),
    S(40, 120, "수위 확보", "120g까지.", "spiral", "thin", "low"),
    S(70, 250, "낮은 센터", "낙차를 낮춰 가운데로 250g.", "center", "thin", "low"),
    S(105, None, "교반", "한두 바퀴.", "swirl"), S(135, None, "끝", "", "wait")],
    why="내추럴은 1:15쯤, 수위를 낮춰 단맛과 바디를 살려요.", src=[YT + "ktKOY_QzadM", "안스타 · 센터커피 1부"], tags=["게이샤", "핫"]))
L.append(R("center_ice", "센터커피 아이스", "센터커피", ["v60"], 18, 180, 96, 17, [
    S(0, 40, "뜸", "40g, 2~3바퀴. 40초.", "bloom swirl", "mid", "mid"),
    S(40, 90, "수위 확보", "90g까지 가늘게.", "spiral", "thin", "low"),
    S(60, 180, "센터 푸어", "1:25에 다 붓도록 180g까지.", "center", "thin", "low"),
    S(115, None, "얼음 잔에", "1:50~2:00에 끝내고 얼음 가득한 잔에 바로.", "wait")],
    ice=True, why="서버엔 얼음 없이 진하게 뽑아 잔에서 식혀요. 내추럴은 19g·97°C·160~170g.", cNote="EK43 7.8.",
    src=[YT + "ktKOY_QzadM", "안스타 · 센터커피 1부"], tags=["아이스"]))
L.append(R("dyer_phoenix", "다이어 단맛 레시피", "다이어 (안스타 출연)", ["v60"], 20, 300, 94, 25, [
    S(0, 50, "뜸", "50g, 다 부은 뒤부터 30초.", "bloom spiral", "mid", "mid"),
    S(35, 150, "1차", "100g, 0:45~0:50 안에 마무리.", "spiral", "mid", "mid"),
    S(70, 240, "2차 (늦게)", "1:10~1:15에 90g. 늦게 시작해 단맛 구간을 늘려요.", "spiral", "mid", "mid"),
    S(115, 300, "마지막", "60g.", "spiral", "mid", "mid"),
    S(190, None, "끝", "3:00 안팎.", "wait")],
    why="단맛이 부족하면 분쇄도 대신 2차 시작을 늦춰요.", cNote="EK43 12 정도. 피닉스 드리퍼는 하리오보다 한 단계 굵게.",
    note="원본은 피닉스 드리퍼 18g·50/90/85/60이에요.", src=[YT + "xCAfVw45Zfc", "안스타 · 다이어 2부"], tags=["단맛", "핫"]))
L.append(R("hide_izaki", "히데 이자키 20-20-60", "히데 이자키, 아시아 최초 WBC", ["v60"], 21, 300, 91, 24, [
    S(0, 60, "뜸 (20%)", "느리고 부드럽게 60g.", "bloom spiral", "thin", "mid"),
    S(45, 120, "2번 (20%)", "60g, 같은 방식.", "spiral", "thin", "mid"),
    S(120, 300, "3번 (60%)", "2:00 이후 180g.", "spiral", "mid", "mid"),
    S(210, None, "끝", "", "wait")],
    why="물 100g당 원두 6~8g. 20·20·60%로 나눠요.", note="아이스는 100g당 10g, 남은 물을 60g씩 세 번.",
    src=[YT + "Ly7hQEzH8lw", "안스타 · 히데 이자키"], tags=["핫"]))
L.append(R("omelas_hot", "오멜라스 에티오피아", "오멜라스", ["v60"], 20, 280, 93, 25, [
    S(0, 40, "뜸", "원두 1.5~2배, 30~35초(로스팅 5일 이내는 35초).", "bloom spiral", "thin", "low"),
    S(35, 120, "1차", "얇은 물줄기로 골고루 120g.", "spiral", "thin", "low"),
    S(80, 200, "2차", "물이 절반 이상 빠지면.", "spiral", "mid", "mid"),
    S(120, 280, "3차", "다시 절반 빠지면 280g.", "spiral", "mid", "mid"),
    S(165, None, "끝", "2:30~3:00. 3분 넘으면 안 좋은 향이 나요.", "wait")],
    why="내추럴은 20g(1:14), 워시드는 19g(1:14.7). 원두량 1g으로 단맛·선명도를 조절해요.",
    src=[YT + "TyCHKao9zSU", "안스타 · 오멜라스 1부"], tags=["에티오피아", "핫"]))
L.append(R("omelas_ice", "오멜라스 아이스 원액", "오멜라스", ["v60"], 28, 210, 93, 23, [
    S(0, 50, "고온 뜸", "50g.", "bloom spiral", "thin", "low"),
    S(35, 210, "한 번에", "0:35에 210g까지.", "spiral", "mid", "mid"),
    S(150, None, "얼음 컵에", "2:30 안에 끝내고 얼음 컵으로.", "wait")],
    ice=True, why="1:7.5로 아주 진하게 뽑아 얼음으로 풀어요.", cNote="EK43 11.2~11.4.",
    src=[YT + "TyCHKao9zSU", "안스타 · 오멜라스 1부"], tags=["아이스"]))
L.append(R("bb_onepour", "빈브라더스 원푸어", "빈브라더스", ["v60"], 20, 320, 93, 24, [
    S(0, 60, "뜸", "원두 3배 60g, 가볍게 4~5번 스월. 40초.", "bloom swirl", "mid", "mid"),
    S(40, 320, "원푸어", "1:10에 320g이 다 들어가게.", "spiral", "thick", "mid", "30초"),
    S(170, None, "끝", "2:30~2:50.", "wait")],
    why="1:16 원푸어. 맛이 비면 분쇄 대신 원두를 0.5g씩 늘려요. 강배전은 1:15에 5~10% 가수.",
    src=[YT + "MmERSfaBMNE", "안스타 · 빈브라더스 2부"], tags=["간편", "핫"]))
L.append(R("bb_ice", "빈브라더스 아이스", "빈브라더스", ["v60"], 20, 180, 93, 21, [
    S(0, 60, "뜸", "3배, 스푼으로 저어요. 30초.", "bloom stir", "mid", "mid"),
    S(30, 180, "원푸어", "나머지를 한 번에.", "spiral", "thick", "mid"),
    S(115, None, "얼음에", "1:50~2:00.", "wait")],
    ice=True, why="농도 2% 안팎으로 진하게 뽑아 얼음이 녹아도 고르게.", src=[YT + "OKI_hYT6vE0", "안스타 · 빈브라더스 1부"], tags=["아이스"]))
L.append(R("bb_tropical", "빈브라더스 트로피칼 핫", "빈브라더스", ["v60"], 20, 320, 93, 24, [
    S(0, 50, "뜸", "2.5배 50g, 40초.", "bloom spiral", "thin", "low"),
    S(40, 160, "1차", "얇게 시작해 수위가 오르면 굵게.", "spiral", "mid", "mid"),
    S(65, 280, "2차", "1:05쯤.", "spiral", "mid", "mid"),
    S(90, 320, "3차", "1:30에 320g.", "spiral", "mid", "mid"),
    S(160, None, "끝", "2:40쯤.", "wait")],
    why="1:16. 아이스는 같은 방식으로 1:10(200g)에 얼음 희석.", src=[YT + "64MpeHQBaPM", "안스타 · 빈브라더스 3부"], tags=["핫"]))
L.append(R("bb_1chu2", "1추 2커", "빈브라더스", ["v60"], 20, 320, 93, 26, [
    S(0, 60, "뜸", "60g.", "bloom spiral", "mid", "mid"),
    S(30, 200, "앞부분 (서버 1)", "140g 더. 가장자리에 닿지 않게.", "spiral", "mid", "mid"),
    S(75, None, "서버 바꾸기", "1:13쯤 다 빠지면 드리퍼를 서버 2로.", "wait"),
    S(80, 320, "뒷부분 (서버 2)", "120g.", "spiral", "mid", "mid"),
    S(165, None, "섞기", "서버 1의 절반을 서버 2에 섞으면 완성된 한 잔, 남은 서버 1은 30g 물로 희석해 앞부분만의 한 잔.", "bypass")],
    why="한 번 추출로 '앞부분만의 화사한 잔'과 '전체 균형 잔' 두 맛을 비교해요.",
    src=[YT + "Ib6764ktQv0", "안스타 · 빈브라더스 3부"], tags=["실험"]))
L.append(R("montage_ice", "커피몽타주 아이스", "커피몽타주", ["v60"], 16, 160, 92, 22, [
    S(0, 32, "뜸", "2배 32g, 1분.", "bloom spiral", "thin", "low"),
    S(60, 100, "1차", "가늘게.", "spiral", "thin", "low"),
    S(90, 160, "2차", "물이 빠지기 전에.", "spiral", "mid", "mid"),
    S(140, None, "얼음 잔에", "2:00~2:30.", "wait")],
    ice=True, why="뜸을 길게, 반 칸 곱게 해서 적은 물로도 충분히 추출해요.", src=[YT + "bLvZsq05Y2c", "안스타 · 커피몽타주"], tags=["아이스"]))
L.append(R("world2_408040", "세계대회 2위 40-80-40", "핸드드립 세계대회 2위 바리스타", ["v60", "kalita"], 20, 160, 100, 24, [
    S(0, 40, "뜸", "40g, 1분.", "bloom spiral", "mid", "mid"),
    S(60, 120, "1차", "가운데에 집중해서 80g.", "center", "mid", "mid"),
    S(120, 160, "2차", "원을 조금 크게 40g.", "circle", "mid", "mid"),
    S(160, None, "분리", "2:40에 다 안 빠져도 빼요.", "cut"),
    S(None, 120, "물 섞기", "뜨거운 물 120g (아이스는 찬물 80g + 얼음).", "bypass", plus=True)],
    bypass=120, fixedTemp=True, why="40-80-40만 외우면 돼요. 끓는 물로 진하게 뽑고 가수.",
    src=[YT + "nn_ZHjp1yBw", "안스타 · 세계대회 2위"], tags=["원액", "핫"]))
L.append(R("uk_champ", "영국 챔피언 V60", "영국 바리스타 챔피언", ["v60"], 16, 250, 95, 26, [
    S(0, 32, "뜸", "2배 32g, 한 번 돌려요. 30초.", "bloom swirl", "mid", "mid"),
    S(30, 120, "1차", "120g까지 쭉.", "spiral", "mid", "mid"),
    S(60, 250, "가운데로", "1:40까지 250g.", "center", "mid", "mid"),
    S(100, None, "젓기", "숟가락으로 한 번.", "stir"),
    S(140, None, "끝", "2:10~2:30. 빠르면 곱게, 느리면 굵게.", "wait")],
    why="조금 굵게 갈아 미분을 줄여요. 강배전은 더 굵게, 150g, 91~92°C.",
    note="아이스: 19g, 서버에 얼음 100g, 뜸 19g, 수위를 유지하며 160g, 1:50에 저어요.",
    src=[YT + "H4zbk86lyFg", "안스타 · 영국 챔피언"], tags=["핫"]))
L.append(R("coffeepound10", "커피파운드 10g 1인분", "커피파운드", ["v60"], 10, 150, 96, 20, [
    S(0, 30, "뜸", "30g, 30초.", "bloom spiral", "thin", "low"),
    S(30, 100, "2차", "70g.", "spiral", "thin", "low"),
    S(70, 150, "3차", "물이 다 빠지면 50g.", "spiral", "thin", "low"),
    S(130, None, "끝", "", "wait")],
    why="10g은 너무 빨리 빠지니 곱게 갈고 96~97°C로 충분히 뽑아요. 비싼 게이샤를 아껴 마실 때.",
    src=[YT + "fSDjg3gQBl8", "안스타 · 커피파운드 2부"], tags=["1인분", "게이샤"]))
L.append(R("balance_ice", "밸런스 아이스 5분할", "송대웅 바리스타", ["v60"], 20, 200, 93, 22, [
    S(0, 40, "뜸", "25초.", "bloom spiral", "mid", "mid"),
    S(25, 80, "2번", "40g.", "spiral", "mid", "mid"),
    S(55, 120, "3번", "물이 다 빠지면 40g.", "spiral", "mid", "mid"),
    S(85, 160, "4번", "40g.", "spiral", "mid", "mid"),
    S(115, 200, "5번", "40g.", "spiral", "mid", "mid"),
    S(150, None, "끝", "2:30쯤.", "wait")],
    ice=True, iceG=100, pre="서버에 얼음 100g.", why="짧은 시간에 높은 수율을 내도록 작게 여러 번.",
    note="핫: 2~2.5배로 40초 뜸, 92~95°C.", src=[YT + "wATq9AAXSh4", "안스타 · 송대웅"], tags=["아이스"]))
L.append(R("hitte_fine", "히떼 고운 분쇄", "히떼 로스터리 (부산)", ["v60"], 15, 260, 95, 10, [
    S(0, 45, "뜸", "3배 45g, 젓듯이 섞어요. 30초.", "bloom stir", "mid", "mid"),
    S(30, 260, "천천히", "가라앉지 않게 저으며 부어요.", "spiral stir", "mid", "mid"),
    S(100, None, "끝", "1:40~2:30.", "wait")],
    why="에스프레소에 가까운 EK43 3 분쇄로 표면적을 넓혀 라이트 로스트를 쉽게. 생각보다 빨리 깔끔하게 빠져요.",
    note="아이스: 15g, 뜸 30g, 150g까지 천천히 + 교반, 얼음을 다 녹여요.", src=[YT + "CSKn9rs5_NA", "안스타 · 히떼 로스터리"], tags=["고운분쇄", "핫"]))
L.append(R("center_preheat", "센터커피 센터 푸어", "센터커피 박상호", ["v60"], 16, 250, 96, 20, [
    S(0, 40, "뜸", "40g, 40초. 주전자는 보온 모드.", "bloom center", "mid", "mid"),
    S(40, 140, "큰 원", "140g까지 크게 원을 그려요.", "circle", "mid", "mid"),
    S(70, 250, "센터 푸어", "가운데로 쭉.", "center", "thin", "low"),
    S(123, None, "끝", "2:03쯤.", "wait")],
    pre="드리퍼를 65~70°C까지 충분히 예열해요. 예열만으로 수율이 약 1% 올라가요.",
    why="드리퍼 안 슬러리 온도를 높게 유지하는 게 핵심이에요.", src=[YT + "cYzVV_OXG-A", "안스타 · 센터커피"], tags=["핫"]))
L.append(R("melitta_one", "멜리타 한 번 붓기", "사이펀커피랩 사선희", ["melitta"], 12, 120, 93, 16, [
    S(0, 20, "불림", "10초만.", "bloom center", "thin", "low"),
    S(10, 120, "한 번에", "가운데에 한 번에 부어요.", "center", "mid", "low"),
    S(90, None, "끝", "", "wait")],
    why="구멍 하나짜리 멜리타는 저항이 커서 가늘게 갈고 한 번에 부어도 돼요. 칼리타보다 작아 7~12g이면 충분.",
    src=[YT + "wXUheVOPzCM", "안스타 · 사이펀커피랩 3부"], tags=["간편"]))
L.append(R("blackroad_natural", "블랙로드 내추럴", "블랙로드 (대구)", ["v60"], 16, 240, 93, 25, [
    S(0, 50, "뜸", "조금 많이, 30초.", "bloom spiral", "mid", "mid"),
    S(30, 130, "2차", "80g.", "spiral", "mid", "mid"),
    S(65, 185, "3차", "1:05에 55g.", "spiral", "mid", "mid"),
    S(100, 240, "4차", "1:40에 55g, 마지막에 돌려 평평하게.", "spiral swirl", "mid", "mid"),
    S(145, None, "끝", "2:20~2:30.", "wait")],
    why="내추럴은 1:15로 조금 적게. 워시드는 15g, 반 칸 굵게, 뜸 40초에 물이 다 빠진 뒤 붓기.",
    src=[YT + "N2Eg6Lk5bPc", "안스타 · 블랙로드 1부"], tags=["핫"]))
L.append(R("sniffer_geisha", "커피스니퍼 게이샤 97°C", "커피스니퍼 (종로)", ["v60"], 20, 280, 97, 22, [
    S(0, 40, "뜸", "1.5~2배 40g, 40초.", "bloom spiral", "mid", "mid"),
    S(40, 160, "1차", "", "spiral", "mid", "mid"),
    S(80, 280, "2차", "280g까지.", "spiral", "mid", "mid"),
    S(150, None, "끝", "", "wait"),
    S(None, 15, "가수", "15g 바이패스.", "bypass", plus=True)],
    bypass=15, why="게이샤는 97°C에서 시작하라는 말이 있대요.", note="아이스: 뜸 40g 40초 후 200g 원푸어, 1:30~1:40에 끝, 얼음 5개.",
    src=[YT + "NY4T7in-Qbo", "안스타 · 커피스니퍼"], tags=["게이샤", "핫"]))
L.append(R("kalita_light", "칼리타 약배전 40-60-60-60", "안스타 칼리타 강의", ["kalita"], 20, 220, 93, 24, [
    S(0, 40, "뜸", "2배 40g, 30초.", "bloom center", "thin", "low"),
    S(30, 100, "1차", "가운데 위주로 60g.", "center", "thin", "low"),
    S(60, 160, "2차", "60g.", "center", "thin", "low"),
    S(90, 220, "3차", "60g.", "center", "thin", "low"),
    S(125, None, "분리", "2:00~2:10에 물이 남아도 빼요.", "cut"),
    S(None, 80, "물 섞기", "80g.", "bypass", plus=True)],
    bypass=80, why="향이 중요한 약배전은 뜸을 짧게, 30초 간격으로 60g씩.", cNote="설탕과 굵은 소금 사이, 설탕 쪽에 가깝게.",
    src=[YT + "5Xcka6hdtI0", "안스타 · 칼리타 약배전"], tags=["핫"]))
L.append(R("kalita_dark", "칼리타 강배전 40-80-40", "안스타 칼리타 강의", ["kalita"], 21, 160, 88, 26, [
    S(0, 40, "뜸", "2배 40g, 1분.", "bloom center", "thin", "low"),
    S(60, 120, "1차", "일정한 물줄기로 80g.", "center", "thin", "low"),
    S(120, 160, "2차", "가운데 위주로 40g.", "center", "thin", "low"),
    S(160, None, "분리", "2:40.", "cut"),
    S(None, 100, "물 섞기", "100g (80~120g).", "bypass", plus=True)],
    bypass=100, noRoastGrind=True, why="강배전은 구수한 뉘앙스가 이미 있어서 뜸을 1분으로 늘리고 물은 적게.",
    src=[YT + "5Ir_wXneyls", "안스타 · 칼리타 강배전"], tags=["강배전"]))
L.append(R("chemex_ice", "케멕스 아이스 1:10", "안스타", ["chemex"], 25, 250, 94, 24, [
    S(0, 50, "뜸", "2배 50g, 30초.", "bloom spiral", "mid", "mid"),
    S(30, 150, "1차", "가운데에서 바깥으로 원.", "spiral", "mid", "mid"),
    S(80, 250, "2차", "절반 빠지면 250g.", "spiral", "mid", "mid"),
    S(180, None, "끝", "얼음 위로 그대로 떨어져요.", "wait")],
    ice=True, pre="케멕스에 얼음을 먼저 넣어요. 필터는 3겹이 주둥이 쪽으로.", why="1:10으로 진하게.",
    note="핫은 20g/300g(1:15).", src=[YT + "m1Ltuwx8Atk", "안스타 · 케멕스"], tags=["아이스"]))
L.append(R("clever10", "클레버 초간단", "안스타", ["clever", "switch"], 10, 150, 93, 28, [
    S(0, 20, "뜸", "2배 20g, 30초.", "bloom spiral", "mid", "mid"),
    S(30, 150, "한 번에 + 뚜껑", "150g까지 붓고 뚜껑. 물줄기 신경 안 써도 돼요.", "fast", "thick", "mid"),
    S(150, None, "내리기", "2:30에 서버 위에 올려요.", "open"),
    S(210, None, "끝", "", "wait")],
    why="침출 방식이라 대화하면서 내려도 돼요. 20g/300g이면 큰 클레버.", cNote="핸드드립보다 굵고 프렌치프레스보다 가늘게.",
    src=[YT + "GFrF5SgLCcs", "안스타 · 클레버"], tags=["간편", "입문"]))
L.append(R("hario_basic", "하리오 무난 원푸어", "안스타 핸드드립 강의 #3", ["v60"], 20, 300, 92, 24, [
    S(0, 40, "뜸", "2배 40g, 30초.", "bloom spiral", "mid", "mid"),
    S(30, 300, "원푸어", "300g까지 한 번에 과감히. 비율만 지키면 돼요.", "spiral", "thick", "mid"),
    S(150, None, "끝", "2:30쯤.", "wait")],
    why="미디엄 로스트 1:15. 처음 핸드드립의 기준점.", src=[YT + "LeTfxXP7hZA", "안스타 · 핸드드립 강의"], tags=["입문", "간편"]))

# ── 맛 방향 taste: acid(산미·향), sweet(단맛), body(바디·진하게), clean(깔끔) ──
# 레시피 설명(why·note·cNote·단계 설명·태그)에 나온 맛 표현으로 자동으로 붙이고, TASTE_FIX로 손봐요.
TASTE_KW = {
    "acid": ["산미", "향", "화사", "선명", "꽃", "시트러스", "장미", "베리", "플로럴", "게이샤", "약배전"],
    "sweet": ["단맛", "달", "캐러멜", "70°C 침출", "침출로 단맛"],
    "body": ["바디", "진하", "진한", "질감", "농도", "원액", "높은 추출", "엑기스", "구수"],
    "clean": ["깔끔", "클린", "잡미", "쓴맛을 막", "쓴맛이 안", "쓴맛을 걸러", "미분을 줄", "깨끗", "일정"],
}
TASTE_FIX = {
    "tetsu46": ["acid", "sweet"], "tetsu46_video_hot": ["acid", "sweet", "clean"], "hoffmann": ["clean", "body"],
    "hoffmann1cup": ["clean"], "hoffmann_immersion": ["clean", "sweet"], "bebrave": ["acid", "clean"],
    "george": ["acid", "clean"], "kalita255": ["body", "clean"], "martin": ["clean", "acid"], "tetsuSwitch": ["sweet", "acid"],
    "tetsu_devil": ["sweet", "acid"], "tetsu_2025_hot": ["sweet", "acid", "body"], "rao": ["body", "sweet"], "winton5": ["clean", "body"],
    "emiSwitch": ["sweet", "clean"], "ansta_20_hot": ["clean", "acid"], "ansta_dark25": ["sweet", "body"], "ansta_kalita2": ["body"],
    "rec_world3": ["acid", "clean"], "kimsb_chemex": ["clean", "sweet"], "chaneido": ["sweet", "body"], "ym_kalita": ["sweet", "acid", "clean"],
    "tammy_chop": ["clean", "acid"], "center_washed": ["acid", "clean"], "center_natural": ["sweet", "body"], "dyer_phoenix": ["sweet"],
    "hide_izaki": ["sweet", "body"], "omelas_hot": ["acid", "sweet"], "bb_onepour": ["clean"], "bb_tropical": ["acid"],
    "uk_champ": ["clean", "sweet"], "coffeepound10": ["acid"], "hitte_fine": ["clean", "acid"], "center_preheat": ["sweet", "body"],
    "blackroad_natural": ["sweet", "body"], "sniffer_geisha": ["acid"], "kalita_light": ["acid"], "kalita_dark": ["sweet", "body"],
    "clever10": ["sweet", "clean"], "hario_basic": ["sweet", "clean"], "world2_408040": ["body"], "kalita_cheat": ["body", "sweet"],
}
for r in L:
    if r["id"] in TASTE_FIX:
        r["taste"] = TASTE_FIX[r["id"]]; continue
    text = " ".join([r.get("why", ""), r.get("note", ""), r.get("cNote", ""), " ".join(r.get("tags", []))] + [st.get("d", "") + st.get("a", "") for st in r["steps"]])
    r["taste"] = [k for k, kws in TASTE_KW.items() if any(w in text for w in kws)][:3] or ["clean"]

os.makedirs("data", exist_ok=True)
ids = [r["id"] for r in L]
assert len(ids) == len(set(ids)), "중복 id"
for r in L:
    last = -1
    for s in r["steps"]:
        if s["t"] is not None:
            assert s["t"] >= last, (r["id"], s)
            last = s["t"]
json.dump(L, open("data/recipes.json", "w"), ensure_ascii=False, separators=(",", ":"))
print(len(L), "recipes")
