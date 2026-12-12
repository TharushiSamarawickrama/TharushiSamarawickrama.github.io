import { readFile, writeFile } from "node:fs/promises";
import { loadEnv } from "vite";
const site = (
  process.env.VITE_SITE_URL ||
  loadEnv("production", process.cwd(), "VITE_").VITE_SITE_URL
)?.trim();
let html = await readFile("dist/index.html", "utf8");
const graph = [
  {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Tharushi Samarawickrama",
    jobTitle: "Full Stack Developer",
    sameAs: [
      "https://github.com/TharushiSamarawickrama",
      "https://www.linkedin.com/in/tharushi-samarawickrama-672795299",
    ],
    address: {
      "@type": "PostalAddress",
      addressLocality: "Malabe",
      addressCountry: "LK",
    },
  },
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Tharushi Samarawickrama Portfolio",
  },
];
if (site) {
  const url = new URL(site);
  if (url.protocol !== "https:")
    throw new Error("VITE_SITE_URL must use HTTPS");
  url.hash = "";
  url.search = "";
  const canonical = url.href.endsWith("/") ? url.href : url.href + "/";
  graph[0].url = canonical;
  graph[1].url = canonical;
  html = html.replace(
    "</head>",
    `<link rel="canonical" href="${canonical}"/><meta property="og:url" content="${canonical}"/></head>`,
  );
  await writeFile(
    "dist/sitemap.xml",
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${canonical.replaceAll("&", "&amp;")}</loc></url></urlset>`,
  );
  await writeFile(
    "dist/robots.txt",
    `User-agent: *\nAllow: /\nSitemap: ${canonical}sitemap.xml\n`,
  );
}
html = html.replace(
  "</head>",
  `<script type="application/ld+json">${JSON.stringify(graph).replaceAll("<", "\\u003c")}</script></head>`,
);
await writeFile("dist/index.html", html);
const errorPage = await readFile("dist/404.html", "utf8");
const base =
  process.env.VITE_BASE_PATH ||
  loadEnv("production", process.cwd(), "VITE_").VITE_BASE_PATH ||
  "/";
await writeFile(
  "dist/404.html",
  errorPage.replace('href="./"', `href="${base}"`),
);
