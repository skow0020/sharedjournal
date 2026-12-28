import { describe, expect, it } from 'vitest'

import { getToneClassName } from '@/lib/scrapbook-tone'

describe('getToneClassName', () => {
  it('returns the same tone for the same id', () => {
    const id = '7f9c2a4e-1b3d-4c5e-8f90-123456789abc'

    expect(getToneClassName(id)).toBe(getToneClassName(id))
  })

  it('spreads different ids across all six tones', () => {
    const tones = new Set(
      Array.from({ length: 60 }, (_, index) => getToneClassName(`user-${index}`)),
    )

    expect([...tones].sort()).toEqual(['tone-1', 'tone-2', 'tone-3', 'tone-4', 'tone-5', 'tone-6'])
  })

  it('handles an empty id', () => {
    expect(getToneClassName('')).toBe('tone-1')
  })
})
