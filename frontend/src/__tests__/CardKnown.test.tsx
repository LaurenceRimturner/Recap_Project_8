import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import CardKnown from '../components/CardKnown'
import { editCard } from '../api'

vi.mock('../api', () => ({ editCard: vi.fn() }))

const editCardMock = vi.mocked(editCard)
const card = { id: 'c1', question: 'Q?', answer: 'A.', topic: 'web', known: false }

function renderCardKnown(known = false) {
  const onChanged = vi.fn()
  render(<CardKnown card={{ ...card, known }} onChanged={onChanged} />)
  return { onChanged }
}

beforeEach(() => {
  editCardMock.mockReset()
  editCardMock.mockResolvedValue(card)
})

describe('CardKnown', () => {
  it('shows the known checkbox as the card is', () => {
    renderCardKnown(true)
    expect(screen.getByRole('checkbox', { name: /known/i })).toBeChecked()
  })

  it('marks the card as known with the current text and tells the list', async () => {
    const { onChanged } = renderCardKnown(false)

    await userEvent.click(screen.getByRole('checkbox', { name: /known/i }))

    expect(editCardMock).toHaveBeenCalledWith('c1', 'Q?', 'A.', 'web', true)
    expect(onChanged).toHaveBeenCalled()
  })

  it('marks a known card as not known again', async () => {
    renderCardKnown(true)

    await userEvent.click(screen.getByRole('checkbox', { name: /known/i }))

    expect(editCardMock).toHaveBeenCalledWith('c1', 'Q?', 'A.', 'web', false)
  })

  it('shows the message of the backend when marking as known fails', async () => {
    editCardMock.mockRejectedValue(new Error('Flashcard not found'))
    const { onChanged } = renderCardKnown()

    await userEvent.click(screen.getByRole('checkbox', { name: /known/i }))

    expect(await screen.findByText('Flashcard not found')).toBeInTheDocument()
    expect(onChanged).not.toHaveBeenCalled()
  })
})
