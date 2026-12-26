#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Build KUAL USB package and static-web package with SHA-256 checksums."""
import hashlib
import os
import zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EXT_DIR = os.path.join(ROOT, "baby-playground")
VERSION = "1.9.1"
DIST = os.path.join(ROOT, "dist")


def normalize_bytes(name, data):
    if name.endswith((".sh", ".command", ".py", ".xml", ".json", ".html", ".css", ".js", ".txt")):
        data = data.replace(b"\r\n", b"\n")
    if name.endswith((".bat", ".ps1")):
        data = data.replace(b"\r\n", b"\n").replace(b"\n", b"\r\n")
    return data


def should_skip(rel):
    parts = rel.replace("\\", "/").split("/")
    return ("__pycache__" in parts or rel.endswith((".pyc", ".log", ".flag")) or rel.startswith("dist/"))


def add_tree(zf, src_dir, arc_prefix):
    for dirpath, dirnames, filenames in os.walk(src_dir):
        dirnames[:] = sorted(d for d in dirnames if d != "__pycache__")
        for name in sorted(filenames):
            full = os.path.join(dirpath, name)
            rel = os.path.relpath(full, src_dir)
            arc = arc_prefix.rstrip("/") + "/" + rel.replace(os.sep, "/")
            if should_skip(rel):
                continue
            with open(full, "rb") as f:
                data = normalize_bytes(name, f.read())
            info = zipfile.ZipInfo(arc, date_time=(2026, 1, 1, 0, 0, 0))
            mode = 0o755 if name.endswith((".sh", ".command")) else 0o644
            info.external_attr = (mode | 0o100000) << 16
            info.compress_type = zipfile.ZIP_DEFLATED
            zf.writestr(info, data)


def sha256(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def main():
    os.makedirs(DIST, exist_ok=True)
    kual_zip = os.path.join(DIST, "baby-playground-v%s-KUAL-USB.zip" % VERSION)
    web_zip = os.path.join(DIST, "baby-playground-v%s-web.zip" % VERSION)

    with zipfile.ZipFile(kual_zip, "w", zipfile.ZIP_DEFLATED) as zf:
        add_tree(zf, EXT_DIR, "baby-playground")
        guide_path = os.path.join(ROOT, "docs", "安装与分享指南.md")
        with open(guide_path, "rb") as f:
            data = normalize_bytes("guide.md", f.read())
        zf.writestr("宝宝乐园-安装与分享指南.md", data)
        for rel in ("LICENSE", "THIRD_PARTY_NOTICES.md"):
            with open(os.path.join(ROOT, rel), "rb") as f:
                zf.writestr(rel, f.read())
        for rel in ("CC-BY-4.0.txt", "CC-BY-SA-4.0.txt"):
            with open(os.path.join(ROOT, "LICENSES", rel), "rb") as f:
                zf.writestr("LICENSES/" + rel, f.read())
    with zipfile.ZipFile(web_zip, "w", zipfile.ZIP_DEFLATED) as zf:
        add_tree(zf, os.path.join(EXT_DIR, "app"), "")
        for rel in ("THIRD_PARTY_NOTICES.md", "LICENSE"):
            with open(os.path.join(ROOT, rel), "rb") as f:
                zf.writestr(rel, f.read())

    artifacts = [kual_zip, web_zip]
    sums_path = os.path.join(DIST, "SHA256SUMS.txt")
    with open(sums_path, "w", encoding="utf-8", newline="\n") as f:
        for p in artifacts:
            f.write("%s  %s\n" % (sha256(p), os.path.basename(p)))

    for p in artifacts:
        with zipfile.ZipFile(p) as zf:
            bad = zf.testzip()
            if bad:
                raise SystemExit("Corrupt zip member: " + bad)
        print("built %s (%d bytes, sha256 %s)" % (p, os.path.getsize(p), sha256(p)))
    print("built", sums_path)


if __name__ == "__main__":
    main()
