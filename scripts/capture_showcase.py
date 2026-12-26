#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Capture real 600x800 Kindle-mode screenshots for the README feature gallery."""
import concurrent.futures
import json
import os
import re
import shutil
import subprocess
import tempfile
import urllib.parse

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
APP = os.path.join(ROOT, "baby-playground", "app")
INDEX = os.path.join(APP, "index.html")
DOCS_SHOTS = os.path.join(ROOT, "docs", "screenshots")

UA = ("Mozilla/5.0 (X11; U; Linux armv7l like Android; en-us) AppleWebKit/534.7 "
      "(KHTML, like Gecko) Version/5.0 Safari/534.7 Kindle/3.0+")


def find_edge():
    from shutil import which
    for c in (os.environ.get("EDGE_BIN", ""),
              r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
              r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
              "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
              "google-chrome", "chromium"):
        if c and (os.path.isfile(c) or which(c)):
            return c
    raise SystemExit("Edge or Chrome is required for screenshot capture")


MODULE_IDS = [
    "jump", "count", "shadow", "eggs", "cards", "find", "vehicles", "stamps",
    "same", "memory", "compare", "pattern", "habitat", "odd", "deck", "feed",
    "cause", "story", "where", "steps", "move", "tasks", "two_step", "feel", "pretend",
]


def actions_for_module(mid):
    acts = [(250, 'tap(\'[data-act="go"][data-arg="%s"]\');' % mid)]
    if mid == "jump":
        acts.append((700, 'tap(\'[data-act="jump-go"]\');'))
    elif mid == "stamps":
        acts.append((650, 'tap(\'[data-act="stamp-tool"][data-arg="rand"]\');'))
        for k in range(12):
            x = 50 + ((k * 137) % 470)
            y = 45 + ((k * 83) % 300)
            acts.append((1100 + k * 240,
                         'canvasTap(%d, %d);' % (x, y)))
    return acts, (5200 if mid == "stamps" else 1500)


def build_jobs():
    jobs = []
    # Home hero
    jobs.append(("home", os.path.join(DOCS_SHOTS, "home.png"), [], 1200))
    # All 25 module screens
    for mid in MODULE_IDS:
        acts, budget = actions_for_module(mid)
        jobs.append(("module_" + mid, os.path.join(DOCS_SHOTS, "modules", mid + ".png"), acts, budget))

    # Four picture-book covers/pages (page 1 of each book)
    for sid, fname in (("bear_day", "story_bear"), ("cat_day", "story_cat_day"),
                       ("cat_shop", "story_cat_shop"), ("cat_rain", "story_cat_rain")):
        acts = [(250, 'tap(\'[data-act="go"][data-arg="story"]\');'),
                (650, 'tap(\'[data-act="story-tab"][data-arg="%s"]\');' % sid)]
        jobs.append((fname, os.path.join(DOCS_SHOTS, "showcase", fname + ".png"), acts, 1500))

    # Story quiz open
    acts = [(250, 'tap(\'[data-act="go"][data-arg="story"]\');'),
            (650, 'tap(\'[data-act="story-quiz"]\');')]
    jobs.append(("story_quiz_open", os.path.join(DOCS_SHOTS, "showcase", "story_quiz_open.png"), acts, 1500))

    # Story quiz correct answer with praise feedback (try 0, if wrong try 1)
    acts = [(250, 'tap(\'[data-act="go"][data-arg="story"]\');'),
            (650, 'tap(\'[data-act="story-quiz"]\');'),
            (1050, 'tap(\'[data-act="story-quiz-pick"][data-arg="0"]\');'),
            (1500, 'var m=document.querySelector(".story-quiz-msg"); if(m && m.textContent.indexOf("再看看图")!==-1){ tap(\'[data-act="story-quiz-pick"][data-arg="1"]\'); }')]
    jobs.append(("story_quiz_right", os.path.join(DOCS_SHOTS, "showcase", "story_quiz_right.png"), acts, 2500))

    # Story "act it out" review page (advance to last page of bear_day then enter)
    acts = [(250, 'tap(\'[data-act="go"][data-arg="story"]\');')]
    for i in range(10):
        acts.append((600 + i * 310, 'tap(\'[data-act="story-next"]\');'))
    acts.append((3900, 'tap(\'[data-act="go"][data-arg="story_act"]\');'))
    jobs.append(("story_act", os.path.join(DOCS_SHOTS, "showcase", "story_act.png"), acts, 5200))

    # Parents guide page
    acts = [(250, 'tap(\'[data-act="go"][data-arg="parents"]\');')]
    jobs.append(("parents", os.path.join(DOCS_SHOTS, "showcase", "parents.png"), acts, 1400))
    return jobs


def run_one(edge, job):
    name, out_path, acts, budget = job
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    lines = []
    for at, code in acts:
        lines.append('setTimeout(function(){ %s }, %d);' % (code, at))
    html = open(INDEX, encoding="utf-8").read()
    inject = """
<script>
(function(){
  function q(s){ return document.querySelector(s); }
  function tap(s){ var el=q(s); if(el){ el.click(); } }
  function canvasTap(x, y){
    var cv=q('#magic-canvas'); if(!cv) return;
    var r=cv.getBoundingClientRect();
    var ev=document.createEvent('MouseEvents');
    ev.initMouseEvent('click', true, true, window, 0, 0, 0, r.left + x*(r.width/cv.width), r.top + y*(r.height/cv.height), false, false, false, false, 0, null);
    cv.dispatchEvent(ev);
  }
  window.addEventListener('load', function(){
    %s
  });
})();
</script>
""" % "\n    ".join(lines)
    fd, tmp = tempfile.mkstemp(prefix="_shot_", suffix=".html", dir=APP)
    with os.fdopen(fd, "w", encoding="utf-8", newline="\n") as f:
        f.write(html.replace("</body>", inject + "\n</body>"))
    profile = tempfile.mkdtemp(prefix="edge_shot_profile_")
    try:
        url = "file:///" + tmp.replace(os.sep, "/")
        cmd = [edge, "--headless=new", "--disable-gpu", "--window-size=630,895",
               "--force-device-scale-factor=1", "--user-agent=" + UA,
               "--user-data-dir=" + profile, "--virtual-time-budget=" + str(budget),
               "--screenshot=" + out_path, url]
        r = subprocess.run(cmd, capture_output=True, text=True, timeout=120)
        if r.returncode != 0 or not os.path.isfile(out_path) or os.path.getsize(out_path) < 10000:
            raise RuntimeError("Screenshot failed for %s: %s" % (name, r.stderr[-300:]))
        return name, os.path.getsize(out_path)
    finally:
        for p in (tmp, profile):
            if os.path.isfile(p):
                os.remove(p)
            elif os.path.isdir(p):
                shutil.rmtree(p, ignore_errors=True)


MODULE_LABELS = [
    ("jump", "小熊跳跳"), ("count", "数一数"), ("shadow", "找影子"), ("eggs", "孵动物蛋"), ("cards", "认一认"),
    ("find", "找谁呀"), ("vehicles", "嘀嘀出发"), ("stamps", "点点变魔法"), ("same", "找一样"), ("memory", "什么不见了"),
    ("compare", "比一比"), ("pattern", "找规律"), ("habitat", "动物住哪里"), ("odd", "找不同"), ("deck", "启蒙卡册"),
    ("feed", "喂一喂"), ("cause", "点点看"), ("story", "绘本小故事"), ("where", "它在哪里"), ("steps", "先做什么"),
    ("move", "跟着做"), ("tasks", "亲子任务卡"), ("two_step", "两步小指令"), ("feel", "情绪小帮手"), ("pretend", "小熊请客"),
]


def make_overview_collage():
    try:
        from PIL import Image, ImageDraw, ImageFont
    except ImportError:
        print("Pillow not installed; skip overview-collage.png")
        return
    cw, ch = 230, 335
    sheet = Image.new("RGB", (cw * 5 + 40, ch * 5 + 40), (242, 242, 242))
    draw = ImageDraw.Draw(sheet)
    candidates = [r"C:\Windows\Fonts\msyh.ttc", "/System/Library/Fonts/PingFang.ttc", "simhei.ttf", "DejaVuSans.ttf"]
    font = small = None
    for c in candidates:
        if os.path.isfile(c) or c == "DejaVuSans.ttf":
            try:
                font = ImageFont.truetype(c, 18)
                small = font
                break
            except Exception:
                pass
    font = font or ImageFont.load_default()
    for i, (mid, label) in enumerate(MODULE_LABELS):
        r, col = divmod(i, 5)
        x, y = 20 + col * cw, 20 + r * ch
        draw.rounded_rectangle([x + 4, y + 4, x + cw - 8, y + ch - 8], radius=10,
                               fill="white", outline=(210, 210, 210), width=2)
        im = Image.open(os.path.join(DOCS_SHOTS, "modules", mid + ".png")).convert("RGB")
        im.thumbnail((cw - 24, ch - 52), Image.Resampling.LANCZOS)
        sheet.paste(im, (x + (cw - im.width) // 2, y + 12))
        tw = draw.textlength(label, font=font)
        draw.text((x + (cw - tw) / 2, y + ch - 42), label, fill=(20, 20, 20), font=font)
    out = os.path.join(DOCS_SHOTS, "overview-collage.png")
    sheet.save(out, optimize=True)
    print("saved overview collage:", out)


def main():
    edge = find_edge()
    jobs = build_jobs()
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as ex:
        futs = [ex.submit(run_one, edge, j) for j in jobs]
        for f in concurrent.futures.as_completed(futs):
            name, size = f.result()
            print("captured %-22s %7d bytes" % (name, size), flush=True)
    make_overview_collage()
    print("Total screenshots:", len(jobs))


if __name__ == "__main__":
    main()
