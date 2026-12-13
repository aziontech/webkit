<script setup lang="ts">
  import { computed } from 'vue'

  import type { MockupCursorTarget } from '../../components/content/console-mockup/composables/use-mockup-cursor'
  import { useMockupFrames } from '../../components/content/console-mockup/composables/use-mockup-frames'
  import { option } from '../../components/content/console-mockup/lib/pick-frames'
  import ConsoleMockupShellItem from '../../components/content/console-mockup/parts/console-mockup-shell-item.vue'
  import MockupFragment from '../../components/content/console-mockup/parts/mockup-fragment.vue'
  import MockupSelect from '../../components/content/console-mockup/parts/mockup-select.vue'
  import FieldDescription from '../../components/input/field/field-description/field-description.vue'
  import FieldLabel from '../../components/input/field/field-label/field-label.vue'
  import Input from '../../components/input/input/input.vue'
  import InputGroupRoot from '../../components/input/input-group/input-group.vue'
  import InputGroupAddon from '../../components/input/input-group/input-group-addon/input-group-addon.vue'
  import NumberInput from '../../components/input/number-input/number-input.vue'
  import Textarea from '../../components/input/textarea/textarea.vue'
  import Link from '../../components/navigation/link/link.vue'
  import { useTranslate } from '../../composables/use-translate'
  import { consoleMockup } from '../../locales/console-mockup/en'

  defineOptions({ name: 'EdgeDnsRecordFragment' })

  const { t } = useTranslate({ consoleMockup })

  interface Props {
    /** Whether this fragment is the one showing. */
    active?: boolean
    /** Whether the pointer is over the fragment's card; the record type is picked from its list while it is, and set back after. */
    hovered?: boolean
  }

  const props = withDefaults(defineProps<Props>(), { active: true, hover: false })

  const RECORD_TYPES = computed(() => [
    {
      label: t('consoleMockup.recordA'),
      placeholder: '192.0.2.1',
      helper: t('consoleMockup.acceptsIpv4')
    },
    {
      label: t('consoleMockup.recordAaaa'),
      placeholder: '2001:db8::1',
      helper: t('consoleMockup.acceptsIpv6')
    },
    {
      label: t('consoleMockup.recordCname'),
      placeholder: 'example.com',
      helper: t('consoleMockup.acceptsHostname')
    },
    {
      label: t('consoleMockup.recordMx'),
      placeholder: '10 mail.example.com',
      helper: t('consoleMockup.acceptsMailServer')
    },
    {
      label: t('consoleMockup.recordTxt'),
      placeholder: 'v=spf1 include:example.com ~all',
      helper: t('consoleMockup.acceptsFreeText')
    },
    {
      label: t('consoleMockup.recordNs'),
      placeholder: 'ns1.example.com',
      helper: t('consoleMockup.acceptsNameserver')
    }
  ])

  const TYPE_LABELS = computed(() => RECORD_TYPES.value.map((type) => type.label))

  interface Frame {
    cursor: MockupCursorTarget
    press: boolean
    focused: boolean
    open: boolean
    highlight: number
    type: number
    forward: number
    back: number
  }

  const IDLE: MockupCursorTarget = { key: 'record-type', x: 0.86, y: 1.9 }
  const TRIGGER: MockupCursorTarget = { key: 'record-type', x: 0.35, y: 0.6 }

  const REST = {
    cursor: IDLE,
    press: false,
    focused: false,
    open: false,
    highlight: -1,
    type: 0
  }

  const PICKING = { ...REST, focused: true, open: true }
  const PICKED = { ...REST, type: 2 }

  const FRAMES: Frame[] = [
    { ...REST, forward: 0, back: 0 },
    { ...REST, cursor: TRIGGER, forward: 120, back: 420 },
    { ...REST, cursor: TRIGGER, press: true, focused: true, forward: 480, back: 160 },
    { ...PICKING, cursor: option(1), highlight: 1, forward: 160, back: 300 },
    { ...PICKING, cursor: option(2), highlight: 2, forward: 460, back: 420 },
    { ...PICKING, cursor: option(2), highlight: 2, press: true, forward: 420, back: 120 },
    { ...PICKING, cursor: option(2), highlight: 2, press: true, type: 2, forward: 120, back: 220 },
    { ...PICKED, cursor: option(2), focused: true, forward: 200, back: 260 },
    { ...PICKED, forward: 260, back: 160 }
  ]

  const DOCS_HREF = 'https://www.azion.com/en/documentation/products/secure/edge-dns/'

  const { frame } = useMockupFrames(FRAMES, {
    active: () => props.active,
    hovered: () => props.hovered
  })

  const selected = computed(() => RECORD_TYPES.value[frame.value.type])
</script>

<template>
  <MockupFragment
    class="[--console-mockup-fade-start:74%]"
    :active="active"
    :cursor="frame.cursor"
    cursor-name="Alex"
    :pressed="frame.press"
  >
    <div class="flex flex-col gap-(--spacing-lg) py-(--spacing-xs)">
      <ConsoleMockupShellItem :order="0">
        <div class="flex flex-col gap-(--spacing-xs)">
          <FieldLabel for="edge-dns-record-name">{{ t('consoleMockup.name') }}</FieldLabel>
          <InputGroupRoot>
            <Input
              id="edge-dns-record-name"
              model-value="www"
              size="medium"
              class="flex-1"
              :placeholder="t('consoleMockup.subdomainPlaceholder')"
              :aria-label="t('consoleMockup.name')"
            />
            <InputGroupAddon>.example.com</InputGroupAddon>
          </InputGroupRoot>
          <FieldDescription>{{ t('consoleMockup.rootRecordHint') }}</FieldDescription>
        </div>
      </ConsoleMockupShellItem>

      <ConsoleMockupShellItem
        :order="1"
        :data-state="frame.open ? 'open' : 'closed'"
        class="relative data-[state=open]:z-1"
      >
        <div class="flex flex-col gap-(--spacing-xs)">
          <FieldLabel for="edge-dns-record-type">{{ t('consoleMockup.recordType') }}</FieldLabel>
          <MockupSelect
            :value="selected.label"
            :options="TYPE_LABELS"
            :open="frame.open"
            :highlighted-index="frame.highlight"
            :focused="frame.focused"
            data-cursor="record-type"
            control-id="edge-dns-record-type"
            :aria-label="t('consoleMockup.recordType')"
          />
          <span class="isolate flex">
            <FieldDescription>
              <Link
                :label="t('consoleMockup.recordTypesLink')"
                size="medium"
                :href="DOCS_HREF"
                target="_blank"
              />
            </FieldDescription>
          </span>
        </div>
      </ConsoleMockupShellItem>

      <ConsoleMockupShellItem :order="2">
        <div class="flex flex-col gap-(--spacing-xs)">
          <FieldLabel for="edge-dns-record-ttl">{{
            t('consoleMockup.ttlSecondsLabel')
          }}</FieldLabel>
          <NumberInput
            id="edge-dns-record-ttl"
            :model-value="3600"
            size="medium"
            :aria-label="t('consoleMockup.ttlSeconds')"
          />
          <FieldDescription>{{ t('consoleMockup.ttlHint') }}</FieldDescription>
        </div>
      </ConsoleMockupShellItem>

      <ConsoleMockupShellItem :order="3">
        <div class="flex flex-col gap-(--spacing-xs)">
          <FieldLabel for="edge-dns-record-value">{{ t('consoleMockup.value') }}</FieldLabel>
          <Textarea
            id="edge-dns-record-value"
            class="w-full"
            :placeholder="selected.placeholder"
            :aria-label="t('consoleMockup.value')"
          />
          <FieldDescription>{{ selected.helper }}</FieldDescription>
        </div>
      </ConsoleMockupShellItem>
    </div>
  </MockupFragment>
</template>
