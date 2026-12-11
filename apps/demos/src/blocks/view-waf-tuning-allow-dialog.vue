<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import DialogContent from '@aziontech/ui/dialog-content'
  import DialogDescription from '@aziontech/ui/dialog-description'
  import Dialog from '@aziontech/ui/dialog-root'
  import DialogTitle from '@aziontech/ui/dialog-title'
  import Field from '@aziontech/ui/field'
  import Kbd from '@aziontech/ui/kbd'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import PanelHeader from '@aziontech/ui/panel-header'
  import Textarea from '@aziontech/ui/textarea'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { computed, nextTick, ref, watch } from 'vue'

  import type { WafTuningMatch } from './view-waf-tuning.vue'
  import { WAF_TUNING_COPY, type WafTuningCopy } from './view-waf-tuning.waf-tuning-copy'

  const props = withDefaults(
    defineProps<{
      selected: WafTuningMatch[]
      pathCount: number
      allowing: boolean
      allowError: string
      defaultReason: string
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<WafTuningCopy>
    }>(),
    { labels: () => ({}) }
  )

  const emit = defineEmits<{
    allow: [event: Event, reason: string]
  }>()

  const open = defineModel<boolean>('open', { default: false })

  const copy = computed<WafTuningCopy>(() => ({ ...WAF_TUNING_COPY, ...props.labels }))

  const allowFailed = ref(props.allowError !== '')
  const reason = ref(props.defaultReason)
  const submitted = ref(false)
  const reasonMissing = computed(() => submitted.value && !reason.value.trim())
  const reasonFieldEl = ref<HTMLElement | null>(null)
  const formEl = ref<HTMLFormElement | null>(null)
  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const allowLabel = computed(() =>
    allowFailed.value ? copy.value.tryAgain : copy.value.allowRules
  )

  const allow = (event: Event) => {
    submitted.value = true
    if (props.allowing) return
    if (!reason.value.trim()) {
      nextTick(() => reasonFieldEl.value?.querySelector('textarea')?.focus())
      return
    }
    allowFailed.value = false
    emit('allow', event, reason.value.trim())
  }

  useShortcuts({
    keys: 'meta+enter',
    label: copy.value.allowRules,
    group: copy.value.dialogShortcutGroup,
    element: formEl,
    when: () => open.value && !props.allowing,
    handler: () => formEl.value?.requestSubmit()
  })

  watch(open, (now) => {
    if (!now) return
    reason.value = ''
    submitted.value = false
    allowFailed.value = false
  })

  watch(
    () => props.allowError,
    (next) => {
      allowFailed.value = next !== ''
    }
  )

  watch(
    () => props.allowing,
    (now, before) => {
      if (before && !now && props.allowError) allowFailed.value = true
    }
  )
</script>

<template>
  <Dialog
    v-model:open="open"
    :dismissible="!allowing"
    :closable="!allowing"
    size="medium"
  >
    <DialogContent>
      <form
        ref="formEl"
        class="flex min-h-0 flex-1 flex-col"
        novalidate
        aria-labelledby="waf-allow-title"
        @submit.prevent="allow"
      >
        <PanelHeader class="w-full">
          <DialogTitle id="waf-allow-title">
            {{ copy.allowDialogTitle(selected.length) }}
          </DialogTitle>
        </PanelHeader>
        <PanelBody>
          <div class="flex min-w-0 flex-col gap-(--spacing-lg)">
            <Alert
              v-if="allowFailed"
              severity="danger"
              :label="allowError"
            />
            <DialogDescription>{{ copy.allowDialogDescription(pathCount) }}</DialogDescription>
            <ul class="m-0 flex list-none flex-col gap-(--spacing-2xs) p-0">
              <li
                v-for="row in selected"
                :key="row.ruleId"
                class="flex min-w-0 items-center gap-(--spacing-xs) text-body-sm text-(--text-muted)"
              >
                <span class="shrink-0 tabular-nums text-(--text-default)">{{ row.ruleId }}</span>
                <span class="min-w-0 truncate">{{
                  copy.ruleOnPaths(row.threat, row.paths.length)
                }}</span>
              </li>
            </ul>
            <div ref="reasonFieldEl">
              <Field
                required
                :invalid="reasonMissing"
                :disabled="allowing"
              >
                <Field.Label>{{ copy.reason }}</Field.Label>
                <Textarea
                  v-model="reason"
                  :rows="4"
                />
                <Field.Description>{{ copy.reasonDescription }}</Field.Description>
                <Field.Error v-if="reasonMissing">{{ copy.reasonRequired }}</Field.Error>
              </Field>
            </div>
          </div>
        </PanelBody>
        <PanelFooter
          ><div class="flex w-full flex-col gap-(--spacing-sm) md:flex-row md:justify-end">
            <div class="w-full md:w-fit">
              <Button
                class="w-full"
                type="button"
                :label="copy.cancel"
                variant="outline"
                :disabled="allowing"
                @click="open = false"
              />
            </div>
            <div class="w-full md:w-fit">
              <Button
                class="w-full"
                type="submit"
                variant="primary"
                :loading="allowing"
                :aria-keyshortcuts="shortcutsEnabled ? toAriaKeyshortcuts('meta+enter') : undefined"
              >
                {{ allowLabel }}
                <Kbd
                  meta
                  key-name="enter"
                  size="small"
                  aria-hidden="true"
                />
              </Button>
            </div></div
        ></PanelFooter>
      </form>
    </DialogContent>
  </Dialog>
</template>
