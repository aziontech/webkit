export function findLowercaseTags(): string[] {
  const TAGS =
    '[data-slot="tag"], [data-slot="severity-tag"], [data-slot="priority-tag"], [data-slot="badge"]'
  const MINOR = /^(?:a|an|and|as|at|by|for|in|of|on|or|per|the|to|with)$/
  const VALUE = /[\d_@/]|\w\.\w/
  const UNIT = /^[a-z]{1,3}$/

  const label = (tag: Element) => {
    const copy = tag.cloneNode(true) as Element
    for (const hidden of Array.from(copy.querySelectorAll('.sr-only'))) hidden.remove()
    return (copy.textContent ?? '').trim().replace(/\s+/g, ' ')
  }
  const lowercase = (word: string, at: number, words: string[]) =>
    /^[("']*[a-z]/.test(word) &&
    !VALUE.test(word) &&
    !(at > 0 && MINOR.test(word)) &&
    !(at > 0 && UNIT.test(word) && /\d$/.test(words[at - 1]))

  const found = Array.from(document.body.querySelectorAll(TAGS))
    .filter(
      (tag) =>
        tag.checkVisibility({ visibilityProperty: true }) &&
        !tag.closest('code, [data-copy="permission"]')
    )
    .map(label)
    .filter((text) => text.split(' ').some(lowercase))
  return [...new Set(found)]
}
