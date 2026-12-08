import { beforeEach, describe, expect, it } from 'vitest'
import { act, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { ShortlistProvider, SHORTLIST_KEY, useShortlist } from './ShortlistContext'
import { ToastProvider } from './ToastContext'

function Probe() {
  const s = useShortlist()
  return (
    <div>
      <span data-testid="count">{s.count}</span>
      <span data-testid="compare">{s.compare.join(',')}</span>
      <button onClick={() => s.add('product', 'calacatta-gold', { finish: 'honed', thicknessMm: 30 })}>add</button>
      <button onClick={() => s.add('slab', 'ts-cg-2417-a')}>add-slab</button>
      <button onClick={() => s.add('product', 'not-a-real-stone')}>add-invalid</button>
      <button onClick={() => s.remove('product', 'calacatta-gold')}>remove</button>
      {['calacatta-gold', 'carrara-white', 'nero-marquina', 'black-galaxy'].map((x) => (
        <button key={x} onClick={() => s.toggleCompare(x)}>
          cmp-{x}
        </button>
      ))}
      <button onClick={() => s.clear()}>clear</button>
    </div>
  )
}

const setup = () =>
  render(
    <MemoryRouter>
      <ToastProvider>
        <ShortlistProvider>
          <Probe />
        </ShortlistProvider>
      </ToastProvider>
    </MemoryRouter>,
  )

describe('ShortlistContext', () => {
  beforeEach(() => localStorage.clear())

  it('adds products and slabs, ignores unknown slugs and persists to localStorage', () => {
    setup()
    act(() => screen.getByText('add').click())
    act(() => screen.getByText('add-slab').click())
    act(() => screen.getByText('add-invalid').click())
    expect(screen.getByTestId('count').textContent).toBe('2')
    const stored = JSON.parse(localStorage.getItem(SHORTLIST_KEY) ?? '[]')
    expect(stored).toHaveLength(2)
    expect(stored[0]).toMatchObject({ kind: 'product', slug: 'calacatta-gold', finish: 'honed', thicknessMm: 30 })
  })

  it('does not duplicate items and restores state on remount', () => {
    const first = setup()
    act(() => screen.getByText('add').click())
    act(() => screen.getByText('add').click())
    expect(screen.getByTestId('count').textContent).toBe('1')
    first.unmount()
    setup()
    expect(screen.getByTestId('count').textContent).toBe('1')
    act(() => screen.getByText('remove').click())
    expect(screen.getByTestId('count').textContent).toBe('0')
  })

  it('limits comparison to three products', () => {
    setup()
    for (const x of ['calacatta-gold', 'carrara-white', 'nero-marquina', 'black-galaxy']) act(() => screen.getByText(`cmp-${x}`).click())
    expect(screen.getByTestId('compare').textContent).toBe('calacatta-gold,carrara-white,nero-marquina')
    act(() => screen.getByText('cmp-carrara-white').click())
    expect(screen.getByTestId('compare').textContent).toBe('calacatta-gold,nero-marquina')
  })

  it('clears everything', () => {
    setup()
    act(() => screen.getByText('add').click())
    act(() => screen.getByText('clear').click())
    expect(screen.getByTestId('count').textContent).toBe('0')
  })
})
