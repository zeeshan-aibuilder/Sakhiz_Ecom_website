import fs from "node:fs";
import path from "node:path";

const rootDir = process.cwd();
const siteUrl = (process.env.VITE_SITE_URL || "https://sakhiz.vercel.app").replace(/\/+$/, "");
const today = new Date().toISOString().slice(0, 10);

function extractSlugsFromBlock(content, varPattern) {
  const match = content.match(varPattern);
  if (!match) return [];
  const slugs = [];
  const regex = /slug\s*:\s*["'`]([a-z0-9-]+)["'`]/gi;
  let m;
  while ((m = regex.exec(match[1])) !== null) {
    slugs.push(m[1]);
  }
  return slugs;
}

const urlMap = new Map();
const addUrl = (routePath, changefreq, priority) => {
  const loc = `${siteUrl}${routePath === "/" ? "/" : routePath}`;
  if (!urlMap.has(loc)) {
    urlMap.set(loc, { loc, changefreq, priority });
  }
};

addUrl("/", "daily", "1.0");
addUrl("/shop", "daily", "0.9");
addUrl("/story", "monthly", "0.7");
addUrl("/journal", "weekly", "0.8");
addUrl("/support", "monthly", "0.7");

const dataDir = path.join(rootDir, "src", "data");
if (fs.existsSync(dataDir)) {
  for (const file of fs.readdirSync(dataDir)) {
    if (!file.endsWith(".js")) continue;
    const raw = fs.readFileSync(path.join(dataDir, file), "utf8");

    if (file === "journal.js") {
      const jSlugs = extractSlugsFromBlock(raw, /journalEntries\s*=\s*\[([\s\S]*?)\];/);
      for (const slug of jSlugs) addUrl(`/journal/${slug}`, "monthly", "0.7");
    } else {
      const catSlugs = extractSlugsFromBlock(raw, /categories\s*=\s*\[([\s\S]*?)\];/);
      for (const slug of catSlugs) addUrl(`/shop/${slug}`, "weekly", "0.85");

      const prodSlugs = extractSlugsFromBlock(raw, /products\s*=\s*\[([\s\S]*?)\];/);
      for (const slug of prodSlugs) addUrl(`/products/${slug}`, "weekly", "0.85");
    }
  }
}

const publicDir = path.join(rootDir, "public");
if (!fs.existsSync(publicDir)) fs.mkdirSync(publicDir, { recursive: true });

const robotsTxt = [
  "User-agent: *",
  "Allow: /",
  "Disallow: /admin",
  "Disallow: /admin/",
  "Disallow: /*?q=",
  "",
  `Sitemap: ${siteUrl}/sitemap.xml`,
  "",
].join("\n");

fs.writeFileSync(path.join(publicDir, "robots.txt"), robotsTxt, "utf8");

const xmlBody = Array.from(urlMap.values())
  .map(
    (u) =>
      `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`,
  )
  .join("\n");

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${xmlBody}\n</urlset>\n`;
fs.writeFileSync(path.join(publicDir, "sitemap.xml"), sitemapXml, "utf8");

console.log(`[SEO] Generated robots.txt & sitemap.xml (${urlMap.size} URLs) for ${siteUrl}`);
