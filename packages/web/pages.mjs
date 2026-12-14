import { readFileSync, writeFileSync } from 'node:fs'

const pages = JSON.parse(readFileSync('src/pages.json', 'utf8'))
const brand = 'ShowMyInfo'
const host = 'https://' + brand.toLowerCase() + '.net'
const other = 'CreateID'
const links = pages
  .slice(1)
  .map(([path, title]) => `<a href="/${path}">${title}</a>`)
  .join('')
const shortcuts = [2, 1, 5, 8]
// Build-time verification IDs are optional. No analytics scripts load by default.
function discovery() {
  const fields = [
    ['google-site-verification', process.env.GOOGLE_SITE_VERIFICATION],
    ['msvalidate.01', process.env.BING_SITE_VERIFICATION]
  ]
  const tags = fields
    .filter(([, id]) => id && /^[A-Za-z0-9_-]+$/.test(id))
    .map(([name, id]) => `<meta name="${name}" content="${id}">`)
    .join('')
  const token = process.env.CF_WEB_ANALYTICS_TOKEN
  return (
    tags +
    (token && /^[a-f0-9]{32}$/i.test(token)
      ? `<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token":"${token}"}'></script>`
      : '')
  )
}
function page(html, [slug, title, , description, guide]) {
  const url = host + '/' + slug
  const name = title + ' | ' + brand
  const data = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name,
    url,
    description,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any',
    isAccessibleForFree: true
  }
  return html
    .replace(
      '<!--meta-->',
      `${discovery()}<title>${name}</title><meta name="description" content="${description}"><link rel="canonical" href="${url}">
 <meta property="og:title" content="${name}"><meta property="og:description" content="${description}"><meta property="og:type" content="website"><meta property="og:url" content="${url}"><meta property="og:image" content="${host}/og-image.png"><meta name="twitter:card" content="summary_large_image">
 <script type="application/ld+json">${JSON.stringify(data)}</script>`
    )
    .replace(
      '<!--shell-->',
      `<a class="skip" href="#tool">Skip to tool</a>
 <header><div class="wrap bar"><a class="brand" href="/"><img src="/favicon.svg" width="34" height="34" alt="">${brand}</a>
 <button id="open">Find a tool <kbd>⌘ K</kbd></button>
 <select id="theme" aria-label="Color theme"><option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option></select></div></header>
 <main class="wrap"><nav class="rail" aria-label="Popular tools">${shortcuts.map((i) => `<a href="/${pages[i][0]}">${pages[i][1]}</a>`).join('')}<a href="#tools">All tools ↓</a></nav>
 <article id="tool"><h1>${title}</h1><p>${description}</p><div id="app"></div><noscript>Enable JavaScript to use this tool.</noscript>
 <aside>${guide}</aside></article>
 <section id="tools"><h2>All ${brand} tools</h2><nav class="directory">${links}</nav></section></main>
 <footer class="wrap bar"><a href="https://chrisschuld.com/">© Chris Schuld</a><a href="https://${other.toLowerCase()}.net/">More free tools · ${other} ↗</a></footer>
 <dialog id="palette"><form method="dialog" class="bar"><input autofocus id="query" type="search" placeholder="Find a tool…" aria-label="Search tools"><button>Close</button></form><nav>${links}</nav></dialog><div role="status" id="toast"></div>`
    )
}
export default function staticPages() {
  let building = false
  return {
    name: 'tool-pages',
    configResolved(c) {
      building = c.command === 'build'
    },
    transformIndexHtml(html, ctx) {
      return building
        ? html
        : page(html, pages.find((p) => '/' + p[0] === (ctx.originalUrl || ctx.path).split('?')[0]) || pages[0])
    },
    closeBundle() {
      if (!building) return
      const write = (file, data) => writeFileSync('dist/' + file, data)
      const html = readFileSync('dist/index.html', 'utf8')
      for (const row of pages) write((row[0] || 'index') + '.html', page(html, row))
      write('404.html', '<title>Page unavailable</title><h1>Page unavailable</h1><a href="/">Browse all tools</a>')
      write('robots.txt', 'User-agent: *\nAllow: /\nSitemap: ' + host + '/sitemap.xml\n')
      write(
        'sitemap.xml',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
          pages.map(([p]) => '<url><loc>' + host + '/' + p + '</loc></url>').join('') +
          '</urlset>'
      )
    }
  }
}
