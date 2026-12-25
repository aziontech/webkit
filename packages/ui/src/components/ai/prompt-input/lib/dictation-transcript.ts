import { readSpeech, type RecognitionResultEvent } from './speech-recognition'

export interface DictationTranscript {
  begin: () => void
  receive: (event: RecognitionResultEvent) => void
  settle: () => void
  takeBlanked: () => boolean
}

const withSpace = (text: string): string => (text && !/\s$/.test(text) ? `${text} ` : text)

function heldLength(heard: string, held: string): number {
  const known = held.trim().toLowerCase()
  if (!known) return 0
  const spoken = heard.trimStart()
  if (!spoken.toLowerCase().startsWith(`${known} `)) return heard.length
  return heard.length - spoken.length + known.length
}

export function createDictationTranscript(
  getText: () => string,
  setText: (value: string) => void
): DictationTranscript {
  let base = ''
  let finals = ''
  let interim = ''
  let held = ''
  let written = ''
  let blanked = false

  function write(): void {
    const spoken = `${finals}${interim}`.trim()
    written = spoken ? `${base}${spoken}` : base.trimEnd()
    blanked = !written && getText() !== ''
    setText(written)
  }

  function anchor(text: string): void {
    const tail = interim.trim()
    if (tail && text.endsWith(tail)) text = text.slice(0, text.length - tail.length)
    else held += interim
    base = withSpace(text)
    finals = ''
    interim = ''
  }

  function begin(): void {
    interim = ''
    held = ''
    written = getText()
    anchor(written)
  }

  function receive(event: RecognitionResultEvent): void {
    const text = getText()
    if (text !== written) anchor(text)
    const { settled, pending } = readSpeech(event)
    const cut = heldLength(`${settled}${pending}`, held)
    if (settled) held = ''
    finals += settled.slice(cut)
    interim = pending.slice(Math.max(0, cut - settled.length))
    write()
  }

  function settle(): void {
    if (!interim || getText() !== written) return
    interim = ''
    write()
  }

  function takeBlanked(): boolean {
    const own = blanked
    blanked = false
    return own
  }

  return { begin, receive, settle, takeBlanked }
}
