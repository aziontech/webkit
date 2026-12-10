<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import FieldError from '@aziontech/ui/field-error'
  import IconButton from '@aziontech/ui/icon-button'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'
  import Tag from '@aziontech/ui/tag'
  import { toast } from '@aziontech/ui/toast'
  import { useFilePicker } from '@aziontech/ui/use-file-picker'
  import { computed, onMounted, reactive, ref } from 'vue'

  import { type CreatePageDomainErrors, validateDomainForm } from '../domain-validation'
  import { PAGE_COPY, type PageCopy } from '../lib/page-copy'
  import { useCreateForm } from '../use-create-form'
  import CreationFrame from './creation-frame.vue'

  interface ZoneRecord {
    name: string
    type: string
    value: string
    ttl: number
  }

  interface ParsedZone {
    origin: string
    records: ZoneRecord[]
  }

  export interface CreateZoneFormProps {
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<PageCopy>
  }

  const props = withDefaults(defineProps<CreateZoneFormProps>(), { labels: () => ({}) })

  const copy = computed<PageCopy>(() => ({ ...PAGE_COPY, ...props.labels }))
  const breadcrumb = computed(() => [
    { label: copy.value.edgeDns, href: '/edge-dns' },
    { label: copy.value.createZone }
  ])

  const form = reactive({ name: 'example.com', domain: 'example.com', dnssec: false, active: true })
  const errors = reactive<CreatePageDomainErrors>({
    name: '',
    nameKind: 'required',
    domain: '',
    domainKind: 'required'
  })
  const advancedOpen = ref(false)
  const zoneFilePicker = useFilePicker({ accept: '.zone,.txt,.db,text/plain' })

  const records = ref<ZoneRecord[]>([
    { name: '@', type: 'A', value: '192.0.2.10', ttl: 3600 },
    { name: 'www', type: 'CNAME', value: 'example.com.', ttl: 3600 },
    { name: 'api', type: 'A', value: '198.51.100.24', ttl: 300 },
    { name: '@', type: 'MX', value: '10 mail.example.com.', ttl: 3600 },
    { name: '@', type: 'TXT', value: '"v=spf1 include:_spf.example.com ~all"', ttl: 3600 }
  ])
  const importedFrom = ref(copy.value.quotedFile('example.com.zone'))

  const RECORD_TYPES = ['A', 'AAAA', 'CNAME', 'MX', 'TXT', 'SRV', 'CAA', 'PTR', 'NS', 'SOA']
  const KEPT_BY_PROVIDER = ['SOA', 'NS']

  const parseZoneFile = (text: string): ParsedZone => {
    let origin = ''
    let ttl = 3600
    const parsed: ZoneRecord[] = []
    for (const raw of text.split(/\r?\n/)) {
      const line = raw.replace(/;.*$/, '').trim()
      if (!line) continue
      const parts = line.split(/\s+/)
      if (parts[0] === '$ORIGIN') {
        origin = (parts[1] ?? '').replace(/\.$/, '')
        continue
      }
      if (parts[0] === '$TTL') {
        ttl = Number.parseInt(parts[1] ?? '', 10) || ttl
        continue
      }
      const typeAt = parts.findIndex((part, index) => index > 0 && RECORD_TYPES.includes(part))
      if (typeAt < 1) continue
      const type = parts[typeAt]
      if (KEPT_BY_PROVIDER.includes(type)) continue
      const recordTtl = parts.slice(1, typeAt).find((part) => /^\d+$/.test(part))
      parsed.push({
        name: parts[0],
        type,
        value: parts.slice(typeAt + 1).join(' '),
        ttl: recordTtl ? Number(recordTtl) : ttl
      })
    }
    return { origin, records: parsed }
  }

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

  const restoreRecords = (snapshot: ZoneRecord[], source: string) => {
    records.value = snapshot
    importedFrom.value = source
  }

  const removeRecord = (index: number) => {
    const snapshot = [...records.value]
    const source = importedFrom.value
    const [record] = records.value.splice(index, 1)
    if (!records.value.length) importedFrom.value = ''
    if (!record) return
    toast.info(copy.value.recordRemoved(record.type, record.name), {
      action: { label: copy.value.undo, onClick: () => restoreRecords(snapshot, source) }
    })
  }

  const discardImport = () => {
    const snapshot = [...records.value]
    const source = importedFrom.value
    const count = snapshot.length
    records.value = []
    importedFrom.value = ''
    toast.info(copy.value.recordsDiscarded(count), {
      action: { label: copy.value.undo, onClick: () => restoreRecords(snapshot, source) }
    })
  }

  const nameEl = ref<InstanceType<typeof Input> | null>(null)

  const formEl = ref<HTMLFormElement | null>(null)

  const { guard, failure, submitting, submitButton, leave, submit } = useCreateForm({
    source: () => ({ form, records: records.value }),
    formEl,
    shortcutLabel: () => copy.value.createZone,
    copy,
    validate: () => validateDomainForm(form, errors, copy.value),
    onCreated: () => toast.success(copy.value.zoneCreated(form.domain.trim()))
  })

  onMounted(() => nameEl.value?.focus())
</script>

<template>
  <CreationFrame
    :back-label="copy.backToEdgeDns"
    :breadcrumb="breadcrumb"
    :title="copy.createZone"
    :description="copy.zoneDescription"
    title-id="create-zone-title"
    :submit-label="copy.save"
    :submitting="submitting"
    :failure="failure"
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
              <Input
                ref="nameEl"
                v-model="form.name"
                size="large"
                class="w-full"
                :aria-label="copy.nameTitle"
                :placeholder="copy.zoneNamePlaceholder"
                autocomplete="off"
                required
                :invalid="!!errors.name"
                :aria-describedby="errors.name ? 'create-zone-name-message' : undefined"
                @update:model-value="errors.name = ''"
              />
              <FieldError
                v-if="errors.name"
                id="create-zone-name-message"
                >{{ errors.name }}</FieldError
              >
            </SettingsRow>
            <SettingsRow
              required
              stackable
              :title="copy.domainName"
              :description="copy.zoneDomainDescription"
            >
              <Input
                v-model="form.domain"
                size="large"
                class="w-full"
                :aria-label="copy.domainName"
                :placeholder="copy.domainPlaceholder"
                autocomplete="off"
                required
                :invalid="!!errors.domain"
                :aria-describedby="errors.domain ? 'create-zone-domain-message' : undefined"
                @update:model-value="errors.domain = ''"
                @paste="onDomainPaste"
              />
              <FieldError
                v-if="errors.domain"
                id="create-zone-domain-message"
                >{{ errors.domain }}</FieldError
              >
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
                  <span class="text-label-code-sm">{{ record.value }}</span>
                  {{ copy.recordTtl(record.ttl) }}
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
              :description="copy.zoneDnssecDescription"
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
