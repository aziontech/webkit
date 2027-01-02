import { useTimeoutFn } from '@vueuse/core'
import { nextTick, readonly, type Ref, ref, watch } from 'vue'

import {
  useVideoCaptions,
  type UseVideoCaptionsReturn,
  type VideoCaptionTrack
} from './use-video-captions'
import { useVideoPlayback, type UseVideoPlaybackReturn } from './use-video-playback'
import { useVideoSound, type UseVideoSoundReturn } from './use-video-sound'

export interface UseVideoMediaReturn
  extends
    Omit<UseVideoPlaybackReturn, 'resetPlayback'>,
    Omit<UseVideoSoundReturn, 'attachSound'>,
    Omit<UseVideoCaptionsReturn, 'restoreCaptions'> {
  mediaFailed: Readonly<Ref<boolean>>
  clearFailure: () => void
  onLoadedmetadata: () => void
  onMediaError: () => void
}

const SETTLED_SOURCE_DELAY = 100

export function useVideoMedia(
  videoEl: Readonly<Ref<globalThis.HTMLVideoElement | null>>,
  src: () => string,
  tracks: () => VideoCaptionTrack[]
): UseVideoMediaReturn {
  const mediaFailed = ref(false)
  const { resetPlayback, ...playback } = useVideoPlayback(videoEl)
  const { attachSound, ...sound } = useVideoSound(videoEl)

  const settledSource = useTimeoutFn(
    () => {
      const video = videoEl.value
      if (video && video.networkState === video.NETWORK_NO_SOURCE) mediaFailed.value = true
    },
    SETTLED_SOURCE_DELAY,
    { immediate: false }
  )

  watch(src, async () => {
    settledSource.stop()
    mediaFailed.value = false
    resetPlayback()
    await nextTick()
    videoEl.value?.load()
  })

  const { restoreCaptions, ...captions } = useVideoCaptions(videoEl, tracks)

  function onLoadedmetadata() {
    playback.onDurationchange()
    restoreCaptions()
  }

  function onMediaError() {
    mediaFailed.value = true
  }

  function clearFailure() {
    mediaFailed.value = false
  }

  function onVideoChange(video: globalThis.HTMLVideoElement | null) {
    settledSource.stop()
    playback.onPlaychange()
    playback.onTimeupdate()
    playback.onDurationchange()
    if (!video) return
    attachSound(video)
    restoreCaptions()
    if (video.error) onMediaError()
    else settledSource.start()
  }

  watch(videoEl, onVideoChange, { flush: 'post' })

  return {
    ...playback,
    ...sound,
    ...captions,
    mediaFailed: readonly(mediaFailed),
    clearFailure,
    onLoadedmetadata,
    onMediaError
  }
}
