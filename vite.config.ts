import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { createServer, defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

/** Writes the menu and landing screen into index.html, so they show before any script arrives. src/main.tsx then takes them over. */
const firstScreen = (): Plugin => ({
  name: 'first-screen',
  async transformIndexHtml(html, { path, server }) {
    if (path !== '/index.html') return
    const empty = '<div id="root"></div>'
    if (!html.includes(empty)) throw new Error(`first-screen: index.html has no ${empty}`)
    const vite =
      server ??
      (await createServer({
        configFile: false,
        appType: 'custom',
        server: { middlewareMode: true, hmr: false, watch: null },
        optimizeDeps: { noDiscovery: true },
      }))
    try {
      const { App } = await vite.ssrLoadModule('/src/App.tsx')
      return html.replace(empty, () => `<div id="root">${renderToString(createElement(App))}</div>`)
    } finally {
      if (!server) await vite.close()
    }
  },
})

/** robots.txt and sitemap.xml, with the site's own address from .env. The admin keeps itself out of search with its noindex tag. */
const searchFiles = (): Plugin => {
  let site: string | undefined
  return {
    name: 'search-files',
    configResolved: ({ env }) => {
      site = env.VITE_SITE_URL
    },
    generateBundle() {
      if (!site) return this.warn('VITE_SITE_URL is not set: robots.txt and sitemap.xml are left out')
      const add = (fileName: string, source: string) => this.emitFile({ type: 'asset', fileName, source })
      add('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`)
      add(
        'sitemap.xml',
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${site}/</loc></url>\n</urlset>\n`,
      )
    },
  }
}

export default defineConfig({
  plugins: [react(), firstScreen(), searchFiles()],
  // Two pages: the site, and the admin at /admin/ (its own bundle, so visitors never download it)
  build: { rolldownOptions: { input: ['index.html', 'admin/index.html'] } },
})
