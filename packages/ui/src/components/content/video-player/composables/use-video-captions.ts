import { nextTick, readonly, type Ref, ref, watch } from 'vue'

export interface VideoCaptionTrack {
  src: string
  srclang: string
  default?: boolean
}

export interface UseVideoCaptionsReturn {
  captionsOn: Readonly<Ref<boolean>>
  onCaptionsClick: () => void
  restoreCaptions: () => void
}

export function useVideoCaptions(
  videoEl: Readonly<Ref<globalThis.HTMLVideoElement | null>>,
  tracks: () => VideoCaptionTrack[]
): UseVideoCaptionsReturn {
  const captionsDefault = () => tracks().some((track) => track.default === true)

  const captionsOn = ref(captionsDefault())
  let captionsChosen = false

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

  function onCaptionsClick() {
    captionsChosen = true
    captionsOn.value = !captionsOn.value
    applyCaptions()
  }

  function restoreCaptions() {
    if (captionsChosen) applyCaptions()
  }

  return { captionsOn: readonly(captionsOn), onCaptionsClick, restoreCaptions }
}
