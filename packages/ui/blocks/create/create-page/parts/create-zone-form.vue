<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import Field from '@aziontech/ui/field'
  import IconButton from '@aziontech/ui/icon-button'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'
  import Tag from '@aziontech/ui/tag'
  import { toast } from '@aziontech/ui/toast'
  import { useEntryFocus } from '@aziontech/ui/use-entry-focus'
  import { useFilePicker } from '@aziontech/ui/use-file-picker'
  import { computed, reactive, ref } from 'vue'

  import { type CreatePageDomainErrors, validateDomainForm } from '../domain-validation'
  import { PAGE_COPY, type PageCopy } from '../lib/page-copy'
  import { type ParsedZone, parseZoneFile, type ZoneRecord } from '../lib/parse-zone-file'
  import { useCreateForm } from '../use-create-form'
  import CreationFrame from './creation-frame.vue'

  export type { ZoneRecord } from '../lib/parse-zone-file'

  /** The zone Create zone sends. */
  export interface CreateZoneValues {
    /** What the zone is called in the list. */
    name: string
    /** The zone origin. */
    domain: string
    /** Whether DNSSEC signs its answers. */
    dnssec: boolean
    /** Whether it answers authoritative DNS queries. */
    active: boolean
    /** The imported records to create with it. */
    records: ZoneRecord[]
  }

  export interface CreateZoneFormProps {
    /** The values the form starts from, the records of a zone file already read included. Left out, it starts blank. */
    defaultValues?: Partial<CreateZoneValues>
    /** Where the starting records came from, named in the hint of Records; empty reads the imported zone file. */
    recordsSource?: string
    /** The create request is in flight: the form locks and Save spins. */
    loading?: boolean
    /** Why the create request failed, shown in an inline error with Try again under the page title. */
    error?: string
    /** The signed-in account, the avatar label; empty shows a neutral avatar. */
    account?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<PageCopy>
    /** Where the list breadcrumb links. */
    listHref?: string
    /** Where the Home breadcrumb links. */
    homeHref?: string
  }

  const props = withDefaults(defineProps<CreateZoneFormProps>(), {
    defaultValues: () => ({}),
    recordsSource: '',
    loading: false,
    error: '',
    account: '',
    listHref: '/edge-dns',
    homeHref: '/home',
    labels: () => ({})
  })

  const emit = defineEmits<{
    submit: [event: Event, values: CreateZoneValues]
    cancel: [event: MouseEvent | KeyboardEvent]
  }>()

  const copy = computed<PageCopy>(() => ({ ...PAGE_COPY, ...props.labels }))
  const breadcrumb = computed(() => [
    { label: copy.value.edgeDns, href: props.listHref },
    { label: copy.value.createZone }
  ])

  const start: Partial<CreateZoneValues> = props.defaultValues
  const form = reactive({
    name: start.name ?? '',
    domain: start.domain ?? '',
    dnssec: start.dnssec ?? false,
    active: start.active ?? true
  })
  const errors = reactive<CreatePageDomainErrors>({
    name: '',
    nameKind: 'required',
    domain: '',
    domainKind: 'required'
  })
  const advancedOpen = ref(false)
  const zoneFilePicker = useFilePicker({ accept: '.zone,.txt,.db,text/plain' })

  const records = ref<ZoneRecord[]>((start.records ?? []).map((record) => ({ ...record })))
  const importedFrom = ref(
    props.recordsSource || (records.value.length ? copy.value.importedZoneFile : '')
  )

  const RECORD_PREVIEW = 50
  const recordKey = (record: ZoneRecord) => `${record.name}|${record.type}|${record.value}`
  const shownRecords = computed(() => records.value.slice(0, RECORD_PREVIEW))
  const hiddenRecordCount = computed(() => records.value.length - shownRecords.value.length)

  const applyParsed = (parsed: ParsedZone, source: string) => {
    if (parsed.origin) {
      if (!form.domain.trim()) {
        form.domain = parsed.origin
        errors.domain = ''
      }
      if (!form.name.trim()) {
        form.name = parsed.origin
        errors.name = ''
      }
    }
    const seen = new Set(records.value.map(recordKey))
    const fresh = parsed.records.filter((record) => {
      const key = recordKey(record)
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
    records.value = [...records.value, ...fresh]
    importedFrom.value = source
    const count = fresh.length
    toast.success(
      copy.value.importedFromSource(count, source),
      parsed.origin ? { description: copy.value.zoneOrigin(parsed.origin) } : undefined
    )
  }

  const openImport = async () => {
    const [file] = await zoneFilePicker.open()
    if (!file) return
    const parsed = parseZoneFile(await file.text())
    if (!parsed.records.length) {
      toast.error(copy.value.noRecordsFound(file.name), {
        description: copy.value.noRecordsDescription
      })
      return
    }
    applyParsed(parsed, copy.value.quotedFile(file.name))
  }

  const onDomainPaste = (event: ClipboardEvent) => {
    const parsed = parseZoneFile(event.clipboardData?.getData('text/plain') ?? '')
    if (!parsed.records.length) return
    event.preventDefault()
    applyParsed(parsed, copy.value.pastedZoneFile)
  }

  const restoreSource = (source: string) => {
    if (!importedFrom.value) importedFrom.value = source
  }

  const removeRecord = (index: number) => {
    const source = importedFrom.value
    const [record] = records.value.splice(index, 1)
    if (!records.value.length) importedFrom.value = ''
    if (!record) return
    const undo = () => {
      if (records.value.some((entry) => recordKey(entry) === recordKey(record))) return
      records.value.splice(Math.min(index, records.value.length), 0, record)
      restoreSource(source)
    }
    toast.info(copy.value.recordRemoved(record.type, record.name), {
      action: { label: copy.value.undo, onClick: undo }
    })
  }

  const discardImport = () => {
    const discarded = [...records.value]
    const source = importedFrom.value
    records.value = []
    importedFrom.value = ''
    const undo = () => {
      const restored = new Set(discarded.map(recordKey))
      records.value = [
        ...discarded,
        ...records.value.filter((record) => !restored.has(recordKey(record)))
      ]
      restoreSource(source)
    }
    toast.info(copy.value.recordsDiscarded(discarded.length), {
      action: { label: copy.value.undo, onClick: undo }
    })
  }

  const nameEl = ref<InstanceType<typeof Input> | null>(null)

  const formEl = ref<HTMLFormElement | null>(null)

  const { guard, failure, attempt, submitting, submitButton, leave, submit } = useCreateForm({
    source: () => ({ form, records: records.value }),
    formEl,
    shortcutLabel: () => copy.value.createZone,
    copy,
    validate: () => validateDomainForm(form, errors, copy.value),
    loading: () => props.loading,
    error: () => props.error,
    onSubmit: (event) =>
      emit('submit', event, {
        ...form,
        name: form.name.trim(),
        domain: form.domain.trim(),
        records: records.value.map((record) => ({ ...record }))
      }),
    onCancel: (event) => emit('cancel', event)
  })

  useEntryFocus(() => nameEl.value?.focus())
</script>

<template>
  <CreationFrame
    :home-href="homeHref"
    :account-label="account"
    data-block="create/create-page"
    :back-label="copy.backToEdgeDns"
    :breadcrumb="breadcrumb"
    :title="copy.createZone"
    :description="copy.zoneDescription"
    title-id="create-zone-title"
    :submit-label="copy.save"
    :submitting="submitting"
    :failure="failure"
    :attempt="attempt"
    :failure-title="copy.zoneError"
    :labels="labels"
    :submit-button="submitButton"
    :guard="guard"
    :bind-form="(element) => (formEl = element)"
    @leave="leave"
    @submit="submit"
  >
    <SettingsGroup
      :label="copy.general"
      :hint="copy.zoneGeneralHint"
    >
      <Card :padded="false">
        <template #default>
          <Item.List>
            <SettingsRow
              required
              stackable
              :title="copy.nameTitle"
              :description="copy.zoneNameDescription"
            >
              <Field :invalid="!!errors.name">
                <Input
                  ref="nameEl"
                  v-model="form.name"
                  size="large"
                  class="w-full"
                  :aria-label="copy.nameTitle"
                  :placeholder="copy.zoneNamePlaceholder"
                  autocomplete="off"
                  required
                  @update:model-value="errors.name = ''"
                />
                <Field.Error v-if="errors.name">{{ errors.name }}</Field.Error>
              </Field>
            </SettingsRow>
            <SettingsRow
              required
              stackable
              :title="copy.domainName"
              :description="copy.zoneDomainDescription"
            >
              <Field :invalid="!!errors.domain">
                <Input
                  v-model="form.domain"
                  size="large"
                  class="w-full"
                  :aria-label="copy.domainName"
                  :placeholder="copy.domainPlaceholder"
                  autocomplete="off"
                  required
                  @update:model-value="errors.domain = ''"
                  @paste="onDomainPaste"
                />
                <Field.Error v-if="errors.domain">{{ errors.domain }}</Field.Error>
              </Field>
            </SettingsRow>
          </Item.List>
        </template>
      </Card>
    </SettingsGroup>

    <SettingsGroup
      v-if="records.length"
      :label="copy.records"
      :hint="copy.recordsHint(importedFrom)"
    >
      <Card :padded="false">
        <template #default>
          <Item.List :aria-label="copy.importedRecords">
            <Item
              v-for="(record, index) in shownRecords"
              :key="`${index}-${recordKey(record)}`"
              size="small"
            >
              <Item.Content>
                <Item.Title>
                  <span class="text-label-code-sm">{{ record.name }}</span>
                  <Tag
                    :label="record.type"
                    severity="info"
                    size="small"
                  />
                </Item.Title>
                <Item.Description>
                  <span class="text-label-code-sm">{{ record.value }}</span
                  >{{ copy.recordTtl(record.ttl) }}
                </Item.Description>
              </Item.Content>
              <Item.Actions>
                <IconButton
                  icon="az az-x"
                  variant="ghost"
                  size="medium"
                  :aria-label="copy.removeRecord(record.type, record.name)"
                  @click="removeRecord(index)"
                />
              </Item.Actions>
            </Item>
          </Item.List>
          <p
            v-if="hiddenRecordCount > 0"
            class="m-0 px-(--spacing-md) py-(--spacing-sm) text-body-sm text-(--text-muted)"
          >
            {{ copy.moreRecords(hiddenRecordCount) }}
          </p>
        </template>
        <template #footer>
          <div class="flex min-w-0 flex-wrap items-center justify-between gap-(--spacing-sm)">
            <p class="m-0 text-body-sm text-(--text-muted)">
              {{ copy.recordsToCreate(records.length) }}
            </p>
            <Button
              type="button"
              :label="copy.discardImport"
              variant="ghost"
              size="medium"
              @click="discardImport"
            />
          </div>
        </template>
      </Card>
    </SettingsGroup>

    <SettingsGroup
      :label="copy.advanced"
      v-model:open="advancedOpen"
      icon="az az-settings"
      collapsible
    >
      <Card :padded="false">
        <template #default>
          <Item.List>
            <SettingsRow
              :title="copy.dnssec"
              :description="copy.dnssecDescription"
              :hint="copy.dnssecHint"
              variant="compact"
            >
              <Switch
                v-model="form.dnssec"
                :aria-label="copy.enableDnssec"
              />
            </SettingsRow>
            <SettingsRow
              :title="copy.active"
              :description="copy.zoneActiveDescription"
              variant="compact"
            >
              <Switch
                v-model="form.active"
                :aria-label="copy.active"
              />
            </SettingsRow>
          </Item.List>
        </template>
      </Card>
    </SettingsGroup>
    <template #save-bar-leading>
      <div class="flex min-w-0 items-center gap-(--spacing-sm)">
        <Button
          type="button"
          :label="copy.importLabel"
          variant="outline"
          size="medium"
          icon="az az-upload"
          class="shrink-0"
          @click="openImport"
        />
        <p class="min-w-0 text-body-sm text-(--text-muted) max-sm:hidden">
          {{ copy.pasteHint }}
        </p>
      </div>
    </template>
  </CreationFrame>
</template>
