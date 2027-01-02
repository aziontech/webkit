import type { GenerativeAction } from '@aziontech/ui/utils/generative'
import { type Ref, watch } from 'vue'

import type { AiChatGenerativeActionCheck } from '../blocks/ai-chat.sample'

export type ActionOutcome = { prompt: string } | { refused: string }

const named = (name: string): string => `“${name.slice(0, 60)}”`

export function actionOutcome(
  action: GenerativeAction,
  allowList: Readonly<Record<string, AiChatGenerativeActionCheck>>
): ActionOutcome {
  const check = Object.hasOwn(allowList, action.name) ? allowList[action.name] : undefined
  if (!check) return { refused: `${named(action.name)} is not allowed here. Nothing ran.` }
  const prompt = check(action.args ?? {})
  return prompt
    ? { prompt }
    : { refused: `${named(action.name)} came with values this page does not accept. Nothing ran.` }
}

export function whenSettled(busy: Readonly<Ref<boolean>>): Promise<void> {
  if (!busy.value) return Promise.resolve()
  return new Promise((resolve) => {
    const stop = watch(busy, (value) => {
      if (value) return
      stop()
      resolve()
    })
  })
}
