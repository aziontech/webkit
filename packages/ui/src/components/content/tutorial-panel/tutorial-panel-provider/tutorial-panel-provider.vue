<script setup lang="ts">
  import { computed, onBeforeUnmount, onMounted, provide, ref, watch } from 'vue'

  import { useHasListener } from '../../../../composables/use-has-listener'
  import type { TutorialPanelFlatStep, TutorialPanelTutorial } from '../injection-key'
  import { TutorialPanelInjectionKey } from '../injection-key'
  import {
    claimOpenStep,
    claimOpenStepIfFree,
    openStepOwner,
    releaseOpenStep
  } from '../lib/open-step-owner'

  defineOptions({
    name: 'TutorialPanelProvider',
    inheritAttrs: false
  })

  export interface TutorialPanelProviderProps {
    /** The tutorials the panel lists and the hotspots on the page belong to. */
    tutorials?: TutorialPanelTutorial[]
  }

  const props = withDefaults(defineProps<TutorialPanelProviderProps>(), {
    tutorials: () => []
  })

  const emit = defineEmits<{
    start: [event: Event, id: string]
    exit: [event: Event, id: string]
    complete: [event: Event, id: string]
    /** The reader asked for the page of the current step from the panel. The app opens it. */
    'open-step': [event: Event, step: TutorialPanelFlatStep]
  }>()

  /** Id of the running tutorial; null when none runs. Use with v-model:active-key; unbound, the provider keeps it locally. */
  const activeKey = defineModel<string | null>('activeKey', { default: null })

  /** 0-based index of the current step across the running tutorial's tasks. Use with v-model:step; unbound, the provider keeps it locally. */
  const step = defineModel<number>('step', { default: 0 })

  defineSlots<{
    /** The page: the layout that holds the TutorialPanel and every Hotspot. */
    default(): unknown
  }>()

  const hasListener = useHasListener()
  const dismissed = ref(false)
  const focusRequest = ref(0)
  const hotspots = ref<Record<string, number>>({})
  const ownerId = Symbol('TutorialPanelProvider')
  let focusPending = false

  const tutorials = computed<TutorialPanelTutorial[]>(() => props.tutorials)

  const activeTutorial = computed<TutorialPanelTutorial | null>(
    () => tutorials.value.find((tutorial) => tutorial.id === activeKey.value) ?? null
  )

  const steps = computed<TutorialPanelFlatStep[]>(() => {
    const out: TutorialPanelFlatStep[] = []
    activeTutorial.value?.tasks.forEach((task, taskIndex) => {
      task.steps.forEach((step) => out.push({ ...step, index: out.length, taskIndex }))
    })
    return out
  })

  const currentStep = computed<number>(() => Math.min(Math.max(step.value, 0), steps.value.length))

  const finished = computed<boolean>(
    () =>
      activeTutorial.value !== null &&
      steps.value.length > 0 &&
      currentStep.value >= steps.value.length
  )

  const move = (index: number) => {
    claimOpenStep(ownerId)
    dismissed.value = false
    step.value = index
    focusPending = true
    focusRequest.value += 1
  }

  const claimFocus = () => {
    const pending = focusPending
    focusPending = false
    return pending
  }

  const start = (event: Event, id: string) => {
    activeKey.value = id
    move(0)
    emit('start', event, id)
  }

  const exit = (event: Event) => {
    const id = activeTutorial.value?.id
    activeKey.value = null
    step.value = 0
    dismissed.value = false
    focusPending = false
    releaseOpenStep(ownerId)
    if (id) emit('exit', event, id)
  }

  const goTo = (index: number) => {
    if (!activeTutorial.value || index < 0 || index >= steps.value.length) return
    move(index)
  }

  const next = (event: Event) => {
    if (!activeTutorial.value) return
    const to = currentStep.value + 1
    move(Math.min(to, steps.value.length))
    if (to >= steps.value.length) emit('complete', event, activeTutorial.value.id)
  }

  const previous = () => {
    if (currentStep.value > 0) move(currentStep.value - 1)
  }

  const openStep = (event: Event) => {
    const current = steps.value[currentStep.value]
    if (!current) return
    move(current.index)
    emit('open-step', event, current)
  }

  onMounted(() => {
    if (activeTutorial.value) claimOpenStepIfFree(ownerId)
  })

  watch([() => activeTutorial.value?.id, step], ([id, index], [previousId, previousIndex]) => {
    if (id === previousId) return
    dismissed.value = false
    if (id && previousId && index === previousIndex) step.value = 0
    if (id) claimOpenStepIfFree(ownerId)
    else releaseOpenStep(ownerId)
  })

  onBeforeUnmount(() => releaseOpenStep(ownerId))

  provide(TutorialPanelInjectionKey, {
    tutorials,
    active: activeTutorial,
    steps,
    step: currentStep,
    finished,
    dismissed: computed(() => dismissed.value || openStepOwner.value !== ownerId),
    focusRequest: computed(() => focusRequest.value),
    claimFocus,
    start,
    exit,
    goTo,
    next,
    previous,
    openStep,
    canOpenStep: () => hasListener('openStep'),
    dismiss: () => {
      dismissed.value = true
    },
    registerHotspot: (id) => {
      hotspots.value = { ...hotspots.value, [id]: (hotspots.value[id] ?? 0) + 1 }
    },
    unregisterHotspot: (id) => {
      const count = (hotspots.value[id] ?? 1) - 1
      const nextMap = { ...hotspots.value }
      if (count > 0) nextMap[id] = count
      else delete nextMap[id]
      hotspots.value = nextMap
    },
    hasHotspot: (id) => (hotspots.value[id] ?? 0) > 0
  })
</script>

<template>
  <slot />
</template>
