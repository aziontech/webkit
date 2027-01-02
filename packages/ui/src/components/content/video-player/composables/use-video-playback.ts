import { readonly, type Ref, ref } from 'vue'

export interface UseVideoPlaybackReturn {
  paused: Readonly<Ref<boolean>>
  currentTime: Readonly<Ref<number>>
  duration: Readonly<Ref<number>>
  onPlaychange: () => void
  onTimeupdate: () => void
  onDurationchange: () => void
  onPlayClick: () => void
  onSeek: (value: number) => void
  resetPlayback: () => void
}

export function useVideoPlayback(
  videoEl: Readonly<Ref<globalThis.HTMLVideoElement | null>>
): UseVideoPlaybackReturn {
  const paused = ref(true)
  const currentTime = ref(0)
  const duration = ref(Number.NaN)

  function onPlaychange() {
    paused.value = videoEl.value?.paused ?? true
  }

  function onTimeupdate() {
    currentTime.value = videoEl.value?.currentTime ?? 0
  }

  function onDurationchange() {
    duration.value = videoEl.value?.duration ?? Number.NaN
  }

  function onPlayClick() {
    const video = videoEl.value
    if (!video) return
    if (video.paused) {
      void video.play().catch(() => undefined)
    } else {
      video.pause()
    }
  }

  function onSeek(value: number) {
    const video = videoEl.value
    if (!video) return
    video.currentTime = value
    currentTime.value = value
  }

  function resetPlayback() {
    paused.value = true
    currentTime.value = 0
    duration.value = Number.NaN
  }

  return {
    paused: readonly(paused),
    currentTime: readonly(currentTime),
    duration: readonly(duration),
    onPlaychange,
    onTimeupdate,
    onDurationchange,
    onPlayClick,
    onSeek,
    resetPlayback
  }
}
