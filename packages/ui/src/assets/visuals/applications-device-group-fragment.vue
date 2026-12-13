<script setup lang="ts">
  import { computed } from 'vue'

  import { useMockupFrames } from '../../components/content/console-mockup/composables/use-mockup-frames'
  import {
    SAMPLE_DEVICE_GROUP,
    SAMPLE_DEVICE_PATTERN
  } from '../../components/content/console-mockup/lib/sample-values'
  import ConsoleMockupShellItem from '../../components/content/console-mockup/parts/console-mockup-shell-item.vue'
  import MockupFragment from '../../components/content/console-mockup/parts/mockup-fragment.vue'
  import FieldDescription from '../../components/input/field/field-description/field-description.vue'
  import FieldLabel from '../../components/input/field/field-label/field-label.vue'
  import Hint from '../../components/input/hint/hint.vue'
  import Input from '../../components/input/input/input.vue'
  import Textarea from '../../components/input/textarea/textarea.vue'
  import { useTranslate } from '../../composables/use-translate'
  import { consoleMockup } from '../../locales/console-mockup/en'

  defineOptions({ name: 'ApplicationsDeviceGroupFragment' })

  const { t } = useTranslate({ consoleMockup })

  interface Props {
    /** Whether this fragment is the one showing. */
    active?: boolean
    /** Whether the pointer is over the fragment's card; the User-Agent expression is typed into the group while it is, and erased after. */
    hovered?: boolean
  }

  const props = withDefaults(defineProps<Props>(), { active: true, hover: false })

  const EXPRESSION = '(Mobile|iPhone|Android|BlackBerry)'

  interface Frame {
    focused: boolean
    typed: number
    forward: number
    back: number
  }

  const FRAMES: Frame[] = [
    { focused: false, typed: 0, forward: 0, back: 0 },
    { focused: true, typed: 0, forward: 260, back: 200 },
    ...Array.from({ length: EXPRESSION.length }, (_, index) => ({
      focused: true,
      typed: index + 1,
      forward: index === 0 ? 520 : 45,
      back: 16
    }))
  ]

  const { frame, step } = useMockupFrames(FRAMES, {
    active: () => props.active,
    hovered: () => props.hovered
  })
  const expression = computed(() => EXPRESSION.slice(0, frame.value.typed))
  const lifted = computed(() => step.value > 0)
</script>

<template>
  <MockupFragment
    :fade="lifted ? 'y' : 'bottom'"
    class="[--console-mockup-fade-edge:14%] [--console-mockup-fade-start:80%]"
    :active="active"
  >
    <div
      :data-lifted="lifted || null"
      class="flex flex-col gap-(--spacing-xl) py-(--spacing-xs) transition-[translate] duration-slow-01 ease-productive-entrance data-lifted:-translate-y-32 motion-reduce:transition-none"
    >
      <ConsoleMockupShellItem :order="0">
        <div class="flex flex-col gap-(--spacing-md)">
          <div class="flex items-center gap-(--spacing-2xs)">
            <span class="text-heading-2xs text-(--text-default)">{{
              t('consoleMockup.appVersionGeneral')
            }}</span>
            <Hint
              content="Names the group in the rules that reference it, so renaming it later means revisiting every rule that uses it."
            />
          </div>
          <div class="flex flex-col gap-(--spacing-xs)">
            <FieldLabel for="device-group-name">{{ t('consoleMockup.name') }}</FieldLabel>
            <Input
              id="device-group-name"
              model-value="mobiledevices"
              size="large"
              monospace
              class="w-full"
              :placeholder="SAMPLE_DEVICE_GROUP"
              :aria-label="t('consoleMockup.name')"
            />
            <FieldDescription>{{ t('consoleMockup.lowercaseNameHint') }}</FieldDescription>
          </div>
        </div>
      </ConsoleMockupShellItem>

      <ConsoleMockupShellItem :order="1">
        <div class="flex flex-col gap-(--spacing-md)">
          <div class="flex items-center gap-(--spacing-2xs)">
            <span class="text-heading-2xs text-(--text-default)">{{
              t('consoleMockup.matchUserAgent')
            }}</span>
            <Hint
              content="Every request whose User-Agent header matches this expression belongs to the group."
            />
          </div>
          <div class="flex flex-col gap-(--spacing-xs)">
            <FieldLabel for="device-group-expression">{{
              t('consoleMockup.regularExpression')
            }}</FieldLabel>
            <span
              :data-focused="frame.focused || null"
              class="flex rounded-(--shape-control) ring-offset-2 ring-offset-(--bg-surface) data-focused:ring-2 data-focused:ring-(--ring-color)"
            >
              <Textarea
                id="device-group-expression"
                :model-value="expression"
                monospace
                class="w-full"
                :placeholder="SAMPLE_DEVICE_PATTERN"
                :aria-label="t('consoleMockup.regularExpression')"
              />
            </span>
            <FieldDescription>{{ t('consoleMockup.userAgentPatternHint') }}</FieldDescription>
          </div>
        </div>
      </ConsoleMockupShellItem>
    </div>
  </MockupFragment>
</template>
