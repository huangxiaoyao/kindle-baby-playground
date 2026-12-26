#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Optional local Edge headless smoke test and README screenshot generator (Windows/macOS)."""
import json
import os
import re
import subprocess
import tempfile
import urllib.parse

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
APP = os.path.join(ROOT, "baby-playground", "app")
INDEX = os.path.join(APP, "index.html")
SHOT_DIR = os.path.join(ROOT, "docs", "screenshots")

PAGES = ["jump", "count", "shadow", "eggs", "cards", "find", "vehicles", "stamps",
         "same", "memory", "compare", "pattern", "habitat", "odd", "deck", "feed",
         "cause", "story", "where", "steps", "move", "tasks", "two_step", "feel",
         "pretend", "parents"]

UA = ("Mozilla/5.0 (X11; U; Linux armv7l like Android; en-us) AppleWebKit/534.7 "
      "(KHTML, like Gecko) Version/5.0 Safari/534.7 Kindle/3.0+")


def find_edge():
    candidates = [
        os.environ.get("EDGE_BIN", ""),
        r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
        r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
        "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
        "google-chrome",
        "chromium",
    ]
    for c in candidates:
        if c and (os.path.isfile(c) or shutil_which(c)):
            return c
    return None


def shutil_which(name):
    from shutil import which
    return which(name)


def build_test_page(steps):
    src = open(INDEX, encoding="utf-8").read()
    script = """
<script>
(function(){
  var ERR = [];
  var OLD_ERR = window.onerror;
  window.onerror = function(m, u, l){ ERR.push(String(m) + ' @' + l); if (OLD_ERR) OLD_ERR.apply(window, arguments); };
  function q(s){ return document.querySelector(s); }
  function tap(s, optional){ var el = q(s); if (el) { el.click(); return true; } if (!optional) ERR.push('selector not found: ' + s); return false; }
  function brokenImgs(){ var out=[]; var imgs=document.querySelectorAll('img'); for(var i=0;i<imgs.length;i++){ var im=imgs[i]; if(im.complete && im.naturalWidth===0) out.push(im.getAttribute('src')); } return out; }
  var STEPS = %s;
  window.addEventListener('load', function(){
    STEPS.forEach(function(st){
      setTimeout(function(){
        function doClicks(){
          for(var i=0;i<(st.click||[]).length;i++) tap(st.click[i]);
          setTimeout(function(){
            if(st.report){
              var imgs=brokenImgs();
              var app=q('#app');
              var rec={name:st.report, brokenImgs:imgs, textLen:app?app.textContent.length:0,
                       scrollH:document.documentElement.scrollHeight, innerH:window.innerHeight,
                       appClass:app?app.className:''};
              RESULTS.push(rec);
            }
          }, 100);
        }
        if(st.back){ tap('[data-act="go"][data-arg="home"]', true); setTimeout(doClicks, 320); }
        else { doClicks(); }
      }, st.at);
    });
  });
  var RESULTS = [];
  setTimeout(function(){
    var pre=document.createElement('pre'); pre.id='SMOKE_RESULT'; pre.style.display='none';
    pre.textContent=JSON.stringify({errors:ERR, results:RESULTS});
    document.body.appendChild(pre);
  }, %d);
})();
</script>
""" % (json.dumps(steps, ensure_ascii=False), max(s["at"] for s in steps) + 800)
    out = src.replace("</body>", script + "\n</body>")
    fd, tmp = tempfile.mkstemp(prefix="_smoke_", suffix=".html", dir=APP)
    with os.fdopen(fd, "w", encoding="utf-8", newline="\n") as f:
        f.write(out)
    return tmp


def run_edge(edge, tmp, budget=15000, screenshot=None):
    url = "file:///" + urllib.parse.quote(tmp.replace(os.sep, "/").lstrip("/"), safe="/:")
    if re.match(r"^[A-Za-z]:/", tmp):
        url = "file:///" + tmp.replace(os.sep, "/")
    profile = tempfile.mkdtemp(prefix="edge_smoke_profile_")
    cmd = [edge, "--headless=new", "--disable-gpu", "--window-size=630,895",
           "--force-device-scale-factor=1", "--user-agent=" + UA,
           "--user-data-dir=" + profile, "--virtual-time-budget=" + str(budget)]
    if screenshot:
        cmd.append("--screenshot=" + screenshot)
    else:
        cmd.append("--dump-dom")
    cmd.append(url)
    try:
        r = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=120)
    finally:
        import shutil
        shutil.rmtree(profile, ignore_errors=True)
    return r.stdout


def main():
    edge = find_edge()
    if not edge:
        print("Edge/Chrome not found; skipping browser smoke test")
        return 0

    # 1. Visit all 25 lobby pages + parents, and exercise story tabs/quiz.
    tour = []
    at = 200
    for page in PAGES:
        tour.append({"at": at, "back": True, "click": ['[data-act="go"][data-arg="%s"]' % page],
                     "report": page})
        at += 650
    for tab in ["cat_day", "cat_shop", "cat_rain"]:
        tour.append({"at": at, "back": True, "click": ['[data-act="go"][data-arg="story"]'],
                     "report": "story_entry_" + tab})
        at += 650
        tour.append({"at": at, "click": ['[data-act="story-tab"][data-arg="%s"]' % tab],
                     "report": "story_" + tab})
        at += 450
    tour.append({"at": at, "click": ['[data-act="story-quiz"]'], "report": "story_quiz_open"})
    at += 350
    tour.append({"at": at, "click": ['[data-act="story-quiz-pick"][data-arg="0"]'], "report": "story_quiz_answer"})

    tmp = build_test_page(tour)
    try:
        dom = run_edge(edge, tmp, budget=tour[-1]["at"] + 4000)
    finally:
        os.remove(tmp)
    m = re.search(r'<pre id="SMOKE_RESULT"[^>]*>(.*?)</pre>', dom, re.S)
    if not m:
        raise SystemExit("Smoke result not found in DOM")
    import html as html_mod
    report = json.loads(html_mod.unescape(m.group(1)))
    assert not report["errors"], (report["errors"][:5], report["results"][-6:])
    assert len(report["results"]) == len(tour), "Some pages did not render: %d/%d" % (len(report["results"]), len(tour))
    bad_imgs = [(r["name"], r["brokenImgs"]) for r in report["results"] if r["brokenImgs"] or r["textLen"] < 20]
    assert not bad_imgs, bad_imgs
    print("Browser tour passed: %d states, 0 JS errors, 0 broken images" % len(report["results"]))

    # 2. Fresh README screenshots from this public-edition build.
    os.makedirs(SHOT_DIR, exist_ok=True)
    shots = [
        ("home.png", [{"at": 300, "click": [], "report": "home"}]),
        ("story_cat.png", [{"at": 300, "click": ['[data-act="go"][data-arg="story"]'], "report": "s"},
                           {"at": 700, "click": ['[data-act="story-tab"][data-arg="cat_day"]'], "report": "c"}]),
        ("story_quiz.png", [{"at": 300, "click": ['[data-act="go"][data-arg="story"]'], "report": "s"},
                            {"at": 650, "click": ['[data-act="story-quiz"]'], "report": "q"}]),
        ("two_step.png", [{"at": 300, "click": ['[data-act="go"][data-arg="two_step"]'], "report": "t"}]),
        ("jump.png", [{"at": 300, "click": ['[data-act="go"][data-arg="jump"]'], "report": "j"}]),
        ("feel.png", [{"at": 300, "click": ['[data-act="go"][data-arg="feel"]'], "report": "f"}]),
    ]
    for name, steps in shots:
        tmp = build_test_page(steps)
        try:
            out = os.path.join(SHOT_DIR, name)
            run_edge(edge, tmp, budget=2000, screenshot=out)
            assert os.path.isfile(out) and os.path.getsize(out) > 10000, name
        finally:
            os.remove(tmp)
    print("Screenshots saved to", SHOT_DIR)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
