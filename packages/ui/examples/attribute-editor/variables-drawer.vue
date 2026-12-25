<script setup>
  import AttributeEditor from '@aziontech/ui/attribute-editor'
  import Button from '@aziontech/ui/button'
  import Checkbox from '@aziontech/ui/checkbox'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import Drawer from '@aziontech/ui/drawer'
  import Field from '@aziontech/ui/field'
  import IconButton from '@aziontech/ui/icon-button'
  import InputGroupAddon from '@aziontech/ui/input-group-addon'
  import InputGroupInput from '@aziontech/ui/input-group-input'
  import InputGroupRoot from '@aziontech/ui/input-group-root'
  import Kbd from '@aziontech/ui/kbd'
  import Tooltip from '@aziontech/ui/tooltip'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { useUnsavedChanges } from '@aziontech/ui/use-unsaved-changes'
  import { computed, nextTick, reactive, ref, useId, watch } from 'vue'

  const formId = useId()
  let nextId = 2

  const saved = ref([
    { id: 1, key: 'API_URL', value: 'https://api.example.com', secret: false },
    { id: 2, key: 'API_TOKEN', value: 'tok_live_51Hx', secret: true }
  ])

  const open = ref(false)
  const formEl = ref(null)
  const submitted = ref(false)
  const form = reactive({ items: [] })
  const visible = reactive({})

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
    form.items = saved.value.map((item) => ({ ...item }))
    submitted.value = false
    guard.commit()
  })

  const newItem = () => {
    nextId += 1
    return { id: nextId, key: '', value: '', secret: false }
  }

  const errors = computed(() => {
    if (!submitted.value) return []
    return form.items.map((item, index) => {
      const key = item.key.trim()
      const rowErrors = {}
      if (!key) rowErrors.key = 'Enter a key.'
      else if (!/^[A-Z_][A-Z0-9_]*$/.test(key))
        rowErrors.key =
          'Use uppercase letters, numbers and underscores, not starting with a number.'
      else if (form.items.findIndex((other) => other.key.trim() === key) !== index)
        rowErrors.key = 'This key is already in the list.'
      if (!item.value) rowErrors.value = 'Enter a value.'
      return Object.keys(rowErrors).length ? rowErrors : undefined
    })
  })

  const fieldId = (item, part) => `${formId}-${part}-${item.id}`

  const save = async () => {
    submitted.value = true
    await nextTick()
    const invalid = formEl.value?.querySelector('[aria-invalid="true"]')
    if (invalid) {
      invalid.focus()
      return
    }
    saved.value = form.items.map((item) => ({ ...item, key: item.key.trim() }))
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
        label="Edit variables"
        icon="az az-pencil"
        variant="outline"
        size="medium"
      />
    </Drawer.Trigger>
    <Drawer.Content>
      <form
        ref="formEl"
        class="flex min-h-0 flex-1 flex-col"
        aria-label="Environment variables"
        novalidate
        @submit.prevent="save"
      >
        <Drawer.Header class="w-full">
          <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
            <Drawer.Title>Environment variables</Drawer.Title>
            <Drawer.Description>
              Values the functions of acme-store read at run time. Secret values stay hidden after
              you save.
            </Drawer.Description>
          </div>
        </Drawer.Header>
        <Drawer.Body>
          <AttributeEditor
            v-model:items="form.items"
            :new-item="newItem"
            :errors="errors"
            :limit="20"
            :min-items="1"
            add-button-label="Add variable"
            remove-button-label="Remove variable"
            aria-label="Environment variables"
          >
            <template #row="{ item, errors: rowErrors, remove, removable, removeLabel }">
              <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
                <Field :invalid="!!rowErrors?.key">
                  <InputGroupRoot
                    size="large"
                    :invalid="!!rowErrors?.key"
                  >
                    <InputGroupAddon>
                      <span class="inline-block w-20">
                        <Field.Label :for="fieldId(item, 'key')">Key</Field.Label>
                      </span>
                    </InputGroupAddon>
                    <InputGroupInput
                      :id="fieldId(item, 'key')"
                      v-model="item.key"
                      :invalid="!!rowErrors?.key"
                      autocomplete="off"
                      spellcheck="false"
                      autocapitalize="none"
                      autocorrect="off"
                    />
                    <Tooltip
                      v-if="removable"
                      content="Remove variable"
                    >
                      <IconButton
                        icon="az az-trash"
                        variant="outline"
                        size="large"
                        :aria-label="removeLabel"
                        @click="remove"
                      />
                    </Tooltip>
                  </InputGroupRoot>
                  <Field.Error v-if="rowErrors?.key">{{ rowErrors.key }}</Field.Error>
                </Field>

                <Field :invalid="!!rowErrors?.value">
                  <InputGroupRoot
                    size="large"
                    :invalid="!!rowErrors?.value"
                  >
                    <InputGroupAddon>
                      <span class="inline-block w-20">
                        <Field.Label :for="fieldId(item, 'value')">Value</Field.Label>
                      </span>
                    </InputGroupAddon>
                    <InputGroupInput
                      :id="fieldId(item, 'value')"
                      v-model="item.value"
                      :invalid="!!rowErrors?.value"
                      :type="item.secret && !visible[item.id] ? 'password' : 'text'"
                      autocomplete="off"
                      spellcheck="false"
                      autocapitalize="none"
                      autocorrect="off"
                    />
                    <Tooltip
                      v-if="item.secret"
                      :content="visible[item.id] ? 'Hide value' : 'Show value'"
                    >
                      <IconButton
                        :icon="visible[item.id] ? 'az az-eye-off' : 'az az-eye'"
                        variant="outline"
                        size="large"
                        :aria-label="visible[item.id] ? 'Hide value' : 'Show value'"
                        :aria-pressed="!!visible[item.id]"
                        @click="visible[item.id] = !visible[item.id]"
                      />
                    </Tooltip>
                    <InputGroupAddon>
                      <Field orientation="horizontal">
                        <Field.Label :for="fieldId(item, 'secret')">Secret</Field.Label>
                        <Checkbox
                          :id="fieldId(item, 'secret')"
                          v-model="item.secret"
                        />
                      </Field>
                    </InputGroupAddon>
                  </InputGroupRoot>
                  <Field.Error v-if="rowErrors?.value">{{ rowErrors.value }}</Field.Error>
                </Field>
              </div>
            </template>
          </AttributeEditor>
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
