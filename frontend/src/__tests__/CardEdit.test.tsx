import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import CardEdit from '../components/CardEdit'
import { editCard } from '../api'

vi.mock('../api', () => ({ editCard: vi.fn() }))

const editCardMock = vi.mocked(editCard)
const card = { id: 'c1', question: 'Q?', answer: 'A.', topic: 'web', known: false }

function renderCardEdit(known = false) {
  const onChanged = vi.fn()
  render(<CardEdit card={{ ...card, known }} onChanged={onChanged} />)
  return { onChanged }
}

beforeEach(() => {
  editCardMock.mockReset()
  editCardMock.mockResolvedValue(card)
})

describe('CardEdit', () => {
  it('shows the known checkbox as the card is', () => {
    renderCardEdit(true)
    expect(screen.getByRole('checkbox', { name: /known/i })).toBeChecked()
  })

  it('marks the card as known with the current text and tells the list', async () => {
    const { onChanged } = renderCardEdit(false)

    await userEvent.click(screen.getByRole('checkbox', { name: /known/i }))

    expect(editCardMock).toHaveBeenCalledWith('c1', 'Q?', 'A.', 'web', true)
    expect(onChanged).toHaveBeenCalled()
  })

  it('marks a known card as not known again', async () => {
    renderCardEdit(true)

    await userEvent.click(screen.getByRole('checkbox', { name: /known/i }))

    expect(editCardMock).toHaveBeenCalledWith('c1', 'Q?', 'A.', 'web', false)
  })

  it('shows the fields with the current values after a click on Edit', async () => {
    renderCardEdit()
    expect(screen.queryByLabelText(/edit question/i)).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: /^edit$/i }))

    expect(screen.getByLabelText(/edit question/i)).toHaveValue('Q?')
    expect(screen.getByLabelText(/edit answer/i)).toHaveValue('A.')
    expect(screen.getByLabelText(/edit topic/i)).toHaveValue('web')
  })

  it('saves the new text, keeps known and closes the fields', async () => {
    const { onChanged } = renderCardEdit(true)
    await userEvent.click(screen.getByRole('button', { name: /^edit$/i }))

    await userEvent.clear(screen.getByLabelText(/edit question/i))
    await userEvent.type(screen.getByLabelText(/edit question/i), 'New?')
    await userEvent.click(screen.getByRole('button', { name: /save/i }))

    expect(editCardMock).toHaveBeenCalledWith('c1', 'New?', 'A.', 'web', true)
    expect(onChanged).toHaveBeenCalled()
    expect(screen.queryByLabelText(/edit question/i)).not.toBeInTheDocument()
  })

  it('closes the fields on Cancel and sends nothing', async () => {
    renderCardEdit()
    await userEvent.click(screen.getByRole('button', { name: /^edit$/i }))

    await userEvent.click(screen.getByRole('button', { name: /cancel/i }))

    expect(editCardMock).not.toHaveBeenCalled()
    expect(screen.queryByLabelText(/edit question/i)).not.toBeInTheDocument()
  })

  it('shows the message of the backend and keeps the fields open when saving fails', async () => {
    editCardMock.mockRejectedValue(new Error('question is required, at most 200 characters'))
    const { onChanged } = renderCardEdit()
    await userEvent.click(screen.getByRole('button', { name: /^edit$/i }))

    await userEvent.clear(screen.getByLabelText(/edit question/i))
    await userEvent.click(screen.getByRole('button', { name: /save/i }))

    expect(await screen.findByText('question is required, at most 200 characters')).toBeInTheDocument()
    expect(screen.getByLabelText(/edit question/i)).toBeInTheDocument()
    expect(onChanged).not.toHaveBeenCalled()
  })

  it('shows the message of the backend when marking as known fails', async () => {
    editCardMock.mockRejectedValue(new Error('Flashcard not found'))
    const { onChanged } = renderCardEdit()

    await userEvent.click(screen.getByRole('checkbox', { name: /known/i }))

    expect(await screen.findByText('Flashcard not found')).toBeInTheDocument()
    expect(onChanged).not.toHaveBeenCalled()
  })
})
