<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DatePickerRoot from '@aziontech/ui/date-picker-root'
  import DrawerContent from '@aziontech/ui/drawer-content'
  import Drawer from '@aziontech/ui/drawer-root'
  import DrawerTitle from '@aziontech/ui/drawer-title'
  import Field from '@aziontech/ui/field'
  import FieldDescription from '@aziontech/ui/field-description'
  import Input from '@aziontech/ui/input'
  import Kbd from '@aziontech/ui/kbd'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import PanelHeader from '@aziontech/ui/panel-header'
  import Select from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import Textarea from '@aziontech/ui/textarea'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { computed, nextTick, reactive, ref, watch } from 'vue'

  import { PERSONAL_TOKENS_COPY, type PersonalTokensCopy } from './account-personal-tokens.personal-tokens-copy'
  import type { PersonalTokensCreateValues } from './account-personal-tokens.vue'

  const props = withDefaults(
    defineProps<{
      submitting: boolean
      names: string[]
      formatDate: (date: Date) => string
      daysFrom: (days: number) => Date
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<PersonalTokensCopy>
    }>(),
    { labels: () => ({}) }
  )

  const emit = defineEmits<{ create: [event: Event, values: PersonalTokensCreateValues] }>()

  const open = defineModel<boolean>('open', { required: true })

  const copy = computed<PersonalTokensCopy>(() => ({ ...PERSONAL_TOKENS_COPY, ...props.labels }))

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()

  const DAY = 86_400_000
  const CUSTOM_EXPIRY = 'custom'
  const expiryOptions = computed(() => [
    { value: '7', label: copy.value.expiry7Days },
    { value: '30', label: copy.value.expiry30Days },
    { value: '60', label: copy.value.expiry60Days },
    { value: '90', label: copy.value.expiry90Days },
    { value: '365', label: copy.value.expiry1Year },
    { value: CUSTOM_EXPIRY, label: copy.value.expiryCustom }
  ])
  const expiryLabel = (value: string) =>
    expiryOptions.value.find((option) => option.value === value)?.label ?? ''

  const form = reactive<{
    name: string
    description: string
    expiresIn: string
    expiresAt: Date | null
  }>({ name: '', description: '', expiresIn: '30', expiresAt: null })
  const errors = reactive({ name: '', expiresAt: '' })
  const expiresAtEl = ref<InstanceType<typeof DatePickerRoot> | null>(null)
  const formEl = ref<HTMLFormElement | null>(null)
  const customExpiry = computed(() => form.expiresIn === CUSTOM_EXPIRY)
  const earliestExpiry = computed(() => props.daysFrom(0))
  const expiryMoment = computed(() =>
    customExpiry.value ? form.expiresAt : props.daysFrom(Number(form.expiresIn))
  )
  const expiryHint = computed(() =>
    customExpiry.value
      ? copy.value.expiryCustomHint
      : copy.value.expiryHint(props.formatDate(props.daysFrom(Number(form.expiresIn))))
  )

  watch(open, (now) => {
    if (!now) return
    Object.assign(form, { name: '', description: '', expiresIn: '30', expiresAt: null })
    errors.name = ''
    errors.expiresAt = ''
  })

  const focusById = (id: string) => nextTick(() => document.getElementById(id)?.focus())

  const submit = (event: Event) => {
    if (props.submitting) return
    const name = form.name.trim()
    if (!name) errors.name = copy.value.required
    else if (props.names.some((other) => other.toLowerCase() === name.toLowerCase())) {
      errors.name = copy.value.nameTaken
    } else errors.name = ''
    const now = props.daysFrom(0).getTime()
    const expiresAt = expiryMoment.value
    if (!expiresAt) errors.expiresAt = copy.value.expiresAtRequired
    else if (expiresAt.getTime() <= now) errors.expiresAt = copy.value.expiresAtPast
    else errors.expiresAt = ''
    if (errors.name) {
      focusById('token-name')
      return
    }
    if (!expiresAt || errors.expiresAt) {
      nextTick(() => expiresAtEl.value?.focus())
      return
    }
    emit('create', event, {
      name,
      description: form.description.trim(),
      expiresInDays: Math.ceil((expiresAt.getTime() - now) / DAY),
      expiresAt
    })
  }

  useShortcuts({
    keys: 'meta+enter',
    label: () => copy.value.createToken,
    group: () => copy.value.shortcutGroup,
    element: formEl,
    when: () => open.value && !props.submitting,
    handler: () => formEl.value?.requestSubmit()
  })
</script>

<template>
  <Drawer
    v-model:open="open"
    size="large"
    side="end"
  >
    <DrawerContent>
      <form
        ref="formEl"
        class="flex min-h-0 flex-1 flex-col"
        :aria-label="copy.createToken"
        novalidate
        @submit.prevent="submit"
      >
        <PanelHeader class="w-full">
          <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
            <DrawerTitle>{{ copy.createToken }}</DrawerTitle>
            <p class="text-body-sm text-(--text-muted)">
              {{ copy.drawerDescription }}
            </p>
          </div>
        </PanelHeader>

        <PanelBody>
          <fieldset
            class="m-0 flex min-w-0 flex-col border-0 p-0"
            :disabled="submitting"
          >
            <legend class="sr-only">{{ copy.createToken }}</legend>
            <SettingsGroup
              :label="copy.general"
              :hint="copy.generalHint"
            >
              <div class="flex w-full min-w-0 flex-col gap-(--spacing-lg)">
                <Field
                  required
                  :invalid="!!errors.name"
                >
                  <Field.Label for="token-name">{{ copy.nameField }}</Field.Label>
                  <Input
                    id="token-name"
                    v-model="form.name"
                    :placeholder="copy.namePlaceholder"
                    autocomplete="off"
                    @update:model-value="errors.name = ''"
                  />
                  <Field.Description>{{ errors.name || copy.nameHint }}</Field.Description>
                </Field>
                <Field>
                  <Field.Label for="token-description">{{ copy.descriptionField }}</Field.Label>
                  <Textarea
                    id="token-description"
                    v-model="form.description"
                    :rows="3"
                  />
                </Field>
              </div>
            </SettingsGroup>
            <SettingsGroup
              :label="copy.expiration"
              :hint="copy.expirationHint"
            >
              <Field>
                <Field.Label for="token-expiry">{{ copy.expiresIn }}</Field.Label>
                <Select
                  :options="expiryOptions"
                  v-model="form.expiresIn"
                  size="large"
                  class="w-full"
                  :display-value="expiryLabel"
                >
                  <Select.Trigger
                    id="token-expiry"
                    aria-describedby="token-expiry-hint"
                  />
                  <Select.Content />
                </Select>
                <FieldDescription id="token-expiry-hint">{{ expiryHint }}</FieldDescription>
              </Field>
              <Field
                v-if="customExpiry"
                required
                :invalid="!!errors.expiresAt"
              >
                <Field.Label>{{ copy.expiresAt }}</Field.Label>
                <DatePickerRoot
                  ref="expiresAtEl"
                  v-model="form.expiresAt"
                  show-time
                  size="large"
                  :min="earliestExpiry"
                  @update:model-value="errors.expiresAt = ''"
                />
                <Field.Error v-if="errors.expiresAt">{{ errors.expiresAt }}</Field.Error>
              </Field>
            </SettingsGroup>
          </fieldset>
        </PanelBody>

        <PanelFooter>
          <div class="flex w-full flex-wrap items-center justify-end gap-(--spacing-sm)">
            <Button
              :label="copy.cancel"
              variant="outline"
              size="medium"
              type="button"
              :disabled="submitting"
              @click="open = false"
            />
            <Button
              variant="primary"
              size="medium"
              type="submit"
              :loading="submitting"
              :aria-keyshortcuts="shortcutsEnabled ? toAriaKeyshortcuts('meta+enter') : undefined"
            >
              {{ copy.createToken }}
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
</template>
