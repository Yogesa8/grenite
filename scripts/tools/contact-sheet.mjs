import sharp from 'sharp'
import fs from 'node:fs'
const [dir, pattern, out, cols='6', tw='300'] = process.argv.slice(2)
const files = fs.readdirSync(dir).filter(f => f.includes(pattern)).sort()
const W = +tw, H = pattern.includes('close') ? W : W/2
const C = +cols, R = Math.ceil(files.length / C)
const comps = await Promise.all(files.map(async (f, i) => ({ input: await sharp(dir + '/' + f).resize(W, H).toBuffer(), left: (i % C) * W, top: Math.floor(i / C) * (H + 16) })))
await sharp({ create: { width: C * W, height: R * (H + 16), channels: 3, background: '#fff' } }).composite(comps).jpeg({quality: 80}).toFile(out)
console.log(files.map((f,i)=>i+':'+f.replace(/-(slab|close).*/,'')).join(' '))
