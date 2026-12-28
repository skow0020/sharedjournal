const TONE_CLASS_NAMES = ['tone-1', 'tone-2', 'tone-3', 'tone-4', 'tone-5', 'tone-6'] as const

/**
 * Picks a stable scrapbook color for an id, so an author (or journal cover)
 * keeps the same color on every page. The classes are defined in globals.css.
 */
export function getToneClassName(id: string): (typeof TONE_CLASS_NAMES)[number] {
  let hash = 0

  for (let index = 0; index < id.length; index += 1) {
    hash = (hash * 31 + id.charCodeAt(index)) >>> 0
  }

  return TONE_CLASS_NAMES[hash % TONE_CLASS_NAMES.length]
}
