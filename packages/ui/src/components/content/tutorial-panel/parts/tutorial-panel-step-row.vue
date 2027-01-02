<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'
  import Button from '../../../action/button/button.vue'

  defineOptions({
    name: 'TutorialPanelStepRow',
    inheritAttrs: false
  })

  interface Props {
    /** What the reader does. */
    title: string
    /** The step's instructions, shown only while `elsewhere`. */
    content?: string
    /** The step the reader is on; renders aria-current="step". */
    active?: boolean
    /** The step's hotspot is not on the page; shows the instructions and the moves here. */
    elsewhere?: boolean
    /** The tutorial's first step; hides Previous. */
    first?: boolean
    /** The tutorial's last step; Next reads Finish. */
    last?: boolean
    /** The app opens the page of a step; offers the button that asks for it. */
    openable?: boolean
  }

  withDefaults(defineProps<Props>(), {
    content: '',
    active: false,
    elsewhere: false,
    first: false,
    last: false,
    openable: false
  })

  const emit = defineEmits<{
    next: [event: Event]
    previous: [event: Event]
    open: [event: Event]
  }>()

  const attrs = useAttrs()
  const { t } = useTranslate({ tutorialPanel: en.tutorialPanel })

  const testId = computed<string>(() => {
    const id = attrs['data-testid']
    return typeof id === 'string' ? id : 'tutorial-panel-step-row'
  })
</script>

<template>
  <li
    data-slot="tutorial-step"
    v-bind="$attrs"
    :data-testid="testId"
    :tabindex="active ? -1 : undefined"
    :aria-current="active ? 'step' : undefined"
    class="group/step flex flex-col gap-(--spacing-xs) outline-none"
  >
    <span
      class="text-body-sm text-(--text-muted) group-aria-[current=step]/step:text-label-md group-aria-[current=step]/step:text-(--text-default)"
    >
      {{ title }}
    </span>
    <div
      v-if="elsewhere"
      :data-testid="`${testId}__elsewhere`"
      class="flex flex-col gap-(--spacing-xs) text-body-sm text-(--text-muted)"
    >
      <p v-if="content">{{ content }}</p>
      <p>{{ t('tutorialPanel.stepElsewhere') }}</p>
      <div
        v-if="openable"
        class="flex pointer-coarse:mb-(--spacing-xs)"
      >
        <Button
          :label="t('tutorialPanel.stepOpen')"
          variant="primary"
          size="small"
          :data-testid="`${testId}__open`"
          @click="(event: Event) => emit('open', event)"
        />
      </div>
      <div class="flex flex-wrap items-center gap-(--spacing-xs)">
        <Button
          v-if="!first"
          :label="t('tutorialPanel.hotspotPrevious')"
          variant="outline"
          size="small"
          :data-testid="`${testId}__previous`"
          @click="(event: Event) => emit('previous', event)"
        />
        <Button
          :label="last ? t('tutorialPanel.hotspotFinish') : t('tutorialPanel.hotspotNext')"
          :variant="openable ? 'outline' : 'primary'"
          size="small"
          :data-testid="`${testId}__next`"
          @click="(event: Event) => emit('next', event)"
        />
      </div>
    </div>
  </li>
</template>
