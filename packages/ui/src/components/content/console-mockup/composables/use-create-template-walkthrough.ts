import { type Ref, ref, watch } from 'vue'

import {
  CREATE_TEMPLATE_APP_NAME,
  type WorkloadCreateTemplateStage
} from '../lib/workload-create-template-data'
import {
  type MockupCursorPosition,
  type MockupCursorTarget,
  useMockupCursor
} from './use-mockup-cursor'
import { type SceneWait, typeInto, useSceneScript } from './use-scene-script'

export interface CreateTemplateWalkthroughOptions {
  bodyEl: Ref<globalThis.HTMLElement | null>
  overlayEl: Ref<globalThis.HTMLElement | null>
  active: () => boolean
  paused: () => boolean
}

export interface UseCreateTemplateWalkthroughReturn {
  stage: Ref<WorkloadCreateTemplateStage>
  pressed: Ref<boolean>
  hovered: Ref<string>
  name: Ref<string>
  run: Ref<number>
  deployed: Ref<boolean>
  loaded: Ref<boolean>
  position: Readonly<Ref<MockupCursorPosition>>
}

const REST: MockupCursorTarget = { key: 'page', x: 0.86, y: 0.9 }
const DOMAIN_LINK: MockupCursorTarget = { key: 'domain', x: 0.6, y: 0.6 }

interface WalkthroughState {
  stage: Ref<WorkloadCreateTemplateStage>
  target: Ref<MockupCursorTarget>
  pressed: Ref<boolean>
  hovered: Ref<string>
  name: Ref<string>
  run: Ref<number>
  deployed: Ref<boolean>
  loaded: Ref<boolean>
}

function show(state: WalkthroughState, stage: WorkloadCreateTemplateStage, done: boolean) {
  state.stage.value = stage
  state.target.value = done ? DOMAIN_LINK : REST
  state.pressed.value = false
  state.hovered.value = ''
  state.name.value = done ? CREATE_TEMPLATE_APP_NAME : ''
  state.deployed.value = done
  state.loaded.value = done
}

async function click(state: WalkthroughState, wait: SceneWait) {
  state.pressed.value = true
  await wait(160)
  state.pressed.value = false
  await wait(120)
}

async function pick(
  state: WalkthroughState,
  wait: SceneWait,
  key: string,
  next: WorkloadCreateTemplateStage
) {
  state.target.value = { key, x: 0.55, y: 0.55 }
  await wait(800)
  state.hovered.value = key
  await wait(300)
  await click(state, wait)
  state.hovered.value = ''
  state.stage.value = next
  await wait(420)
}

async function fillName(state: WalkthroughState, wait: SceneWait) {
  state.target.value = { key: 'name', x: 0.3, y: 0.55 }
  await wait(700)
  await click(state, wait)
  await typeInto(wait, CREATE_TEMPLATE_APP_NAME, (text) => (state.name.value = text), {
    step: 1,
    every: 60
  })
  await wait(300)
}

async function play(state: WalkthroughState, wait: SceneWait) {
  await pick(state, wait, 'create', 'templates')
  await pick(state, wait, 'template-javascript', 'configure')
  await fillName(state, wait)
  await pick(state, wait, 'deploy', 'deploying')
  state.target.value = REST
  state.run.value += 1
  while (!state.deployed.value) await wait(120)
  await wait(700)

  state.stage.value = 'live'
  await wait(420)
  state.target.value = DOMAIN_LINK
  await wait(700)
  await click(state, wait)
  await wait(500)
  state.loaded.value = true
}

export function useCreateTemplateWalkthrough({
  bodyEl,
  overlayEl,
  active,
  paused
}: CreateTemplateWalkthroughOptions): UseCreateTemplateWalkthroughReturn {
  const state: WalkthroughState = {
    stage: ref<WorkloadCreateTemplateStage>('home'),
    target: ref<MockupCursorTarget>(REST),
    pressed: ref(false),
    hovered: ref(''),
    name: ref(''),
    run: ref(0),
    deployed: ref(false),
    loaded: ref(false)
  }

  const frameEl = ref<globalThis.HTMLElement | null>(null)
  watch(overlayEl, (element) => {
    frameEl.value = element?.parentElement?.parentElement ?? null
  })
  const { position } = useMockupCursor(frameEl, state.target)

  useSceneScript(bodyEl, {
    lead: 400,
    hold: 4200,
    active,
    paused,
    reset: () => show(state, 'home', false),
    settle: () => show(state, 'live', true),
    play: (wait) => play(state, wait)
  })

  const { target: _target, ...exposed } = state
  return { ...exposed, position }
}
