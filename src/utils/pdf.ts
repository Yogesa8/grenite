// Minimal, dependency-free PDF writer: standard Type1 fonts (WinAnsi), lines, rectangles and JPEG images.
// Enough to generate clean, printable specification sheets fully in the browser.

type Rgb = [number, number, number]
type FontKey = 'regular' | 'bold' | 'italic' | 'serif' | 'serifItalic'

const FONT_NAMES: Record<FontKey, string> = {
  regular: 'Helvetica',
  bold: 'Helvetica-Bold',
  italic: 'Helvetica-Oblique',
  serif: 'Times-Roman',
  serifItalic: 'Times-Italic',
}
const FONT_IDS: Record<FontKey, string> = { regular: 'F1', bold: 'F2', italic: 'F3', serif: 'F4', serifItalic: 'F5' }

// Unicode → WinAnsi for the handful of typographic characters we use.
const WIN_ANSI: Record<string, number> = {
  '–': 0x96, '—': 0x97, '‘': 0x91, '’': 0x92, '“': 0x93, '”': 0x94, '•': 0x95, '…': 0x85, '€': 0x80, '™': 0x99,
}

export function toWinAnsi(s: string): string {
  let out = ''
  for (const ch of s) {
    const code = ch.codePointAt(0) ?? 63
    if (WIN_ANSI[ch]) out += String.fromCharCode(WIN_ANSI[ch])
    else if (code < 256) out += ch
    else out += '?'
  }
  return out
}

const esc = (s: string) => toWinAnsi(s).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)')
const n = (v: number) => (Math.round(v * 100) / 100).toString()
const rgb = (c: Rgb) => c.map((v) => n(v / 255)).join(' ')

export interface PdfImage {
  /** Raw JPEG bytes */
  data: Uint8Array
  width: number
  height: number
}

export class PdfDocument {
  readonly width = 595.28
  readonly height = 841.89
  private pages: string[][] = []
  private images: PdfImage[] = []

  addPage() {
    this.pages.push([])
    return this
  }
  private get ops() {
    if (!this.pages.length) this.addPage()
    return this.pages[this.pages.length - 1]
  }

  /** Coordinates use a top-left origin for convenience. */
  text(x: number, y: number, str: string, opts: { font?: FontKey; size?: number; color?: Rgb } = {}) {
    const { font = 'regular', size = 10, color = [40, 40, 36] } = opts
    this.ops.push(`BT /${FONT_IDS[font]} ${n(size)} Tf ${rgb(color)} rg ${n(x)} ${n(this.height - y)} Td (${esc(str)}) Tj ET`)
    return this
  }

  /** Approximate width-based wrapping; returns the y after the last line. */
  paragraph(x: number, y: number, str: string, maxWidth: number, opts: { font?: FontKey; size?: number; color?: Rgb; leading?: number } = {}) {
    const size = opts.size ?? 10
    const leading = opts.leading ?? size * 1.45
    const factor = opts.font?.startsWith('serif') ? 0.46 : 0.52
    const maxChars = Math.max(10, Math.floor(maxWidth / (size * factor)))
    const words = str.split(/\s+/)
    let line = ''
    let cy = y
    for (const w of words) {
      if ((line + ' ' + w).trim().length > maxChars) {
        this.text(x, cy, line.trim(), opts)
        cy += leading
        line = w
      } else line += ' ' + w
    }
    if (line.trim()) {
      this.text(x, cy, line.trim(), opts)
      cy += leading
    }
    return cy
  }

  line(x1: number, y1: number, x2: number, y2: number, opts: { width?: number; color?: Rgb; dash?: number[] } = {}) {
    const { width = 0.5, color = [104, 104, 98], dash } = opts
    this.ops.push(`q ${rgb(color)} RG ${n(width)} w ${dash ? `[${dash.join(' ')}] 0 d ` : ''}${n(x1)} ${n(this.height - y1)} m ${n(x2)} ${n(this.height - y2)} l S Q`)
    return this
  }

  rect(x: number, y: number, w: number, h: number, opts: { fill?: Rgb; stroke?: Rgb; width?: number } = {}) {
    const parts = ['q']
    if (opts.fill) parts.push(`${rgb(opts.fill)} rg`)
    if (opts.stroke) parts.push(`${rgb(opts.stroke)} RG ${n(opts.width ?? 0.5)} w`)
    parts.push(`${n(x)} ${n(this.height - y - h)} ${n(w)} ${n(h)} re ${opts.fill && opts.stroke ? 'B' : opts.fill ? 'f' : 'S'} Q`)
    this.ops.push(parts.join(' '))
    return this
  }

  image(img: PdfImage, x: number, y: number, w: number, h: number) {
    this.images.push(img)
    const id = `Im${this.images.length}`
    this.ops.push(`q ${n(w)} 0 0 ${n(h)} ${n(x)} ${n(this.height - y - h)} cm /${id} Do Q`)
    return this
  }

  build(meta: { title?: string; author?: string } = {}): Uint8Array {
    const objects: string[] = []
    const add = (body: string) => {
      objects.push(body)
      return objects.length
    }
    const fontKeys = Object.keys(FONT_NAMES) as FontKey[]
    const fontObjs = fontKeys.map((k) => add(`<< /Type /Font /Subtype /Type1 /BaseFont /${FONT_NAMES[k]} /Encoding /WinAnsiEncoding >>`))
    const imageObjs = this.images.map((img) => {
      let bin = ''
      for (let i = 0; i < img.data.length; i += 0x8000) bin += String.fromCharCode(...img.data.subarray(i, i + 0x8000))
      return add(`<< /Type /XObject /Subtype /Image /Width ${img.width} /Height ${img.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${img.data.length} >>\nstream\n${bin}\nendstream`)
    })
    const fontRes = fontKeys.map((k, i) => `/${FONT_IDS[k]} ${fontObjs[i]} 0 R`).join(' ')
    const imgRes = imageObjs.map((o, i) => `/Im${i + 1} ${o} 0 R`).join(' ')
    const pagesId = objects.length + 1 + this.pages.length * 2
    const pageIds: number[] = []
    for (const ops of this.pages) {
      const content = ops.join('\n')
      const contentId = add(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`)
      pageIds.push(
        add(`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${this.width} ${this.height}] /Resources << /Font << ${fontRes} >> /XObject << ${imgRes} >> >> /Contents ${contentId} 0 R >>`),
      )
    }
    add(`<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`)
    const catalogId = add(`<< /Type /Catalog /Pages ${pagesId} 0 R >>`)
    const infoId = add(`<< /Title (${esc(meta.title ?? 'Document')}) /Author (${esc(meta.author ?? '')}) /Producer (TerraStone spec generator) >>`)

    let out = '%PDF-1.4\n%\xE2\xE3\xCF\xD3\n'
    const offsets: number[] = []
    objects.forEach((body, i) => {
      offsets.push(out.length)
      out += `${i + 1} 0 obj\n${body}\nendobj\n`
    })
    const xref = out.length
    out += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`
    for (const off of offsets) out += `${String(off).padStart(10, '0')} 00000 n \n`
    out += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R /Info ${infoId} 0 R >>\nstartxref\n${xref}\n%%EOF`
    const bytes = new Uint8Array(out.length)
    for (let i = 0; i < out.length; i++) bytes[i] = out.charCodeAt(i) & 0xff
    return bytes
  }
}

/** Loads any same-origin image and re-encodes it as JPEG bytes for embedding. */
export async function loadJpeg(src: string, maxWidth = 900): Promise<PdfImage | null> {
  try {
    const img = new Image()
    img.decoding = 'async'
    img.src = src
    await img.decode()
    const scale = Math.min(1, maxWidth / img.naturalWidth)
    const w = Math.round(img.naturalWidth * scale)
    const h = Math.round(img.naturalHeight * scale)
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')
    if (!ctx) return null
    ctx.drawImage(img, 0, 0, w, h)
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', 0.86))
    if (!blob) return null
    return { data: new Uint8Array(await blob.arrayBuffer()), width: w, height: h }
  } catch {
    return null
  }
}
