#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Install or update baby-playground to a Kindle USB drive safely (stdlib only)."""
import argparse
import datetime
import json
import os
import shutil
import sys
import tempfile
import xml.etree.ElementTree as ET

SRC_DIR = os.path.dirname(os.path.abspath(__file__))


def is_kindle_drive(root):
    if not root or not os.path.isdir(root):
        return False
    if not os.path.isdir(os.path.join(root, "documents")):
        return False
    return os.path.isdir(os.path.join(root, "system")) or os.path.isdir(os.path.join(root, "extensions"))


def candidate_roots():
    roots = []
    if sys.platform.startswith("win"):
        import ctypes
        bitmask = ctypes.windll.kernel32.GetLogicalDrives()
        for i in range(26):
            if not (bitmask & (1 << i)):
                continue
            drive = chr(ord("A") + i) + ":\\"
            # DRIVE_REMOVABLE == 2; Kindle USB mass storage normally reports removable.
            if ctypes.windll.kernel32.GetDriveTypeW(drive) == 2:
                roots.append(drive)
    elif sys.platform == "darwin":
        vol = "/Volumes"
        if os.path.isdir(vol):
            roots.extend(os.path.join(vol, d) for d in os.listdir(vol))
    else:
        for base in ("/media", "/mnt"):
            if os.path.isdir(base):
                for a in os.listdir(base):
                    p1 = os.path.join(base, a)
                    if os.path.isdir(p1):
                        roots.append(p1)
                        for b in os.listdir(p1):
                            roots.append(os.path.join(p1, b))
    # Prioritize confirmed Kindle volumes, then other removable drives with documents/.
    confirmed = [r for r in roots if is_kindle_drive(r)]
    return list(dict.fromkeys(confirmed))


def normalize_tree(root):
    for dirpath, _dirnames, filenames in os.walk(root):
        for name in filenames:
            p = os.path.join(dirpath, name)
            if name.endswith((".sh", ".command", ".py", ".xml", ".json", ".html", ".css", ".js")) or name == "README.txt":
                with open(p, "rb") as f:
                    data = f.read()
                if name.endswith((".sh", ".command")):
                    data = data.replace(b"\r\n", b"\n")
                with open(p, "wb") as f:
                    f.write(data)


def main():
    parser = argparse.ArgumentParser(description="Deploy baby-playground KUAL extension to Kindle")
    parser.add_argument("--drive", help="Kindle USB root, e.g. E: or E:/")
    parser.add_argument("--yes", action="store_true", help="Do not prompt for confirmation")
    args = parser.parse_args()

    for rel in ("config.xml", "menu.json", "app/index.html", "app/app.js", "bin/launch_waf.sh"):
        if not os.path.isfile(os.path.join(SRC_DIR, rel)):
            raise SystemExit("Extension package is incomplete; missing " + rel)

    drive = args.drive
    if drive:
        if len(drive) == 2 and drive[1] == ":":
            drive += "\\"
        if not os.path.isdir(os.path.join(drive, "documents")):
            raise SystemExit("Target does not look like a Kindle USB root (missing documents/): " + drive)
    else:
        found = candidate_roots()
        if not found:
            print("No Kindle USB drive found. Connect Kindle by USB, unlock USB mode, and retry,")
            print("or pass the drive letter explicitly: python install_to_kindle.py --drive E:")
            return 2
        if len(found) == 1:
            drive = found[0]
        else:
            print("Multiple candidate drives found:")
            for i, d in enumerate(found, 1):
                print("  %d) %s" % (i, d))
            choice = input("Choose number (or press Enter to cancel): ").strip()
            if not choice.isdigit() or not (1 <= int(choice) <= len(found)):
                return 1
            drive = found[int(choice) - 1]

    dest = os.path.join(drive, "extensions", "baby-playground")
    print("Source : %s" % SRC_DIR)
    print("Target : %s" % dest)
    if not args.yes and input("Continue? [y/N]: ").strip().lower() not in ("y", "yes"):
        return 1

    os.makedirs(os.path.dirname(dest), exist_ok=True)
    stamp = datetime.datetime.now().strftime("%Y%m%d-%H%M%S")
    backup_root = os.path.join(tempfile.gettempdir(), "kindle-baby-playground-backups", stamp)
    if os.path.isdir(dest):
        shutil.copytree(dest, os.path.join(backup_root, "baby-playground"))
        print("Backed up old version to: %s" % os.path.join(backup_root, "baby-playground"))

    tmp_dest = os.path.join(os.path.dirname(dest), ".baby-playground-new-%d" % os.getpid())
    if os.path.exists(tmp_dest):
        shutil.rmtree(tmp_dest)
    ignore = shutil.ignore_patterns("__pycache__", "*.pyc", "nosleep.flag", "*.log")
    shutil.copytree(SRC_DIR, tmp_dest, ignore=ignore)
    # Keep user's power-saving preference if set previously.
    old_flag = os.path.join(dest, "bin", "nosleep.flag")
    if os.path.isfile(old_flag):
        shutil.copy2(old_flag, os.path.join(tmp_dest, "bin", "nosleep.flag"))

    normalize_tree(tmp_dest)
    ET.parse(os.path.join(tmp_dest, "config.xml"))
    with open(os.path.join(tmp_dest, "menu.json"), encoding="utf-8") as f:
        json.load(f)

    try:
        if os.path.isdir(dest):
            shutil.rmtree(dest)
        os.replace(tmp_dest, dest)
    except Exception:
        if os.path.isdir(backup_root) and not os.path.isdir(dest):
            shutil.copytree(os.path.join(backup_root, "baby-playground"), dest)
        raise

    try:
        os.sync() if hasattr(os, "sync") else None
    except Exception:
        pass
    print("\nSUCCESS! Installed to %s" % dest)
    print("Next steps on Kindle:")
    print("  1. Safely eject USB and unplug the cable.")
    print("  2. Open KUAL -> 宝宝乐园")
    print("  3. If previously enabled anti-sleep, use 宝宝乐园 · 设置 -> 恢复自动锁屏.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
