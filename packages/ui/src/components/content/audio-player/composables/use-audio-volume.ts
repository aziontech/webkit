import { computed, type ComputedRef, readonly, type Ref, ref } from 'vue'

export interface UseAudioVolumeReturn {
  muted: Readonly<Ref<boolean>>
  volumeValue: ComputedRef<number>
  onVolumechange: () => void
  onMuteClick: () => void
  onVolumeUpdate: (value: number) => void
}

export function useAudioVolume(
  audioEl: Readonly<Ref<globalThis.HTMLAudioElement | null>>
): UseAudioVolumeReturn {
  const muted = ref(false)
  const volume = ref(1)
  const volumeValue = computed(() => (muted.value ? 0 : Math.round(volume.value * 100)))

  function setMuted(next: boolean) {
    muted.value = next
    if (audioEl.value) audioEl.value.muted = next
  }

  function onVolumechange() {
    if (!audioEl.value) return
    muted.value = audioEl.value.muted
    volume.value = audioEl.value.volume
  }

  function onMuteClick() {
    setMuted(!muted.value)
  }

  function onVolumeUpdate(value: number) {
    volume.value = value / 100
    if (audioEl.value) audioEl.value.volume = value / 100
    if (value > 0 && muted.value) setMuted(false)
  }

  return { muted: readonly(muted), volumeValue, onVolumechange, onMuteClick, onVolumeUpdate }
}
