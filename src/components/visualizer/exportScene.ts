import { toDataUrl } from './textureRenderer'

const XLINK = 'http://www.w3.org/1999/xlink'

function loadSvgImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('The preview could not be drawn'))
    img.src = url
  })
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(' ')
  const lines: string[] = []
  let line = ''
  for (const w of words) {
    const next = line ? `${line} ${w}` : w
    if (ctx.measureText(next).width > maxWidth && line) {
      lines.push(line)
      line = w
    } else line = next
  }
  if (line) lines.push(line)
  return lines
}

/**
 * Turn a scene SVG into a PNG: every image is inlined as a data URL (so the SVG is self-contained and the
 * canvas is not tainted), the SVG is drawn at its native size and a captioned paper strip is added below.
 */
export async function exportScenePng(svg: SVGSVGElement, caption: { title: string; lines: string[]; note: string }): Promise<Blob> {
  const vb = svg.viewBox.baseVal
  const width = Math.round(vb.width)
  const height = Math.round(vb.height)
  const clone = svg.cloneNode(true) as SVGSVGElement
  clone.setAttribute('width', String(width))
  clone.setAttribute('height', String(height))
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
  clone.setAttribute('xmlns:xlink', XLINK)
  const images = Array.from(clone.querySelectorAll('image'))
  await Promise.all(
    images.map(async (img) => {
      const href = img.getAttribute('href') ?? img.getAttributeNS(XLINK, 'href')
      if (!href) return
      img.setAttribute('href', await toDataUrl(href))
    }),
  )
  const markup = new XMLSerializer().serializeToString(clone)
  const url = URL.createObjectURL(new Blob([markup], { type: 'image/svg+xml;charset=utf-8' }))
  try {
    const picture = await loadSvgImage(url)
    const pad = Math.round(width * 0.03)
    const titleSize = Math.round(width * 0.02)
    const textSize = Math.round(width * 0.0115)
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Canvas unavailable')
    ctx.font = `${textSize}px "Manrope Variable", Manrope, system-ui, sans-serif`
    const noteLines = wrapText(ctx, caption.note, width - pad * 2)
    const bodyLines = caption.lines.length + noteLines.length
    const band = pad * 2 + titleSize * 1.5 + bodyLines * textSize * 1.6
    canvas.width = width
    canvas.height = Math.round(height + band)
    ctx.fillStyle = '#f6f2ea'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(picture, 0, 0, width, height)
    // pencil rule between picture and caption
    ctx.strokeStyle = 'rgba(42,41,37,0.55)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(pad, height + pad * 0.55)
    ctx.lineTo(width - pad, height + pad * 0.55)
    ctx.stroke()
    let y = height + pad + titleSize
    ctx.fillStyle = '#2a2925'
    ctx.font = `${titleSize}px "Cormorant Garamond Variable", "Cormorant Garamond", Georgia, serif`
    ctx.fillText(caption.title, pad, y)
    y += titleSize * 0.5
    ctx.font = `${textSize}px "Manrope Variable", Manrope, system-ui, sans-serif`
    for (const line of caption.lines) {
      y += textSize * 1.6
      ctx.fillText(line, pad, y)
    }
    ctx.fillStyle = '#6b665c'
    for (const line of noteLines) {
      y += textSize * 1.6
      ctx.fillText(line, pad, y)
    }
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b && b.size > 0 ? resolve(b) : reject(new Error('The PNG could not be created'))), 'image/png'),
    )
  } finally {
    URL.revokeObjectURL(url)
  }
}
