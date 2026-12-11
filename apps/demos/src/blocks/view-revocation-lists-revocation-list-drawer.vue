<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import DrawerContent from '@aziontech/ui/drawer-content'
  import Drawer from '@aziontech/ui/drawer-root'
  import DrawerTitle from '@aziontech/ui/drawer-title'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import Kbd from '@aziontech/ui/kbd'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import PanelHeader from '@aziontech/ui/panel-header'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import Textarea from '@aziontech/ui/textarea'
  import { useAnnouncer } from '@aziontech/ui/use-announcer'
  import { useFilePicker } from '@aziontech/ui/use-file-picker'
  import { useLocale } from '@aziontech/ui/use-locale'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { useUnsavedChanges } from '@aziontech/ui/use-unsaved-changes'
  import { focusFirstInvalid } from '@aziontech/ui/utils/focus-invalid'
  import { parsePemRevocationList } from '@aziontech/ui/utils/pem'
  import { computed, nextTick, reactive, ref, watch } from 'vue'

  import { readRevocationListFile, revocationListErrors } from './view-revocation-lists.revocation-list-form'
  import { REVOCATION_LISTS_COPY, type RevocationListsCopy } from './view-revocation-lists.revocation-lists-copy'
  import type { RevocationList, RevocationListValues } from './view-revocation-lists.vue'
  import RevocationListFacts from './view-revocation-lists-revocation-list-facts.vue'

  export interface RevocationListDrawerProps {
    /** The list being replaced; null creates a new one. */
    replacing?: RevocationList | null
    /** The names already in use, checked case-insensitively. */
    takenNames?: string[]
    /** The save is in flight: the form locks and the button spins. */
    loading?: boolean
    /** Why the save failed, shown above the footer; the form keeps its values. */
    error?: string
    /** The time expiry is computed against, in milliseconds. */
    now: number
    /** The list pasted when the drawer opens, for a preview. */
    defaultPem?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<RevocationListsCopy>
  }

  const props = withDefaults(defineProps<RevocationListDrawerProps>(), {
    replacing: null,
    takenNames: () => [],
    loading: false,
    error: '',
    defaultPem: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    submit: [event: Event, values: RevocationListValues]
  }>()

  const open = defineModel<boolean>('open', { default: false })

  const { formatDate } = useLocale()
  const copy = computed<RevocationListsCopy>(() => ({ ...REVOCATION_LISTS_COPY, ...props.labels }))
  const { announce } = useAnnouncer()
  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const picker = useFilePicker({
    accept: '.crl,.pem,.der,application/pkix-crl,application/x-pem-file'
  })

  const blank = () => ({ name: '', pem: props.defaultPem })
  const form = reactive(blank())
  const submitted = ref(false)
  const uploadError = ref('')
  const formEl = ref<HTMLFormElement | null>(null)

  const title = computed(() =>
    props.replacing
      ? copy.value.replaceTitle(props.replacing.name)
      : copy.value.createRevocationList
  )
  const parsed = computed(() => parsePemRevocationList(form.pem))
  const readable = computed(() => (parsed.value && !parsed.value.invalid ? parsed.value : null))
  const dateOnly = (date: Date) => formatDate(date, { dateStyle: 'medium', timeZone: 'UTC' })
  const errors = computed(() =>
    submitted.value
      ? revocationListErrors({
          ...form,
          parsed: parsed.value,
          replacing: props.replacing,
          takenNames: props.takenNames,
          now: props.now,
          formatDate: dateOnly,
          copy: copy.value
        })
      : {}
  )

  const guard = useUnsavedChanges(() => form, {
    onDiscard: (baseline) => Object.assign(form, baseline),
    enabled: () => open.value && !props.loading
  })

  watch(
    open,
    (isOpen) => {
      if (!isOpen) return
      Object.assign(form, blank())
      submitted.value = false
      uploadError.value = ''
      nextTick(() => guard.commit())
    },
    { immediate: true }
  )

  const onOpenChange = async (next: boolean) => {
    if (next || (await guard.confirmLeave())) open.value = next
  }

  const upload = async () => {
    const [file] = await picker.open()
    if (!file) return
    try {
      form.pem = await readRevocationListFile(file)
      uploadError.value = ''
    } catch {
      uploadError.value = copy.value.uploadError(file.name)
      announce(uploadError.value)
      return
    }
    const list = readable.value
    announce(
      list ? copy.value.uploadedFrom(file.name, list.issuer) : copy.value.uploaded(file.name)
    )
  }

  const submit = async (event: Event) => {
    if (props.loading) return
    submitted.value = true
    const list = readable.value
    if (Object.keys(errors.value).length || !list) {
      await nextTick()
      focusFirstInvalid(formEl.value)
      return
    }
    emit('submit', event, {
      name: props.replacing?.name ?? form.name.trim(),
      pem: form.pem.trim(),
      issuer: list.issuer,
      lastUpdate: list.lastUpdate,
      nextUpdate: list.nextUpdate,
      number: list.number,
      revokedCount: list.revoked.length
    })
  }

  useShortcuts({
    keys: 'meta+enter',
    label: () => title.value,
    group: () => copy.value.shortcutGroup,
    element: formEl,
    when: () => open.value && !props.loading,
    handler: () => formEl.value?.requestSubmit()
  })
</script>

<template>
  <Drawer
    data-block="view/view-revocation-lists"
    :open="open"
    size="large"
    side="end"
    @update:open="onOpenChange"
  >
    <DrawerContent>
      <form
        ref="formEl"
        class="flex min-h-0 flex-1 flex-col"
        :aria-label="title"
        novalidate
        @submit.prevent="submit"
      >
        <PanelHeader class="w-full">
          <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
            <DrawerTitle>{{ title }}</DrawerTitle>
            <p class="text-body-sm text-(--text-muted)">
              {{
                replacing
                  ? copy.replaceDescription(replacing.issuer, replacing.name)
                  : copy.createDescription
              }}
            </p>
          </div>
        </PanelHeader>

        <PanelBody>
          <fieldset
            class="m-0 flex min-w-0 flex-col border-0 p-0"
            :disabled="loading"
          >
            <legend class="sr-only">{{ title }}</legend>
            <SettingsGroup
              v-if="!replacing"
              :label="copy.general"
              :hint="copy.generalHint"
            >
              <Field
                required
                :invalid="Boolean(errors.name)"
              >
                <Field.Label>{{ copy.name }}</Field.Label>
                <Input
                  v-model="form.name"
                  size="large"
                  autocomplete="off"
                  :spellcheck="false"
                />
                <Field.Description>{{ copy.nameDescription }}</Field.Description>
                <Field.Error v-if="errors.name">{{ errors.name }}</Field.Error>
              </Field>
            </SettingsGroup>

            <SettingsGroup
              :label="copy.revocationList"
              :hint="copy.revocationListHint"
            >
              <div class="flex min-w-0 flex-col gap-(--layout-group-gap)">
                <Field
                  required
                  :invalid="Boolean(errors.pem || uploadError)"
                >
                  <div
                    class="flex min-w-0 flex-wrap items-center justify-between gap-(--spacing-xs)"
                  >
                    <Field.Label>{{ copy.pemLabel }}</Field.Label>
                    <Button
                      type="button"
                      :label="copy.uploadFile"
                      icon="az az-upload"
                      variant="outline"
                      size="small"
                      @click="upload"
                    />
                  </div>
                  <Textarea
                    v-model="form.pem"
                    :rows="8"
                    monospace
                    :spellcheck="false"
                    :placeholder="copy.pemPlaceholder"
                  />
                  <Field.Description>{{ copy.pemDescription }}</Field.Description>
                  <Field.Error v-if="errors.pem || uploadError">{{
                    errors.pem || uploadError
                  }}</Field.Error>
                </Field>

                <section
                  v-if="readable"
                  class="flex min-w-0 flex-col gap-(--spacing-sm) rounded-(--shape-card) border border-(--border-muted) bg-(--bg-surface) p-(--spacing-md)"
                  :aria-label="copy.detailsAriaLabel"
                  data-testid="revocation-list-details"
                >
                  <RevocationListFacts
                    :issuer="readable.issuer || copy.noCommonName"
                    :last-update="readable.lastUpdate"
                    :next-update="readable.nextUpdate"
                    :revoked-count="readable.revoked.length"
                    :number="readable.number"
                    :now="now"
                    :label="copy.detailsAriaLabel"
                    :labels="labels"
                  />
                </section>
              </div>
            </SettingsGroup>
          </fieldset>
        </PanelBody>

        <div
          v-if="error"
          class="px-(--spacing-lg) pb-(--spacing-md)"
        >
          <Alert
            severity="danger"
            :label="error"
          />
        </div>

        <PanelFooter>
          <div class="flex w-full flex-wrap items-center justify-end gap-(--spacing-sm)">
            <Button
              type="button"
              :label="copy.cancel"
              variant="outline"
              size="medium"
              :disabled="loading"
              @click="onOpenChange(false)"
            />
            <Button
              variant="primary"
              size="medium"
              type="submit"
              :loading="loading"
              :aria-keyshortcuts="shortcutsEnabled ? toAriaKeyshortcuts('meta+enter') : undefined"
            >
              {{ replacing ? copy.replaceList : copy.createRevocationList }}
              <Kbd
                meta
                key-name="enter"
                size="small"
                aria-hidden="true"
              />
            </Button>
          </div>
        </PanelFooter>
      </form>
    </DrawerContent>
  </Drawer>

  <ConfirmDialog
    data-block="view/view-revocation-lists"
    v-bind="guard.dialogProps.value"
  >
    <template #actions>
      <Button
        :label="guard.labels.value.keepEditing"
        variant="ghost"
        size="medium"
        data-autofocus
        @click="guard.keepEditing"
      />
      <Button
        :label="guard.labels.value.discard"
        variant="danger"
        size="medium"
        @click="guard.discardAndLeave"
      />
    </template>
  </ConfirmDialog>
</template>
