import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import Form from './Form'

const card = { id: 'c1', question: 'Q?', answer: 'A.', topic: 'web', known: false }

function jsonResponse(status: number, body: unknown) {
  return Promise.resolve(new Response(JSON.stringify(body), { status }))
}

async function fillAndSubmit() {
  const user = userEvent.setup()
  await user.type(screen.getByLabelText(/question/i), 'Q?')
  await user.type(screen.getByLabelText(/answer/i), 'A.')
  await user.type(screen.getByLabelText(/topic/i), 'web')
  await user.click(screen.getByRole('button', { name: /add card/i }))
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('Form', () => {
  it('has fields for question, answer and topic', () => {
    render(<Form onAdded={vi.fn()} />)
    expect(screen.getByLabelText(/question/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/answer/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/topic/i)).toBeInTheDocument()
  })

  it('posts the card, hands the new card on and clears the fields', async () => {
    const fetchMock = vi.fn().mockReturnValue(jsonResponse(201, card))
    vi.stubGlobal('fetch', fetchMock)
    const onAdded = vi.fn()
    render(<Form onAdded={onAdded} />)

    await fillAndSubmit()

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/cards',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ question: 'Q?', answer: 'A.', topic: 'web' }),
      }),
    )
    expect(onAdded).toHaveBeenCalledWith(card)
    expect(screen.getByLabelText(/question/i)).toHaveValue('')
    expect(screen.getByLabelText(/answer/i)).toHaveValue('')
    expect(screen.getByLabelText(/topic/i)).toHaveValue('')
  })

  it('shows the message of the backend on a 400 and keeps the input', async () => {
    vi.stubGlobal('fetch', vi.fn().mockReturnValue(jsonResponse(400, { error: 'question is required' })))
    const onAdded = vi.fn()
    render(<Form onAdded={onAdded} />)

    await fillAndSubmit()

    expect(await screen.findByText('question is required')).toBeInTheDocument()
    expect(onAdded).not.toHaveBeenCalled()
    expect(screen.getByLabelText(/question/i)).toHaveValue('Q?')
  })

  it('says so when the backend cannot be reached', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Failed to fetch')))
    const onAdded = vi.fn()
    render(<Form onAdded={onAdded} />)

    await fillAndSubmit()

    expect(await screen.findByText(/couldn't connect/i)).toBeInTheDocument()
    expect(onAdded).not.toHaveBeenCalled()
  })
})
