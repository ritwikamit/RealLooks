import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const rootDir = path.resolve(import.meta.dirname, '..');
const distDir = path.join(rootDir, 'dist');
const ssrDir = path.join(rootDir, 'dist-ssr');
const template = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');

const ssrModule = await import(pathToFileURL(path.join(ssrDir, 'entry-server.js')).href);
const { renderRoute } = ssrModule;

const ROUTES = [
  'home',
  'services',
  'cuts',
  'ambience',
  'crew',
  'about',
  'contact',
  'review',
  'privacy',
  'terms',
  'cookies',
  'admin',
];

function escapeAttr(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

for (const page of ROUTES) {
  const { html, meta, canonicalUrl, schemas } = renderRoute(page);

  let pageHtml = template;
  pageHtml = pageHtml.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(meta.title)}</title>`);
  pageHtml = pageHtml.replace(
    /<meta\s+name="description"[\s\S]*?\/>/,
    `<meta name="description" content="${escapeAttr(meta.description)}" />`
  );
  pageHtml = pageHtml.replace(
    /<meta\s+name="keywords"[\s\S]*?\/>/,
    `<meta name="keywords" content="${escapeAttr(meta.keywords)}" />`
  );
  pageHtml = pageHtml.replace(
    /<meta\s+name="robots"[\s\S]*?\/>/,
    `<meta name="robots" content="${escapeAttr(meta.robots)}" />`
  );
  pageHtml = pageHtml.replace(
    /<meta\s+name="googlebot"[\s\S]*?\/>/,
    `<meta name="googlebot" content="${escapeAttr(meta.robots)}" />`
  );
  pageHtml = pageHtml.replace(
    /<link\s+rel="canonical"[\s\S]*?\/>/,
    `<link rel="canonical" href="${escapeAttr(canonicalUrl)}" />`
  );
  pageHtml = pageHtml.replace(
    /<meta\s+property="og:url"[\s\S]*?\/>/,
    `<meta property="og:url" content="${escapeAttr(canonicalUrl)}" />`
  );
  pageHtml = pageHtml.replace(
    /<meta\s+property="og:title"[\s\S]*?\/>/,
    `<meta property="og:title" content="${escapeAttr(meta.title)}" />`
  );
  pageHtml = pageHtml.replace(
    /<meta\s+property="og:description"[\s\S]*?\/>/,
    `<meta property="og:description" content="${escapeAttr(meta.description)}" />`
  );
  pageHtml = pageHtml.replace(
    /<meta\s+name="twitter:title"[\s\S]*?\/>/,
    `<meta name="twitter:title" content="${escapeAttr(meta.title)}" />`
  );
  pageHtml = pageHtml.replace(
    /<meta\s+name="twitter:description"[\s\S]*?\/>/,
    `<meta name="twitter:description" content="${escapeAttr(meta.description)}" />`
  );

  const schemaTags = schemas
    .map((s) => `  <script type="application/ld+json">${JSON.stringify(s)}</script>`)
    .join('\n');

  // Remove existing JSON-LD scripts without touching Vite-injected <link rel="stylesheet"> or <script type="module">
  pageHtml = pageHtml.replace(/\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '');
  pageHtml = pageHtml.replace(
    '<!-- SEO / GEO / AEO Structured Data -->',
    `<!-- SEO / GEO / AEO Structured Data -->\n${schemaTags}`
  );

  pageHtml = pageHtml.replace('<div id="root"></div>', `<div id="root">${html}</div>`);

  const bodyWords = html.replace(/<[^>]+>/g, ' ').trim().split(/\s+/).length;
  const outPath =
    page === 'home'
      ? path.join(distDir, 'index.html')
      : path.join(distDir, page, 'index.html');
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, pageHtml, 'utf8');
  console.log(
    `Prerendered: ${meta.path} | words=${bodyWords} | schemas=${schemas.length} | canonical=${canonicalUrl}`
  );
}

// Genuine 404 page (prevents soft 404s on invalid URLs)
let notFoundHtml = template
  .replace(/<title>[\s\S]*?<\/title>/, '<title>Page Not Found (404) | Real Looks Unisex Salon</title>')
  .replace(
    /<meta\s+name="robots"[\s\S]*?\/>/,
    '<meta name="robots" content="noindex, nofollow" />'
  )
  .replace(
    /<meta\s+name="googlebot"[\s\S]*?\/>/,
    '<meta name="googlebot" content="noindex, nofollow" />'
  )
  .replace(/<link\s+rel="canonical"[\s\S]*?\/>/, '')
  .replace(
    '<div id="root"></div>',
    `<main style="min-height:70vh;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:2rem;text-align:center;font-family:sans-serif;color:#00105B;">
      <h1 style="font-size:2rem;font-weight:800;margin-bottom:0.75rem;">Page Not Found</h1>
      <p style="max-width:28rem;opacity:0.8;margin-bottom:1.5rem;">The page you requested does not exist on Real Looks Unisex Salon (Aurangabad, Bihar).</p>
      <a href="/" style="background:#00105B;color:#FCF9EC;padding:0.75rem 1.5rem;border-radius:0.75rem;font-weight:700;text-decoration:none;">Return to Home</a>
    </main>`
  );
fs.writeFileSync(path.join(distDir, '404.html'), notFoundHtml, 'utf8');

fs.rmSync(ssrDir, { recursive: true, force: true });
console.log('Generated dist/404.html and cleaned dist-ssr.');
