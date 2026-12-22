import placeholderClip from '@aziontech/ui/assets/placeholder-clip.webm'
import { fireEvent, render, waitFor } from '@testing-library/vue'
import { describe, expect, it, onTestFinished } from 'vitest'
import { userEvent } from 'vitest/browser'
import { createSSRApp, h, nextTick } from 'vue'
import { renderToString } from 'vue/server-renderer'

import Default from '../../../../examples/video-player/default.vue'
import ErrorExample from '../../../../examples/video-player/error.vue'
import Pending from '../../../../examples/video-player/pending.vue'
import Running from '../../../../examples/video-player/running.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import { LOCALES } from '../../../test/locales'
import ConfigProvider from '../../layout/config-provider/config-provider.vue'
import { formatTime } from './lib/format-time'
import VideoPlayer from './video-player.vue'

const TEST_ID = 'video-player'

const plainNumber = (value: number, options?: Intl.NumberFormatOptions): string =>
  new Intl.NumberFormat('en-US', options).format(value)

const videoOf = (root: HTMLElement): HTMLVideoElement =>
  root.querySelector('video') as HTMLVideoElement

const metadataLoaded = async (root: HTMLElement): Promise<void> => {
  await waitFor(
    () => {
      const seek = root.querySelector<HTMLInputElement>(`[data-testid="${TEST_ID}__seek__input"]`)
      expect(seek?.disabled).toBe(false)
    },
    { timeout: 5000 }
  )
}

describe('VideoPlayer', () => {
  it('renders a named group with labelled controls and no autoplay', async () => {
    const view = render(Default)
    const root = view.getByTestId(TEST_ID)

    expect(view.getByRole('group', { name: 'Creating an application for Acme Store' })).toBe(root)
    expect(root.getAttribute('data-status')).toBe('success')
    expect(root.hasAttribute('data-paused')).toBe(true)

    const video = videoOf(root)
    expect(video.autoplay).toBe(false)
    expect(video.controls).toBe(false)
    expect(video.getAttribute('preload')).toBe('metadata')
    expect(video.getAttribute('poster')).toBeTruthy()
    expect(video.querySelector('track')?.getAttribute('kind')).toBe('captions')

    expect(view.getByRole('button', { name: 'Play' })).toBeTruthy()
    expect(view.getByRole('slider', { name: 'Seek' })).toBeTruthy()
    expect(view.getByRole('button', { name: 'Mute' }).getAttribute('aria-pressed')).toBe('false')
    expect(view.getByRole('button', { name: 'Mute' }).classList.contains('ms-auto')).toBe(true)
    expect(view.getByRole('slider', { name: 'Volume' })).toBeTruthy()
    expect(
      view.getByRole('button', { name: 'Captions (CC)' }).querySelector('.az-captions')
    ).toBeTruthy()
    await expectNoA11yViolations(view.container)
  })

  it('lets a consumer data-testid win', () => {
    const view = render(VideoPlayer, {
      props: { status: 'pending' },
      attrs: { 'data-testid': 'tour-video' }
    })
    expect(view.getByTestId('tour-video').getAttribute('data-status')).toBe('pending')
    expect(view.getByTestId('tour-video__generating')).toBeTruthy()
  })

  it('announces the generation step through the page announcer', async () => {
    const view = render(VideoPlayer, { props: { status: 'pending' } })
    await view.rerender({ status: 'running' })
    await waitFor(() =>
      expect(document.querySelector('[data-azion-announcer]')?.textContent).toBe('Generating video')
    )
  })

  it('announces that a video is generated again and that it is ready', async () => {
    const region = () => document.querySelector('[data-azion-announcer]')?.textContent
    const view = render(VideoPlayer, { props: { status: 'error', src: placeholderClip } })
    await view.rerender({ status: 'running' })
    await waitFor(() => expect(region()).toBe('Generating video'))
    await view.rerender({ status: 'success' })
    await waitFor(() => expect(region()).toBe('Video ready'))
  })

  it('keeps focus in the player when a status removes the focused control', async () => {
    const view = render(ErrorExample)
    const root = view.getByTestId(TEST_ID)
    view.getByTestId(`${TEST_ID}__retry`).focus()
    await userEvent.keyboard('{Enter}')
    await waitFor(() => expect(root.getAttribute('data-status')).toBe('pending'))
    await waitFor(() => expect(document.activeElement).toBe(root))
  })

  it('leaves focus alone when it is outside the player', async () => {
    const view = render(VideoPlayer, { props: { status: 'running', src: placeholderClip } })
    const outside = document.createElement('button')
    document.body.append(outside)
    onTestFinished(() => outside.remove())
    outside.focus()
    await view.rerender({ status: 'error' })
    await nextTick()
    expect(document.activeElement).toBe(outside)
  })

  describe('hydrated after the file settled', () => {
    const hydrateSettled = async (src: string, settled: (video: HTMLVideoElement) => boolean) => {
      const container = document.createElement('div')
      container.innerHTML = await renderToString(createSSRApp(VideoPlayer, { src }))
      document.body.append(container)
      await waitFor(() => expect(settled(videoOf(container))).toBe(true), { timeout: 5000 })
      await new Promise((resolve) => setTimeout(resolve, 50))
      const app = createSSRApp(VideoPlayer, { src })
      app.mount(container)
      onTestFinished(() => {
        app.unmount()
        container.remove()
      })
      return container
    }

    it('reads the length the browser already has', async () => {
      await metadataLoaded(
        await hydrateSettled(placeholderClip, (video) => Number.isFinite(video.duration))
      )
    })

    it('shows the error of a file that already failed', async () => {
      const container = await hydrateSettled(
        'data:video/webm;base64,AAAAAAAA',
        (video) => video.networkState === video.NETWORK_NO_SOURCE
      )
      await waitFor(() =>
        expect(container.querySelector(`[data-testid="${TEST_ID}__error"]`)).toBeTruthy()
      )
    })
  })

  it('applies the sound and captions the reader set to the video generated again', async () => {
    const captions = [{ src: 'data:text/vtt,WEBVTT', srclang: 'en', label: 'English' }]
    const view = render(VideoPlayer, { props: { src: placeholderClip, captions } })
    const root = view.getByTestId(TEST_ID)
    await metadataLoaded(root)
    const volume = view.getByRole('slider', { name: 'Volume' }) as HTMLInputElement
    volume.value = '40'
    await fireEvent.input(volume)
    await fireEvent.click(view.getByRole('button', { name: 'Mute' }))
    await fireEvent.click(view.getByRole('button', { name: 'Captions (CC)' }))
    const first = videoOf(root)
    first.currentTime = 1
    await waitFor(() =>
      expect(view.getByTestId(`${TEST_ID}__time`).textContent?.trim()).toMatch(/^0:01/)
    )

    await view.rerender({ status: 'running' })
    await view.rerender({ status: 'success' })
    await metadataLoaded(root)
    const second = videoOf(root)
    expect(second).not.toBe(first)
    expect(second.muted).toBe(true)
    expect(second.volume).toBeCloseTo(0.4)
    expect(second.textTracks[0]?.mode).toBe('showing')
    expect(view.getByRole('button', { name: 'Mute' }).getAttribute('aria-pressed')).toBe('true')
    expect(view.getByTestId(`${TEST_ID}__time`).textContent?.trim()).toMatch(/^0:00/)
  })

  it('keeps the captions the reader chose when the same tracks come in a new array', async () => {
    const list = (isDefault = false) => [
      { src: 'data:text/vtt,WEBVTT', srclang: 'en', label: 'English', default: isDefault }
    ]
    const view = render(VideoPlayer, { props: { src: placeholderClip, captions: list() } })
    const button = view.getByRole('button', { name: 'Captions (CC)' })
    const mode = () => videoOf(view.getByTestId(TEST_ID)).textTracks[0]?.mode
    await fireEvent.click(button)
    await view.rerender({ captions: list() })
    expect(button.getAttribute('aria-pressed')).toBe('true')
    expect(mode()).toBe('showing')

    await fireEvent.click(button)
    await view.rerender({ captions: list(true) })
    await waitFor(() => expect(mode()).toBe('showing'))
    expect(button.getAttribute('aria-pressed')).toBe('true')
  })

  it('names the player Video when no aria-label is given', () => {
    const view = render(VideoPlayer, { props: { status: 'running' } })
    expect(view.getByRole('group', { name: 'Video' })).toBeTruthy()
  })

  it('plays and pauses from the Play button', async () => {
    const view = render(Default)
    const root = view.getByTestId(TEST_ID)
    await metadataLoaded(root)

    await userEvent.click(view.getByRole('button', { name: 'Play' }))
    await waitFor(() => expect(root.hasAttribute('data-paused')).toBe(false))
    expect(videoOf(root).paused).toBe(false)

    await userEvent.click(view.getByRole('button', { name: 'Pause' }))
    await waitFor(() => expect(root.hasAttribute('data-paused')).toBe(true))
    expect(videoOf(root).paused).toBe(true)
  })

  it('seeks from the seek bar and reads the time as text', async () => {
    const view = render(Default)
    const root = view.getByTestId(TEST_ID)
    await metadataLoaded(root)

    const seek = view.getByRole('slider', { name: 'Seek' }) as HTMLInputElement
    expect(seek.getAttribute('aria-valuetext')).toMatch(/^0:00 of \d+:\d{2}$/)

    seek.value = '1'
    await fireEvent.input(seek)
    await waitFor(() => expect(videoOf(root).currentTime).toBeCloseTo(1, 0))
    expect(seek.getAttribute('aria-valuetext')).toMatch(/^0:01 of /)
    expect(view.getByTestId(`${TEST_ID}__time`).textContent?.trim()).toMatch(/^0:01 \/ \d+:\d{2}$/)
    expect(view.getByTestId(`${TEST_ID}__time`).getAttribute('dir')).toBe('ltr')
  })

  it('mutes, and sets the volume from the volume bar', async () => {
    const view = render(Default)
    const root = view.getByTestId(TEST_ID)
    const mute = view.getByRole('button', { name: 'Mute' })

    await fireEvent.click(mute)
    await waitFor(() => expect(mute.getAttribute('aria-pressed')).toBe('true'))
    expect(root.hasAttribute('data-muted')).toBe(true)
    expect(videoOf(root).muted).toBe(true)

    const volume = view.getByRole('slider', { name: 'Volume' }) as HTMLInputElement
    volume.value = '40'
    await fireEvent.input(volume)
    await waitFor(() => expect(videoOf(root).volume).toBeCloseTo(0.4))
    expect(videoOf(root).muted).toBe(false)
    expect(volume.getAttribute('aria-valuetext')).toBe('40%')
  })

  it('turns the default caption track on and off', async () => {
    const view = render(Default)
    const root = view.getByTestId(TEST_ID)
    const captions = view.getByRole('button', { name: 'Captions (CC)' })
    expect(captions.getAttribute('aria-pressed')).toBe('true')

    await fireEvent.click(captions)
    expect(captions.getAttribute('aria-pressed')).toBe('false')
    expect(videoOf(root).textTracks[0]?.mode).toBe('disabled')

    await fireEvent.click(captions)
    expect(captions.getAttribute('aria-pressed')).toBe('true')
    expect(videoOf(root).textTracks[0]?.mode).toBe('showing')
  })

  it('hides the Captions button when there are no tracks', () => {
    const view = render(VideoPlayer, {
      props: { src: 'https://example.com/media/tour.mp4', mimeType: 'video/mp4' }
    })
    expect(view.queryByRole('button', { name: 'Captions (CC)' })).toBeNull()
  })

  it('offers full screen only where the browser does', async () => {
    const view = render(Default)
    await nextTick()
    const button = view.queryByTestId(`${TEST_ID}__fullscreen`)
    expect(button !== null).toBe(document.fullscreenEnabled)
    if (button) expect(button.getAttribute('aria-label')).toBe('Enter full screen')
  })

  it.each([
    ['Default', Default, 'success'],
    ['Pending', Pending, 'pending'],
    ['Running', Running, 'running'],
    ['Error', ErrorExample, 'error']
  ])('renders exactly the status its name says in the %s example', (_, example, status) => {
    const players = render(example).getAllByTestId(TEST_ID)
    expect(players).toHaveLength(1)
    expect(players[0]?.getAttribute('data-status')).toBe(status)
  })

  it('shows the waiting state with no controls in the Pending example', async () => {
    const view = render(Pending)
    const pending = view.getByTestId(TEST_ID)
    expect(pending.getAttribute('aria-busy')).toBe('true')
    const waiting = pending.querySelector(`[data-testid="${TEST_ID}__generating"]`) as HTMLElement
    expect(waiting.hasAttribute('aria-live')).toBe(false)
    expect(waiting.textContent).toContain('Waiting to generate')
    expect(pending.querySelector('[role="progressbar"]')?.getAttribute('aria-valuenow')).toBeNull()
    expect(pending.querySelector('video')).toBeNull()
    expect(pending.querySelector('button')).toBeNull()
    await expectNoA11yViolations(view.container)
  })

  it('shows the percentage with no controls in the Running example', async () => {
    const view = render(Running)
    const running = view.getByTestId(TEST_ID)
    const bar = running.querySelector('[role="progressbar"]') as HTMLElement
    expect(bar.getAttribute('aria-label')).toBe('Generating video')
    expect(bar.getAttribute('aria-valuenow')).toBe('42')
    expect(running.textContent).toContain('42%')
    expect(running.querySelector('video')).toBeNull()
    expect(running.querySelector('button')).toBeNull()
    await expectNoA11yViolations(view.container)
  })

  it('shows the message and Try again in the Error example, and retries into pending', async () => {
    const view = render(ErrorExample)
    const failed = view.getByTestId(TEST_ID)
    expect(failed.hasAttribute('aria-busy')).toBe(false)
    expect(failed.textContent).toContain('The model stopped before the video was done')
    const failure = failed.querySelector(`[data-testid="${TEST_ID}__error"]`) as HTMLElement
    expect(failure.getAttribute('role')).toBe('alert')
    expect(failure.getAttribute('data-severity')).toBe('danger')
    expect(failure.querySelector('h1, h2, h3, h4, h5, h6')?.textContent?.trim()).toBe(
      'The video could not load'
    )
    expect(failed.querySelector('video')).toBeNull()
    expect(failed.querySelectorAll('button')).toHaveLength(1)
    await expectNoA11yViolations(view.container)

    await userEvent.click(failed.querySelector(`[data-testid="${TEST_ID}__retry"]`) as HTMLElement)
    await waitFor(() => expect(failed.getAttribute('data-status')).toBe('pending'))
  })

  it('emits retry from Try again, and shows it only when retryable', async () => {
    const bare = render(VideoPlayer, { props: { status: 'error', onRetry: () => undefined } })
    expect(bare.queryByRole('button')).toBeNull()
    bare.unmount()

    const calls: MouseEvent[] = []
    const view = render(VideoPlayer, {
      props: { status: 'error', retryable: true, onRetry: (event: MouseEvent) => calls.push(event) }
    })
    await userEvent.click(view.getByRole('button', { name: 'Try again' }))
    expect(calls).toHaveLength(1)
    expect(calls[0]).toBeInstanceOf(MouseEvent)
  })

  it('shows the error state when a ready video has no src', () => {
    const view = render(VideoPlayer, { props: { status: 'success' } })
    expect(view.getByTestId(TEST_ID).getAttribute('data-status')).toBe('error')
    expect(view.getByText('The video could not load')).toBeTruthy()
  })

  it('shows the error state when the file cannot load', async () => {
    const view = render(VideoPlayer, {
      props: { src: 'data:video/webm;base64,AAAAAAAA', mimeType: 'video/webm' }
    })
    await waitFor(
      () => expect(view.getByTestId(TEST_ID).getAttribute('data-status')).toBe('error'),
      { timeout: 5000 }
    )
    expect(view.getByText('The video could not load')).toBeTruthy()
  })

  it('reads its strings from the ConfigProvider locale', () => {
    const view = render(ConfigProvider, {
      props: { locale: 'pt-BR', catalogs: LOCALES },
      slots: {
        default: () => h(VideoPlayer, { status: 'running', progress: 50 })
      }
    })
    expect(view.getByRole('group', { name: 'Vídeo' })).toBeTruthy()
    expect(view.getByText('Gerando vídeo')).toBeTruthy()
  })

  it('keeps the time left to right and passes axe under rtl', async () => {
    const view = render(ConfigProvider, {
      props: { locale: 'en-US', dir: 'rtl', catalogs: LOCALES },
      slots: { default: () => h(Default) }
    })
    expect(view.getByTestId(`${TEST_ID}__time`).getAttribute('dir')).toBe('ltr')
    expect(view.getByTestId(`${TEST_ID}__seek`).closest('[dir]')).toHaveAttribute('dir', 'ltr')
    expect(view.getByTestId(`${TEST_ID}__volume`).closest('[dir]')).toHaveAttribute('dir', 'rtl')
    await expectNoA11yViolations(view.container)
  })

  describe('formatTime', () => {
    it('reads m:ss, and h:mm:ss from one hour', () => {
      expect(formatTime(0, plainNumber)).toBe('0:00')
      expect(formatTime(65.7, plainNumber)).toBe('1:05')
      expect(formatTime(3725, plainNumber)).toBe('1:02:05')
      expect(formatTime(Number.NaN, plainNumber)).toBe('0:00')
      expect(formatTime(-4, plainNumber)).toBe('0:00')
    })
  })
})
