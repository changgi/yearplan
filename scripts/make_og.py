#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Yearplan 아이콘·공유 카드(og.png 1200×630)를 만든다. 화면과 같은 팔레트, Pillow 만 사용.

실행: python3 scripts/make_og.py
"""
from __future__ import annotations

import pathlib

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"

FONT_SANS = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothic.ttf"]
FONT_SANS_B = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothicBold.ttf"]
FONT_SERIF_B = ["/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumMyeongjoBold.ttf"]
FONT_MONO = ["/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"]

PAPER = (238, 241, 244)
CARD = (251, 252, 254)
INK = (17, 24, 32)
INK2 = (27, 37, 48)
MUT = (70, 82, 94)
FAINT = (86, 99, 112)
RULE = (203, 213, 222)
GREEN = (51, 64, 42)
GREEN_2 = (74, 90, 60)
RUST = (139, 63, 42)
AMBER = (122, 90, 18)
OK = (47, 90, 74)
TRACK = (224, 231, 238)
CREAM = (229, 234, 221)


def _font(paths, size):
    for p in paths:
        if pathlib.Path(p).exists():
            try:
                return ImageFont.truetype(p, size)
            except OSError:
                continue
    return ImageFont.load_default()


def sans(size):
    return _font(FONT_SANS, size)


def sans_b(size):
    return _font(FONT_SANS_B, size)


def serif_b(size):
    return _font(FONT_SERIF_B, size)


def mono(size):
    return _font(FONT_MONO, size)


SVG = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Yearplan">\n'
    '<rect width="64" height="64" rx="13" fill="#33402a"/>\n'
    '<rect x="12" y="15" width="40" height="35" rx="3" fill="#e5eadd"/>\n'
    '<rect x="12" y="15" width="40" height="8" rx="3" fill="#f0f1f8"/>\n'
    '<path d="M17 19.5h3M26 19.5h3M35 19.5h3M44 19.5h3" stroke="#33402a" stroke-width="2" stroke-linecap="round"/>\n'
    '<path d="M18 31h6M27 31h6M36 31h6M18 38h6M27 38h6M18 45h6" stroke="#33402a" stroke-width="2" stroke-linecap="round"/>\n'
    '<circle cx="45" cy="43" r="10" fill="#8a3b2a"/>\n'
    '<path d="M40.5 43.2l3 3 5.8-6" stroke="#e5eadd" stroke-width="2.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>\n'
    '</svg>\n'
)


def calendar(d, s, cx, cy, paper, ink):
    """한 해 달력 — 머리 띠와 3×4 격자."""
    w, h = 15 * s, 13 * s
    d.rounded_rectangle([cx - w, cy - h, cx + w, cy + h], radius=max(1, int(2 * s)), fill=paper)
    d.rectangle([cx - w, cy - h, cx + w, cy - h + 3.4 * s], fill=ink)
    for i in range(3):
        for j in range(4):
            x = cx - 9 * s + i * 9 * s
            y = cy - 5.6 * s + j * 5.4 * s
            d.rectangle([x, y, x + 5.2 * s, y + 3.2 * s], fill=ink)
    d.rectangle([cx + 3 * s, cy + 3 * s, cx + 8.2 * s, cy + 6.2 * s], fill=ink)


def seal(d, s, cx, cy, fill, paper):
    """확인 표식 — 붉은 원과 체크."""
    r = 7 * s
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=fill)
    d.line([cx - 3 * s, cy + 0.3 * s, cx - 0.8 * s, cy + 2.6 * s], fill=paper, width=max(1, int(2.2 * s)))
    d.line([cx - 0.8 * s, cy + 2.6 * s, cx + 3.4 * s, cy - 2.6 * s], fill=paper, width=max(1, int(2.2 * s)))


def icons() -> None:
    (ASSETS / "favicon.svg").write_text(SVG, encoding="utf-8")
    for size, name in [(32, "favicon-32.png"), (180, "apple-touch-icon.png"), (192, "icon-192.png"), (512, "icon-512.png")]:
        img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        d = ImageDraw.Draw(img)
        s = size / 64
        d.rounded_rectangle([0, 0, size - 1, size - 1], radius=int(size * 13 / 64), fill=GREEN)
        calendar(d, s * 0.95, 30 * s, 31 * s, CREAM, GREEN)
        seal(d, s * 0.95, 46 * s, 44 * s, RUST, CREAM)
        img.save(ASSETS / name)


def og_card() -> None:
    W, H = 1200, 630
    img = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(img)
    for x in range(0, W, 40):
        d.line([x, 0, x, H], fill=(228, 233, 238), width=1)
    for y in range(0, H, 40):
        d.line([0, y, W, y], fill=(228, 233, 238), width=1)
    d.rectangle([0, 0, W, 10], fill=GREEN)

    d.rounded_rectangle([64, 54, 118, 108], radius=12, fill=GREEN)
    calendar(d, 1.15, 88, 84, CREAM, GREEN)
    seal(d, 1.15, 106, 96, RUST, CREAM)
    d.text((136, 50), "Yearplan", font=serif_b(40), fill=INK)
    d.text((138, 106), "연간 기록관리 점검 · annual records plan", font=sans(17), fill=MUT)

    d.text((64, 172), "올해 기록관리,", font=serif_b(52), fill=INK)
    d.text((64, 238), "빠진 업무는 없는가", font=serif_b(50), fill=INK)
    d.text((64, 334), "생산현황·이관·평가·공개 재분류·서고·교육.", font=sans(21), fill=INK2)
    d.text((64, 370), "스물네 개 표준 업무와 견주어 짚습니다.", font=sans(21), fill=INK2)

    d.rounded_rectangle([742, 122, 1146, 520], radius=18, fill=CARD, outline=RULE, width=2)
    d.text((770, 146), "표본 · 한빛시청 2026년 업무계획", font=sans_b(17), fill=INK)
    d.rounded_rectangle([770, 182, 846, 260], radius=12, fill=(245, 227, 220), outline=RUST, width=2)
    d.text((798, 198), "D", font=serif_b(40), fill=RUST)
    d.text((866, 190), "52.8", font=serif_b(50), fill=GREEN)
    d.text((1006, 218), "/ 100", font=mono(21), fill=FAINT)

    d.text((770, 292), "월별 계획 업무", font=sans_b(13), fill=MUT)
    heights = [8, 16, 8, 8, 8, 16, 8, 8, 8, 8, 16, 96]
    for i, h in enumerate(heights):
        x = 770 + i * 31
        d.rounded_rectangle([x, 414 - h, x + 24, 414], radius=2, fill=(RUST if i in (10, 11) else GREEN_2))
        d.text((x + 7, 420), str(i + 1), font=mono(10), fill=(RUST if i in (10, 11) else FAINT))
    d.text((770, 444), "법정 18 중 9 · 누락 9", font=sans_b(16), fill=RUST)
    d.text((770, 468), "기한 초과 1 · 연말 몰림 8", font=sans(14), fill=MUT)
    d.text((770, 492), "업무 12건 · 지적 12건 · 전송 0", font=sans(15), fill=MUT)
    d.text((64, 540), "changgi.github.io/yearplan · MIT · no server", font=mono(19), fill=MUT)
    img.save(ROOT / "og.png")


if __name__ == "__main__":
    icons()
    og_card()
