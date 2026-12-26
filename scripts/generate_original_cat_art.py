#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Generate 24 original black-and-white cat picture-book pages.

All artwork is drawn procedurally from geometric primitives with Pillow.
No third-party stock images or reference images are used.

Usage:
    python scripts/generate_original_cat_art.py
"""
import math
import os
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, "baby-playground", "app", "img")
PREVIEW_PATH = os.path.join(ROOT, "dist", "cat-stories-contact-sheet.png")

N = 480
S = 3
BLACK = 18
DARK = 70
MID = 185
GREY = 222
LGREY = 239
CREAM = 250
WHITE = 255


class Canvas:
    def __init__(self):
        self.im = Image.new("L", (N * S, N * S), WHITE)
        self.d = ImageDraw.Draw(self.im)

    @staticmethod
    def pts(seq):
        return [(int(round(x * S)), int(round(y * S))) for x, y in seq]

    def ell(self, cx, cy, rx, ry, fill=WHITE, outline=BLACK, w=3.5):
        self.d.ellipse([int((cx - rx) * S), int((cy - ry) * S), int((cx + rx) * S), int((cy + ry) * S)],
                       fill=fill, outline=outline, width=max(1, int(round(w * S))))

    def rrect(self, x0, y0, x1, y1, r=12, fill=WHITE, outline=BLACK, w=3.5):
        self.d.rounded_rectangle([int(x0 * S), int(y0 * S), int(x1 * S), int(y1 * S)],
                                 radius=int(r * S), fill=fill, outline=outline,
                                 width=max(1, int(round(w * S))))

    def rect(self, x0, y0, x1, y1, fill=WHITE, outline=BLACK, w=3):
        self.d.rectangle([int(x0 * S), int(y0 * S), int(x1 * S), int(y1 * S)],
                         fill=fill, outline=outline, width=max(1, int(round(w * S))))

    def poly(self, pts, fill=WHITE, outline=BLACK, w=3.5):
        p = self.pts(pts)
        if fill is not None:
            self.d.polygon(p, fill=fill)
        if outline is not None:
            self.d.line(p + [p[0]], fill=outline, width=max(1, int(round(w * S))), joint="curve")

    def line(self, pts, fill=BLACK, w=3.5, caps=True):
        p = self.pts(pts)
        ww = max(1, int(round(w * S)))
        self.d.line(p, fill=fill, width=ww, joint="curve")
        if caps and len(p) >= 2:
            r = ww / 2.0
            for x, y in (p[0], p[-1]):
                self.d.ellipse([int(x - r), int(y - r), int(x + r), int(y + r)], fill=fill)

    def limb(self, pts, fill=CREAM, w=13, outline_w=3.5):
        self.line(pts, fill=BLACK, w=w + 2 * outline_w)
        self.line(pts, fill=fill, w=w)

    def arc(self, cx, cy, rx, ry, a0, a1, fill=BLACK, w=3.5):
        self.d.arc([int((cx - rx) * S), int((cy - ry) * S), int((cx + rx) * S), int((cy + ry) * S)],
                   a0, a1, fill=fill, width=max(1, int(round(w * S))))

    def star(self, cx, cy, r=11, fill=WHITE, outline=BLACK):
        pts = []
        for i in range(10):
            a = -math.pi / 2 + i * math.pi / 5
            rr = r if i % 2 == 0 else r * 0.45
            pts.append((cx + rr * math.cos(a), cy + rr * math.sin(a)))
        self.poly(pts, fill=fill, outline=outline, w=2.5)

    def heart(self, cx, cy, size=20, fill=LGREY):
        pts = []
        for i in range(80):
            t = 2 * math.pi * i / 80.0
            x = 16 * math.sin(t) ** 3
            y = -(13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t))
            pts.append((cx + x * size / 16.0, cy + y * size / 16.0))
        self.poly(pts, fill=fill, outline=BLACK, w=3)

    def music(self, x, y, s=1.0, double=False):
        self.ell(x, y, 7 * s, 5 * s, fill=BLACK, outline=None)
        self.line([(x + 6 * s, y), (x + 6 * s, y - 28 * s)], w=3)
        if double:
            self.ell(x + 24 * s, y + 4 * s, 7 * s, 5 * s, fill=BLACK, outline=None)
            self.line([(x + 30 * s, y + 4 * s), (x + 30 * s, y - 26 * s), (x + 6 * s, y - 28 * s)], w=3)
        else:
            self.arc(x + 16 * s, y - 25 * s, 10 * s, 8 * s, 270, 30, w=3)

    def save(self, path):
        out = self.im.resize((N, N), Image.Resampling.LANCZOS).convert("L")
        out.save(path, format="PNG", optimize=True)


def apple(p, x, y, r=14):
    p.ell(x - r * 0.3, y, r * 0.8, r, fill=LGREY)
    p.ell(x + r * 0.3, y, r * 0.8, r, fill=LGREY)
    p.ell(x, y, r * 0.95, r * 0.9, fill=LGREY)
    p.line([(x, y - r * 0.8), (x + 1, y - r * 1.35)], w=2.8)
    p.ell(x + 6, y - r * 1.2, 7, 3.5, fill=WHITE)


def cloud(p, x, y, s=1.0):
    p.ell(x - 24 * s, y + 3 * s, 20 * s, 14 * s, fill=WHITE, w=2.5)
    p.ell(x, y - 6 * s, 25 * s, 20 * s, fill=WHITE, w=2.5)
    p.ell(x + 25 * s, y + 3 * s, 20 * s, 14 * s, fill=WHITE, w=2.5)
    p.rrect(x - 38 * s, y, x + 40 * s, y + 16 * s, r=7 * s, fill=WHITE, outline=None)
    p.line([(x - 34 * s, y + 16 * s), (x + 36 * s, y + 16 * s)], w=2.5)


def window_frame(p, x0, y0, x1, y1, rain=False, sun=False):
    p.rrect(x0, y0, x1, y1, r=8, fill=WHITE, w=4)
    if rain:
        p.rect(x0 + 5, y0 + 5, x1 - 5, y1 - 5, fill=LGREY, outline=None)
        for i in range(7):
            rx = x0 + 18 + (i * 29) % max(30, int(x1 - x0 - 30))
            ry = y0 + 20 + (i * 41) % max(30, int(y1 - y0 - 40))
            p.line([(rx, ry), (rx - 5, ry + 14)], fill=MID, w=2.5)
    if sun:
        p.ell(x1 - 28, y0 + 28, 14, 14, fill=WHITE, w=2.5)
    p.line([((x0 + x1) / 2, y0), ((x0 + x1) / 2, y1)], w=3)
    p.line([(x0, (y0 + y1) / 2), (x1, (y0 + y1) / 2)], w=3)
    p.rrect(x0 - 8, y1, x1 + 8, y1 + 10, r=3, fill=GREY, w=3)


def draw_cat(p, cx, cy, s=1.0, pose="sit", expr="happy", outfit="none",
             arm_l="down", arm_r="down", hat=False, bow=False, lashes=False):
    """Draw a consistent original kitten. (cx, cy) is the head centre."""
    # Tail (smooth curved S-tail, drawn behind body)
    if pose != "jump":
        tail_pts = []
        for i in range(17):
            t = i / 16.0
            x = (1 - t) ** 3 * (cx + 18 * s) + 3 * (1 - t) ** 2 * t * (cx + 68 * s) \
                + 3 * (1 - t) * t ** 2 * (cx + 88 * s) + t ** 3 * (cx + 72 * s)
            y = (1 - t) ** 3 * (cy + 76 * s) + 3 * (1 - t) ** 2 * t * (cy + 108 * s) \
                + 3 * (1 - t) * t ** 2 * (cy + 44 * s) + t ** 3 * (cy + 52 * s)
            tail_pts.append((x, y))
        p.limb(tail_pts, fill=CREAM, w=7 * s, outline_w=2.6 * s)
    else:
        tail_pts = [(cx + 20 * s, cy + 70 * s), (cx + 46 * s, cy + 62 * s),
                    (cx + 68 * s, cy + 44 * s), (cx + 64 * s, cy + 30 * s)]
        p.limb(tail_pts, fill=CREAM, w=7 * s, outline_w=2.6 * s)

    # Legs / feet positions
    if pose == "sit":
        legs = [((cx - 20 * s, cy + 70 * s), (cx - 34 * s, cy + 96 * s)),
                ((cx + 20 * s, cy + 70 * s), (cx + 34 * s, cy + 96 * s))]
        feet = [(cx - 38 * s, cy + 99 * s), (cx + 38 * s, cy + 99 * s)]
    elif pose == "jump":
        legs = [((cx - 18 * s, cy + 62 * s), (cx - 38 * s, cy + 84 * s)),
                ((cx + 18 * s, cy + 62 * s), (cx + 38 * s, cy + 84 * s))]
        feet = [(cx - 41 * s, cy + 87 * s), (cx + 41 * s, cy + 87 * s)]
    else:  # stand / walk
        legs = [((cx - 17 * s, cy + 66 * s), (cx - 19 * s, cy + 100 * s)),
                ((cx + 17 * s, cy + 66 * s), (cx + 19 * s, cy + 100 * s))]
        feet = [(cx - 23 * s, cy + 103 * s), (cx + 23 * s, cy + 103 * s)]

    for a, b in legs:
        p.limb([a, b], fill=CREAM, w=12 * s, outline_w=3 * s)
    for fx, fy in feet:
        p.ell(fx, fy, 13 * s, 8 * s, fill=CREAM, w=3 * s)

    # Body
    p.ell(cx, cy + 57 * s, 34 * s, 43 * s, fill=CREAM, w=3.8 * s)
    if outfit in ("shirt", "dress", "overalls"):
        p.ell(cx, cy + 53 * s, 33 * s, 36 * s, fill=LGREY, w=3 * s)
        if outfit == "overalls":
            p.line([(cx - 18 * s, cy + 24 * s), (cx - 16 * s, cy + 52 * s)], w=5 * s)
            p.line([(cx + 18 * s, cy + 24 * s), (cx + 16 * s, cy + 52 * s)], w=5 * s)
            p.rrect(cx - 17 * s, cy + 45 * s, cx + 17 * s, cy + 72 * s, r=5 * s, fill=GREY, w=2.5 * s)
            p.ell(cx - 15 * s, cy + 47 * s, 3 * s, 3 * s, fill=BLACK, outline=None)
            p.ell(cx + 15 * s, cy + 47 * s, 3 * s, 3 * s, fill=BLACK, outline=None)
        elif outfit == "shirt":
            p.line([(cx - 22 * s, cy + 35 * s), (cx + 22 * s, cy + 35 * s)], fill=MID, w=2 * s)
            p.arc(cx, cy + 24 * s, 13 * s, 8 * s, 0, 180, w=2.5 * s)
        elif outfit == "dress":
            p.poly([(cx - 27 * s, cy + 40 * s), (cx + 27 * s, cy + 40 * s),
                    (cx + 42 * s, cy + 92 * s), (cx - 42 * s, cy + 92 * s)], fill=LGREY, w=3 * s)

    # Arms
    shoulder_l = (cx - 28 * s, cy + 38 * s)
    shoulder_r = (cx + 28 * s, cy + 38 * s)

    def arm_end(mode, side):
        if mode == "up":
            return (cx + side * 52 * s, cy - 2 * s)
        if mode == "wave":
            return (cx + side * 55 * s, cy + 5 * s)
        if mode == "hold":
            return (cx + side * 20 * s, cy + 64 * s)
        if mode == "front":
            return (cx + side * 12 * s, cy + 57 * s)
        if mode == "chin":
            return (cx - side * 6 * s, cy + 24 * s)
        if mode == "push":
            return (cx + side * 46 * s, cy + 48 * s)
        return (cx + side * 42 * s, cy + 74 * s)

    el = arm_end(arm_l, -1)
    er = arm_end(arm_r, 1)
    p.limb([shoulder_l, el], fill=CREAM, w=11 * s, outline_w=3 * s)
    p.limb([shoulder_r, er], fill=CREAM, w=11 * s, outline_w=3 * s)
    p.ell(el[0], el[1], 9 * s, 9 * s, fill=CREAM, w=3 * s)
    p.ell(er[0], er[1], 9 * s, 9 * s, fill=CREAM, w=3 * s)

    # Ears behind head
    p.poly([(cx - 42 * s, cy - 20 * s), (cx - 37 * s, cy - 58 * s), (cx - 12 * s, cy - 36 * s)],
           fill=CREAM, w=4 * s)
    p.poly([(cx + 42 * s, cy - 20 * s), (cx + 37 * s, cy - 58 * s), (cx + 12 * s, cy - 36 * s)],
           fill=CREAM, w=4 * s)
    p.poly([(cx - 35 * s, cy - 25 * s), (cx - 33 * s, cy - 46 * s), (cx - 20 * s, cy - 33 * s)],
           fill=GREY, outline=None)
    p.poly([(cx + 35 * s, cy - 25 * s), (cx + 33 * s, cy - 46 * s), (cx + 20 * s, cy - 33 * s)],
           fill=GREY, outline=None)

    # Head
    p.ell(cx, cy, 48 * s, 42 * s, fill=CREAM, w=4 * s)
    # Forehead stripes (subtle tabby detail)
    p.line([(cx - 10 * s, cy - 38 * s), (cx - 9 * s, cy - 29 * s)], fill=MID, w=2.5 * s)
    p.line([(cx, cy - 40 * s), (cx, cy - 29 * s)], fill=MID, w=2.5 * s)
    p.line([(cx + 10 * s, cy - 38 * s), (cx + 9 * s, cy - 29 * s)], fill=MID, w=2.5 * s)

    # Cheeks
    p.ell(cx - 28 * s, cy + 12 * s, 8 * s, 4 * s, fill=LGREY, outline=None)
    p.ell(cx + 28 * s, cy + 12 * s, 8 * s, 4 * s, fill=LGREY, outline=None)

    # Eyes
    for side in (-1, 1):
        ex, ey = cx + side * 20 * s, cy - 3 * s
        if expr in ("happy", "laugh"):
            p.arc(ex, ey + 2 * s, 7 * s, 6 * s, 180, 360, w=3.2 * s)
        elif expr == "sleepy":
            p.arc(ex, ey, 7 * s, 5 * s, 0, 180, w=3 * s)
        elif expr == "surprised":
            p.ell(ex, ey, 6 * s, 7 * s, fill=BLACK, outline=None)
            p.ell(ex - 2 * s, ey - 2 * s, 2 * s, 2 * s, fill=WHITE, outline=None)
        elif expr == "think":
            p.ell(ex + 1.5 * s, ey, 5 * s, 6 * s, fill=BLACK, outline=None)
            p.ell(ex + 1 * s, ey - 2 * s, 1.8 * s, 1.8 * s, fill=WHITE, outline=None)
        else:
            p.ell(ex, ey, 5 * s, 6 * s, fill=BLACK, outline=None)
            p.ell(ex - 1.5 * s, ey - 2 * s, 1.8 * s, 1.8 * s, fill=WHITE, outline=None)
        if lashes:
            p.line([(ex + side * 5 * s, ey - 5 * s), (ex + side * 9 * s, ey - 9 * s)], w=2 * s)

    # Nose & mouth
    p.poly([(cx - 4 * s, cy + 7 * s), (cx + 4 * s, cy + 7 * s), (cx, cy + 12 * s)], fill=BLACK, w=1.5 * s)
    if expr in ("surprised",):
        p.ell(cx, cy + 19 * s, 4 * s, 5 * s, fill=WHITE, w=2.5 * s)
    else:
        p.arc(cx - 5 * s, cy + 13 * s, 5 * s, 5 * s, 0, 180, w=2.5 * s)
        p.arc(cx + 5 * s, cy + 13 * s, 5 * s, 5 * s, 0, 180, w=2.5 * s)

    # Whiskers
    for side in (-1, 1):
        p.line([(cx + side * 35 * s, cy + 8 * s), (cx + side * 54 * s, cy + 5 * s)], w=2 * s)
        p.line([(cx + side * 35 * s, cy + 14 * s), (cx + side * 53 * s, cy + 17 * s)], w=2 * s)

    if bow:
        p.poly([(cx + 22 * s, cy - 32 * s), (cx + 36 * s, cy - 44 * s), (cx + 38 * s, cy - 28 * s)], fill=GREY, w=2.5 * s)
        p.poly([(cx + 22 * s, cy - 32 * s), (cx + 8 * s, cy - 44 * s), (cx + 7 * s, cy - 28 * s)], fill=GREY, w=2.5 * s)
        p.ell(cx + 22 * s, cy - 33 * s, 5 * s, 5 * s, fill=WHITE, w=2.5 * s)

    if hat:
        p.ell(cx, cy - 40 * s, 42 * s, 8 * s, fill=LGREY, w=3 * s)
        p.rrect(cx - 27 * s, cy - 68 * s, cx + 27 * s, cy - 40 * s, r=8 * s, fill=LGREY, w=3 * s)


def ground(p, y=416, x0=32, x1=448):
    p.line([(x0, y), (x1, y)], fill=BLACK, w=3)


def scene_dress(p):
    p.rrect(42, 62, 196, 382, r=20, fill=WHITE, w=4)
    p.rrect(58, 80, 180, 356, r=14, fill=LGREY, w=2.5)
    # reflection silhouette
    p.ell(119, 205, 32, 28, fill=WHITE, w=2.5)
    p.ell(119, 256, 24, 32, fill=WHITE, w=2.5)
    # hanging shirt on wall
    p.line([(52, 38), (428, 38)], w=3)
    p.arc(370, 48, 12, 12, 180, 360, w=2.5)
    p.line([(370, 38), (370, 60), (338, 78), (402, 78), (370, 60)], w=2.5)
    ground(p, 416)
    draw_cat(p, 292, 190, s=1.55, pose="stand", expr="happy", outfit="shirt", arm_l="up", arm_r="hold")
    # raised collar being pulled
    p.arc(292, 228, 26, 14, 180, 360, w=3)
    p.star(405, 120, 13, fill=LGREY)


def bowl(p, cx, cy, w=120, h=54, fill=LGREY):
    p.ell(cx, cy - 4, w / 2, 18, fill=WHITE, w=3.5)
    p.d.chord([int((cx - w / 2) * S), int((cy - h) * S), int((cx + w / 2) * S), int((cy + 24) * S)],
              0, 180, fill=fill, outline=BLACK, width=int(3.5 * S))
    p.rrect(cx - w * 0.28, cy + 25, cx + w * 0.28, cy + 34, r=4, fill=WHITE, w=3)


def scene_noodles(p):
    ground(p, 430)
    # table
    p.rrect(38, 322, 442, 342, r=6, fill=GREY, w=3.5)
    p.line([(66, 342), (60, 430), (80, 430), (84, 342)], w=3.5)
    p.line([(414, 342), (420, 430), (400, 430), (396, 342)], w=3.5)
    draw_cat(p, 240, 180, s=1.45, pose="sit", expr="happy", outfit="shirt", arm_l="front", arm_r="front")
    bowl(p, 240, 330, w=150, h=56)
    # noodle waves
    for k in (-36, -12, 12, 36):
        p.arc(240 + k, 320, 12, 9, 180, 360, w=3)
    # lifted chopsticks and long noodle strands (clear silhouette above bowl)
    p.line([(242, 250), (316, 304)], w=4.5)
    p.line([(252, 242), (326, 300)], w=4.5)
    for dx in (-8, 0, 8):
        p.arc(304 + dx, 290, 7, 26, 270, 90, w=2.8)
    # steam
    for sx in (196, 216, 310):
        p.arc(sx, 284, 8, 14, 90, 270, fill=MID, w=2.5)
        p.arc(sx + 8, 264, 8, 14, 270, 90, fill=MID, w=2.5)


def wheel(p, x, y, r=27):
    p.ell(x, y, r, r, fill=DARK, w=3)
    p.ell(x, y, r * 0.52, r * 0.52, fill=WHITE, w=2.5)


def scene_car(p):
    ground(p, 398)
    cloud(p, 95, 75, 0.9)
    cloud(p, 370, 62, 0.75)
    # road dashes
    for x in (45, 165, 285, 405):
        p.line([(x, 432), (x + 38, 432)], w=4)
    # car body
    p.rrect(54, 224, 426, 368, r=38, fill=LGREY, w=4)
    p.poly([(118, 226), (156, 132), (326, 132), (372, 226)], fill=LGREY, w=4)
    p.poly([(164, 146), (236, 146), (236, 218), (136, 218)], fill=WHITE, w=3)
    p.poly([(248, 146), (318, 146), (356, 218), (248, 218)], fill=WHITE, w=3)
    # cat driver visible in window
    draw_cat(p, 292, 178, s=0.68, pose="sit", expr="happy", outfit="shirt", arm_l="front", arm_r="front")
    p.line([(292, 226), (426, 226)], fill=None) if False else None
    # redraw roof border strip so cat stays inside cabin
    p.line([(248, 146), (248, 222)], w=3)
    p.arc(368, 300, 14, 14, 270, 90, w=3)
    p.rrect(72, 282, 102, 304, r=6, fill=WHITE, w=2.5)
    wheel(p, 136, 366, 32)
    wheel(p, 346, 366, 32)


def scene_plane(p):
    cloud(p, 85, 108, 0.95)
    cloud(p, 392, 94, 0.85)
    cloud(p, 92, 374, 0.8)
    cloud(p, 392, 386, 1.0)
    # plane fuselage
    p.ell(242, 274, 168, 50, fill=LGREY, w=4)
    # tail
    p.poly([(100, 260), (72, 174), (116, 174), (150, 240)], fill=LGREY, w=4)
    p.poly([(90, 294), (54, 314), (126, 312)], fill=GREY, w=3)
    # wings
    p.poly([(218, 292), (158, 382), (212, 382), (282, 292)], fill=GREY, w=4)
    p.poly([(224, 252), (184, 206), (230, 206), (274, 252)], fill=GREY, w=3)
    # nose & cockpit window
    p.arc(382, 274, 28, 44, 270, 90, w=3)
    for wx in (298, 330, 360):
        p.ell(wx, 266, 11, 11, fill=WHITE, w=2.5)
    p.rrect(166, 234, 264, 272, r=18, fill=WHITE, w=3.5)
    draw_cat(p, 215, 208, s=0.92, pose="sit", expr="happy", outfit="none", arm_l="up", arm_r="hold", hat=True)
    p.ell(215, 268, 48, 10, fill=LGREY, w=3)
    # birds
    for bx, by in ((118, 184), (350, 178)):
        p.arc(bx - 7, by, 8, 6, 180, 360, w=2)
        p.arc(bx + 7, by, 8, 6, 180, 360, w=2)


def umbrella(p, cx, cy, r=130):
    pts = [(cx - r, cy)]
    for i in range(25):
        a = math.pi + math.pi * i / 24.0
        pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    p.poly(pts, fill=LGREY, w=4)
    for frac in (-0.55, 0, 0.55):
        x = cx + r * frac
        p.arc(cx, cy + abs(frac) * 40, abs(cx - x) or 2, r - 14, 270, 360 if frac > 0 else 180, fill=None, w=0) if False else None
    # panel ribs
    p.line([(cx, cy - r), (cx - r * 0.42, cy)], fill=MID, w=2.5)
    p.line([(cx, cy - r), (cx + r * 0.42, cy)], fill=MID, w=2.5)
    # scalloped lower edge
    step = 2 * r / 5.0
    for i in range(5):
        p.arc(cx - r + step * (i + 0.5), cy, step / 2, 10, 0, 180, w=3)
    p.arc(cx, cy - r - 10, 9, 10, 180, 360, w=3)
    p.line([(cx, cy), (cx, cy + 130)], w=4)
    p.arc(cx + 12, cy + 130, 12, 12, 0, 180, w=4)


def scene_rain_umbrella(p):
    # rain and clouds
    cloud(p, 105, 66, 0.9)
    cloud(p, 375, 62, 0.85)
    for x, y in ((40, 130), (82, 165), (424, 142), (448, 198), (58, 260), (426, 290)):
        p.line([(x, y), (x - 7, y + 18)], fill=MID, w=3)
    umbrella(p, 240, 194, r=158)
    draw_cat(p, 232, 250, s=1.25, pose="stand", expr="happy", outfit="dress", arm_l="down", arm_r="hold", bow=True)
    # handle gripped by right paw
    p.line([(232, 194), (232, 330)], w=4)
    # boots
    p.ell(204, 380, 16, 10, fill=GREY, w=3)
    p.ell(260, 380, 16, 10, fill=GREY, w=3)
    ground(p, 398)
    # puddles and splash
    p.ell(126, 402, 68, 12, fill=LGREY, w=2.5)
    p.ell(350, 404, 74, 12, fill=LGREY, w=2.5)
    for sx in (92, 116, 354, 382):
        p.arc(sx, 386, 10, 12, 180, 360, w=2.5)


def block(p, x, y, sz=54, shape="tri"):
    p.rrect(x, y, x + sz, y + sz, r=7, fill=LGREY, w=3.5)
    cx, cy = x + sz / 2, y + sz / 2
    if shape == "tri":
        p.poly([(cx, y + 12), (x + 13, y + sz - 13), (x + sz - 13, y + sz - 13)], fill=WHITE, w=2.5)
    elif shape == "circle":
        p.ell(cx, cy, sz * 0.25, sz * 0.25, fill=WHITE, w=2.5)
    else:
        p.star(cx, cy, sz * 0.28, fill=WHITE)


def scene_blocks(p):
    window_frame(p, 48, 44, 196, 188, rain=True)
    p.rrect(316, 70, 420, 176, r=8, fill=WHITE, w=3)
    p.rrect(328, 82, 408, 164, r=4, fill=LGREY, w=2)
    p.star(368, 123, 24, fill=WHITE)
    ground(p, 416)
    draw_cat(p, 174, 238, s=1.32, pose="sit", expr="happy", outfit="shirt", arm_l="hold", arm_r="up")
    block(p, 282, 362, 54, "circle")
    block(p, 338, 362, 54, "tri")
    block(p, 310, 306, 54, "star")
    # one block held up
    block(p, 222, 254, 42, "tri")


def gift_box(p, cx, cy, w=100, h=84, open_box=False):
    if open_box:
        p.poly([(cx - w / 2 - 18, cy - h / 2 - 22), (cx - w / 2, cy - h / 2),
                (cx - w / 2 + 12, cy - h / 2 - 38), (cx - 10, cy - h / 2 - 46)], fill=LGREY, w=3)
        p.poly([(cx + w / 2 + 18, cy - h / 2 - 22), (cx + w / 2, cy - h / 2),
                (cx + w / 2 - 12, cy - h / 2 - 38), (cx + 10, cy - h / 2 - 46)], fill=LGREY, w=3)
    p.rrect(cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2, r=8, fill=LGREY, w=3.5)
    p.rrect(cx - w / 2 - 4, cy - h / 2 - 10, cx + w / 2 + 4, cy - h / 2 + 8, r=5, fill=WHITE, w=3)
    p.rrect(cx - 10, cy - h / 2 - 8, cx + 10, cy + h / 2, r=2, fill=WHITE, w=2.5)
    p.ell(cx - 13, cy - h / 2 - 18, 13, 9, fill=WHITE, w=2.5)
    p.ell(cx + 13, cy - h / 2 - 18, 13, 9, fill=WHITE, w=2.5)


def scene_gift(p):
    # bunting and wreath
    p.line([(36, 56), (444, 56)], w=2.5)
    for i, x in enumerate(range(52, 430, 42)):
        p.poly([(x, 56), (x + 30, 56), (x + 15, 84)], fill=LGREY if i % 2 == 0 else WHITE, w=2.5)
    p.ell(240, 150, 72, 68, fill=None, outline=GREY, w=10)
    p.ell(240, 150, 54, 50, fill=WHITE, outline=WHITE, w=2)
    ground(p, 420)
    draw_cat(p, 240, 192, s=1.55, pose="sit", expr="happy", outfit="overalls", arm_l="hold", arm_r="hold")
    gift_box(p, 240, 308, w=114, h=86)
    p.star(108, 232, 15, fill=LGREY)
    p.star(372, 222, 14, fill=WHITE)
    p.star(374, 310, 11, fill=LGREY)


def scene_family_hug(p):
    # big heart backdrop
    p.heart(240, 178, size=112, fill=LGREY)
    ground(p, 420)
    # parents behind, kitten front
    draw_cat(p, 138, 190, s=1.35, pose="sit", expr="happy", outfit="shirt", arm_l="down", arm_r="hold", lashes=True, bow=True)
    draw_cat(p, 342, 188, s=1.38, pose="sit", expr="happy", outfit="shirt", arm_l="hold", arm_r="down")
    draw_cat(p, 240, 252, s=1.2, pose="sit", expr="laugh", outfit="overalls", arm_l="up", arm_r="up")
    # wrapping arms
    p.limb([(118, 242), (196, 322), (226, 324)], fill=CREAM, w=12, outline_w=3)
    p.limb([(362, 240), (286, 322), (256, 324)], fill=CREAM, w=12, outline_w=3)
    p.heart(92, 98, size=14, fill=WHITE)
    p.heart(392, 92, size=16, fill=WHITE)


def scene_go_out(p):
    # house doorway and garden
    p.rrect(42, 92, 258, 410, r=12, fill=LGREY, w=4)
    p.poly([(28, 96), (150, 28), (272, 96)], fill=GREY, w=4)
    p.rrect(88, 154, 212, 410, r=10, fill=DARK, w=3.5)
    # open door leaf
    p.poly([(88, 154), (132, 174), (132, 410), (88, 410)], fill=WHITE, w=3)
    # sun and tree
    p.ell(396, 70, 26, 26, fill=WHITE, w=3)
    p.line([(410, 200), (410, 410)], w=12)
    p.ell(410, 178, 42, 50, fill=LGREY, w=3)
    ground(p, 410)
    draw_cat(p, 298, 222, s=1.45, pose="stand", expr="happy", outfit="overalls", arm_l="down", arm_r="wave", hat=True)
    # little backpack on left shoulder
    p.rrect(238, 262, 272, 330, r=12, fill=GREY, w=3)
    # path stones
    for x, y in ((270, 432), (338, 438), (384, 426)):
        p.ell(x, y, 24, 7, fill=LGREY, w=2)


def shopping_cart(p, x=200, y=270):
    # basket
    p.poly([(x, y), (x + 170, y), (x + 150, y + 94), (x + 24, y + 94)], fill=WHITE, w=4)
    for i in range(1, 5):
        xx = x + i * 32
        p.line([(xx, y + 4), (xx - 4, y + 90)], fill=MID, w=2)
    p.line([(x + 6, y + 34), (x + 162, y + 34)], fill=MID, w=2)
    p.line([(x + 14, y + 66), (x + 156, y + 66)], fill=MID, w=2)
    # handle
    p.line([(x, y), (x - 30, y - 32), (x - 54, y - 32)], w=5)
    # frame and wheels
    p.line([(x + 24, y + 94), (x + 36, y + 116), (x + 146, y + 116)], w=4)
    p.ell(x + 38, y + 132, 13, 13, fill=GREY, w=3)
    p.ell(x + 142, y + 132, 13, 13, fill=GREY, w=3)


def scene_supermarket(p):
    # shelves
    p.rrect(28, 58, 452, 150, r=8, fill=WHITE, w=3)
    p.line([(28, 102), (452, 102)], w=3)
    for i, x in enumerate(range(52, 430, 46)):
        if i % 3 == 0:
            apple(p, x, 84, r=12)
        else:
            p.ell(x, 84, 11, 14, fill=LGREY, w=2.5)
    for x in range(54, 430, 50):
        p.rrect(x, 114, x + 26, 144, r=4, fill=LGREY, w=2)
    ground(p, 418)
    # apples inside cart first (cart outline overlays)
    for ax, ay in ((262, 274), (298, 264), (334, 274), (366, 266)):
        apple(p, ax, ay, r=19)
    shopping_cart(p, x=220, y=268)
    draw_cat(p, 146, 214, s=1.3, pose="stand", expr="happy", outfit="dress", arm_l="push", arm_r="push", bow=True)


def shopping_bag(p, cx, cy, w=58, h=76):
    p.arc(cx, cy - h / 2 + 4, w * 0.25, 16, 180, 360, w=3)
    p.poly([(cx - w / 2, cy - h / 2), (cx + w / 2, cy - h / 2),
            (cx + w / 2 - 4, cy + h / 2), (cx - w / 2 + 4, cy + h / 2)], fill=LGREY, w=3.5)
    apple(p, cx, cy - h / 2 - 10, r=13)


def scene_bags_home(p):
    # distant house and trees
    p.rrect(318, 198, 446, 402, r=6, fill=WHITE, w=3.5)
    p.poly([(304, 200), (382, 136), (460, 200)], fill=LGREY, w=3.5)
    p.rrect(356, 286, 398, 402, r=6, fill=GREY, w=3)
    p.ell(82, 190, 36, 48, fill=LGREY, w=3)
    p.line([(82, 230), (82, 406)], w=8)
    ground(p, 406)
    # path curve
    p.line([(60, 438), (180, 420), (310, 432), (430, 422)], fill=MID, w=2.5)
    draw_cat(p, 232, 212, s=1.4, pose="stand", expr="happy", outfit="coat" if False else "shirt", arm_l="down", arm_r="down")
    shopping_bag(p, 174, 326, 62, 86)
    shopping_bag(p, 292, 326, 62, 86)
    p.limb([(194, 258), (176, 292)], fill=CREAM, w=11, outline_w=3)
    p.limb([(270, 258), (290, 292)], fill=CREAM, w=11, outline_w=3)


def cafe_cup(p, cx, cy, s=1.0):
    p.rrect(cx - 22 * s, cy - 18 * s, cx + 22 * s, cy + 18 * s, r=8 * s, fill=WHITE, w=3)
    p.arc(cx + 22 * s, cy, 10 * s, 11 * s, 270, 90, w=3)
    p.ell(cx, cy + 24 * s, 34 * s, 5 * s, fill=LGREY, w=2.5)
    p.arc(cx - 6 * s, cy - 34 * s, 6 * s, 10 * s, 90, 270, fill=MID, w=2)


def scene_friend(p):
    # cafe awning and sign
    p.rrect(30, 48, 450, 150, r=10, fill=WHITE, w=3.5)
    for i, x in enumerate(range(36, 444, 44)):
        p.poly([(x, 80), (x + 44, 80), (x + 50, 128), (x - 6, 128)],
               fill=LGREY if i % 2 == 0 else WHITE, w=2.5)
    cafe_cup(p, 240, 66, 0.8)
    ground(p, 418)
    # little cafe table between friends
    draw_cat(p, 132, 206, s=1.18, pose="sit", expr="happy", outfit="shirt", arm_l="down", arm_r="wave", bow=True)
    draw_cat(p, 348, 204, s=1.2, pose="sit", expr="happy", outfit="overalls", arm_l="wave", arm_r="down")
    p.rrect(186, 326, 294, 340, r=5, fill=GREY, w=3)
    p.line([(240, 340), (240, 410)], w=8)
    cafe_cup(p, 214, 310, 0.65)
    cafe_cup(p, 268, 310, 0.65)


def scene_open_gift(p):
    # stars bursting from open box
    for sx, sy, r in ((158, 160, 16), (318, 144, 18), (198, 112, 12), (288, 98, 12)):
        p.star(sx, sy, r, fill=LGREY)
    for dx, dy in ((-76, -42), (78, -54), (-38, -86), (44, -92)):
        p.line([(240 + dx, 218 + dy * 0.3), (240 + dx * 1.12, 218 + dy)], w=3)
    ground(p, 420)
    draw_cat(p, 240, 196, s=1.35, pose="sit", expr="surprised", outfit="shirt", arm_l="up", arm_r="up")
    gift_box(p, 240, 330, w=140, h=92, open_box=True)
    p.heart(240, 256, size=18, fill=WHITE)


def scene_shoulder_ride(p):
    # park trees
    p.ell(70, 220, 34, 50, fill=LGREY, w=3)
    p.line([(70, 260), (70, 416)], w=8)
    p.ell(420, 210, 36, 52, fill=LGREY, w=3)
    p.line([(420, 255), (420, 416)], w=8)
    ground(p, 416)
    # dad body/legs and kitten body/head
    draw_cat(p, 240, 246, s=1.62, pose="stand", expr="happy", outfit="shirt", arm_l="front", arm_r="front")
    # kitten perched on shoulders (lower body overlaps head edge; redraw head clearly above)
    p.ell(240, 204, 48, 22, fill=LGREY, w=3)
    draw_cat(p, 240, 100, s=1.0, pose="sit", expr="happy", outfit="overalls", arm_l="hold", arm_r="hold")
    # redraw kitten dangling legs over dad's chest
    p.limb([(214, 162), (198, 198)], fill=CREAM, w=11, outline_w=3)
    p.limb([(266, 162), (282, 198)], fill=CREAM, w=11, outline_w=3)
    p.ell(196, 201, 11, 8, fill=CREAM, w=3)
    p.ell(284, 201, 11, 8, fill=CREAM, w=3)
    # dad hands holding kitten's legs
    p.ell(198, 204, 10, 10, fill=CREAM, w=3)
    p.ell(282, 204, 10, 10, fill=CREAM, w=3)


def scene_mom_hug(p):
    p.heart(240, 180, size=96, fill=LGREY)
    ground(p, 420)
    draw_cat(p, 240, 176, s=1.68, pose="sit", expr="happy", outfit="dress", arm_l="hold", arm_r="hold", lashes=True, bow=True)
    draw_cat(p, 248, 276, s=1.02, pose="sit", expr="laugh", outfit="overalls", arm_l="up", arm_r="up")
    p.limb([(182, 232), (204, 334), (242, 340)], fill=CREAM, w=12, outline_w=3)
    p.limb([(300, 232), (288, 334), (254, 340)], fill=CREAM, w=12, outline_w=3)
    p.heart(92, 112, size=14, fill=WHITE)
    p.heart(390, 102, size=15, fill=WHITE)


def bunting(p):
    p.line([(26, 42), (454, 42)], w=2.5)
    for i, x in enumerate(range(42, 430, 38)):
        p.poly([(x, 42), (x + 28, 42), (x + 14, 70)], fill=LGREY if i % 2 == 0 else WHITE, w=2.5)


def scene_cheer(p):
    bunting(p)
    ground(p, 424)
    draw_cat(p, 112, 220, s=1.16, pose="jump", expr="laugh", outfit="shirt", arm_l="up", arm_r="up", bow=True)
    draw_cat(p, 368, 216, s=1.18, pose="jump", expr="laugh", outfit="shirt", arm_l="up", arm_r="up")
    draw_cat(p, 240, 208, s=1.32, pose="jump", expr="laugh", outfit="overalls", arm_l="wave", arm_r="wave")
    for x, y in ((64, 130), (184, 100), (298, 106), (420, 134)):
        p.star(x, y, 11, fill=LGREY)
    p.heart(240, 66, size=13, fill=WHITE)


def scene_laundry_rain(p):
    window_frame(p, 246, 44, 442, 250, rain=True)
    # drying rack
    p.line([(64, 156), (214, 156)], w=4)
    p.line([(78, 156), (52, 412)], w=4)
    p.line([(200, 156), (228, 412)], w=4)
    p.line([(46, 412), (236, 412)], w=3)
    # hanging shirt and socks (solid light fill stands out from poles)
    p.poly([(94, 156), (74, 180), (90, 196), (100, 184), (100, 250), (152, 250), (152, 184), (162, 196), (178, 180), (158, 156)],
           fill=GREY, w=3.5)
    p.rrect(176, 156, 196, 216, r=5, fill=WHITE, w=3)
    ground(p, 414)
    draw_cat(p, 326, 272, s=1.28, pose="sit", expr="think", outfit="shirt", arm_l="chin", arm_r="down")
    # rain drop icons
    for x, y in ((42, 64), (88, 52)):
        p.line([(x, y), (x - 6, y + 16)], fill=MID, w=3)


def scene_think(p):
    # big thought bubble
    p.ell(304, 128, 106, 72, fill=WHITE, w=3.5)
    p.ell(226, 196, 13, 11, fill=WHITE, w=3)
    p.ell(204, 218, 8, 7, fill=WHITE, w=2.5)
    # icons inside bubble: ball, blocks, book
    p.ell(248, 122, 25, 25, fill=LGREY, w=3)
    p.arc(248, 122, 25, 12, 200, 340, w=2)
    block(p, 294, 110, 36, "tri")
    p.poly([(344, 110), (372, 118), (372, 150), (344, 142)], fill=LGREY, w=2.5)
    p.poly([(344, 110), (316, 118), (316, 150), (344, 142)], fill=WHITE, w=2.5)
    ground(p, 414)
    draw_cat(p, 186, 262, s=1.38, pose="sit", expr="think", outfit="shirt", arm_l="chin", arm_r="down")


def television(p, cx=252, cy=212, w=196, h=142, note=True):
    # antenna
    p.line([(cx - 24, cy - h / 2), (cx - 58, cy - h / 2 - 46)], w=3.5)
    p.line([(cx + 20, cy - h / 2), (cx + 56, cy - h / 2 - 40)], w=3.5)
    p.ell(cx - 58, cy - h / 2 - 46, 5, 5, fill=BLACK, outline=None)
    p.ell(cx + 56, cy - h / 2 - 40, 5, 5, fill=BLACK, outline=None)
    p.rrect(cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2, r=20, fill=LGREY, w=4)
    p.rrect(cx - w / 2 + 18, cy - h / 2 + 18, cx + w / 2 - 52, cy + h / 2 - 18, r=12, fill=WHITE, w=3)
    p.ell(cx + w / 2 - 26, cy - 20, 10, 10, fill=WHITE, w=2.5)
    p.ell(cx + w / 2 - 26, cy + 18, 10, 10, fill=WHITE, w=2.5)
    # stand
    p.line([(cx - 52, cy + h / 2), (cx - 62, cy + h / 2 + 26)], w=5)
    p.line([(cx + 52, cy + h / 2), (cx + 62, cy + h / 2 + 26)], w=5)
    if note:
        p.music(cx - 6, cy + 14, 1.4, double=True)


def scene_tv(p):
    ground(p, 414)
    television(p, 268, 214, w=210, h=150, note=False)
    # screen showing simple fish/program
    p.ell(242, 214, 28, 16, fill=LGREY, w=2.5)
    p.poly([(216, 214), (198, 200), (198, 228)], fill=LGREY, w=2.5)
    p.ell(250, 210, 3, 3, fill=BLACK, outline=None)
    draw_cat(p, 92, 264, s=1.18, pose="stand", expr="happy", outfit="shirt", arm_l="down", arm_r="front")
    # remote held in front paw, aimed at the TV
    p.rrect(104, 294, 134, 326, r=5, fill=DARK, w=3)
    p.ell(119, 303, 3.5, 3.5, fill=WHITE, outline=None)
    p.line([(136, 294), (176, 268)], fill=MID, w=2.5)
    p.line([(140, 302), (186, 284)], fill=MID, w=2.5)
    p.arc(268, 214, 120, 92, 295, 335, fill=MID, w=2.5)
    p.arc(268, 214, 132, 104, 295, 335, fill=MID, w=2.5)


def scene_dance(p):
    ground(p, 414)
    television(p, 362, 214, w=152, h=120, note=True)
    draw_cat(p, 176, 214, s=1.48, pose="jump", expr="laugh", outfit="dress", arm_l="up", arm_r="wave", bow=True)
    p.music(72, 150, 1.1, double=False)
    p.music(284, 112, 1.2, double=True)
    # motion curves
    p.arc(176, 244, 110, 92, 150, 210, fill=MID, w=2.5)
    p.arc(176, 244, 110, 92, 330, 30, fill=MID, w=2.5)


def rice_ball(p, cx, cy, s=1.0):
    p.poly([(cx, cy - 24 * s), (cx - 26 * s, cy + 20 * s), (cx + 26 * s, cy + 20 * s)], fill=WHITE, w=3)
    p.rect(cx - 11 * s, cy + 4 * s, cx + 11 * s, cy + 22 * s, fill=DARK, outline=BLACK, w=2)


def scene_bento(p):
    # tablecloth edge and mat
    ground(p, 424)
    p.rrect(72, 362, 408, 384, r=8, fill=LGREY, w=3)
    draw_cat(p, 240, 168, s=1.45, pose="sit", expr="happy", outfit="shirt", arm_l="front", arm_r="front")
    # bento box with 3 compartments
    p.rrect(108, 282, 372, 368, r=12, fill=WHITE, w=4)
    p.line([(208, 286), (208, 364)], w=3)
    p.line([(292, 286), (292, 364)], w=3)
    rice_ball(p, 158, 322, 1.05)
    # egg rolls & greens
    for ex in (236, 264):
        p.rrect(ex - 10, 306, ex + 10, 346, r=5, fill=LGREY, w=2.5)
    p.ell(334, 316, 22, 12, fill=GREY, w=2.5)
    p.ell(332, 342, 24, 10, fill=LGREY, w=2.5)
    # chopsticks
    p.line([(328, 244), (292, 304)], w=4)
    p.line([(340, 250), (302, 308)], w=4)


def scene_pasta(p):
    ground(p, 426)
    p.rrect(46, 338, 434, 358, r=6, fill=GREY, w=3.5)
    p.line([(80, 358), (76, 424)], w=5)
    p.line([(400, 358), (404, 424)], w=5)
    draw_cat(p, 240, 182, s=1.38, pose="sit", expr="happy", outfit="shirt", arm_l="front", arm_r="front")
    bowl(p, 240, 344, w=164, h=54)
    # spaghetti nest
    for i, dx in enumerate(range(-56, 57, 18)):
        p.arc(240 + dx, 326 - (i % 2) * 4, 16, 13, 180, 360, w=3)
        p.arc(240 + dx, 326 - (i % 2) * 4, 10, 7, 0, 180, w=2)
    # fork with dangling pasta
    p.line([(276, 256), (296, 318)], w=4)
    for dx in (-6, 0, 6):
        p.line([(276 + dx, 248), (276 + dx, 262)], w=2.5)
    for dx in (-8, 0, 8):
        p.arc(282 + dx, 282, 8, 22, 270, 90, w=2.5)


def sofa(p):
    p.rrect(68, 210, 412, 378, r=30, fill=LGREY, w=4)
    p.rrect(84, 230, 396, 330, r=22, fill=WHITE, w=3)
    p.rrect(44, 264, 104, 378, r=20, fill=GREY, w=3.5)
    p.rrect(376, 264, 436, 378, r=20, fill=GREY, w=3.5)
    p.line([(68, 338), (412, 338)], w=3)
    p.line([(96, 378), (90, 408)], w=7)
    p.line([(384, 378), (390, 408)], w=7)


def scene_sofa(p):
    # floor lamp and window after rain
    window_frame(p, 330, 44, 442, 168, sun=True)
    p.line([(62, 96), (62, 404)], w=5)
    p.poly([(30, 104), (94, 104), (80, 56), (44, 56)], fill=LGREY, w=3.5)
    sofa(p)
    draw_cat(p, 238, 218, s=1.32, pose="sit", expr="sleepy", outfit="shirt", arm_l="hold", arm_r="hold")
    # blanket across lap and cushion
    p.poly([(188, 280), (292, 280), (318, 338), (170, 338)], fill=LGREY, w=3)
    p.line([(192, 298), (288, 298)], fill=MID, w=2)
    p.rrect(318, 248, 370, 306, r=12, fill=GREY, w=3)
    # side table with cup
    p.rrect(392, 360, 462, 372, r=4, fill=GREY, w=3)
    p.line([(428, 372), (428, 414)], w=5)
    cafe_cup(p, 426, 342, 0.55)
    ground(p, 414, x0=28, x1=462)


def scene_jump_happy(p):
    window_frame(p, 48, 52, 210, 214, rain=True)
    # rainbow / sun peeking outside small part (draw sun rays near right)
    p.ell(392, 82, 28, 28, fill=WHITE, w=3)
    for a in range(0, 360, 45):
        rad = math.radians(a)
        p.line([(392 + 36 * math.cos(rad), 82 + 36 * math.sin(rad)),
                (392 + 48 * math.cos(rad), 82 + 48 * math.sin(rad))], w=3)
    ground(p, 404)
    p.ell(240, 406, 116, 13, fill=LGREY, w=2.5)
    draw_cat(p, 240, 196, s=1.5, pose="jump", expr="laugh", outfit="shirt", arm_l="up", arm_r="up", hat=False)
    # splash arcs around feet
    for sx in (154, 178, 302, 326):
        p.arc(sx, 382, 12, 16, 180, 360, w=3)
    p.music(96, 286, 1.0)
    p.star(378, 256, 14, fill=LGREY)
    p.star(104, 344, 11, fill=WHITE)


SCENES = [
    ("pb_cat_01", "小猫的一天 1/8 · 穿衣服", scene_dress),
    ("pb_cat_02", "小猫的一天 2/8 · 吃面面", scene_noodles),
    ("pb_cat_03", "小猫的一天 3/8 · 坐小车", scene_car),
    ("pb_cat_04", "小猫的一天 4/8 · 坐飞机", scene_plane),
    ("pb_cat_05", "小猫的一天 5/8 · 打花伞", scene_rain_umbrella),
    ("pb_cat_06", "小猫的一天 6/8 · 搭积木", scene_blocks),
    ("pb_cat_07", "小猫的一天 7/8 · 收礼物", scene_gift),
    ("pb_cat_08", "小猫的一天 8/8 · 抱一抱", scene_family_hug),
    ("pb_cat2_01", "小猫逛超市 1/8 · 出门啦", scene_go_out),
    ("pb_cat2_02", "小猫逛超市 2/8 · 逛超市", scene_supermarket),
    ("pb_cat2_03", "小猫逛超市 3/8 · 提袋回家", scene_bags_home),
    ("pb_cat2_04", "小猫逛超市 4/8 · 遇朋友", scene_friend),
    ("pb_cat2_05", "小猫逛超市 5/8 · 拆礼物", scene_open_gift),
    ("pb_cat2_06", "小猫逛超市 6/8 · 坐肩头", scene_shoulder_ride),
    ("pb_cat2_07", "小猫逛超市 7/8 · 妈妈抱", scene_mom_hug),
    ("pb_cat2_08", "小猫逛超市 8/8 · 全家欢呼", scene_cheer),
    ("pb_cat3_01", "雨天在家玩 1/8 · 下雨啦", scene_laundry_rain),
    ("pb_cat3_02", "雨天在家玩 2/8 · 想一想", scene_think),
    ("pb_cat3_03", "雨天在家玩 3/8 · 开电视", scene_tv),
    ("pb_cat3_04", "雨天在家玩 4/8 · 扭一扭", scene_dance),
    ("pb_cat3_05", "雨天在家玩 5/8 · 吃便当", scene_bento),
    ("pb_cat3_06", "雨天在家玩 6/8 · 卷面条", scene_pasta),
    ("pb_cat3_07", "雨天在家玩 7/8 · 坐沙发", scene_sofa),
    ("pb_cat3_08", "雨天在家玩 8/8 · 蹦一蹦", scene_jump_happy),
]


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    os.makedirs(os.path.dirname(PREVIEW_PATH), exist_ok=True)
    pages = []
    for name, _title, fn in SCENES:
        p = Canvas()
        fn(p)
        path = os.path.join(OUT_DIR, name + ".png")
        p.save(path)
        pages.append(Image.open(path).convert("RGB"))
        print("generated", name + ".png", os.path.getsize(path), "bytes")

    # Contact sheet with 8 columns x 3 rows for review.
    thumb = 216
    sheet = Image.new("RGB", (8 * thumb, 3 * (thumb + 24)), "white")
    try:
        from PIL import ImageFont
        font = ImageFont.truetype("arial.ttf", 14)
    except Exception:
        from PIL import ImageFont
        font = ImageFont.load_default()
    draw = ImageDraw.Draw(sheet)
    for idx, ((name, title, _), im) in enumerate(zip(SCENES, pages)):
        col, row = idx % 8, idx // 8
        sheet.paste(im.resize((thumb - 8, thumb - 8), Image.Resampling.LANCZOS),
                    (col * thumb + 4, row * (thumb + 24) + 4))
        label = title.encode("ascii", "ignore").decode("ascii") or name
        draw.text((col * thumb + 6, row * (thumb + 24) + thumb - 2), name, fill="black", font=font)
    sheet.save(PREVIEW_PATH, optimize=True)
    print("contact sheet:", PREVIEW_PATH)


if __name__ == "__main__":
    main()
