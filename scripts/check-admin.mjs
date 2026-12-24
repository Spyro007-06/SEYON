// Self-check for the admin's form cleaning: node scripts/check-admin.mjs (Node 22.18+ runs the .ts directly)
import assert from 'node:assert/strict'
import { newPieceId, readShopForm, safeUrl, toLines } from '../src/admin/fields.ts'

const form = (values) => (field) => values[field] ?? ''
const throwsWith = (values, text) => assert.throws(() => readShopForm(form(values), ''), (e) => e.message.includes(text))

assert.match(newPieceId('Mint Silk Blouse – Gold!'), /^mint-silk-blouse-gold-[a-z0-9]{1,3}$/)
assert.match(newPieceId('ப்ளவுஸ்'), /^piece-[a-z0-9]{1,3}$/) // names in Tamil script still get a usable id
assert.ok(!newPieceId('a'.repeat(39) + ' b').includes('--'))
assert.deepEqual(toLines(' 12 Main Road \n\n Chennai '), ['12 Main Road', 'Chennai'])

const ok = readShopForm(
  form({
    whatsapp: '+91 98765-43210',
    instagram: 'https://www.instagram.com/seyon.threadline.designs?igsh=abc',
    address: 'Shop 4\nAnna Nagar',
    mapsUrl: ' https://maps.app.goo.gl/xyz ',
    story: 'First paragraph.\n\n Second paragraph. ',
    stitchingTime: ' 7 to 10 days ',
  }),
  '/x.webp',
)
assert.equal(ok.whatsapp, '919876543210')
assert.equal(ok.instagram, 'seyon.threadline.designs')
assert.deepEqual(ok.address, ['Shop 4', 'Anna Nagar'])
assert.equal(ok.mapsUrl, 'https://maps.app.goo.gl/xyz')
assert.equal(ok.storePhoto, '/x.webp')
assert.deepEqual(ok.story, ['First paragraph.', 'Second paragraph.'])
assert.equal(ok.stitchingTime, '7 to 10 days')
assert.equal(readShopForm(form({ instagram: '@seyon' }), '').instagram, 'seyon')
assert.equal(readShopForm(form({}), '').whatsapp, '') // everything may be left empty

throwsWith({ whatsapp: '98765 43210' }, 'country code')
throwsWith({ whatsapp: '123' }, 'full WhatsApp number')
throwsWith({ mapsUrl: 'maps.google.com/x' }, 'https://')

assert.equal(safeUrl('https://maps.app.goo.gl/xyz'), 'https://maps.app.goo.gl/xyz')
assert.equal(safeUrl('/images/products/a.webp'), '/images/products/a.webp')
for (const bad of ['javascript:alert(1)', ' javascript:alert(1)', 'http://example.com', 'data:text/html,x', '//example.com/a.webp'])
  assert.equal(safeUrl(bad), '', bad)

console.log('admin checks passed')
