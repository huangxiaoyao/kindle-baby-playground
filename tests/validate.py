#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Offline release checks: syntax, ES5, assets, line endings, server MIME, installer."""
import http.client
import json
import os
import re
import shutil
import socket
import struct
import subprocess
import sys
import tempfile
import time
import xml.etree.ElementTree as ET

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EXT = os.path.join(ROOT, "baby-playground")
APP = os.path.join(EXT, "app")
IMG = os.path.join(APP, "img")


def strip_js_comments_and_strings(src):
    out = []
    i, n = 0, len(src)
    state = None
    while i < n:
        c = src[i]
        nxt = src[i + 1] if i + 1 < n else ""
        if state is None:
            if c == "/" and nxt == "/":
                state = "line"
                out.extend("  ")
                i += 2
                continue
            if c == "/" and nxt == "*":
                state = "block"
                out.extend("  ")
                i += 2
                continue
            if c in ("'", '"'):
                state = c
                out.append(" ")
                i += 1
                continue
            out.append(c)
            i += 1
        elif state == "line":
            out.append("\n" if c == "\n" else " ")
            if c == "\n":
                state = None
            i += 1
        elif state == "block":
            out.append("\n" if c == "\n" else " ")
            if c == "*" and nxt == "/":
                out.append(" ")
                i += 2
                state = None
            else:
                i += 1
        else:
            out.append(" ")
            if c == "\\":
                out.append(" ")
                i += 2
                continue
            if c == state:
                state = None
            i += 1
    return "".join(out)


def png_header(path):
    with open(path, "rb") as f:
        head = f.read(26)
    assert head[:8] == b"\x89PNG\r\n\x1a\n", "Not PNG: " + path
    w, h = struct.unpack(">II", head[16:24])
    bit_depth, color_type = head[24], head[25]
    return w, h, bit_depth, color_type


def node_image_report():
    node_code = r"""
global.window = {};
require(process.argv[1]);
var D = global.window.BABY_DATA;
var imgDir = process.argv[2];
var fs = require('fs'), path = require('path');
var missing = [], checked = 0;
function exists(id) {
  if (!id || typeof id !== 'string') return true;
  if (fs.existsSync(path.join(imgDir, id + '.png'))) return true;
  return false;
}
function walk(v) {
  if (!v || typeof v !== 'object') return;
  if (Array.isArray(v)) { v.forEach(walk); return; }
  if (typeof v.img === 'string') { checked++; if (!exists(v.img)) missing.push(v.img); }
  Object.keys(v).forEach(function (k) { walk(v[k]); });
}
walk(D);
var pages = 0, completeStoryItems = 0;
D.STORIES.forEach(function (s) {
  s.items.forEach(function (it) {
    pages++;
    if (it.ask && it.opts && it.opts.length === 2 && it.praise && it.peer && it.act) completeStoryItems++;
  });
});
console.log(JSON.stringify({missing: missing, checked: checked, pages: pages,
  interactive: completeStoryItems, stories: D.STORIES.length, decks: D.DECKS.length}));
"""
    r = subprocess.run(["node", "-e", node_code, os.path.join(APP, "data.js"), IMG],
                       capture_output=True, text=True, timeout=30)
    assert r.returncode == 0, r.stderr
    return json.loads(r.stdout.strip())


def test_installer():
    with tempfile.TemporaryDirectory(prefix="fake-kindle-") as tmp:
        os.makedirs(os.path.join(tmp, "documents"))
        os.makedirs(os.path.join(tmp, "system"))
        old = os.path.join(tmp, "extensions", "baby-playground")
        os.makedirs(os.path.join(old, "bin"))
        with open(os.path.join(old, "bin", "nosleep.flag"), "w") as f:
            f.write("keep")
        with open(os.path.join(old, "stale.txt"), "w") as f:
            f.write("old")
        r = subprocess.run([sys.executable, os.path.join(EXT, "install_to_kindle.py"),
                            "--drive", tmp, "--yes"], capture_output=True, text=True, timeout=120)
        assert r.returncode == 0, r.stdout + "\n" + r.stderr
        assert not os.path.exists(os.path.join(old, "stale.txt")), "Stale files were not cleaned"
        assert os.path.isfile(os.path.join(old, "bin", "nosleep.flag")), "User flag lost"
        sh = open(os.path.join(old, "bin", "launch_waf.sh"), "rb").read()
        assert b"\r\n" not in sh, "Shell script has CRLF on Kindle"


def test_server_mime():
    s = socket.socket()
    s.bind(("127.0.0.1", 0))
    port = s.getsockname()[1]
    s.close()
    proc = subprocess.Popen([sys.executable, os.path.join(EXT, "bin", "serve.py"),
                             "--port", str(port), "--dir", APP],
                            stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
    try:
        deadline = time.time() + 10
        while True:
            try:
                c = http.client.HTTPConnection("127.0.0.1", port, timeout=3)
                c.request("GET", "/data.js?v=20")
                resp = c.getresponse()
                body = resp.read()
                c.close()
                assert resp.status == 200
                assert "application/javascript" in resp.getheader("Content-Type", ""), resp.getheaders()
                assert len(body) > 1000
                break
            except (OSError, http.client.HTTPException, AssertionError) as e:
                if time.time() > deadline:
                    raise
                time.sleep(0.1)
        c = http.client.HTTPConnection("127.0.0.1", port, timeout=3)
        c.request("GET", "/definitely_missing_file.js")
        resp = c.getresponse()
        resp.read()
        c.close()
        assert resp.status == 404
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=5)
        except subprocess.TimeoutExpired:
            proc.kill()


def main():
    for rel in ("config.xml", "app/config.xml"):
        ET.parse(os.path.join(EXT, rel))
    with open(os.path.join(EXT, "menu.json"), encoding="utf-8") as f:
        menu = json.load(f)
    assert len(menu["items"]) == 2

    node = shutil.which("node")
    assert node, "Node.js is required for JS syntax checks"
    for name in ("app.js", "data.js"):
        p = os.path.join(APP, name)
        subprocess.run([node, "--check", p], check=True, capture_output=True)
        code = strip_js_comments_and_strings(open(p, encoding="utf-8").read())
        bad = re.findall(r"=>|\b(?:let|const|class|import|export)\b", code)
        assert not bad, "Non-ES5 tokens in %s: %s" % (name, bad[:5])
    idx = open(os.path.join(APP, "index.html"), encoding="utf-8").read()
    assert "?v=20" in idx and "?v=19" not in idx

    # Shell scripts must be LF and executable-compatible.
    if shutil.which("sh"):
        for fn in os.listdir(os.path.join(EXT, "bin")):
            if fn.endswith(".sh"):
                p = os.path.join(EXT, "bin", fn)
                assert b"\r\n" not in open(p, "rb").read(), "CRLF in " + fn
                subprocess.run(["sh", "-n", p], check=True, capture_output=True)

    # Validate every story/opt image and sample generated line-art references.
    rep = node_image_report()
    assert not rep["missing"], "Missing images: %s" % rep["missing"][:10]
    assert rep["stories"] == 4 and rep["pages"] == 35 and rep["interactive"] == 35, rep
    for i in range(1, 9):
        for prefix in ("pb_cat_", "pb_cat2_", "pb_cat3_"):
            p = os.path.join(IMG, "%s%02d.png" % (prefix, i))
            assert png_header(p) == (480, 480, 8, 0), "Wrong PNG format: " + p
    pngs = [f for f in os.listdir(IMG) if f.lower().endswith(".png")]
    assert len(pngs) >= 225, "Unexpectedly few images: %d" % len(pngs)

    # No non-redistributable stock attribution or local private paths should remain.
    forbidden = ("Girly Sozai", "girlysozai.com", "D:\\知识准备", "192.168.5.107")
    for dirpath, _dirs, files in os.walk(EXT):
        for fn in files:
            if fn.endswith((".js", ".html", ".css", ".xml", ".json", ".txt", ".sh", ".py", ".bat", ".command")):
                txt = open(os.path.join(dirpath, fn), encoding="utf-8-sig", errors="replace").read()
                for word in forbidden:
                    assert word not in txt, "Forbidden/private string %r in %s" % (word, fn)

    test_server_mime()
    test_installer()
    print("ALL VALIDATION PASSED")
    print(json.dumps({"png_count": len(pngs), **rep}, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
