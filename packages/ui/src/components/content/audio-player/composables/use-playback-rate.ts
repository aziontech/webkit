import { readonly, type Ref, ref, watch } from 'vue'

export interface UsePlaybackRateReturn {
  rate: Readonly<Ref<number>>
  applyRate: () => void
  nextRate: () => void
}

const initialRate = (rates: number[]): number => (rates.includes(1) ? 1 : (rates[0] ?? 1))

export function usePlaybackRate(
  audioEl: Readonly<Ref<globalThis.HTMLAudioElement | null>>,
  rates: () => number[]
): UsePlaybackRateReturn {
  const rate = ref(initialRate(rates()))

  const applyRate = () => {
    if (audioEl.value) audioEl.value.playbackRate = rate.value
  }

  const nextRate = () => {
    const list = rates()
    if (!list.length) return
    rate.value = list[(list.indexOf(rate.value) + 1) % list.length] ?? 1
    applyRate()
  }

  watch(rates, (list) => {
    rate.value = initialRate(list)
    applyRate()
  })

  return { rate: readonly(rate), applyRate, nextRate }
}
