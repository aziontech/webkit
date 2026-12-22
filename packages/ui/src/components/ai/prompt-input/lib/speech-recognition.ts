interface RecognitionAlternative {
  transcript: string
}

interface RecognitionResult {
  isFinal: boolean
  readonly length: number
  [index: number]: RecognitionAlternative
}

export interface RecognitionResultEvent {
  resultIndex: number
  results: { readonly length: number; [index: number]: RecognitionResult }
}

export interface Recognition {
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

export type RecognitionConstructor = new () => Recognition

export type PromptInputDictationEnd = 'ended' | 'blocked' | 'failed'

const isRecognitionConstructor = (value: unknown): value is RecognitionConstructor =>
  typeof value === 'function'

export function findRecognition(): RecognitionConstructor | null {
  const found: unknown =
    Reflect.get(window, 'SpeechRecognition') ?? Reflect.get(window, 'webkitSpeechRecognition')
  return isRecognitionConstructor(found) ? found : null
}

export function endOf(error: string): PromptInputDictationEnd {
  if (error === 'not-allowed' || error === 'service-not-allowed') return 'blocked'
  return error === 'no-speech' || error === 'aborted' ? 'ended' : 'failed'
}

export function abortRecognition(session: Recognition): void {
  session.onresult = null
  session.onerror = null
  session.onend = null
  session.abort()
}

export function readSpeech(event: RecognitionResultEvent): { settled: string; pending: string } {
  let settled = ''
  let pending = ''
  for (let index = event.resultIndex; index < event.results.length; index += 1) {
    const result = event.results[index]!
    if (result.isFinal) settled += `${result[0]!.transcript} `
    else pending += result[0]!.transcript
  }
  return { settled, pending }
}
