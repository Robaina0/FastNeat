/* ==========================================================================
   FastNeat (FN) — config.js
   ÚNICO lugar para editar enlaces, modo de patrocinio y URLs externas.
   Funciona en navegador (window.FN_CONFIG), en Node (require) y en build-seo.js.
   Los campos marcados con  >>> EDITAR <<<  están vacíos a propósito: no se
   inventaron valores. Mientras estén vacíos, la web oculta ese botón/enlace.
   ========================================================================== */
(function (root, factory) {
  var cfg = factory();
  if (typeof module !== "undefined" && module.exports) module.exports = cfg;
  if (typeof root !== "undefined" && root) root.FN_CONFIG = cfg;
})(typeof window !== "undefined" ? window : (typeof self !== "undefined" ? self : this), function () {
  var GITHUB_REPO = "Robaina0/FastNeat";

  return {
    /* ---------- Identidad ---------- */
    projectName: "FastNeat",
    shortName: "FN",
    version: "0.1.0",
    tagline: {
      es: "Optimiza, personaliza y diagnostica tu equipo sin humo.",
      en: "Optimize, customize and diagnose your machine. No smoke."
    },
    defaultLang: "es",              // "es" | "en"
    siteUrl: "https://robaina0.github.io/FastNeat/",                    // >>> EDITAR <<< ej. "https://fastneat.pages.dev" (lo usa build-seo.js y el sitemap)

    /* ---------- Repositorio y reportes ---------- */
    github: {
      repo: GITHUB_REPO,
      url: "https://github.com/" + GITHUB_REPO,
      issuesNew: "https://github.com/" + GITHUB_REPO + "/issues/new"
    },
    reportEmail: "fastneat.contact@gmail.com",                // >>> EDITAR <<< correo para reportes (mailto:). Vacío = botón oculto

    /* ---------- Comunidad / apoyo ---------- */
    discord: {
      name: "FastNeat (FN Community)",
      invite: "https://discord.gg/9Vyuh9DbAf](https://discord.gg/9Vyuh9DbAf"                    // >>> EDITAR <<< ej. "https://discord.gg/xxxxxxx". Vacío = botón oculto
    },
    buyMeACoffee: "https://www.buymeacoffee.com/Robaina0", // >>> EDITAR <<< tu usuario real (sin cripto)

    /* ---------- Asistente IA (worker.js en Cloudflare Workers) ---------- */
    workerUrl: "",                  // >>> EDITAR <<< ej. "https://fastneat-ai.TU-SUBDOMINIO.workers.dev". Vacío = asistente oculto

    /* ---------- Patrocinio limpio (1 solo contenedor estático) ---------- */
    sponsorship: {
      mode: "initial",              // "initial" (0 tráfico) | "stable" (tráfico estable)
      initial: {
        // Una de: "ownAffiliate" | "ghostAds" | "zerocost" | "none"
        provider: "ownAffiliate",
        ownAffiliate: {
          title: { es: "Recomendado por FastNeat", en: "Recommended by FastNeat" },
          text:  { es: "Hardware y herramientas que usamos para probar las guías.", en: "Hardware and tools we use to test the guides." },
          url: "",                  // >>> EDITAR <<< enlace de afiliado propio. Vacío = solo se muestra "Anúnciate aquí"
          label: "[Afiliado]"
        },
        ghostAds:  { scriptUrl: "", containerId: "fn-sponsor-slot" },   // >>> EDITAR <<< si usas Ghost Ads
        zerocost:  { scriptUrl: "", containerId: "fn-sponsor-slot" },   // >>> EDITAR <<< si usas Zerocost
        advertiseHere: {
          text: { es: "Anúnciate aquí", en: "Advertise here" },
          url: "mailto:fastneat.contact@gmail.com"                   // >>> EDITAR <<< correo o página de contacto comercial. Vacío = texto sin enlace
        }
      },
      stable: {
        // Una de: "carbon" | "ethicalads"
        provider: "ethicalads",
        carbon:     { serve: "", placement: "" },   // >>> EDITAR <<< datos de Carbon Ads
        ethicalads: { publisher: "", placementType: "text" } // >>> EDITAR <<< ID de publisher de EthicalAds
      }
    },

    /* ---------- Afiliados contextuales (etiqueta [Afiliado]) ----------
       Clave = categoría de hardware que usa data/hardware.json (campo affiliate_slot).
       Vacío = se muestra la recomendación sin enlace comercial.            */
    affiliates: {
      label: "[Afiliado]",
      links: {
        "ram-ddr4-sodimm": "",
        "ram-ddr4-dimm": "",
        "ram-ddr5-sodimm": "",
        "ram-ddr5-dimm": "",
        "ssd-nvme": "",
        "ssd-sata": "",
        "gpu-entry": "",
        "gpu-mid": "",
        "psu-certified": "",
        "thermal-paste": "",
        "thermal-pad-ptm": "",
        "isopropyl-alcohol": "",
        "laptop-refresh": "",
        "desktop-refresh": ""
      }
    },

    /* ---------- Datos (los usa app y el Service Worker para precache) ---------- */
    dataPath: "data/",
    dataFiles: [
      "schema.json", "profile-options.json", "blocks.json", "kits.json",
      "fichas.windows-modern.json", "fichas.windows-legacy.json",
      "fichas.linux.json", "fichas.macos.json",
      "linux-bases.json", "backup.json", "hardware.json", "rescue.json",
      "laptop-brands.json", "software.json", "drivers.json", "bios.json",
      "smoke-translator.json", "benchmark.json", "changelog.json",
      "i18n.json", "reviews.json"
    ],

    /* ---------- Deep linking (parámetros de URL) ---------- */
    urlParams: { os: "os", mode: "mode", selection: "sel", lang: "lang" },

    /* ---------- Autodetector (lista pública de lo que consulta) ---------- */
    autodetect: {
      reads: ["userAgentData/platform", "navigator.hardwareConcurrency", "navigator.deviceMemory", "screen.width/height", "refresh-rate-estimate"],
      refreshEstimateMs: 1000
    },

    /* ---------- Comportamiento ---------- */
    storageKeys: { profiles: "fn.profiles.v1", lang: "fn.lang", selection: "fn.sel" }
  };
});
