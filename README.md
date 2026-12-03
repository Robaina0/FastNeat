[Español](README.md) | [English](README.en.md)

# FastNeat (FN)

![Estado](https://img.shields.io/badge/Estado-Fase%201%20Activa-2563eb?style=flat-square)
![Licencia](https://img.shields.io/github/license/Robaina0/FastNeat?label=Licencia&color=1f2937&style=flat-square)
![Sistemas](https://img.shields.io/badge/Sistemas-Windows%20%7C%20Linux%20%7C%20macOS-111827?style=flat-square)
[![Discord](https://img.shields.io/badge/Discord-FN%20Community-5865F2?style=flat-square&logo=discord&logoColor=white)](https://discord.gg/9Vyuh9DbAf)
[![GitHub Pages](https://img.shields.io/website?url=https%3A%2F%2Frobaina0.github.io%2FFastNeat%2F&label=Web%20en%20vivo&up_message=Online&up_color=16a34a&style=flat-square)](https://robaina0.github.io/FastNeat/)

Plataforma web minimalista, ultrarrápida e instalable (PWA) enfocada en **optimización real de software**, **estética ligera (ricing)**, **diagnóstico de hardware** y **software de bajo consumo** para Windows, Linux y macOS.

🌐 **Web en vivo:** https://robaina0.github.io/FastNeat/  
💬 **Comunidad en Discord:** https://discord.gg/9Vyuh9DbAf

---

## Principios del proyecto

* **Cero humo ni números inventados:** Indicamos impacto real medible, sin promesas mágicas de duplicar FPS.
* **Lo físico se dice de frente:** Ningún ajuste de software reemplaza falta de RAM, pasta térmica seca o un disco mecánico.
* **Siempre reversible:** Cada modificación incluye su explicación (*Antes y Después*), pasos manuales y script de reversión (`undo`).
* **Cero ejecutables cerrados:** Prohibidos los binarios opacos (`.exe`, `.msi`, `.AppImage`, `.deb`, `.rpm`, `.dmg`, `.pkg` de terceros). Todo se entrega en texto plano legible (`.bat`, `.ps1`, `.sh`) o enlaces directos a repositorios oficiales abiertos.
* **Modo oscuro y offline (PWA):** Instalable como aplicación local para consultar guías y generar scripts incluso sin conexión a internet tras formatear un equipo.

## Cobertura de sistemas

* **Windows:** Windows 11, Windows 10 (incluyendo LTSC/IoT), Windows 8/8.1, Windows 7 y Windows XP.
* **Linux:** Bases Debian/Ubuntu (`apt`), Arch (`pacman`), Void (`xbps`), Fedora (`dnf`) y POSIX universal, junto a entornos XFCE, LXQt, KDE Plasma, GNOME/Cinnamon y Window Managers (i3, Openbox, Hyprland, Sway).
* **macOS:** Apple Silicon (M1–M4) e Intel.

## Estructura del proyecto

```text
FastNeat/
├── index.html          # Aplicación principal (Constructor, Hardware, Rescate, Software, Traductor de Humo)
├── valoraciones.html   # Opiniones sinceras y reportes de la comunidad
├── editor-fichas.html  # Herramienta visual local para crear fichas JSON sin errores
├── config.js           # Configuración centralizada (enlaces, Discord, patrocinio, Worker)
├── manifest.json       # Manifiesto PWA
├── sw.js               # Service Worker para funcionamiento offline
├── worker.js           # Backend opcional para Cloudflare Workers (Asistente IA sobre JSON)
├── assets/logo/        # Identidad visual de FastNeat
├── css/                # Hojas de estilo minimalistas
├── js/                 # Lógica modular en cliente
└── data/               # Bases de datos JSON verificadas por sistema y bloque
```
## Licencia

Distribuido bajo la licencia [MIT](LICENSE).