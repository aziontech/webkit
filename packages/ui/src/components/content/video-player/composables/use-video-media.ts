import { useTimeoutFn } from '@vueuse/core'
import { nextTick, readonly, type Ref, ref, watch } from 'vue'

export interface VideoMediaTrack {
  src: string
  srclang: string
  default?: boolean
}

export interface UseVideoMediaReturn {
  mediaFailed: Readonly<Ref<boolean>>
  paused: Readonly<Ref<boolean>>
  muted: Readonly<Ref<boolean>>
  volume: Readonly<Ref<number>>
  currentTime: Readonly<Ref<number>>
  duration: Readonly<Ref<number>>
  captionsOn: Readonly<Ref<boolean>>
  clearFailure: () => void
  onPlaychange: () => void
  onTimeupdate: () => void
  onDurationchange: () => void
  onLoadedmetadata: () => void
  onVolumechange: () => void
  onMediaError: () => void
  onPlayClick: () => void
  onSeek: (value: number) => void
  onMuteClick: () => void
  onVolume: (value: number) => void
  onCaptionsClick: () => void
}

const SETTLED_SOURCE_DELAY = 100

export function useVideoMedia(
  videoEl: Readonly<Ref<globalThis.HTMLVideoElement | null>>,
  src: () => string,
  tracks: () => VideoMediaTrack[]
): UseVideoMediaReturn {
  const captionsDefault = () => tracks().some((track) => track.default === true)

  const mediaFailed = ref(false)
  const paused = ref(true)
  const muted = ref(false)
  const volume = ref(100)
  const currentTime = ref(0)
  const duration = ref(Number.NaN)
  const captionsOn = ref(captionsDefault())
  let captionsChosen = false
  let soundKept = false

  const settledSource = useTimeoutFn(
    () => {
      const video = videoEl.value
      if (video && video.networkState === video.NETWORK_NO_SOURCE) mediaFailed.value = true
    },
    SETTLED_SOURCE_DELAY,
    { immediate: false }
  )

  function onPlaychange() {
    paused.value = videoEl.value?.paused ?? true
  }

  function onTimeupdate() {
    currentTime.value = videoEl.value?.currentTime ?? 0
  }

  function onDurationchange() {
    duration.value = videoEl.value?.duration ?? Number.NaN
  }

  function onVolumechange() {
    const video = videoEl.value
    if (!video) return
    muted.value = video.muted
    volume.value = Math.round(video.volume * 100)
  }

  function onMediaError() {
    mediaFailed.value = true
  }

  function applyCaptions() {
    const list = tracks()
    const active = Math.max(
      0,
      list.findIndex((track) => track.default === true)
    )
    list.forEach((_, index) => {
      const track = videoEl.value?.textTracks[index]
      if (track) track.mode = captionsOn.value && index === active ? 'showing' : 'disabled'
    })
  }

  function onLoadedmetadata() {
    onDurationchange()
    if (captionsChosen) applyCaptions()
  }

  watch(
    videoEl,
    (video) => {
      settledSource.stop()
      onPlaychange()
      onTimeupdate()
      onDurationchange()
      if (!video) return
      if (soundKept) {
        video.muted = muted.value
        video.volume = volume.value / 100
      } else {
        onVolumechange()
      }
      soundKept = true
      if (captionsChosen) applyCaptions()
      if (video.error) onMediaError()
      else settledSource.start()
    },
    { flush: 'post' }
  )

  watch(src, async () => {
    settledSource.stop()
    mediaFailed.value = false
    paused.value = true
    currentTime.value = 0
    duration.value = Number.NaN
    await nextTick()
    videoEl.value?.load()
  })

  watch(
    () =>
      JSON.stringify(tracks().map((track) => [track.src, track.srclang, track.default === true])),
    async () => {
      captionsChosen = false
      captionsOn.value = captionsDefault()
      await nextTick()
      applyCaptions()
    }
  )

  function clearFailure() {
    mediaFailed.value = false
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

  function onCaptionsClick() {
    captionsChosen = true
    captionsOn.value = !captionsOn.value
    applyCaptions()
  }

  return {
    mediaFailed: readonly(mediaFailed),
    paused: readonly(paused),
    muted: readonly(muted),
    volume: readonly(volume),
    currentTime: readonly(currentTime),
    duration: readonly(duration),
    captionsOn: readonly(captionsOn),
    clearFailure,
    onPlaychange,
    onTimeupdate,
    onDurationchange,
    onLoadedmetadata,
    onVolumechange,
    onMediaError,
    onPlayClick,
    onSeek,
    onMuteClick,
    onVolume,
    onCaptionsClick
  }
}
