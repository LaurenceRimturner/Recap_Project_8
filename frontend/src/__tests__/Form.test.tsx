import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import Form from '../components/Form'
import { createCard } from '../api'

vi.mock('../api', () => ({ createCard: vi.fn() }))

const createCardMock = vi.mocked(createCard)
const card = { id: 'c1', question: 'Q?', answer: 'A.', topic: 'web', known: false }

function renderForm() {
  const props = {
    question: 'Q?',
    answer: 'A.',
    topic: 'web',
    setQuestion: vi.fn(),
    setAnswer: vi.fn(),
    setTopic: vi.fn(),
    setErrorMessage: vi.fn(),
    onAdded: vi.fn(),
  }
  render(<Form {...props} />)
  return props
}

beforeEach(() => {
  createCardMock.mockReset()
})

describe('Form', () => {
  it('has fields for question, answer and topic', () => {
    renderForm()
    expect(screen.getByLabelText(/question/i)).toHaveValue('Q?')
    expect(screen.getByLabelText(/answer/i)).toHaveValue('A.')
    expect(screen.getByLabelText(/topic/i)).toHaveValue('web')
  })

  it('sends the three values and hands the new card on', async () => {
    createCardMock.mockResolvedValue(card)
    const props = renderForm()

    await userEvent.click(screen.getByRole('button', { name: /add card/i }))

    expect(createCardMock).toHaveBeenCalledWith('Q?', 'A.', 'web')
    expect(props.onAdded).toHaveBeenCalledWith(card)
    expect(props.setErrorMessage).toHaveBeenCalledWith('')
  })

  it('passes the message of the backend on and adds no card', async () => {
    createCardMock.mockRejectedValue(new Error('question is required'))
    const props = renderForm()

    await userEvent.click(screen.getByRole('button', { name: /add card/i }))

    expect(props.setErrorMessage).toHaveBeenCalledWith('question is required')
    expect(props.onAdded).not.toHaveBeenCalled()
  })
})
