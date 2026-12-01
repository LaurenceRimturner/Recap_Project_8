import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import CardDeck from '../components/CardDeck'

vi.mock('../api', () => ({ editCard: vi.fn(), deleteCard: vi.fn() }))

const cards = [
  { id: 'c1', question: 'Q1', answer: 'A1', topic: '', known: false },
  { id: 'c2', question: 'Q2', answer: 'A2', topic: '', known: false },
  { id: 'c3', question: 'Q3', answer: 'A3', topic: '', known: false },
]

describe('CardDeck', () => {
  it('shows only the first card and its position', () => {
    render(<CardDeck cards={cards} onChanged={vi.fn()} />)

    expect(screen.getByText('Q1')).toBeInTheDocument()
    expect(screen.queryByText('Q2')).not.toBeInTheDocument()
    expect(screen.queryByText('Q3')).not.toBeInTheDocument()
    expect(screen.getByText('1 / 3')).toBeInTheDocument()
  })

  it('goes to the next and back to the previous card', async () => {
    render(<CardDeck cards={cards} onChanged={vi.fn()} />)

    await userEvent.click(screen.getByRole('button', { name: /next/i }))
    expect(screen.getByText('Q2')).toBeInTheDocument()
    expect(screen.queryByText('Q1')).not.toBeInTheDocument()
    expect(screen.getByText('2 / 3')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: /prev/i }))
    expect(screen.getByText('Q1')).toBeInTheDocument()
    expect(screen.getByText('1 / 3')).toBeInTheDocument()
  })

  it('disables Prev on the first card and Next on the last card', async () => {
    render(<CardDeck cards={cards} onChanged={vi.fn()} />)
    expect(screen.getByRole('button', { name: /prev/i })).toBeDisabled()
    expect(screen.getByRole('button', { name: /next/i })).toBeEnabled()

    await userEvent.click(screen.getByRole('button', { name: /next/i }))
    await userEvent.click(screen.getByRole('button', { name: /next/i }))

    expect(screen.getByText('Q3')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /next/i })).toBeDisabled()
    expect(screen.getByRole('button', { name: /prev/i })).toBeEnabled()
  })

  it('shows the next card on its front side', async () => {
    render(<CardDeck cards={cards} onChanged={vi.fn()} />)
    await userEvent.click(screen.getByText('Q1'))
    expect(screen.getByRole('article')).toHaveClass('flashcard--flipped')

    await userEvent.click(screen.getByRole('button', { name: /next/i }))

    expect(screen.getByRole('article')).not.toHaveClass('flashcard--flipped')
  })

  it('shows nothing when there are no cards', () => {
    render(<CardDeck cards={[]} onChanged={vi.fn()} />)
    expect(screen.queryByRole('article')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /next/i })).not.toBeInTheDocument()
  })

  it('stays on a card of the list when the current card is gone', async () => {
    const { rerender } = render(<CardDeck cards={cards} onChanged={vi.fn()} />)
    await userEvent.click(screen.getByRole('button', { name: /next/i }))
    await userEvent.click(screen.getByRole('button', { name: /next/i }))
    expect(screen.getByText('Q3')).toBeInTheDocument()

    rerender(<CardDeck cards={cards.slice(0, 2)} onChanged={vi.fn()} />)

    expect(screen.getByText('Q2')).toBeInTheDocument()
    expect(screen.getByText('2 / 2')).toBeInTheDocument()
  })
})
