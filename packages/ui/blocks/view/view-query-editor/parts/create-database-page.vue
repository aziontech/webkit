<script setup lang="ts">
  import AppHeader from '@aziontech/ui/app-header'
  import AppHeaderAccount from '@aziontech/ui/app-header-account'
  import Brand from '@aziontech/ui/brand'
  import Breadcrumb, { type BreadcrumbItemData } from '@aziontech/ui/breadcrumb-root'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import FieldError from '@aziontech/ui/field-error'
  import IconButton from '@aziontech/ui/icon-button'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import Kbd from '@aziontech/ui/kbd'
  import PageHeader from '@aziontech/ui/page-header'
  import SaveBar from '@aziontech/ui/save-bar'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'
  import { useEntryFocus } from '@aziontech/ui/use-entry-focus'
  import { useLeaveGuard } from '@aziontech/ui/use-leave-guard'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { computed, nextTick, reactive, ref, watch } from 'vue'

  import { QUERY_EDITOR_COPY, type QueryEditorCopy } from '../lib/query-editor-copy'
  import QueryLeaveDialog from './query-leave-dialog.vue'

  /** The values Create database sends. */
  export interface CreateDatabaseValues {
    name: string
    active: boolean
  }

  const props = withDefaults(
    defineProps<{
      /** The create request is in flight: the form locks and Create spins. */
      saving?: boolean
      /** Why the API refused the name (taken, reserved); shown under Name when the request ends. */
      nameError?: string
      /** Why the create failed otherwise; set when the request ends, the entries stay unsaved for a retry. */
      error?: string
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<QueryEditorCopy>
      /** The signed-in account, the avatar label in the header. */
      account?: string
      /** The trail beside the brand: the module, then the page title. Empty uses Databases, then Create database. */
      breadcrumb?: BreadcrumbItemData[]
    }>(),
    {
      saving: false,
      nameError: '',
      error: '',
      labels: () => ({}),
      account: 'name@example.com',
      breadcrumb: () => []
    }
  )

  const emit = defineEmits<{
    /** A valid Create: run the request; end it with `nameError`, `error` or a success toast. */
    submit: [values: CreateDatabaseValues]
    /** Back or Cancel, after the leave dialog when the form has unsaved changes: return to the list. */
    cancel: [event: MouseEvent]
  }>()

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const copy = computed<QueryEditorCopy>(() => ({ ...QUERY_EDITOR_COPY, ...props.labels }))
  const breadcrumbItems = computed<BreadcrumbItemData[]>(() =>
    props.breadcrumb.length
      ? props.breadcrumb
      : [{ label: copy.value.databases, href: '/databases' }, { label: copy.value.createDatabase }]
  )

  const form = reactive({ name: '', active: true })
  const errors = reactive<{ name: string; nameKind: 'helper' | 'invalid' | 'required' }>({
    name: '',
    nameKind: 'required'
  })
  const advancedOpen = ref(false)
  const submitting = computed(() => props.saving)
  const nameInputEl = ref<InstanceType<typeof Input> | null>(null)
  const guard = useLeaveGuard(() => form, {
    enabled: () => !submitting.value,
    onDiscard: (baseline) => Object.assign(form, baseline)
  })
  const dirty = guard.isDirty

  const NAME_PATTERN = /^[A-Za-z0-9-]{6,50}$/

  const validate = () => {
    const name = form.name.trim()
    if (!name) {
      errors.nameKind = 'required'
      errors.name = copy.value.nameRequired
    } else if (!NAME_PATTERN.test(name)) {
      errors.nameKind = 'invalid'
      errors.name = copy.value.nameInvalid
    } else {
      errors.name = ''
    }
    return !errors.name
  }

  const focusName = async () => {
    await nextTick()
    nameInputEl.value?.focus()
  }

  const submit = () => {
    if (submitting.value) return
    if (!validate()) {
      focusName()
      return
    }
    emit('submit', { name: form.name.trim(), active: form.active })
  }

  watch(submitting, (now, before) => {
    if (!before || now) return
    if (props.nameError) {
      errors.nameKind = 'invalid'
      errors.name = props.nameError
      focusName()
    } else if (!props.error) guard.commit()
  })

  const cancel = async (event: MouseEvent) => {
    if (!(await guard.confirmLeave())) return
    Object.assign(errors, { name: '', nameKind: 'required' })
    emit('cancel', event)
  }

  const formEl = ref<HTMLFormElement | null>(null)

  useEntryFocus(() => nameInputEl.value?.focus())

  useShortcuts({
    keys: 'meta+enter',
    label: copy.value.createDatabase,
    group: copy.value.shortcutPageGroup,
    element: formEl,
    when: () => !submitting.value,
    handler: () => formEl.value?.requestSubmit()
  })
</script>

<template>
  <div
    data-block="view/view-query-editor"
    class="flex h-dvh flex-col bg-(--bg-canvas)"
  >
    <AppHeader :aria-label="copy.consoleAriaLabel">
      <AppHeader.Start>
        <IconButton
          icon="az az-chevron-left"
          :aria-label="copy.backToDatabases"
          variant="outline"
          size="small"
          :disabled="submitting"
          @click="cancel"
        />
        <AppHeader.Brand
          href="/home"
          :aria-label="copy.homeAriaLabel"
        >
          <span class="flex max-sm:hidden">
            <Brand
              variant="default"
              size="small"
            />
          </span>
          <span class="flex sm:hidden">
            <Brand
              variant="reduced"
              size="small"
            />
          </span>
        </AppHeader.Brand>
        <Breadcrumb :items="breadcrumbItems" />
      </AppHeader.Start>
      <AppHeader.Center />
      <AppHeader.End>
        <AppHeaderAccount
          :name="account"
          :aria-label="copy.accountAriaLabel"
        />
      </AppHeader.End>
    </AppHeader>

    <main class="animate-page-enter motion-reduce:animate-none flex min-h-0 flex-1 flex-col">
      <form
        ref="formEl"
        class="flex min-h-0 flex-1 flex-col"
        aria-labelledby="create-database-title"
        novalidate
        @submit.prevent="submit"
      >
        <div class="flex min-h-0 flex-1 flex-col overflow-auto">
          <div
            class="layout-column-form-single layout-boundary-inline flex flex-1 flex-col pb-(--layout-section-gap) pt-(--layout-section-gap)"
          >
            <PageHeader
              :title="copy.createDatabase"
              :description="copy.createDatabaseDescription"
              size="small"
              title-id="create-database-title"
            />

            <fieldset
              class="mx-0 mt-(--layout-section-gap) flex min-w-0 flex-col border-0 p-0"
              :disabled="submitting"
            >
              <legend class="sr-only">{{ copy.createDatabase }}</legend>

              <SettingsGroup
                :label="copy.general"
                :hint="copy.generalHint"
              >
                <Card :padded="false">
                  <template #default>
                    <Item.List>
                      <SettingsRow
                        :title="copy.name"
                        required
                        stackable
                        :description="copy.nameDescription"
                      >
                        <Input
                          ref="nameInputEl"
                          v-model="form.name"
                          size="large"
                          class="w-full"
                          :aria-label="copy.name"
                          :placeholder="copy.namePlaceholder"
                          autocomplete="off"
                          required
                          :invalid="!!errors.name"
                          :aria-describedby="
                            errors.name ? 'create-database-name-message' : undefined
                          "
                          @update:model-value="errors.name = ''"
                        />
                        <FieldError
                          v-if="errors.name"
                          id="create-database-name-message"
                          >{{ errors.name }}</FieldError
                        >
                      </SettingsRow>
                    </Item.List>
                  </template>
                </Card>
              </SettingsGroup>

              <SettingsGroup
                v-model:open="advancedOpen"
                :label="copy.advanced"
                icon="az az-settings"
                collapsible
              >
                <Card :padded="false">
                  <template #default>
                    <Item.List>
                      <SettingsRow
                        :title="copy.active"
                        :description="copy.activeDescription"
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
            </fieldset>
          </div>

          <SaveBar variant="centered">
            <template
              v-if="dirty"
              #leading
            >
              <p class="min-w-0 text-body-sm text-(--text-muted)">{{ copy.unsavedChanges }}</p>
            </template>
            <template #actions>
              <Button
                type="button"
                :label="copy.cancel"
                variant="outline"
                size="medium"
                :disabled="submitting"
                @click="cancel"
              />
              <Button
                variant="primary"
                size="medium"
                type="submit"
                :loading="submitting"
                :aria-keyshortcuts="shortcutsEnabled ? toAriaKeyshortcuts('meta+enter') : undefined"
              >
                {{ copy.createDatabase }}
                <span
                  v-if="shortcutsEnabled"
                  class="pointer-coarse:hidden"
                  aria-hidden="true"
                  data-testid="shortcut-hint"
                >
                  <Kbd
                    meta
                    key-name="enter"
                    size="small"
                  />
                </span>
              </Button>
            </template>
          </SaveBar>
        </div>
      </form>
    </main>

    <QueryLeaveDialog :guard="guard" />
  </div>
</template>
