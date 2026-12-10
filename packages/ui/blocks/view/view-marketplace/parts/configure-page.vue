<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import Kbd from '@aziontech/ui/kbd'
  import Link from '@aziontech/ui/link'
  import PageHeader from '@aziontech/ui/page-header'
  import SaveBar from '@aziontech/ui/save-bar'
  import Select from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'
  import { useShortcutsEnabled } from '@aziontech/ui/use-shortcuts'
  import { computed, nextTick, reactive, ref, watch } from 'vue'

  import { sampleWaitingRoomSettings } from '../sample'

  /** The Waiting Room settings the form edits, and the values Save sends. */
  export interface WaitingRoomSettings {
    enabled: boolean
    /** Requests per second let in, as typed. */
    capacity: string
    title: string
    /** Session length in minutes. */
    session: string
  }

  const props = withDefaults(
    defineProps<{
      /** The saved settings; a new value after a save resets what Discard returns to. Left out, the sample renders. */
      settings?: WaitingRoomSettings
      /** The save is in flight: Discard locks and Save spins. */
      loading?: boolean
    }>(),
    { settings: undefined, loading: false }
  )

  const emit = defineEmits<{
    /** A valid Save: run the request, then pass the saved settings back as `settings`. */
    submit: [values: WaitingRoomSettings]
  }>()

  interface FormErrors {
    capacity?: string
    title?: string
  }

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const SESSION_OPTIONS = [
    { value: '5', label: '5 minutes' },
    { value: '15', label: '15 minutes' },
    { value: '30', label: '30 minutes' },
    { value: '60', label: '1 hour' }
  ]

  const saved = computed(() => props.settings ?? sampleWaitingRoomSettings)
  const form = reactive({ ...saved.value })
  const dirty = computed(() => JSON.stringify(form) !== JSON.stringify(saved.value))
  const submitted = ref(false)
  const saving = computed(() => props.loading)
  const formEl = ref<HTMLElement | null>(null)

  const errors = computed((): FormErrors => {
    if (!submitted.value) return {}
    const out: FormErrors = {}
    const capacity = Number(form.capacity)
    if (!form.capacity.trim()) out.capacity = 'Enter the requests per second to let in.'
    else if (!Number.isInteger(capacity) || capacity < 1)
      out.capacity = 'Enter a whole number of 1 or more.'
    if (!form.title.trim()) out.title = 'Enter the title visitors see while they wait.'
    return out
  })

  const discard = () => {
    Object.assign(form, saved.value)
    submitted.value = false
  }

  const save = () => {
    submitted.value = true
    if (saving.value) return
    if (Object.keys(errors.value).length) {
      nextTick(() => formEl.value?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus())
      return
    }
    emit('submit', { ...form })
  }

  watch(saved, (next) => {
    Object.assign(form, next)
    submitted.value = false
  })

  const onSaveShortcut = () => {
    if (!dirty.value || saving.value) return
    save()
  }
</script>

<template>
  <div
    data-block="view/view-marketplace"
    class="layout-boundary"
  >
    <div class="layout-column flex min-h-full flex-col">
      <nav
        aria-label="Breadcrumb"
        class="pt-(--layout-group-gap)"
      >
        <Link
          href="/marketplace/waiting-room"
          label="Back to Waiting Room"
          size="medium"
        />
      </nav>
      <PageHeader
        title="Configure Waiting Room"
        description="Settings of Waiting Room 1.4.0 on storefront. They apply from the next request."
      />

      <form
        ref="formEl"
        class="layout-section-start flex min-w-0 flex-col pb-(--layout-boundary-end)"
        novalidate
        aria-label="Waiting Room settings"
        @submit.prevent="save"
      >
        <Alert
          v-if="Object.keys(errors).length"
          severity="danger"
          label="Some settings need a fix before they can be saved."
        />

        <SettingsGroup
          label="Queue"
          hint="When the queue starts and what visitors see while they wait."
        >
          <div class="flex min-w-0 flex-col gap-(--spacing-lg)">
            <Item.List>
              <SettingsRow
                title="Queue visitors"
                description="Off lets every visitor in and keeps the settings below."
                variant="compact"
              >
                <Switch
                  v-model="form.enabled"
                  aria-label="Queue visitors"
                  :disabled="saving"
                />
              </SettingsRow>
            </Item.List>
            <Field
              required
              :invalid="Boolean(errors.capacity)"
              :disabled="saving || !form.enabled"
            >
              <Field.Label>Capacity</Field.Label>
              <Input
                v-model="form.capacity"
                size="large"
                inputmode="numeric"
                autocomplete="off"
              />
              <Field.Error v-if="errors.capacity">{{ errors.capacity }}</Field.Error>
              <Field.Description v-else
                >Requests per second let through. Above it, new visitors wait in
                line.</Field.Description
              >
            </Field>
            <Field
              required
              :invalid="Boolean(errors.title)"
              :disabled="saving || !form.enabled"
            >
              <Field.Label>Queue page title</Field.Label>
              <Input
                v-model="form.title"
                size="large"
                autocomplete="off"
              />
              <Field.Error v-if="errors.title">{{ errors.title }}</Field.Error>
            </Field>
          </div>
        </SettingsGroup>

        <SettingsGroup
          label="Sessions"
          hint="How long a visitor who got in keeps their place."
        >
          <Field :disabled="saving || !form.enabled">
            <Field.Label>Session length</Field.Label>
            <Select
              v-model="form.session"
              size="large"
            >
              <Select.Trigger class="w-full" />
              <Select.Content>
                <Select.Item
                  v-for="option in SESSION_OPTIONS"
                  :key="option.value"
                  :value="option.value"
                  >{{ option.label }}</Select.Item
                >
              </Select.Content>
            </Select>
            <Field.Description
              >Shorter sessions free places sooner when visitors leave.</Field.Description
            >
          </Field>
        </SettingsGroup>
      </form>

      <SaveBar
        v-if="dirty"
        shortcut="meta+s"
        @save="onSaveShortcut"
      >
        Waiting Room settings changed, not saved yet.
        <template #actions>
          <Button
            type="button"
            label="Discard"
            variant="outline"
            size="medium"
            :disabled="saving"
            @click="discard"
          />
          <Button
            type="button"
            variant="primary"
            size="medium"
            :loading="saving"
            @click="save"
            :aria-keyshortcuts="shortcutsEnabled ? 'Meta+S Control+S' : undefined"
          >
            Save
            <span
              v-if="shortcutsEnabled"
              class="pointer-coarse:hidden"
              aria-hidden="true"
              data-testid="shortcut-hint"
            >
              <Kbd
                meta
                size="small"
                >S</Kbd
              >
            </span>
          </Button>
        </template>
      </SaveBar>
    </div>
  </div>
</template>
