export const announced = (): string =>
  document.querySelector('[data-azion-announcer]')?.textContent ?? ''

export const clearAnnouncer = (): void => {
  document.querySelectorAll('[data-azion-announcer]').forEach((region) => region.remove())
}

export const recordAnnouncements = (): { messages: string[]; stop: () => void } => {
  const messages: string[] = []
  const record = () => {
    const text = announced()
    if (text && text !== messages.at(-1)) messages.push(text)
  }
  const observer = new MutationObserver(record)
  observer.observe(document.body, { childList: true, subtree: true, characterData: true })
  return { messages, stop: () => observer.disconnect() }
}
