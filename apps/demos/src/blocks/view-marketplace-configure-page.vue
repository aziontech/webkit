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
  import { computed, nextTick, reactive, ref, useId, watch } from 'vue'

  import { MARKETPLACE_COPY, type MarketplaceCopy } from './view-marketplace.marketplace-copy'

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
      /** The saved settings; a new value after a save resets what Discard returns to. Left out, the queue is off and the fields are empty. */
      settings?: WaitingRoomSettings
      /** The save is in flight: Discard locks and Save spins. */
      loading?: boolean
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<MarketplaceCopy>
    }>(),
    { settings: undefined, loading: false, labels: () => ({}) }
  )

  const emit = defineEmits<{
    /** A valid Save; with the queue off, a locked field left invalid keeps its saved value. Run the request, then pass the saved settings back as `settings`. */
    submit: [values: WaitingRoomSettings]
  }>()

  interface FormErrors {
    capacity?: string
    title?: string
  }

  const copy = computed<MarketplaceCopy>(() => ({ ...MARKETPLACE_COPY, ...props.labels }))

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const sessionOptions = computed(() => [
    { value: '5', label: copy.value.session5 },
    { value: '15', label: copy.value.session15 },
    { value: '30', label: copy.value.session30 },
    { value: '60', label: copy.value.session60 }
  ])

  const blankSettings: WaitingRoomSettings = {
    enabled: false,
    capacity: '',
    title: '',
    session: '15'
  }
  const saved = computed(() => props.settings ?? blankSettings)
  const form = reactive({ ...saved.value })
  const dirty = computed(() => JSON.stringify(form) !== JSON.stringify(saved.value))
  const submitted = ref(false)
  const saving = computed(() => props.loading)
  const formEl = ref<HTMLElement | null>(null)
  const capacityId = useId()
  const titleId = useId()

  const problems = computed((): FormErrors => {
    const out: FormErrors = {}
    const capacity = Number(form.capacity)
    if (!form.capacity.trim()) out.capacity = copy.value.capacityRequired
    else if (!Number.isInteger(capacity) || capacity < 1) out.capacity = copy.value.capacityWhole
    if (!form.title.trim()) out.title = copy.value.queueTitleRequired
    return out
  })
  const errors = computed<FormErrors>(() => (submitted.value && form.enabled ? problems.value : {}))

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
    const { capacity, title } = saved.value
    emit('submit', {
      ...form,
      ...(problems.value.capacity ? { capacity } : {}),
      ...(problems.value.title ? { title } : {})
    })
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
    class="relative flex flex-1 flex-col"
  >
    <div class="layout-boundary">
      <div class="layout-column-form flex min-h-full flex-col">
        <PageHeader
          :title="copy.configureTitle"
          :description="copy.configureDescription"
        >
          <template #breadcrumbs>
            <nav :aria-label="copy.breadcrumb">
              <Link
                href="/marketplace/waiting-room"
                :label="copy.backToWaitingRoom"
                size="medium"
              />
            </nav>
          </template>
        </PageHeader>

        <form
          ref="formEl"
          class="layout-section-start flex min-w-0 flex-col pb-(--layout-boundary-end)"
          novalidate
          :aria-label="copy.settingsAriaLabel"
          @submit.prevent="save"
        >
          <Alert
            v-if="Object.keys(errors).length"
            severity="danger"
            class="mb-(--layout-group-gap)"
            :label="copy.settingsInvalid"
          />

          <SettingsGroup
            :label="copy.queue"
            :hint="copy.queueHint"
            anchor="queue"
          >
            <Card :padded="false">
              <template #default>
                <Item.List>
                  <SettingsRow
                    :title="copy.queueVisitors"
                    :description="copy.queueVisitorsDescription"
                    variant="compact"
                  >
                    <Switch
                      v-model="form.enabled"
                      :aria-label="copy.queueVisitors"
                      :disabled="saving"
                    />
                  </SettingsRow>
                  <SettingsRow
                    :title="copy.capacity"
                    required
                    :description="copy.capacityDescription"
                  >
                    <div class="flex w-full flex-col gap-(--spacing-xs)">
                      <Input
                        :id="capacityId"
                        v-model="form.capacity"
                        size="large"
                        class="w-full"
                        inputmode="numeric"
                        autocomplete="off"
                        :aria-label="copy.capacity"
                        required
                        :invalid="Boolean(errors.capacity)"
                        :aria-describedby="errors.capacity ? `${capacityId}-error` : undefined"
                        :disabled="saving || !form.enabled"
                      />
                      <FieldError
                        v-if="errors.capacity"
                        :id="`${capacityId}-error`"
                        >{{ errors.capacity }}</FieldError
                      >
                    </div>
                  </SettingsRow>
                  <SettingsRow
                    :title="copy.queueTitle"
                    required
                    :description="copy.queueTitleDescription"
                  >
                    <div class="flex w-full flex-col gap-(--spacing-xs)">
                      <Input
                        :id="titleId"
                        v-model="form.title"
                        size="large"
                        class="w-full"
                        autocomplete="off"
                        :aria-label="copy.queueTitle"
                        required
                        :invalid="Boolean(errors.title)"
                        :aria-describedby="errors.title ? `${titleId}-error` : undefined"
                        :disabled="saving || !form.enabled"
                      />
                      <FieldError
                        v-if="errors.title"
                        :id="`${titleId}-error`"
                        >{{ errors.title }}</FieldError
                      >
                    </div>
                  </SettingsRow>
                </Item.List>
              </template>
            </Card>
          </SettingsGroup>

          <SettingsGroup
            :label="copy.sessions"
            :hint="copy.sessionsHint"
            anchor="sessions"
          >
            <Card :padded="false">
              <template #default>
                <Item.List>
                  <SettingsRow
                    :title="copy.sessionLength"
                    :description="copy.sessionLengthDescription"
                  >
                    <Select
                      v-model="form.session"
                      size="large"
                      class="w-full"
                      :disabled="saving || !form.enabled"
                    >
                      <Select.Trigger
                        class="w-full"
                        :aria-label="copy.sessionLength"
                      />
                      <Select.Content>
                        <Select.Item
                          v-for="option in sessionOptions"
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
      </div>
    </div>

    <Transition
      enter-active-class="transition duration-moderate-02 ease-productive-entrance motion-reduce:transition-none"
      enter-from-class="translate-y-2 opacity-0"
      leave-active-class="transition duration-fast-02 ease-productive-exit motion-reduce:transition-none"
      leave-to-class="translate-y-2 opacity-0"
    >
      <SaveBar
        v-if="dirty || saving"
        shortcut="meta+s"
        @save="onSaveShortcut"
      >
        {{ copy.unsavedChanges }}
        <template #actions>
          <Button
            type="button"
            :label="copy.discard"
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
            :aria-keyshortcuts="shortcutsEnabled ? 'Meta+S Control+S' : undefined"
            @click="save"
          >
            {{ copy.save }}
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
    </Transition>
  </div>
</template>
