// Self-check for the details search engines read: node scripts/check-search.mjs
import assert from 'node:assert/strict'
import { createServer } from 'vite'

const vite = await createServer({
  configFile: false,
  appType: 'custom',
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
})
try {
  const { site } = await vite.ssrLoadModule('/src/content/site.ts')
  const { searchDetails } = await vite.ssrLoadModule('/src/lib/search.ts')
  const business = () => JSON.parse(searchDetails())['@graph'][1]

  Object.assign(site.contact, { whatsapp: '919876543210', phone: '', address: [], mapsUrl: '' })
  assert.equal(business()['@type'], 'Organization') // no address yet, so not offered as a shop
  assert.equal(business().telephone, '+91 98765 43210')
  assert.ok(!('address' in business()) && !('hasMap' in business()))

  Object.assign(site.contact, { address: ['Shop 4', '</script><b>'], mapsUrl: 'https://maps.app.goo.gl/xyz' })
  assert.equal(business()['@type'], 'ClothingStore')
  assert.equal(business().address.streetAddress, 'Shop 4, </script><b>')
  assert.ok(!searchDetails().includes('<')) // saved text cannot close the script tag

  Object.assign(site.contact, { whatsapp: '', instagram: '' })
  assert.ok(!('telephone' in business()) && !('sameAs' in business()))
  console.log('search checks passed')
} finally {
  await vite.close()
}
