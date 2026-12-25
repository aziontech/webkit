import {
  computed,
  type ComputedRef,
  type MaybeRefOrGetter,
  onScopeDispose,
  type Ref,
  shallowRef,
  toRaw,
  toValue,
  watch
} from 'vue'

import type { FilterMenuField } from '../types'

export interface FilterMenuOpenRequest {
  fieldId: string
  origin: HTMLElement | null
  token: number
}

export interface UseFilterMenuChannelOptions {
  /** The caller is a FilterMenu that answers open requests on this channel. */
  listen?: boolean
  /** The trigger of that FilterMenu, focused when its last chip is removed. */
  trigger?: () => HTMLElement | null
}

export interface UseFilterMenuChannelReturn {
  request: ComputedRef<FilterMenuOpenRequest | null>
  requestOpen: (fieldId: string, origin: HTMLElement | null) => void
  triggerEl: () => HTMLElement | null
}

const channels = new WeakMap<object, Ref<FilterMenuOpenRequest | null>>()
const listeners = new WeakMap<Ref<FilterMenuOpenRequest | null>, number>()
const triggers = new WeakMap<Ref<FilterMenuOpenRequest | null>, () => HTMLElement | null>()

const addListener = (channel: Ref<FilterMenuOpenRequest | null>, step: 1 | -1): void => {
  listeners.set(channel, Math.max(0, (listeners.get(channel) ?? 0) + step))
}

const channelFor = (fields: object): Ref<FilterMenuOpenRequest | null> => {
  let channel = channels.get(fields)
  if (!channel) {
    channel = shallowRef<FilterMenuOpenRequest | null>(null)
    channels.set(fields, channel)
  }
  return channel
}

export function useFilterMenuChannel(
  fields: MaybeRefOrGetter<FilterMenuField[]>,
  options: UseFilterMenuChannelOptions = {}
): UseFilterMenuChannelReturn {
  const channel = computed(() => channelFor(toRaw(toValue(fields))))
  if (options.listen) {
    watch(
      channel,
      (next, previous) => {
        if (previous) addListener(previous, -1)
        addListener(next, 1)
        if (options.trigger) triggers.set(next, options.trigger)
      },
      { immediate: true }
    )
    onScopeDispose(() => addListener(channel.value, -1))
  }
  const request = computed(() => channel.value.value)
  const requestOpen = (fieldId: string, origin: HTMLElement | null): void => {
    const target = channel.value
    if (!listeners.get(target)) {
      console.warn('[azion-ui] FilterMenu.ChipGroup: no FilterMenu has these fields.')
    }
    target.value = { fieldId, origin, token: (target.value?.token ?? 0) + 1 }
  }
  return { request, requestOpen, triggerEl: () => triggers.get(channel.value)?.() ?? null }
}
