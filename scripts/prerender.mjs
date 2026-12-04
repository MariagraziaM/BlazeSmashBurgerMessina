// Inietta l'HTML pre-renderizzato in dist/index.html dopo la build.
import { readFile, rm, writeFile } from 'node:fs/promises'
import { fileURLToPath, pathToFileURL } from 'node:url'
import path from 'node:path'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const { render } = await import(pathToFileURL(path.join(root, 'dist-ssr/entry-server.js')).href)
const file = path.join(root, 'dist/index.html')
const html = await readFile(file, 'utf8')
const out = html.replace('<div id="root"></div>', `<div id="root">${render()}</div>`)
if (out === html) throw new Error('Segnaposto #root non trovato')
await writeFile(file, out)
await rm(path.join(root, 'dist-ssr'), { recursive: true, force: true })
console.log('Pre-render completato:', (out.length / 1024).toFixed(1), 'KB')
