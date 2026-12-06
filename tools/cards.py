# 레시피 한판 요약 카드 생성: python3 cards.py → img/recipes/<id>.png (+ 앱 아이콘)
import json, os
from PIL import Image, ImageDraw, ImageFont

FD = '/usr/share/fonts/opentype/noto/'
def F(name, size): return ImageFont.truetype(FD + name, size, index=1)
SERIF = lambda s: F('NotoSerifCJK-Bold.ttc', s)
BOLD = lambda s: F('NotoSansCJK-Bold.ttc', s)
MED = lambda s: F('NotoSansCJK-Medium.ttc', s)
REG = lambda s: F('NotoSansCJK-Regular.ttc', s)

BG, SURF, INK, SUB, MUTE, LINE, ACC, SOFT, ICE = '#F4F3EE', '#FFFFFF', '#2A1C15', '#6E625A', '#9C928B', '#E3E0D8', '#9B3B26', '#ECEAE3', '#2a78d6'
W, PAD = 1080, 64
DRIP = {'v60': 'V60', 'origami': '오리가미', 'kalita': '칼리타 웨이브', 'switch': '하리오 스위치', 'orea': '오레아', 'chemex': '케멕스', 'melitta': '멜리타', 'clever': '클레버'}
GLN = {'bloom': '뜸', 'spiral': '나선형', 'circle': '서클 푸어', 'center': '센터 푸어', 'fast': '빠르게', 'swirl': '스월', 'stir': '젓기', 'shake': '흔들기', 'melo': '멜로드립', 'open': '스위치 열기', 'close': '스위치 닫기', 'temp': '온도 낮추기', 'cut': '커팅', 'bypass': '바이패스', 'wait': ''}
FL = {'thin': '가늘게', 'mid': '중간', 'thick': '굵게'}

# grind.js 의 "영상 실측 비교" 방식과 같은 계산
MK = (120 - 68) / (40 - 23); MB = 68 - MK * 23
def kfmt(c): k = round(MK * c + MB); return f"{k // 10}.{k % 10}"
def e80(c): return str(round(9.5 + (c - 11) * 23 / 14))
def ek(c): return f"{round((8.5 + (c - 19.5) * 5.5 / 9) * 2) / 2:.1f}"
def mmss(s): return f"{s // 60}:{s % 60:02d}"

def wrap(d, text, font, width, maxlines=99):
    lines, cur = [], ''
    for ch in text:
        if ch == '\n': lines.append(cur); cur = ''; continue
        t = cur + ch
        if d.textlength(t, font=font) > width and cur:
            # 단어 단위로 끊기
            sp = cur.rfind(' ')
            if sp > len(cur) * .5: lines.append(cur[:sp]); cur = cur[sp + 1:] + ch
            else: lines.append(cur); cur = ch
        else: cur = t
    if cur: lines.append(cur)
    if len(lines) > maxlines:
        lines = lines[:maxlines]
        while d.textlength(lines[-1] + '…', font=font) > width: lines[-1] = lines[-1][:-1]
        lines[-1] += '…'
    return lines

def rr(d, box, r, fill=None, outline=None, width=1): d.rounded_rectangle(box, r, fill=fill, outline=outline, width=width)

def card(r, out):
    tmp = Image.new('RGB', (W, 10)); dd = ImageDraw.Draw(tmp)
    steps = r['steps']; water = max([s['g'] or 0 for s in steps if not s['plus']] + [1])
    # 높이 미리 계산
    f_desc = REG(26)
    rows = []
    for s in steps:
        dl = wrap(dd, s['d'], f_desc, W - PAD * 2 - 150 - 150, 2) if s['d'] else []
        rows.append((s, dl, 64 + len(dl) * 36 + 18))
    why = wrap(dd, r.get('why', ''), REG(27), W - PAD * 2 - 48, 3) if r.get('why') else []
    H = 600 + sum(h for *_, h in rows) + (len(why) * 40 + 80 if why else 0) + 120
    if r.get('pre'): H += 60
    H = max(H, 1350)
    im = Image.new('RGB', (W, H), BG); d = ImageDraw.Draw(im)
    # 헤더
    d.rectangle([0, 0, W, 14], fill=ACC)
    d.text((PAD, 50), '오늘의 커피 · 레시피 카드', font=MED(24), fill=MUTE)
    tag = '아이스' if r.get('ice') else '핫'
    tw = d.textlength(tag, font=BOLD(24)) + 36
    rr(d, (W - PAD - tw, 46, W - PAD, 88), 21, fill=ICE if r.get('ice') else ACC)
    d.text((W - PAD - tw + 18, 50), tag, font=BOLD(24), fill='#FFFFFF')
    tl = wrap(d, r['n'], SERIF(62), W - PAD * 2, 2)
    y = 96
    for l in tl: d.text((PAD, y), l, font=SERIF(62), fill=INK); y += 78
    for l in wrap(d, r['by'], REG(27), W - PAD * 2, 2): d.text((PAD, y + 4), l, font=REG(27), fill=SUB); y += 38
    y += 18
    # 드리퍼 칩
    x = PAD
    for k in r['drip']:
        t = DRIP[k]; w = d.textlength(t, font=MED(24)) + 32
        rr(d, (x, y, x + w, y + 44), 22, outline=LINE, width=2); d.text((x + 16, y + 6), t, font=MED(24), fill=SUB); x += w + 10
    y += 66
    # 핵심 숫자 4칸
    dose = r['dose']; temp = r['tempRoast']['light'] if r.get('tempRoast') else r['temp']
    tot = (r.get('outG') or (r['water'] + (r.get('bypass') or 0)))
    last_t = max([s['t'] for s in steps if s['t'] is not None] + [0])
    facts = [('원두', f"{dose}g"), ('받을 양' if r.get('outG') else ('총 물' if r.get('bypass') else '물'), f"{tot}g"), ('온도', f"{temp}°C"), ('얼음' if r.get('iceG') else '시간', f"{r['iceG']}g" if r.get('iceG') else mmss(last_t))]
    cw = (W - PAD * 2 - 30) / 4
    for i, (k, v) in enumerate(facts):
        x0 = PAD + i * (cw + 10)
        rr(d, (x0, y, x0 + cw, y + 120), 20, fill=SURF, outline=LINE, width=2)
        d.text((x0 + 20, y + 14), k, font=MED(24), fill=MUTE)
        d.text((x0 + 20, y + 46), v, font=SERIF(46 if len(v) < 6 else 40), fill=INK)
    y += 140
    # 분쇄도 띠
    c = r['cRoast']['light'] if r.get('cRoast') else r['c']
    rr(d, (PAD, y, W - PAD, y + 76), 20, fill=INK)
    g = f"코만단테 {c}클릭 · K-Ultra {kfmt(c)} · E80 {e80(c)}단계 · EK43 {ek(c)}"
    d.text((PAD + 26, y + 18), '분쇄도', font=MED(24), fill='#C1B3A9')
    d.text((PAD + 130, y + 17), g, font=BOLD(26), fill='#FFFFFF')
    y += 100
    if r.get('bypass'):
        d.text((PAD, y - 8), f"추출 후 물 {r['bypass']}g 섞기 (바이패스)", font=MED(24), fill=ACC); y += 32
    if r.get('pre'):
        for l in wrap(d, '준비 · ' + r['pre'], REG(24), W - PAD * 2, 1): d.text((PAD, y), l, font=REG(24), fill=SUB)
        y += 44
    # 단계 타임라인
    for s, dl, h in rows:
        d.line((PAD, y, W - PAD, y), fill=LINE, width=2)
        t = '추출 후' if s['t'] is None else mmss(s['t'])
        rr(d, (PAD, y + 16, PAD + 120, y + 58), 21, fill=SOFT)
        tw = d.textlength(t, font=BOLD(26)); d.text((PAD + 60 - tw / 2, y + 19), t, font=BOLD(26), fill=INK)
        tx = PAD + 150
        d.text((tx, y + 14), s['a'][:22], font=BOLD(30), fill=INK)
        if s['g'] is not None:
            gtxt = f"+{round(s['g'])}g" if s['plus'] else f"{round(s['g'])}g"
            gw = d.textlength(gtxt, font=SERIF(34)); d.text((W - PAD - gw, y + 12), gtxt, font=SERIF(34), fill=ACC if not s['plus'] else SUB)
            if not s['plus']:
                bw = 120 * min(1, s['g'] / water); rr(d, (W - PAD - 120, y + 64, W - PAD, y + 70), 3, fill=SOFT); rr(d, (W - PAD - 120, y + 64, W - PAD - 120 + max(6, bw), y + 70), 3, fill=ACC)
        yy = y + 62
        meta = [GLN[m] for m in s['m'] if GLN.get(m)] + ([f"물줄기 {FL[s['fl']]}"] if s.get('fl') else [])
        if meta and not dl:
            d.text((tx, yy - 4), ' · '.join(meta[:3]), font=REG(22), fill=MUTE)
        for l in dl: d.text((tx, yy - 4), l, font=f_desc, fill=SUB); yy += 36
        y += h
    d.line((PAD, y, W - PAD, y), fill=LINE, width=2)
    y += 24
    if why:
        bh = len(why) * 40 + 40
        rr(d, (PAD, y, W - PAD, y + bh), 22, fill=SURF, outline=LINE, width=2)
        d.rectangle((PAD, y + 18, PAD + 6, y + bh - 18), fill=ACC)
        for i, l in enumerate(why): d.text((PAD + 30, y + 18 + i * 40), l, font=REG(27), fill=INK)
        y += bh + 20
    src = r.get('src')
    foot = ('출처 · ' + src[1]) if src else '정리본 레시피'
    d.text((PAD, H - 70), foot[:40], font=REG(22), fill=MUTE)
    d.text((W - PAD - d.textlength('isbg9493-pixel.github.io/coffee', font=REG(22)), H - 70), 'isbg9493-pixel.github.io/coffee', font=REG(22), fill=MUTE)
    im.quantize(colors=96, method=Image.Quantize.MEDIANCUT).save(out, optimize=True)
    return H

def icon(size, out):
    im = Image.new('RGB', (size, size), ACC); d = ImageDraw.Draw(im)
    s = size / 512
    rr(d, (128 * s, 150 * s, 360 * s, 380 * s), int(40 * s), fill='#F4F3EE')
    d.arc((330 * s, 200 * s, 430 * s, 310 * s), 270, 90, fill='#F4F3EE', width=int(26 * s))
    for i, x in enumerate([180, 244, 308]):
        d.arc((x * s - 20 * s, 60 * s, x * s + 20 * s, 130 * s), 90, 270, fill='#F4F3EE', width=int(12 * s))
    d.text((244 * s - d.textlength('오늘', font=SERIF(int(78 * s))) / 2, 214 * s), '오늘', font=SERIF(int(78 * s)), fill=ACC)
    im.save(out)

if __name__ == '__main__':
    os.makedirs('img/recipes', exist_ok=True)
    L = json.load(open('data/recipes.json'))
    hs = [card(r, f"img/recipes/{r['id']}.png") for r in L]
    icon(192, 'img/icon-192.png'); icon(512, 'img/icon-512.png')
    print(len(L), 'cards', min(hs), max(hs))
