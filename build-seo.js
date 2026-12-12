#!/usr/bin/env node
/* ==========================================================================
   FastNeat (FN) — build-seo.js
   Script en Node.js (sin dependencias externas) para generar/actualizar:
   1. sitemap.xml (rutas estáticas + deep links por sistema operativo)
   2. robots.txt (si no existe o actualizando la línea Sitemap)
   3. Metadatos SEO (canonical, Open Graph, Twitter Card), Schema.org JSON-LD
      y bloque <noscript> indexable en index.html y valoraciones.html.

   Uso desde la raíz de FN Web:
     node build-seo.js
   ========================================================================== */

"use strict";

const fs = require("fs");
const path = require("path");

const ROOT = __dirname;
const config = require(path.join(ROOT, "config.js"));

const SITE_URL = String(config.siteUrl || "https://robaina0.github.io/FastNeat/").replace(/\/+$/, "") + "/";
const DATA_DIR = path.join(ROOT, config.dataPath || "data/");
const TODAY = new Date().toISOString().slice(0, 10);

const OS_KEYS = [
  "windows-11",
  "windows-10",
  "windows-10-ltsc",
  "windows-8-1",
  "windows-8",
  "windows-7",
  "windows-xp",
  "linux",
  "macos-apple-silicon",
  "macos-intel"
];

function readJson(filename) {
  const full = path.join(DATA_DIR, filename);
  if (!fs.existsSync(full)) return null;
  return JSON.parse(fs.readFileSync(full, "utf8"));
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function loadAllContent() {
  const fichaFiles = (config.dataFiles || []).filter((f) => f.startsWith("fichas.") && f.endsWith(".json"));
  const fichas = [];

  for (const file of fichaFiles) {
    const parsed = readJson(file);
    if (parsed && Array.isArray(parsed.fichas)) {
      for (const item of parsed.fichas) {
        fichas.push(item);
      }
    }
  }

  const smokeData = readJson("smoke-translator.json");
  const smokeEntries = smokeData && Array.isArray(smokeData.entries) ? smokeData.entries : [];

  const softwareData = readJson("software.json");
  const softwareItems = softwareData && Array.isArray(softwareData.items) ? softwareData.items : [];

  return { fichas, smokeEntries, softwareItems };
}

function buildSitemap() {
  const urls = [
    { loc: SITE_URL, lastmod: TODAY, changefreq: "weekly", priority: "1.0" },
    { loc: SITE_URL + "valoraciones.html", lastmod: TODAY, changefreq: "monthly", priority: "0.7" }
  ];

  // Incluir editor-fichas.html automáticamente en cuanto exista en la raíz
  if (fs.existsSync(path.join(ROOT, "editor-fichas.html"))) {
    urls.push({
      loc: SITE_URL + "editor-fichas.html",
      lastmod: TODAY,
      changefreq: "monthly",
      priority: "0.4"
    });
  }

  // Deep links por sistema operativo (?os=...)
  const osParam = (config.urlParams && config.urlParams.os) || "os";
  for (const os of OS_KEYS) {
    urls.push({
      loc: `${SITE_URL}?${encodeURIComponent(osParam)}=${encodeURIComponent(os)}`,
      lastmod: TODAY,
      changefreq: "weekly",
      priority: "0.8"
    });
  }

  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
  ];

  for (const u of urls) {
    lines.push("  <url>");
    lines.push(`    <loc>${escapeXml(u.loc)}</loc>`);
    lines.push(`    <lastmod>${escapeXml(u.lastmod)}</lastmod>`);
    lines.push(`    <changefreq>${escapeXml(u.changefreq)}</changefreq>`);
    lines.push(`    <priority>${escapeXml(u.priority)}</priority>`);
    lines.push("  </url>");
  }

  lines.push("</urlset>");
  fs.writeFileSync(path.join(ROOT, "sitemap.xml"), lines.join("\n") + "\n", "utf8");
  return urls.length;
}

function updateRobotsTxt() {
  const robotsPath = path.join(ROOT, "robots.txt");
  const sitemapLine = `Sitemap: ${SITE_URL}sitemap.xml`;

  if (!fs.existsSync(robotsPath)) {
    const content = [
      "User-agent: *",
      "Allow: /",
      "",
      sitemapLine
    ].join("\n") + "\n";
    fs.writeFileSync(robotsPath, content, "utf8");
    return;
  }

  let current = fs.readFileSync(robotsPath, "utf8");
  if (/^Sitemap:.*$/m.test(current)) {
    current = current.replace(/^Sitemap:.*$/m, sitemapLine);
  } else {
    current = current.replace(/\s*$/, "\n\n" + sitemapLine + "\n");
  }
  fs.writeFileSync(robotsPath, current, "utf8");
}

function replaceOrInsertBlock(html, markerName, blockContent, fallbackAnchorRegex) {
  const startTag = `<!-- ${markerName}:start -->`;
  const endTag = `<!-- ${markerName}:end -->`;
  const wrapped = `${startTag}\n${blockContent}\n${endTag}`;
  const blockRegex = new RegExp(`${startTag}[\\s\\S]*?${endTag}`);

  if (blockRegex.test(html)) {
    return html.replace(blockRegex, wrapped);
  }
  if (fallbackAnchorRegex && fallbackAnchorRegex.test(html)) {
    return html.replace(fallbackAnchorRegex, (match) => `${wrapped}\n${match}`);
  }
  return html;
}

function buildIndexSeo(content) {
  const indexPath = path.join(ROOT, "index.html");
  if (!fs.existsSync(indexPath)) return;

  let html = fs.readFileSync(indexPath, "utf8");

  const title = "FastNeat — Optimiza, personaliza y diagnostica sin humo";
  const description = "Guías, scripts y diagnóstico para Windows, Linux y macOS. Todo en texto plano, reversible y sin promesas falsas.";
  const ogImage = SITE_URL + "assets/logo/fastneat-inverse-2048.png";

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "name": config.projectName || "FastNeat",
        "alternateName": config.shortName || "FN",
        "url": SITE_URL,
        "description": description,
        "inLanguage": ["es", "en"]
      },
      {
        "@type": "SoftwareApplication",
        "name": "FastNeat",
        "applicationCategory": "UtilitiesApplication",
        "operatingSystem": "Windows, Linux, macOS",
        "url": SITE_URL,
        "isAccessibleForFree": true,
        "license": "https://opensource.org/licenses/MIT",
        "offers": {
          "@type": "Offer",
          "price": "0",
          "priceCurrency": "USD"
        }
      },
      {
        "@type": "ItemList",
        "name": "Guías y ajustes reversibles de FastNeat",
        "numberOfItems": content.fichas.length,
        "itemListElement": content.fichas.map((f, idx) => ({
          "@type": "ListItem",
          "position": idx + 1,
          "name": (f.title && (f.title.es || f.title.en)) || f.id,
          "url": `${SITE_URL}#ficha-${encodeURIComponent(f.id)}`
        }))
      }
    ]
  };

  const headSeo = [
    `  <link rel="canonical" href="${escapeHtml(SITE_URL)}">`,
    `  <meta property="og:type" content="website">`,
    `  <meta property="og:site_name" content="${escapeHtml(config.projectName || "FastNeat")}">`,
    `  <meta property="og:title" content="${escapeHtml(title)}">`,
    `  <meta property="og:description" content="${escapeHtml(description)}">`,
    `  <meta property="og:url" content="${escapeHtml(SITE_URL)}">`,
    `  <meta property="og:image" content="${escapeHtml(ogImage)}">`,
    `  <meta name="twitter:card" content="summary">`,
    `  <meta name="twitter:title" content="${escapeHtml(title)}">`,
    `  <meta name="twitter:description" content="${escapeHtml(description)}">`,
    `  <meta name="twitter:image" content="${escapeHtml(ogImage)}">`,
    `  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>`
  ].join("\n");

  html = replaceOrInsertBlock(html, "fn-seo-head", headSeo, /\s*<link rel="manifest"/);

  // Bloque <noscript> indexable para buscadores sin JS
  const fichaListItems = content.fichas.map((f) => {
    const tEs = escapeHtml((f.title && f.title.es) || f.id);
    const impEs = escapeHtml((f.impact && f.impact.es) || "");
    const osList = Array.isArray(f.os) ? escapeHtml(f.os.join(", ")) : "";
    return `      <li><strong>${tEs}</strong> (${osList}): ${impEs}</li>`;
  }).join("\n");

  const smokeListItems = content.smokeEntries.slice(0, 20).map((s) => {
    const cEs = escapeHtml((s.claim && s.claim.es) || s.id);
    const eEs = escapeHtml((s.explanation && s.explanation.es) || "");
    return `      <li><strong>${cEs}</strong> — ${eEs}</li>`;
  }).join("\n");

  const noscriptBlock = [
    `  <noscript>`,
    `    <div class="app-error container">FastNeat necesita JavaScript para la interfaz interactiva / FastNeat needs JavaScript for the interactive UI.</div>`,
    `    <section class="container" aria-label="Índice estático de guías">`,
    `      <h2>${escapeHtml(title)}</h2>`,
    `      <p>${escapeHtml(description)}</p>`,
    `      <h3>Fichas disponibles (${content.fichas.length})</h3>`,
    `      <ul>`,
    fichaListItems,
    `      </ul>`,
    smokeListItems ? `      <h3>Traductor de Humo (${content.smokeEntries.length} mitos analizados)</h3>\n      <ul>\n${smokeListItems}\n      </ul>` : "",
    `    </section>`,
    `  </noscript>`
  ].filter(Boolean).join("\n");

  if (/<!-- fn-seo-noscript:start -->/.test(html)) {
    html = replaceOrInsertBlock(html, "fn-seo-noscript", noscriptBlock, null);
  } else {
    html = html.replace(
      /<noscript><div class="app-error container">FastNeat necesita JavaScript \/ FastNeat needs JavaScript\.<\/div><\/noscript>/,
      `<!-- fn-seo-noscript:start -->\n${noscriptBlock}\n<!-- fn-seo-noscript:end -->`
    );
  }

  fs.writeFileSync(indexPath, html, "utf8");
}

function buildValoracionesSeo() {
  const valPath = path.join(ROOT, "valoraciones.html");
  if (!fs.existsSync(valPath)) return;

  let html = fs.readFileSync(valPath, "utf8");
  const pageUrl = SITE_URL + "valoraciones.html";
  const title = "Valoraciones — FastNeat";
  const description = "Opiniones sinceras y reportes de problemas de la comunidad de FastNeat. Sin humo: lo que funcionó y lo que no.";
  const ogImage = SITE_URL + "assets/logo/fastneat-inverse-2048.png";

  const headSeo = [
    `  <link rel="canonical" href="${escapeHtml(pageUrl)}">`,
    `  <meta property="og:type" content="website">`,
    `  <meta property="og:site_name" content="${escapeHtml(config.projectName || "FastNeat")}">`,
    `  <meta property="og:title" content="${escapeHtml(title)}">`,
    `  <meta property="og:description" content="${escapeHtml(description)}">`,
    `  <meta property="og:url" content="${escapeHtml(pageUrl)}">`,
    `  <meta property="og:image" content="${escapeHtml(ogImage)}">`,
    `  <meta name="twitter:card" content="summary">`,
    `  <meta name="twitter:title" content="${escapeHtml(title)}">`,
    `  <meta name="twitter:description" content="${escapeHtml(description)}">`
  ].join("\n");

  html = replaceOrInsertBlock(html, "fn-seo-head", headSeo, /\s*<link rel="manifest"/);
  fs.writeFileSync(valPath, html, "utf8");
}

function main() {
  const content = loadAllContent();
  const urlCount = buildSitemap();
  updateRobotsTxt();
  buildIndexSeo(content);
  buildValoracionesSeo();

  console.log("[FastNeat build-seo] OK");
  console.log(`  - sitemap.xml actualizado (${urlCount} URLs)`);
  console.log(`  - robots.txt verificado (${SITE_URL}sitemap.xml)`);
  console.log(`  - index.html y valoraciones.html actualizados (${content.fichas.length} fichas, ${content.smokeEntries.length} entradas de humo)`);
}

main();
