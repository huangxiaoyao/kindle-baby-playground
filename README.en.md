# Baby Inky Playground (宝宝墨纸乐园 / 宝宝乐园)

Offline e-ink early-learning games for **18–36 month toddlers** and parents on jailbroken or non-jailbroken Kindle devices. Parents read aloud; the child taps the screen. **No ads, no accounts, no network required** once installed.

Repository: https://github.com/huangxiaoyao/kindle-baby-playground

## Highlights

- **25 game entries**: jumping animals, counting, shadow matching, surprise eggs, flashcards, tracing/stamp canvas, 2-step instructions, empathy scenarios, pretend play, categorization, patterns, story sequencing, and more.
- **4 interactive picture books (35 pages)**: every page includes a ready-to-read dialogic-reading prompt (PEER: ask → wait 3 seconds → expand), an optional 2-choice mini-quiz, and a post-story "act it out" review.
- **Designed for old Kindle WebKit**: strict ES5, fixed-pixel stylesheet fallback, table layout, e-ink-friendly frame changes, manual full-refresh button.
- **Three ways to run**:
  1. **Online (no jailbreak)** via GitHub Pages: `https://huangxiaoyao.github.io/kindle-baby-playground/`
  2. **Local Wi-Fi server (no jailbreak)** from a PC/Mac:
     - Windows: double-click `baby-playground/start-windows.bat`
     - macOS/Linux: `python3 baby-playground/bin/serve.py --port 8080`
     - Then open `http://<computer-LAN-IP>:8080/` in the Kindle browser and bookmark it.
  3. **KUAL full-screen offline extension (jailbroken + KUAL)**:
     - Download `baby-playground-v1.9.1-KUAL-USB.zip` from [Releases](https://github.com/huangxiaoyao/kindle-baby-playground/releases/latest).
     - Windows: run `baby-playground/install-windows.bat` (auto-detects Kindle USB drive, backs up old version, enforces LF shell scripts).
     - Manual: copy the `baby-playground` folder into `<Kindle root>/extensions/baby-playground`, safely eject USB, then open **KUAL → 宝宝乐园**.

Target-tested device: **Kindle 8 (600×800, firmware 5.16.2.1.1)** with LanguageBreak jailbreak + KUAL. Jailbreak tools/firmware are **not** distributed here.

## Uninstall

KUAL → **宝宝乐园 · 设置** → **清理系统注册 (卸载前点此)**, then delete `extensions/baby-playground` over USB and restart the Kindle.

## Development

See [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) (Chinese installation & troubleshooting guide: [docs/安装与分享指南.md](docs/安装与分享指南.md)).

## License

- Code & scripts: **MIT**
- Original line art and original cat/bear story art: **CC BY 4.0**
- Icons and silhouettes adapted from OpenMoji: **CC BY-SA 4.0**

Full per-file attribution is in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
