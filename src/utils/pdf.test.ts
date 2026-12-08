import { describe, expect, it } from 'vitest'
import { PdfDocument, toWinAnsi } from './pdf'

const decode = (b: Uint8Array) => Array.from(b, (c) => String.fromCharCode(c)).join('')

describe('PdfDocument', () => {
  it('produces a structurally valid PDF with a correct xref table', () => {
    const doc = new PdfDocument().addPage()
    doc.text(48, 60, 'Calacatta Gold (demo) – specification', { font: 'serif', size: 24 })
    doc.paragraph(48, 100, 'A long paragraph '.repeat(20), 400)
    doc.line(48, 120, 500, 120)
    doc.rect(48, 140, 100, 40, { fill: [200, 180, 150] })
    doc.addPage().text(48, 60, 'Page two')
    const out = decode(doc.build({ title: 'Test' }))

    expect(out.startsWith('%PDF-1.4')).toBe(true)
    expect(out.trimEnd().endsWith('%%EOF')).toBe(true)
    expect(out).toContain('/Count 2')
    expect(out).toContain('(Calacatta Gold \\(demo\\) \x96 specification) Tj')

    // Every xref offset must point at "<n> 0 obj".
    const startxref = Number(out.slice(out.lastIndexOf('startxref') + 9).trim().split(/\s/)[0])
    expect(out.slice(startxref, startxref + 4)).toBe('xref')
    const lines = out.slice(startxref).split('\n')
    const count = Number(lines[1].split(' ')[1])
    for (let i = 1; i < count; i++) {
      const offset = Number(lines[2 + i].slice(0, 10))
      expect(out.slice(offset, offset + `${i} 0 obj`.length)).toBe(`${i} 0 obj`)
    }
  })

  it('maps typographic characters to WinAnsi and replaces unsupported ones', () => {
    expect(toWinAnsi('a–b')).toBe('a\x96b')
    expect(toWinAnsi('m²')).toBe('m²')
    expect(toWinAnsi('石')).toBe('?')
  })
})
