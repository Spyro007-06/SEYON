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

export default defineConfig({
  plugins: [react(), firstScreen()],
  // Two pages: the site, and the admin at /admin/ (its own bundle, so visitors never download it)
  build: { rolldownOptions: { input: ['index.html', 'admin/index.html'] } },
})
