<div align="center">
  <img src="assets/logo/fastneat-inverse-2048.png" alt="FastNeat Logo" width="260" />

  <h1>FastNeat (FN)</h1>
  <p><strong>Plataforma web minimalista, offline-first y de código abierto para optimización de sistemas, diagnóstico de hardware y ricing ligero.</strong></p>

  <p>
    <a href="https://robaina0.github.io/FastNeat/"><img src="https://img.shields.io/badge/Web-En%20Línea-2563EB?style=flat-square&logo=githubpages&logoColor=white" alt="Web en línea" /></a>
    <a href="https://discord.gg/9Vyuh9DbAf"><img src="https://img.shields.io/badge/Discord-FN%20Community-5865F2?style=flat-square&logo=discord&logoColor=white" alt="Discord FN Community" /></a>
    <a href="LICENSE"><img src="https://img.shields.io/badge/Licencia-MIT-10B981?style=flat-square" alt="Licencia MIT" /></a>
    <a href="manifest.json"><img src="https://img.shields.io/badge/Arquitectura-Estática%20%2B%20PWA-0F172A?style=flat-square" alt="Arquitectura" /></a>
    <a href="data/changelog.json"><img src="https://img.shields.io/badge/Estado-Fase%201%20Completada-3B82F6?style=flat-square" alt="Estado" /></a>
  </p>

  <p>
    <a href="README.en.md">Read in English</a> •
    <a href="https://robaina0.github.io/FastNeat/">Visitar Plataforma</a> •
    <a href="https://discord.gg/9Vyuh9DbAf">Unirse a FN Community (Discord)</a>
  </p>
</div>

---

## Acerca del proyecto

**FastNeat** reúne guías técnicas verificadas, scripts de optimización reversibles, diagnóstico de hardware, traductor de ajustes *placebo* (*smoke-tweaks*) y recomendaciones de software ligero para **Windows** (XP a 11), **Linux** (distribuciones, bases y entornos de escritorio) y **macOS**.

Diseñado bajo una filosofía de cero relleno visual, modo oscuro nativo y funcionamiento **100% offline** mediante Service Worker y caché local.

---

## Estructura completa del repositorio

```text
FastNeat/
├── .github/
│   └── workflows/
│       └── discord.yml          # Notificaciones completas de commits hacia Discord
├── assets/
│   └── logo/                    # Identidad visual, isotipos e íconos PWA (180, 192, 512px, favicon)
├── data/                        # Base de datos estructurada (21 archivos JSON)
│   ├── schema.json              # Esquema y validación de estructura
│   ├── profile-options.json     # Perfiles de equipo y uso
│   ├── blocks.json              # Bloques temáticos de optimización
│   ├── kits.json                # Kits completos y perfiles extremos
│   ├── linux-bases.json         # Bases y distribuciones Linux
│   ├── i18n.json                # Diccionario bilingüe (ES / EN)
│   ├── fichas.windows-modern.json
│   ├── fichas.windows-legacy.json
│   ├── fichas.macos.json
│   ├── fichas.linux.json
│   ├── backup.json              # Guías de respaldo y puntos de restauración
│   ├── hardware.json            # Diagnóstico y mejoras de componentes
│   ├── rescue.json              # Recuperación y rescate de sistemas
│   ├── laptop-brands.json       # Particularidades por fabricante de notebooks
│   ├── software.json            # Alternativas ligeras y de bajo consumo
│   ├── drivers.json             # Gestión limpia de controladores
│   ├── bios.json                # Ajustes de firmware y UEFI/BIOS
│   ├── smoke-translator.json    # Detector y explicador de tweaks placebo
│   ├── benchmark.json           # Medición de 1% lows y frametimes
│   ├── changelog.json           # Historial de versiones de la plataforma
│   └── reviews.json             # Valoraciones y notas técnicas
├── .gitignore                   # Exclusiones de control de versiones
├── config.js                    # Configuración centralizada de enlaces y monetización
├── LICENSE                      # Licencia MIT
├── manifest.json                # Manifiesto de aplicación web progresiva (PWA)
├── README.en.md                 # Documentación en inglés
├── README.md                    # Documentación principal en español
├── robots.txt                   # Directivas de indexación para buscadores
├── sitemap.xml                  # Mapa del sitio para SEO
└── sw.js                        # Service Worker para soporte y caché offline
```

---

## Estado de desarrollo

* **Fase 1 (Completada):** Arquitectura base, 21 archivos de datos JSON en [`data/`](data/), identidad visual en [`assets/logo/`](assets/logo/), íconos PWA, [`manifest.json`](manifest.json), Service Worker offline ([`sw.js`](sw.js)), SEO ([`robots.txt`](robots.txt), [`sitemap.xml`](sitemap.xml)) y automatización de transparencia ([`.github/workflows/discord.yml`](.github/workflows/discord.yml)) hacia **FN Community** en Discord.
* **Fase 2 (En preparación):** Interfaz web minimalista (HTML/CSS/JS), motor de renderizado de fichas, selector de perfil de hardware, comparador *antes/después* y soporte bilingüe dinámico.

---

## Licencia

Distribuido bajo la [**Licencia MIT**](LICENSE). Podés usar, estudiar, modificar y compartir libremente el código y la estructura del proyecto manteniendo el aviso de autoría original.