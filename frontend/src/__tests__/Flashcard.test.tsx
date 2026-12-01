import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import Flashcard from '../components/Flashcard'

vi.mock('../api', () => ({ editCard: vi.fn(), deleteCard: vi.fn() }))

const card = { id: 'c1', question: 'Q?', answer: 'A.', topic: 'web', known: false }

function renderFlashcard(known = false) {
  render(<Flashcard card={{ ...card, known }} onChanged={vi.fn()} />)
  return screen.getByRole('article')
}

afterEach(() => {
  vi.useRealTimers()
})

describe('Flashcard', () => {
  it('shows question and topic on the front and answer and known on the back', () => {
    renderFlashcard()
    const front = within(screen.getByTestId('front'))
    const back = within(screen.getByTestId('back'))

    expect(front.getByText('Q?')).toBeInTheDocument()
    expect(front.getByText('web')).toBeInTheDocument()
    expect(back.getByText('A.')).toBeInTheDocument()
    expect(back.getByRole('checkbox', { name: /known/i })).toBeInTheDocument()
  })

  it('flips on a click on the card and flips back on the next click', async () => {
    const article = renderFlashcard()
    expect(article).not.toHaveClass('flashcard--flipped')

    await userEvent.click(screen.getByText('Q?'))
    expect(article).toHaveClass('flashcard--flipped')

    await userEvent.click(screen.getByText('A.'))
    expect(article).not.toHaveClass('flashcard--flipped')
  })

  it('does not flip when the menu, Edit, Delete or the known checkbox is used', async () => {
    const article = renderFlashcard()

    await userEvent.click(screen.getByRole('button', { name: /card actions/i }))
    await userEvent.click(screen.getByRole('button', { name: /^edit$/i }))
    await userEvent.click(screen.getByRole('button', { name: /cancel/i }))
    await userEvent.click(screen.getByRole('button', { name: /delete/i }))
    await userEvent.click(screen.getByRole('checkbox', { name: /known/i }))

    expect(article).not.toHaveClass('flashcard--flipped')
  })

  it('opens and closes the three-dots menu', async () => {
    renderFlashcard()
    const button = screen.getByRole('button', { name: /card actions/i })
    expect(button).toHaveAttribute('aria-expanded', 'false')

    await userEvent.click(button)
    expect(button).toHaveAttribute('aria-expanded', 'true')

    await userEvent.click(button)
    expect(button).toHaveAttribute('aria-expanded', 'false')
  })

  it('has Edit and Delete once, not once per side', () => {
    renderFlashcard()
    expect(screen.getAllByRole('button', { name: /^edit$/i })).toHaveLength(1)
    expect(screen.getAllByRole('button', { name: /delete/i })).toHaveLength(1)
  })

  it('shows the Known badge and the border for a known card', () => {
    const article = renderFlashcard(true)
    expect(screen.getByText('✓ Known')).toBeInTheDocument()
    expect(article).toHaveClass('flashcard--known')
  })

  it('shows neither badge nor border for a card that is not known', () => {
    const article = renderFlashcard(false)
    expect(screen.queryByText('✓ Known')).not.toBeInTheDocument()
    expect(article).not.toHaveClass('flashcard--known')
  })

  it('makes long texts smaller so that question and answer stay readable', () => {
    const long = { ...card, question: 'q'.repeat(120), answer: 'a'.repeat(300) }
    render(<Flashcard card={long} onChanged={vi.fn()} />)

    expect(within(screen.getByTestId('front')).getByText('q'.repeat(120))).toHaveClass('flashcard-text--long')
    expect(within(screen.getByTestId('back')).getByText('a'.repeat(300))).toHaveClass('flashcard-text--longer')
  })

  it('keeps short texts large', () => {
    renderFlashcard()
    expect(screen.getByText('Q?')).not.toHaveClass('flashcard-text--long')
    expect(screen.getByText('A.')).not.toHaveClass('flashcard-text--longer')
  })

  it('marks the card as turning during the flip, so the menu and the label can step aside, and not afterwards', () => {
    vi.useFakeTimers()
    const article = renderFlashcard()

    fireEvent.click(article)
    expect(article).toHaveClass('flashcard--turning')

    act(() => {
      vi.advanceTimersByTime(700)
    })
    expect(article).not.toHaveClass('flashcard--turning')
    expect(article).toHaveClass('flashcard--flipped')
  })

  it('does not mark the card as turning when the menu is used', () => {
    const article = renderFlashcard()
    fireEvent.click(screen.getByRole('button', { name: /card actions/i }))
    expect(article).not.toHaveClass('flashcard--turning')
  })
})
