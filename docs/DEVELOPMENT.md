# Development & Release Guide

## Architecture

`baby-playground/` is a standard KUAL extension wrapping an offline web app (`app/`):

- `config.xml` — KUAL extension metadata (`id=baby-playground`, menu defined in JSON).
- `menu.json` — KUAL menu: launch full-screen app + settings submenu.
- `bin/launch_waf.sh` — syncs `app/` to `/var/local/mesquite/babyplayground`, inserts the `com.baby.inkplayground` handler into `/var/local/appreg.db` (backing it up once to `/mnt/us/appreg.before-baby.bak`), and starts it with `appmgrd`. Falls back to `launch_browser.sh` when Mesquite / `sqlite3` prerequisites are absent.
- `bin/prevent_sleep.sh` — toggles `com.lab126.powerd preventScreenSaver` and persists a local `bin/nosleep.flag` (default is **off** so the power button locks the screen normally).
- `bin/uninstall_waf.sh` — removes the `appreg.db` rows and `/var/local` app copy, restores auto-lock.
- `app/` — static ES5 HTML/CSS/JS application; no build step and no runtime network dependency.

## Hard compatibility constraints

Kindle firmware WebKit is very old (Safari / WebKit 534-era behavior):

1. **Strict ES5 only** in `app/app.js` and `app/data.js`. Never use `let`, `const`, arrow functions, template literals, destructuring, or `Array.prototype.includes`.
2. Keep using `<table>` layouts and px-friendly rules for primary structure.
3. Two stylesheets are maintained:
   - `ink.css` — `rem`-based for modern desktop/mobile browsers.
   - `ink.px.css` — fixed pixel rules for Kindle (`1rem` equivalent at base font 16px). If you add or change `rem` rules in `ink.css`, regenerate `ink.px.css` (replace rem numeric values × 16px; verify zero `rem` units remain) or use pre-converted fixed-pixel rules.
4. `index.html` chooses `ink.px.css` synchronously in `<head>` before first paint (`BB_BOOT`), avoiding the "render huge unstyled frame, then shrink" flash. Cache-busting query is `?v=20`.
5. Respect the built-in 260ms tap debounce on interactive tests (space synthetic taps ≥320ms apart).

## Local checks

Requirements for validation: Python 3.8+, Node.js. Pillow is needed **only** if regenerating the cat illustrations.

```bash
# Offline release checks (syntax, ES5 scan, JSON/XML, image refs, server MIME, fake-USB install)
python tests/validate.py

# Optional: full 25-entry + story-tab browser smoke test (Edge on Windows/macOS)
python tests/browser_smoke.py

# Regenerate README gallery screenshots (25 module screens + stories + overview collage; Pillow optional for collage)
python scripts/capture_showcase.py

# Rebuild the 24 original procedural cat illustrations (requires Pillow)
python scripts/generate_original_cat_art.py

# Build distributable zips and SHA256SUMS.txt into dist/
python scripts/build_release.py
```

## Adding content

- Cards and game pools live in `baby-playground/app/data.js` (`BABY_DATA`). Images referenced by `img` are looked up under `app/img/<img>.png`.
- Story items in `STORIES[].items[]` support:
  - base fields: `img`, `name`, `sub`, `tip`
  - dialogic-reading fields: `ask`, `opts` (two `{label, img}` items), `answer` (`0` or `1`), `praise`, `peer`, `act`
- Keep story page layouts to one screen at 600×800. Run `python tests/browser_smoke.py` after content or CSS changes.

## Packaging and CI

- `scripts/build_release.py` produces:
  - `baby-playground-v1.9.1-KUAL-USB.zip` — contains top-level `baby-playground/` plus install/license instructions.
  - `baby-playground-v1.9.1-web.zip` — contents of `app/` at zip root, ready for static hosting.
  - `SHA256SUMS.txt`
- `.github/workflows/validate.yml` runs validation and uploads build artifacts on push/PR.
- Pushing a tag `v1.9.1` triggers `.github/workflows/release.yml` and publishes a GitHub Release with the zips attached.
- `.github/workflows/pages.yml` deploys `baby-playground/app` to GitHub Pages (repository Settings → Pages → Source must be **GitHub Actions**).

## License hygiene

Do not commit third-party stock images whose terms prohibit asset redistribution. Programmatic illustrations or genuinely redistributable CC0 / public-domain / properly attributed CC assets are safe choices. Update `THIRD_PARTY_NOTICES.md` whenever adding external art.
