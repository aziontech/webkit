<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import FieldError from '@aziontech/ui/field-error'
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
  <div class="layout-boundary">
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
          class="mb-(--layout-group-gap)"
          label="Some settings need a fix before they can be saved."
        />

        <SettingsGroup
          label="Queue"
          hint="When the queue starts and what visitors see while they wait."
          anchor="queue"
        >
          <Card :padded="false">
            <template #default>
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
                <SettingsRow
                  title="Capacity"
                  required
                  description="Requests per second let through. Above it, new visitors wait in line."
                >
                  <div class="flex w-full flex-col gap-(--spacing-xs)">
                    <Input
                      id="waiting-room-capacity"
                      v-model="form.capacity"
                      size="large"
                      class="w-full"
                      inputmode="numeric"
                      autocomplete="off"
                      aria-label="Capacity"
                      required
                      :invalid="Boolean(errors.capacity)"
                      :aria-describedby="
                        errors.capacity ? 'waiting-room-capacity-error' : undefined
                      "
                      :disabled="saving || !form.enabled"
                    />
                    <FieldError
                      v-if="errors.capacity"
                      id="waiting-room-capacity-error"
                      >{{ errors.capacity }}</FieldError
                    >
                  </div>
                </SettingsRow>
                <SettingsRow
                  title="Queue page title"
                  required
                  description="The heading visitors read while they wait."
                >
                  <div class="flex w-full flex-col gap-(--spacing-xs)">
                    <Input
                      id="waiting-room-title"
                      v-model="form.title"
                      size="large"
                      class="w-full"
                      autocomplete="off"
                      aria-label="Queue page title"
                      required
                      :invalid="Boolean(errors.title)"
                      :aria-describedby="errors.title ? 'waiting-room-title-error' : undefined"
                      :disabled="saving || !form.enabled"
                    />
                    <FieldError
                      v-if="errors.title"
                      id="waiting-room-title-error"
                      >{{ errors.title }}</FieldError
                    >
                  </div>
                </SettingsRow>
              </Item.List>
            </template>
          </Card>
        </SettingsGroup>

        <SettingsGroup
          label="Sessions"
          hint="How long a visitor who got in keeps their place."
          anchor="sessions"
        >
          <Card :padded="false">
            <template #default>
              <Item.List>
                <SettingsRow
                  title="Session length"
                  description="Shorter sessions free places sooner when visitors leave."
                >
                  <Select
                    v-model="form.session"
                    size="large"
                    class="w-full"
                    :disabled="saving || !form.enabled"
                  >
                    <Select.Trigger
                      class="w-full"
                      aria-label="Session length"
                    />
                    <Select.Content>
                      <Select.Item
                        v-for="option in SESSION_OPTIONS"
                        :key="option.value"
                        :value="option.value"
                        >{{ option.label }}</Select.Item
                      >
                    </Select.Content>
                  </Select>
                </SettingsRow>
              </Item.List>
            </template>
          </Card>
        </SettingsGroup>
      </form>

      <Transition
        enter-active-class="transition-[translate,opacity] duration-moderate-02 ease-productive-entrance motion-reduce:transition-none"
        enter-from-class="translate-y-2 opacity-0"
        leave-active-class="transition-[translate,opacity] duration-fast-02 ease-productive-exit motion-reduce:transition-none"
        leave-to-class="translate-y-2 opacity-0"
      >
        <SaveBar
          v-if="dirty || saving"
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
              <Kbd
                meta
                size="small"
                aria-hidden="true"
                >S</Kbd
              >
            </Button>
          </template>
        </SaveBar>
      </Transition>
    </div>
  </div>
</template>
