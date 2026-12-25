import { readonly, type Ref, ref } from 'vue'

export interface UseVideoSoundReturn {
  muted: Readonly<Ref<boolean>>
  volume: Readonly<Ref<number>>
  onVolumechange: () => void
  onMuteClick: () => void
  onVolume: (value: number) => void
  attachSound: (video: globalThis.HTMLVideoElement) => void
}

export function useVideoSound(
  videoEl: Readonly<Ref<globalThis.HTMLVideoElement | null>>
): UseVideoSoundReturn {
  const muted = ref(false)
  const volume = ref(100)
  let soundKept = false

  function onVolumechange() {
    const video = videoEl.value
    if (!video) return
    muted.value = video.muted
    volume.value = Math.round(video.volume * 100)
  }

  function onMuteClick() {
    const video = videoEl.value
    if (video) video.muted = !video.muted
  }

  function onVolume(value: number) {
    const video = videoEl.value
    volume.value = value
    if (!video) return
    video.volume = value / 100
    if (value > 0 && video.muted) video.muted = false
  }

  function attachSound(video: globalThis.HTMLVideoElement) {
    if (soundKept) {
      video.muted = muted.value
      video.volume = volume.value / 100
    } else {
      onVolumechange()
    }
    soundKept = true
  }

  return {
    muted: readonly(muted),
    volume: readonly(volume),
    onVolumechange,
    onMuteClick,
    onVolume,
    attachSound
  }
}
