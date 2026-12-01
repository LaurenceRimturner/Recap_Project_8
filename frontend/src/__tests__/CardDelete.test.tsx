import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import CardDelete from '../components/CardDelete'
import { deleteCard } from '../api'

vi.mock('../api', () => ({ deleteCard: vi.fn() }))

const deleteCardMock = vi.mocked(deleteCard)
const card = { id: 'c1', question: 'Q?', answer: 'A.', topic: 'web', known: false }

function renderCardDelete() {
  const onChanged = vi.fn()
  render(<CardDelete card={card} onChanged={onChanged} />)
  return { onChanged }
}

beforeEach(() => {
  deleteCardMock.mockReset()
  deleteCardMock.mockResolvedValue(undefined)
})

describe('CardDelete', () => {
  it('deletes the card by id and tells the list', async () => {
    const { onChanged } = renderCardDelete()

    await userEvent.click(screen.getByRole('button', { name: /delete/i }))

    expect(deleteCardMock).toHaveBeenCalledWith('c1')
    expect(onChanged).toHaveBeenCalled()
  })

  it('shows the message of the backend and does not tell the list when deleting fails', async () => {
    deleteCardMock.mockRejectedValue(new Error('Flashcard not found'))
    const { onChanged } = renderCardDelete()

    await userEvent.click(screen.getByRole('button', { name: /delete/i }))

    expect(await screen.findByText('Flashcard not found')).toBeInTheDocument()
    expect(onChanged).not.toHaveBeenCalled()
  })

  it('is written like the other buttons and marked as dangerous', () => {
    renderCardDelete()

    const button = screen.getByRole('button', { name: /delete/i })
    expect(button).toHaveTextContent(/^Delete$/)
    expect(button).toHaveClass('button-danger')
  })
})
