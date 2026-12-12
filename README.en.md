<div align="center">
  <img src="assets/logo/fastneat-inverse-2048.png" alt="FastNeat Logo" width="260" />

  <h1>FastNeat (FN)</h1>
  <p><strong>A minimalist, offline-first, open-source web platform for system optimization, hardware diagnostics, and lightweight ricing.</strong></p>

  <p>
    <a href="https://robaina0.github.io/FastNeat/"><img src="https://img.shields.io/badge/Web-Live-2563EB?style=flat-square&logo=githubpages&logoColor=white" alt="Live Web" /></a>
    <a href="https://discord.gg/9Vyuh9DbAf"><img src="https://img.shields.io/badge/Discord-FN%20Community-5865F2?style=flat-square&logo=discord&logoColor=white" alt="Discord FN Community" /></a>
    <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-10B981?style=flat-square" alt="MIT License" /></a>
    <a href="manifest.json"><img src="https://img.shields.io/badge/Architecture-Static%20%2B%20PWA-0F172A?style=flat-square" alt="Architecture" /></a>
    <a href="data/changelog.json"><img src="https://img.shields.io/badge/Status-Phase%202%20Completed-10B981?style=flat-square" alt="Status" /></a>
  </p>

  <p>
    <a href="README.md">Leer en Español</a> •
    <a href="https://robaina0.github.io/FastNeat/">Visit Platform</a> •
    <a href="https://discord.gg/9Vyuh9DbAf">Join FN Community (Discord)</a>
  </p>
</div>

---

## About the Project

**FastNeat** gathers **60 verified technical guides**, reversible optimization script generation (`.ps1`, `.bat`, `.reg`, `.sh`), hardware diagnostics, a placebo tweak translator with **50 analyzed myths** (*smoke-tweaks*), and lightweight software recommendations for **Windows** (XP through 11), **Linux** (distributions, bases, and desktop environments), and **macOS**.

Built with zero external dependencies, native dark mode, and **offline-first** support via a Service Worker and local caching (`sw.js`).

---

## Full Repository Structure

```text
FastNeat/
├── .github/
│   ├── ISSUE_TEMPLATE/          # Bug report, tweak suggestion, and smoke-tweak templates
│   └── workflows/
│       └── discord.yml          # Automated full-message Discord commit notifications
├── assets/
│   └── logo/                    # Visual identity, logos, and PWA icons (180, 192, 512px, favicon)
├── css/
│   └── styles.css               # Minimalist, responsive, print-ready stylesheet
├── data/                        # Structured database (21 JSON files)
│   ├── schema.json              # Schema and structure validation
│   ├── profile-options.json     # Hardware and usage profiles
│   ├── blocks.json              # Thematic optimization blocks
│   ├── kits.json                # Complete kits and extreme profiles
│   ├── linux-bases.json         # Linux bases and distributions
│   ├── i18n.json                # Bilingual dictionary (ES / EN)
│   ├── fichas.windows-modern.json
│   ├── fichas.windows-legacy.json
│   ├── fichas.macos.json
│   ├── fichas.linux.json
│   ├── backup.json              # Backup and restore point guides
│   ├── hardware.json            # Component diagnostics and upgrades
│   ├── rescue.json              # System recovery and rescue guides
│   ├── laptop-brands.json       # Laptop vendor quirks and notes
│   ├── software.json            # Lightweight, low-footprint software
│   ├── drivers.json             # Clean driver management
│   ├── bios.json                # Firmware and UEFI/BIOS settings
│   ├── smoke-translator.json    # Placebo tweak detector and explainer (50 entries)
│   ├── benchmark.json           # 1% lows and frametime benchmarking
│   ├── changelog.json           # Platform version history
│   └── reviews.json             # Technical reviews and notes
├── js/                          # Modular Vanilla JavaScript (zero frameworks)
│   ├── app.js                   # Boot, global state, navigation, and safe DOM helpers
│   ├── data.js                  # JSON data loader and cache
│   ├── i18n.js                  # Dynamic bilingual switching (ES / EN)
│   ├── profile.js               # Hardware profile selector and optional autodetection
│   ├── linux-tokens.js          # Package token resolution by Linux base
│   ├── render-fichas.js         # Tweak filtering, Before/After cards, and script generator
│   ├── search.js                # Instant global search
│   ├── render-info.js           # Diagnostics, rescue, software, benchmark, and guide views
│   └── support.js               # Voluntary support, affiliate disclosures, and sponsorship slot
├── .gitignore                   # Version control exclusions
├── build-seo.js                 # Static SEO metadata, JSON-LD, and sitemap.xml generator
├── config.js                    # Centralized links and monetization configuration
├── index.html                   # Main application entry point
├── valoraciones.html            # Dedicated reviews and user experience page
├── LICENSE                      # MIT License
├── manifest.json                # Progressive Web App (PWA) manifest
├── README.en.md                 # English documentation
├── README.md                    # Main Spanish documentation
├── robots.txt                   # Search engine indexing directives
├── sitemap.xml                  # Site map for SEO (12 URLs)
└── sw.js                        # Service Worker for offline support and caching
```

---

## Maintenance & SEO

The project is 100% static and requires no build step to run in the browser. However, whenever guides or entries in `data/` are added or updated, run the SEO generator with Node.js before pushing:

```bash
node build-seo.js
```

This automatically updates Open Graph metadata blocks, JSON-LD structured data, `<noscript>` fallbacks in `index.html` and `valoraciones.html`, and regenerates `sitemap.xml` and `robots.txt`.

---

## Development Roadmap

* **Phase 1 (Completed):** Base architecture, 21 JSON data files in `data/`, visual identity in `assets/logo/`, PWA icons, `manifest.json`, offline Service Worker (`sw.js`), issue templates, and commit notifications to FN Community on Discord.
* **Phase 2 (Completed):** Minimalist web UI (`index.html`, `css/styles.css`), hardware profile selector with optional autodetection, card filtering engine and reversible script generator (`.ps1`, `.bat`, `.reg`, `.sh`), instant global search (`js/search.js`), diagnostic and reference views (`js/render-info.js`), voluntary support module (`js/support.js`), and dedicated reviews page (`valoraciones.html`).
* **Phase 3 (In Progress):** Automated static SEO generation (`build-seo.js`), search engine indexing, and optional lightweight Cloudflare Workers backend for live chat and reviews.

---

## Community & Support

* **Community & feedback:** Join the official [FN Community on Discord](https://discord.gg/9Vyuh9DbAf) or open an issue using the repository templates.
* **Voluntary support:** If you find the project useful, you can support it via [Buy Me a Coffee](https://buymeacoffee.com/robaina).

---

## License

Distributed under the **MIT License**. You are free to use, study, modify, and share the code and project structure while preserving the original copyright notice.