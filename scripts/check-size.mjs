// Storleksgräns för spelarappen. Körs efter bygget i GitHub Actions och
// stoppar deployen om appen blivit för stor. Gränserna gäller gzip-storlek,
// alltså ungefär det som skickas till telefonen.
//
//   Startfilen (JS som behövs innan kodskärmen visas)  högst 100 kB
//   CSS                                                högst  20 kB
//   All JS tillsammans, kartbiblioteket inräknat       högst 650 kB
//
// Användning: node scripts/check-size.mjs [dist]

import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'

const DIST = process.argv[2] || 'dist'
const LIMITS = { entry: 100, css: 20, totalJs: 650 }

const kb = (file) => gzipSync(readFileSync(join(DIST, file))).length / 1024
const html = readFileSync(join(DIST, 'index.html'), 'utf8')
const entry = [...html.matchAll(/<script[^>]+src="\/?([^"]+\.js)"/g)].map(m => m[1])
const css = [...html.matchAll(/<link[^>]+href="\/?([^"]+\.css)"/g)].map(m => m[1])
const allJs = readdirSync(join(DIST, 'assets')).filter(f => f.endsWith('.js')).map(f => `assets/${f}`)

const sum = (files) => files.reduce((s, f) => s + kb(f), 0)
const rows = [
  ['Startfil (JS)', sum(entry), LIMITS.entry],
  ['CSS', sum(css), LIMITS.css],
  ['All JS', sum(allJs), LIMITS.totalJs],
]

let failed = false
for (const [name, size, limit] of rows) {
  const ok = size <= limit
  if (!ok) failed = true
  console.log(`${ok ? 'OK ' : 'FÖR STOR'}  ${name.padEnd(14)} ${size.toFixed(1).padStart(6)} kB  (gräns ${limit} kB)`)
}
if (!entry.length) { console.log('Hittade ingen startfil i index.html.'); failed = true }
if (failed) {
  console.log('\nAppen har blivit för stor. Se över vad som lagts till, eller höj gränsen i scripts/check-size.mjs med ett medvetet beslut.')
  process.exit(1)
}
