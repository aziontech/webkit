import { onMounted, onScopeDispose, readonly, type Ref, ref, watch } from 'vue'

interface RecognitionAlternative {
  transcript: string
}
interface RecognitionResult {
  isFinal: boolean
  readonly length: number
  [index: number]: RecognitionAlternative
}
interface RecognitionResultEvent {
  resultIndex: number
  results: { readonly length: number; [index: number]: RecognitionResult }
}
interface Recognition {
  lang: string
  continuous: boolean
  interimResults: boolean
  onresult: ((event: RecognitionResultEvent) => void) | null
  onerror: ((event: { error: string }) => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
  abort: () => void
}
type RecognitionConstructor = new () => Recognition

export type PromptInputDictationEnd = 'ended' | 'blocked' | 'failed'

export interface UsePromptInputDictationOptions {
  lang: () => string
  getText: () => string
  setText: (value: string) => void
  onEnd: (reason: PromptInputDictationEnd) => void
}

export interface UsePromptInputDictationReturn {
  supported: Readonly<Ref<boolean>>
  start: () => void
  stop: () => void
}

const isRecognitionConstructor = (value: unknown): value is RecognitionConstructor =>
  typeof value === 'function'

const withSpace = (text: string): string => (text && !/\s$/.test(text) ? `${text} ` : text)

function endOf(error: string): PromptInputDictationEnd {
  if (error === 'not-allowed' || error === 'service-not-allowed') return 'blocked'
  return error === 'no-speech' || error === 'aborted' ? 'ended' : 'failed'
}

export function usePromptInputDictation(
  options: UsePromptInputDictationOptions
): UsePromptInputDictationReturn {
  const { getText, setText } = options
  const supported = ref<boolean>(false)
  let Engine: RecognitionConstructor | null = null
  let session: Recognition | null = null
  let base = ''
  let finals = ''
  let interim = ''
  let held = ''
  let written = ''
  let blanked = false

  onMounted(() => {
    const found: unknown =
      Reflect.get(window, 'SpeechRecognition') ?? Reflect.get(window, 'webkitSpeechRecognition')
    Engine = isRecognitionConstructor(found) ? found : null
    supported.value = !!Engine
  })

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

  function hear(event: RecognitionResultEvent): void {
    let settled = ''
    let pending = ''
    for (let index = event.resultIndex; index < event.results.length; index += 1) {
      const result = event.results[index]!
      if (result.isFinal) settled += `${result[0]!.transcript} `
      else pending += result[0]!.transcript
    }
    const heard = `${settled}${pending}`
    const known = held.trim().toLowerCase()
    const extended = heard.trimStart().toLowerCase().startsWith(`${known} `)
    const cut = !known
      ? 0
      : extended
        ? heard.length - heard.trimStart().length + known.length
        : heard.length
    if (settled) held = ''
    finals += settled.slice(cut)
    interim = pending.slice(Math.max(0, cut - settled.length))
  }

  function drop(): void {
    if (!session) return
    session.onresult = null
    session.onerror = null
    session.onend = null
    session.abort()
    session = null
  }

  function start(): void {
    drop()
    if (!Engine) return
    const current = new Engine()
    session = current
    interim = ''
    held = ''
    written = getText()
    anchor(written)
    let reason: PromptInputDictationEnd = 'ended'
    current.lang = options.lang()
    current.continuous = true
    current.interimResults = true
    current.onresult = (event) => {
      const text = getText()
      if (text !== written) anchor(text)
      hear(event)
      write()
    }
    current.onerror = (event) => {
      reason = endOf(event.error)
    }
    current.onend = () => {
      session = null
      if (interim && getText() === written) {
        interim = ''
        write()
      }
      options.onEnd(reason)
    }
    try {
      current.start()
    } catch {
      session = null
      options.onEnd('failed')
    }
  }

  function stop(): void {
    session?.stop()
  }

  watch(getText, (text) => {
    const own = blanked
    blanked = false
    if (!session || text || own) return
    drop()
    options.onEnd('ended')
  })

  onScopeDispose(drop)

  return { supported: readonly(supported), start, stop }
}
