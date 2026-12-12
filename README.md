<div align="center">
  <img src="assets/logo/fastneat-inverse-2048.png" alt="FastNeat Logo" width="260" />

  <h1>FastNeat (FN)</h1>
  <p><strong>Plataforma web minimalista, offline-first y de código abierto para optimización de sistemas, diagnóstico de hardware y ricing ligero.</strong></p>

  <p>
    <a href="https://robaina0.github.io/FastNeat/"><img src="https://img.shields.io/badge/Web-En%20Línea-2563EB?style=flat-square&logo=githubpages&logoColor=white" alt="Web en línea" /></a>
    <a href="https://discord.gg/9Vyuh9DbAf"><img src="https://img.shields.io/badge/Discord-FN%20Community-5865F2?style=flat-square&logo=discord&logoColor=white" alt="Discord FN Community" /></a>
    <a href="LICENSE"><img src="https://img.shields.io/badge/Licencia-MIT-10B981?style=flat-square" alt="Licencia MIT" /></a>
    <a href="manifest.json"><img src="https://img.shields.io/badge/Arquitectura-Estática%20%2B%20PWA-0F172A?style=flat-square" alt="Arquitectura" /></a>
    <a href="data/changelog.json"><img src="https://img.shields.io/badge/Estado-Fase%202%20Completada-10B981?style=flat-square" alt="Estado" /></a>
  </p>

  <p>
    <a href="README.en.md">Read in English</a> •
    <a href="https://robaina0.github.io/FastNeat/">Visitar Plataforma</a> •
    <a href="https://discord.gg/9Vyuh9DbAf">Unirse a FN Community (Discord)</a>
  </p>
</div>

---

## Acerca del proyecto

**FastNeat** reúne **60 guías técnicas verificadas**, generación de scripts de optimización reversibles (`.ps1`, `.bat`, `.reg`, `.sh`), diagnóstico de hardware, un traductor con **50 mitos analizados** (*smoke-tweaks*) y recomendaciones de software ligero para **Windows** (XP a 11), **Linux** (distribuciones, bases y entornos de escritorio) y **macOS**.

Diseñado sin dependencias externas, con tema oscuro nativo y funcionamiento **offline-first** mediante Service Worker y caché local (`sw.js`).

---

## Estructura completa del repositorio

```text
FastNeat/
├── .github/
│   ├── ISSUE_TEMPLATE/          # Plantillas de reporte de bugs, fichas y smoke-tweaks
│   └── workflows/
│       └── discord.yml          # Notificaciones completas de commits hacia Discord
├── assets/
│   └── logo/                    # Identidad visual, isotipos e íconos PWA (180, 192, 512px, favicon)
├── css/
│   └── styles.css               # Hoja de estilos minimalista, responsive y lista para impresión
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
│   ├── smoke-translator.json    # Detector y explicador de 50 tweaks placebo
│   ├── benchmark.json           # Medición de 1% lows y frametimes
│   ├── changelog.json           # Historial de versiones de la plataforma
│   └── reviews.json             # Valoraciones y notas técnicas
├── js/                          # Lógica modular en JavaScript puro (sin frameworks)
│   ├── app.js                   # Arranque, estado global, navegación y utilidades DOM seguras
│   ├── data.js                  # Carga y caché de los JSON de datos
│   ├── i18n.js                  # Cambio dinámico de idioma (ES / EN)
│   ├── profile.js               # Selector de perfil de hardware y autodetección opcional
│   ├── linux-tokens.js          # Resolución de tokens de paquetes por base Linux
│   ├── render-fichas.js         # Filtrado de fichas, vistas Antes/Después y generador de scripts
│   ├── search.js                # Buscador global instantáneo
│   ├── render-info.js           # Secciones de diagnóstico, rescate, software, benchmark y guías
│   └── support.js               # Bloque de apoyo voluntario, afiliados y patrocinio
├── .gitignore                   # Exclusiones de control de versiones
├── build-seo.js                 # Generador estático de metadatos SEO, JSON-LD y sitemap.xml
├── config.js                    # Configuración centralizada de enlaces y monetización
├── index.html                   # Interfaz principal de la aplicación
├── valoraciones.html            # Página dedicada a valoraciones y experiencias
├── LICENSE                      # Licencia MIT
├── manifest.json                # Manifiesto de aplicación web progresiva (PWA)
├── README.en.md                 # Documentación en inglés
├── README.md                    # Documentación principal en español
├── robots.txt                   # Directivas de indexación para buscadores
├── sitemap.xml                  # Mapa del sitio para SEO (12 URLs)
└── sw.js                        # Service Worker para soporte y caché offline
```

---

## Mantenimiento y SEO

El proyecto es 100% estático y no requiere compilación para ejecutarse en el navegador. Sin embargo, cada vez que se agreguen o modifiquen fichas o entradas en `data/`, ejecutá el generador SEO con Node.js antes de hacer push:

```bash
node build-seo.js
```

Esto actualiza automáticamente los bloques de metadatos Open Graph, los datos estructurados JSON-LD, las vistas `<noscript>` en `index.html` y `valoraciones.html`, y regenera `sitemap.xml` y `robots.txt`.

---

## Estado de desarrollo

* **Fase 1 (Completada):** Arquitectura base, 21 archivos de datos JSON en `data/`, identidad visual en `assets/logo/`, íconos PWA, `manifest.json`, Service Worker offline (`sw.js`), plantillas de Issues y notificaciones de commits hacia FN Community en Discord.
* **Fase 2 (Completada):** Interfaz web minimalista (`index.html`, `css/styles.css`), selector de perfil de equipo con autodetección opcional, motor de filtrado y generador de scripts reversibles (`.ps1`, `.bat`, `.reg`, `.sh`), buscador global instantáneo (`js/search.js`), vistas completas de diagnóstico e información (`js/render-info.js`), bloque de apoyo (`js/support.js`) y página de valoraciones (`valoraciones.html`).
* **Fase 3 (En curso):** Optimización SEO estática automatizada (`build-seo.js`), indexación en buscadores e integración opcional de backend ligero en Cloudflare Workers para chat y valoraciones en vivo.

---

## Apoyo y comunidad

* **Comunidad y soporte:** Uníte al servidor oficial [FN Community en Discord](https://discord.gg/9Vyuh9DbAf) o abrí un issue usando las plantillas del repositorio.
* **Apoyo voluntario:** Si el proyecto te resulta útil, podés invitar un café en [Buy Me a Coffee](https://buymeacoffee.com/robaina).

---

## Licencia

Distribuido bajo la **Licencia MIT**. Podés usar, estudiar, modificar y compartir libremente el código y la estructura del proyecto manteniendo el aviso de autoría original.