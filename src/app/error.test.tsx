import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'

import ErrorPage from '@/app/error'

describe('ErrorPage', () => {
  it('announces the error without exposing its message and offers a way out', () => {
    render(<ErrorPage error={new Error('database exploded')} retry={vi.fn()} />)

    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong')
    expect(screen.queryByText(/database exploded/)).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Go home' })).toHaveAttribute('href', '/')
  })

  it('retries when asked', () => {
    const retry = vi.fn()
    render(<ErrorPage error={new Error('boom')} retry={retry} />)

    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))

    expect(retry).toHaveBeenCalledTimes(1)
  })

  it('has no accessibility violations', async () => {
    const { container } = render(<ErrorPage error={new Error('boom')} retry={vi.fn()} />)

    expect(await axe(container)).toHaveNoViolations()
  })
})
