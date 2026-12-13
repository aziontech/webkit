<script setup lang="ts">
  import { computed } from 'vue'

  import Button from '../../components/action/button/button.vue'
  import type { MockupCursorTarget } from '../../components/content/console-mockup/composables/use-mockup-cursor'
  import { useMockupFrames } from '../../components/content/console-mockup/composables/use-mockup-frames'
  import {
    SAMPLE_MODEL,
    SAMPLE_REPOSITORY
  } from '../../components/content/console-mockup/lib/sample-values'
  import ConsoleMockupShellItem from '../../components/content/console-mockup/parts/console-mockup-shell-item.vue'
  import MockupFragment from '../../components/content/console-mockup/parts/mockup-fragment.vue'
  import FieldDescription from '../../components/input/field/field-description/field-description.vue'
  import FieldLabel from '../../components/input/field/field-label/field-label.vue'
  import Input from '../../components/input/input/input.vue'
  import InputGroupRoot from '../../components/input/input-group/input-group.vue'
  import InputGroupAddon from '../../components/input/input-group/input-group-addon/input-group-addon.vue'
  import Select from '../../components/input/select/index'
  import Switch from '../../components/input/switch/switch.vue'
  import { useTranslate } from '../../composables/use-translate'
  import { consoleMockup } from '../../locales/console-mockup/en'

  defineOptions({ name: 'AiInferenceModelFragment' })

  const { t } = useTranslate({ consoleMockup })

  interface Props {
    /** Whether this fragment is the one showing. */
    active?: boolean
    /** Whether the pointer is over the fragment's card; the model is typed into the template setting while it is, and taken back out after. */
    hovered?: boolean
  }

  const props = withDefaults(defineProps<Props>(), { active: true, hover: false })

  const MODEL = 'Qwen/Qwen3-30B-A3B-Instruct-2507-FP8'

  interface Frame {
    cursor: MockupCursorTarget
    press: boolean
    focused: boolean
    typed: number
    forward: number
    back: number
  }

  const IDLE: MockupCursorTarget = { key: 'model', x: 0.82, y: 2.1 }
  const FIELD: MockupCursorTarget = { key: 'model', x: 0.72, y: 0.6 }
  const DEPLOY: MockupCursorTarget = { key: 'deploy', x: 0.62, y: 0.6 }

  const REST = { cursor: IDLE, press: false, focused: false, typed: 0 }
  const TYPED = { ...REST, cursor: FIELD, focused: true, typed: MODEL.length }

  const FRAMES: Frame[] = [
    { ...REST, forward: 0, back: 0 },
    { ...REST, cursor: FIELD, forward: 120, back: 420 },
    { ...REST, cursor: FIELD, press: true, focused: true, forward: 480, back: 160 },
    ...Array.from(MODEL, (_, index) => ({
      ...REST,
      cursor: FIELD,
      focused: true,
      typed: index + 1,
      forward: index === 0 ? 200 : 40,
      back: 14
    })),
    { ...TYPED, cursor: DEPLOY, focused: false, forward: 360, back: 420 }
  ]

  const { frame } = useMockupFrames(FRAMES, {
    active: () => props.active,
    hovered: () => props.hovered
  })

  const model = computed(() => MODEL.slice(0, frame.value.typed))
  const shown = (value: unknown) => String(value)

  const FIELD_RING_CLASS =
    'flex rounded-(--shape-control) ring-(--ring-color) ring-offset-(--bg-surface) transition-shadow duration-fast-02 ease-productive-entrance ' +
    'data-focused:ring-2 data-focused:ring-offset-2 ' +
    'motion-reduce:transition-none'
</script>

<template>
  <MockupFragment
    class="[--console-mockup-fade-start:82%]"
    :active="active"
    :width="480"
    :mobile-width="420"
    :cursor="frame.cursor"
    cursor-name="Jane"
    :pressed="frame.press"
  >
    <div class="flex flex-col gap-(--spacing-lg) py-(--spacing-xs)">
      <ConsoleMockupShellItem :order="0">
        <div class="grid grid-cols-2 items-start gap-(--spacing-lg)">
          <div class="flex flex-col gap-(--spacing-xs)">
            <FieldLabel
              required
              for="ai-inference-scope"
              >{{ t('consoleMockup.scope') }}</FieldLabel
            >
            <Select
              model-value="gab-az"
              size="large"
              :placeholder="t('consoleMockup.selectScope')"
              :display-value="shown"
            >
              <Select.Trigger :aria-label="t('consoleMockup.scope')" />
            </Select>
          </div>

          <div class="flex flex-col gap-(--spacing-xs)">
            <FieldLabel
              required
              for="ai-inference-repo"
              >{{ t('consoleMockup.publicRepositoryName') }}</FieldLabel
            >
            <InputGroupRoot size="large">
              <Input
                id="ai-inference-repo"
                model-value="ai-inference-starter-kit"
                size="large"
                :placeholder="SAMPLE_REPOSITORY"
                class="flex-1"
              />
              <InputGroupAddon>
                <Switch
                  :model-value="true"
                  variant="privacy"
                  :aria-label="t('consoleMockup.repositoryVisibility')"
                />
              </InputGroupAddon>
            </InputGroupRoot>
          </div>
        </div>
      </ConsoleMockupShellItem>

      <ConsoleMockupShellItem :order="1">
        <h3 class="text-heading-2xs text-(--text-default)">
          {{ t('consoleMockup.templateSettings') }}
        </h3>
      </ConsoleMockupShellItem>

      <ConsoleMockupShellItem :order="2">
        <div class="flex flex-col gap-(--spacing-xs)">
          <FieldLabel
            required
            for="ai-inference-model"
            >{{ t('consoleMockup.model') }}</FieldLabel
          >
          <span
            :data-focused="frame.focused || null"
            data-cursor="model"
            :class="FIELD_RING_CLASS"
          >
            <Input
              id="ai-inference-model"
              :model-value="model"
              size="large"
              :placeholder="SAMPLE_MODEL"
              class="flex-1"
              aria-describedby="ai-inference-model-helper"
            />
          </span>
          <FieldDescription id="ai-inference-model-helper">{{
            t('consoleMockup.modelHint')
          }}</FieldDescription>
        </div>
      </ConsoleMockupShellItem>

      <ConsoleMockupShellItem :order="3">
        <span
          data-cursor="deploy"
          class="flex"
        >
          <Button
            class="w-full"
            :label="t('consoleMockup.deploy')"
            variant="primary"
            size="large"
            :disabled="!model"
          />
        </span>
      </ConsoleMockupShellItem>
    </div>
  </MockupFragment>
</template>
