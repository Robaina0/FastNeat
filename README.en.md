[Español](README.md) | [English](README.en.md)

# FastNeat (FN)

A minimalist, ultra-fast, installable web platform (PWA) focused on **real software optimization**, **lightweight aesthetic ricing**, **hardware diagnostics**, and **low-footprint software** for Windows, Linux, and macOS.

🌐 **Live Web:** https://robaina0.github.io/FastNeat/  
💬 **Discord Community:** https://discord.gg/9Vyuh9DbAf

---

## Core Principles

* **No hype or fake numbers:** Real, measurable impact only—no magic promises of doubling your FPS.
* **Honest about hardware limits:** No script fixes insufficient RAM, dried thermal paste, or a mechanical hard drive.
* **Always reversible:** Every tweak includes a *Before & After* breakdown, manual GUI steps, and a rollback script (`undo`).
* **Zero closed binaries:** Third-party opaque executables (`.exe`, `.msi`, `.AppImage`, `.deb`, `.rpm`, `.dmg`, `.pkg`) are strictly prohibited. Everything is provided as auditable plain-text scripts (`.bat`, `.ps1`, `.sh`) or direct links to official open-source repositories.
* **Dark-first & Offline-ready (PWA):** Installable as a local app to browse guides and generate scripts offline right after a fresh OS install.

## Supported Platforms

* **Windows:** Windows 11, Windows 10 (including LTSC/IoT), Windows 8/8.1, Windows 7, and Windows XP.
* **Linux:** Debian/Ubuntu (`apt`), Arch (`pacman`), Void (`xbps`), Fedora (`dnf`), and universal POSIX bases across XFCE, LXQt, KDE Plasma, GNOME/Cinnamon, and Window Managers (i3, Openbox, Hyprland, Sway).
* **macOS:** Apple Silicon (M1–M4) and Intel.

## Project Structure

```text
FastNeat/
├── index.html          # Main application (Tweaks Builder, Hardware, Rescue, Software, Hype Translator)
├── valoraciones.html   # Honest community feedback and issue reporting
├── editor-fichas.html  # Local visual tool to generate error-free JSON cards
├── config.js           # Centralized configuration (links, Discord, sponsorship, Worker)
├── manifest.json       # PWA manifest
├── sw.js               # Service Worker for offline caching
├── worker.js           # Optional Cloudflare Worker backend (JSON-grounded AI assistant)
├── assets/logo/        # FastNeat visual assets
├── css/                # Minimalist stylesheets
├── js/                 # Modular client-side logic
└── data/               # Verified JSON datasets grouped by OS and thematic blocks
```
## License

Distributed under the [MIT](LICENSE) license.