import { onMounted, onScopeDispose, readonly, type Ref, ref, watch } from 'vue'

import { createDictationTranscript } from '../lib/dictation-transcript'
import {
  abortRecognition,
  endOf,
  findRecognition,
  type PromptInputDictationEnd,
  type Recognition,
  type RecognitionConstructor
} from '../lib/speech-recognition'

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

export function usePromptInputDictation(
  options: UsePromptInputDictationOptions
): UsePromptInputDictationReturn {
  const supported = ref<boolean>(false)
  const transcript = createDictationTranscript(options.getText, options.setText)
  let Engine: RecognitionConstructor | null = null
  let session: Recognition | null = null

  onMounted(() => {
    Engine = findRecognition()
    supported.value = !!Engine
  })

  function drop(): void {
    if (session) abortRecognition(session)
    session = null
  }

  function start(): void {
    drop()
    if (!Engine) return
    const current = new Engine()
    session = current
    transcript.begin()
    let reason: PromptInputDictationEnd = 'ended'
    current.lang = options.lang()
    current.continuous = true
    current.interimResults = true
    current.onresult = transcript.receive
    current.onerror = (event) => {
      reason = endOf(event.error)
    }
    current.onend = () => {
      session = null
      transcript.settle()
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

  watch(options.getText, (text) => {
    const own = transcript.takeBlanked()
    if (!session || text || own) return
    drop()
    options.onEnd('ended')
  })

  onScopeDispose(drop)

  return { supported: readonly(supported), start, stop }
}
