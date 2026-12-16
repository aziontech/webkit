<script setup>
  import AttributeEditor from '@aziontech/ui/attribute-editor'
  import Button from '@aziontech/ui/button'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import Drawer from '@aziontech/ui/drawer'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import Kbd from '@aziontech/ui/kbd'
  import Select from '@aziontech/ui/select'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { useUnsavedChanges } from '@aziontech/ui/use-unsaved-changes'
  import { computed, nextTick, reactive, ref, watch } from 'vue'

  const definition = [
    { key: 'variable', label: 'Variable' },
    { key: 'operator', label: 'Operator' },
    { key: 'argument', label: 'Argument', required: true }
  ]

  const variables = [
    { value: '${uri}', label: 'Request path' },
    { value: '${request_method}', label: 'Request method' },
    { value: '${host}', label: 'Host' },
    { value: '${http_user_agent}', label: 'User-Agent header' },
    { value: '${remote_addr}', label: 'Client IP' }
  ]

  const operators = [
    { value: 'is-equal', label: 'is equal' },
    { value: 'is-not-equal', label: 'is not equal' },
    { value: 'starts-with', label: 'starts with' },
    { value: 'matches', label: 'matches' }
  ]

  const saved = ref({
    name: 'Block admin from outside the office',
    criteria: [
      [
        { join: null, variable: '${host}', operator: 'is-equal', argument: 'admin.example.com' },
        { join: 'and', variable: '${remote_addr}', operator: 'is-not-equal', argument: '' }
      ],
      [{ join: null, variable: '${uri}', operator: 'starts-with', argument: '/admin/' }]
    ]
  })

  const open = ref(false)
  const formEl = ref(null)
  const submitted = ref(false)
  const form = reactive({ name: '', criteria: [] })

  const guard = useUnsavedChanges(() => form, {
    onDiscard: (baseline) => Object.assign(form, baseline),
    beforeUnload: false
  })
  const leaveDialog = guard.dialogProps
  const leaveLabels = guard.labels

  const drawerOpen = computed({
    get: () => open.value,
    set: async (next) => {
      if (next) {
        open.value = true
        return
      }
      if (await guard.confirmLeave()) open.value = false
    }
  })

  watch(open, (now) => {
    if (!now) return
    form.name = saved.value.name
    form.criteria = saved.value.criteria.map((group) => group.map((row) => ({ ...row })))
    submitted.value = false
    guard.commit()
  })

  const newItem = () => ({ join: null, variable: '${uri}', operator: 'is-equal', argument: '' })

  const nameError = computed(() => (submitted.value && !form.name.trim() ? 'Enter a name.' : ''))

  const errors = computed(() =>
    submitted.value
      ? form.criteria.map((group) =>
          group.map((row) => (row.argument.trim() ? undefined : { argument: 'Enter an argument.' }))
        )
      : []
  )

  const save = async () => {
    submitted.value = true
    await nextTick()
    const invalid = formEl.value?.querySelector('[aria-invalid="true"]')
    if (invalid) {
      invalid.focus()
      return
    }
    saved.value = {
      name: form.name.trim(),
      criteria: form.criteria.map((group) => group.map((row) => ({ ...row })))
    }
    guard.commit()
    open.value = false
  }

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()

  useShortcuts({
    keys: 'meta+enter',
    label: 'Save',
    group: 'Drawer',
    element: formEl,
    when: () => open.value,
    handler: () => formEl.value?.requestSubmit()
  })
</script>

<template>
  <Drawer
    v-model:open="drawerOpen"
    side="end"
    size="large"
  >
    <Drawer.Trigger>
      <Button
        label="Edit rule"
        icon="az az-pencil"
        variant="outline"
        size="medium"
      />
    </Drawer.Trigger>
    <Drawer.Content>
      <form
        ref="formEl"
        class="flex min-h-0 flex-1 flex-col"
        aria-label="Edit rule"
        novalidate
        @submit.prevent="save"
      >
        <Drawer.Header class="w-full">
          <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
            <Drawer.Title>Edit rule</Drawer.Title>
            <Drawer.Description>
              The rule runs on a request that matches every condition of one of its groups.
            </Drawer.Description>
          </div>
        </Drawer.Header>
        <Drawer.Body>
          <div class="flex flex-col gap-(--spacing-lg)">
            <Field
              required
              :invalid="!!nameError"
            >
              <Field.Label>Name</Field.Label>
              <Input
                v-model="form.name"
                autocomplete="off"
              />
              <Field.Error v-if="nameError">{{ nameError }}</Field.Error>
            </Field>
            <Field.Set>
              <Field.Legend>Criteria</Field.Legend>
              <AttributeEditor
                v-model:groups="form.criteria"
                join-key="join"
                :definition="definition"
                :new-item="newItem"
                :errors="errors"
                :limit="10"
                :group-limit="5"
                :min-items="1"
                add-button-label="Add condition"
                remove-button-label="Remove condition"
                aria-label="Criteria"
              >
                <template #cell-variable="{ value, update }">
                  <Select
                    :model-value="value"
                    :options="variables"
                    size="medium"
                    @update:model-value="update"
                  >
                    <Select.Trigger />
                    <Select.Content />
                  </Select>
                </template>
                <template #cell-operator="{ value, update }">
                  <Select
                    :model-value="value"
                    :options="operators"
                    size="medium"
                    @update:model-value="update"
                  >
                    <Select.Trigger />
                    <Select.Content />
                  </Select>
                </template>
              </AttributeEditor>
            </Field.Set>
          </div>
        </Drawer.Body>
        <Drawer.Footer>
          <Button
            type="button"
            label="Cancel"
            variant="outline"
            size="medium"
            @click="drawerOpen = false"
          />
          <Button
            type="submit"
            variant="primary"
            size="medium"
            :aria-keyshortcuts="shortcutsEnabled ? toAriaKeyshortcuts('meta+enter') : undefined"
          >
            Save
            <Kbd
              meta
              key-name="enter"
              size="small"
              aria-hidden="true"
            />
          </Button>
        </Drawer.Footer>
      </form>
    </Drawer.Content>
  </Drawer>

  <ConfirmDialog v-bind="leaveDialog">
    <template #actions>
      <Button
        :label="leaveLabels.keepEditing"
        variant="ghost"
        size="medium"
        @click="guard.keepEditing"
      />
      <Button
        :label="leaveLabels.discard"
        variant="danger"
        size="medium"
        @click="guard.discardAndLeave"
      />
    </template>
  </ConfirmDialog>
</template>
