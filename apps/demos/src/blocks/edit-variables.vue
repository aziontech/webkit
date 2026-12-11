<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import ConfigProvider from '@aziontech/ui/config-provider'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import Drawer from '@aziontech/ui/drawer-root'
  import type { DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import PageHeader from '@aziontech/ui/page-header'
  import { toast } from '@aziontech/ui/toast'
  import { computed, nextTick, ref, watch } from 'vue'

  import { sampleNow, sampleVariables } from './edit-variables.sample'
  import { provideVariablesForm, useVariablesForm } from './edit-variables.use-variables-form'
  import { VARIABLES_COPY, type VariablesCopy } from './edit-variables.variables-copy'
  import {
    cloneKey,
    insertAfter,
    touched,
    updateRow,
    type VariablesRow,
    withType
  } from './edit-variables.variables-rows'
  import { createScopes, scopesFor } from './edit-variables.variables-scope'
  import VariablesDrawerForm from './edit-variables-variables-drawer-form.vue'
  import VariablesEntries from './edit-variables-variables-entries.vue'
  import VariablesList from './edit-variables-variables-list.vue'
  import VariablesScopeGroup from './edit-variables-variables-scope-group.vue'

  /** Where a variable applies: the whole account, or one environment, project, service or policy. */
  export interface VariablesScope {
    /** global, environment, project, service or policy. */
    type: string
    /** The resource ID; empty for global. */
    id: string
    /** The resource name shown in the Scope column; empty for global. */
    name: string
  }

  /** One saved variable, a row of the table. */
  export interface VariablesVariable {
    /** Stable key, shown in the hidden ID column. */
    id: string
    /** The variable name, uppercase letters, numbers and underscores. */
    key: string
    /** The value; a secret's value is shown masked. */
    value: string
    /** Whether the value is hidden and write-only. */
    secret: boolean
    /** Where the variable applies. */
    scope: VariablesScope[]
    /** Who changed it last. */
    lastEditor: string
    /** That person's avatar URL; empty shows the initials. */
    lastEditorAvatar: string
    /** When it changed last: a Date or an ISO 8601 string. */
    lastModified: Date | string
  }

  /** One pair the drawer saves, with the scope chosen for every pair. */
  export interface VariablesDraft {
    /** The variable name. */
    key: string
    /** The value; empty when an edited secret keeps its saved value. */
    value: string
    /** Whether the value is a secret. */
    secret: boolean
    /** Where the variable applies. */
    scope: VariablesScope[]
  }

  /** What Save sends. */
  export interface VariablesSavePayload {
    /** The variable being edited, or null when the drawer creates new ones. */
    variable: VariablesVariable | null
    /** The pairs in the drawer. */
    values: VariablesDraft[]
  }

  export interface VariablesProps {
    /** The variables to list; filtered, sorted and paged in the browser. Left out, the sample renders. */
    variables?: VariablesVariable[]
    /** The list is loading or refreshing: Refresh spins and the table shows its loading state. */
    loading?: boolean
    /** The save is in flight: the drawer locks and Save spins; when it ends with no saveError the drawer closes. */
    saving?: boolean
    /** Why the save failed, shown in the danger alert at the top of the drawer; the pairs are kept. */
    saveError?: string
    /** The create drawer starts open. */
    defaultOpen?: boolean
    /** A fixed moment the Last modified times read (a test, a server render). Left out, the real clock; the sample uses its own. */
    now?: Date
    /** Copy that replaces the English defaults, key by key. */
    labels?: VariablesLabels
  }

  /** The block's own copy; any key replaces the English default. */
  export type VariablesLabels = Partial<VariablesCopy>

  const props = withDefaults(defineProps<VariablesProps>(), {
    variables: undefined,
    loading: false,
    saving: false,
    saveError: '',
    defaultOpen: false,
    now: undefined,
    labels: () => ({})
  })

  const emit = defineEmits<{
    refresh: [event: MouseEvent]
    save: [event: Event, payload: VariablesSavePayload]
    clone: [event: Event, variable: VariablesVariable]
    delete: [event: Event, variable: VariablesVariable]
  }>()

  const copy = computed<VariablesCopy>(() => ({ ...VARIABLES_COPY, ...props.labels }))

  const source = computed<VariablesVariable[]>(
    () => props.variables ?? (props.loading ? [] : sampleVariables)
  )
  const clock = computed(
    () => props.now ?? (props.variables || props.loading ? undefined : sampleNow)
  )
  const rows = ref<VariablesRow[]>([])
  watch(
    source,
    (next) => {
      rows.value = next.map((variable) => withType(copy.value, variable))
    },
    { immediate: true }
  )
  const editing = ref<VariablesRow | null>(null)
  const existingKeys = computed(() =>
    rows.value
      .filter((variable) => variable.id !== editing.value?.id)
      .map((variable) => variable.key)
  )

  const refresh = (event: MouseEvent) => {
    if (props.loading) return
    emit('refresh', event)
  }

  let nextVariableId = rows.value.length
  const newVariableId = () => `v-${String((nextVariableId += 1)).padStart(3, '0')}`

  const drawerOpen = ref(props.defaultOpen)
  const openCreate = () => {
    editing.value = null
    drawerOpen.value = true
  }

  const pending = ref<VariablesRow | null>(null)
  const deleteOpen = ref(false)
  const confirmDelete = (event: Event) => {
    if (!pending.value) return
    const key = pending.value.key
    emit('delete', event, pending.value)
    rows.value = rows.value.filter((variable) => variable.id !== pending.value?.id)
    deleteOpen.value = false
    toast.success(copy.value.variableDeleted(key))
  }

  const cloneRow = (event: Event, row: VariablesRow) => {
    const clone = touched(copy.value, {
      ...row,
      id: newVariableId(),
      key: cloneKey(rows.value, row.key)
    })
    emit('clone', event, row)
    rows.value = insertAfter(rows.value, row.id, clone)
    toast.success(copy.value.variableCloned(row.key, clone.key))
  }

  const onRowAction = (event: Event, value: DropdownMenuItemValue, row: VariablesRow) => {
    if (value === 'edit') {
      editing.value = row
      drawerOpen.value = true
    } else if (value === 'duplicate') {
      cloneRow(event, row)
    } else if (value === 'delete') {
      pending.value = row
      deleteOpen.value = true
    }
  }

  const form = useVariablesForm({
    existingKeys,
    lockedSecret: () => Boolean(editing.value?.secret),
    copy: () => copy.value
  })
  provideVariablesForm(form)

  const submitting = computed(() => props.saving)
  const saveError = ref(props.defaultOpen ? props.saveError : '')
  const pendingSave = ref<VariablesSavePayload | null>(null)

  const drawerTitle = computed(() =>
    editing.value ? copy.value.editDrawerTitle : copy.value.createDrawerTitle
  )
  const drawerDescription = computed(() => {
    if (!editing.value) return copy.value.createDrawerDescription
    if (editing.value.secret) return copy.value.editSecretDescription
    return copy.value.editDescription
  })

  watch(drawerOpen, (isOpen) => {
    if (!isOpen) return
    const current = editing.value
    form.reset(
      current
        ? [form.createEntry(current.key, current.secret ? '' : current.value, current.secret)]
        : [form.createEntry()],
      current ? scopesFor(copy.value, current.scope) : createScopes(copy.value)
    )
    pendingSave.value = null
    saveError.value = ''
  })

  const finishSave = ({ variable, values }: VariablesSavePayload) => {
    if (variable) {
      rows.value = updateRow(copy.value, rows.value, variable.id, values)
      toast.success(copy.value.variableUpdated(values[0]?.key ?? ''))
    } else {
      rows.value = [
        ...values.map((value) => touched(copy.value, { ...value, id: newVariableId() })),
        ...rows.value
      ]
      toast.success(
        values.length === 1
          ? copy.value.variableCreated(values[0]?.key ?? '')
          : copy.value.variablesCreated(values.length)
      )
    }
    editing.value = null
    drawerOpen.value = false
  }

  watch(
    () => props.saveError,
    (message) => {
      if (drawerOpen.value) saveError.value = message
    }
  )

  watch(
    () => props.saving,
    (now, was) => {
      const payload = pendingSave.value
      if (!was || now || !payload) return
      pendingSave.value = null
      if (props.saveError) {
        saveError.value = props.saveError
        return
      }
      finishSave(payload)
    }
  )

  const submit = async (event: Event, formEl: HTMLFormElement | null) => {
    if (submitting.value || !(await form.check(formEl))) return
    saveError.value = ''
    const payload: VariablesSavePayload = { variable: editing.value, values: form.drafts() }
    emit('save', event, payload)
    await nextTick()
    if (props.saving) {
      pendingSave.value = payload
      return
    }
    if (props.saveError) {
      saveError.value = props.saveError
      return
    }
    finishSave(payload)
  }
</script>

<template>
  <ConfigProvider
    data-block="edit/edit-variables"
    :now="clock"
  >
    <div class="layout-column layout-boundary flex flex-col">
      <PageHeader
        :title="copy.pageTitle"
        :description="copy.pageDescription"
      >
        <template #actions>
          <Button
            :label="copy.documentation"
            :aria-label="copy.documentationAriaLabel"
            icon="az az-book"
            variant="outline"
            href="https://example.com/docs/variables"
            target="_blank"
            size="medium"
          />
          <Button
            :label="copy.createVariable"
            icon="az az-plus"
            variant="primary"
            size="medium"
            @click="openCreate"
          />
        </template>
      </PageHeader>

      <VariablesList
        :rows="rows"
        :loading="loading"
        :labels="labels"
        @refresh="refresh"
        @create="openCreate"
        @row-action="onRowAction"
      />

      <Drawer
        v-model:open="drawerOpen"
        size="large"
        side="end"
      >
        <VariablesDrawerForm
          :title="drawerTitle"
          :description="drawerDescription"
          :shortcut-label="copy.saveShortcut"
          :labels="labels"
          :active="drawerOpen"
          :submitting="submitting"
          :save-error="saveError"
          @submit="submit"
          @cancel="drawerOpen = false"
        >
          <VariablesEntries
            :editing="!!editing"
            :secret-locked="Boolean(editing?.secret)"
            :labels="labels"
          />
          <VariablesScopeGroup :labels="labels" />
        </VariablesDrawerForm>
      </Drawer>

      <ConfirmDialog
        v-model:open="deleteOpen"
        :title="copy.deleteTitle"
        size="medium"
        :confirm-label="copy.deleteConfirm"
        :confirmation-phrase="pending?.key ?? ''"
        @confirm="confirmDelete"
      >
        <div class="flex flex-col gap-(--spacing-md)">
          <Alert
            severity="warning"
            :label="copy.deleteWarning"
          />
          <p class="m-0 text-body-sm text-(--text-muted)">
            {{ copy.deleteConsequence }}
          </p>
        </div>
      </ConfirmDialog>
    </div>
  </ConfigProvider>
</template>
