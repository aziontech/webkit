<script setup>
  import AttributeEditor from '@aziontech/ui/attribute-editor'
  import Checkbox from '@aziontech/ui/checkbox'
  import Field from '@aziontech/ui/field'
  import IconButton from '@aziontech/ui/icon-button'
  import InputGroupAddon from '@aziontech/ui/input-group-addon'
  import InputGroupInput from '@aziontech/ui/input-group-input'
  import InputGroupRoot from '@aziontech/ui/input-group-root'
  import Tooltip from '@aziontech/ui/tooltip'
  import { computed, ref, useId } from 'vue'

  const formId = useId()
  let nextId = 3

  const items = ref([
    { id: 1, key: 'API_URL', value: 'https://api.example.com', secret: false, visible: false },
    { id: 2, key: 'API_TOKEN', value: 'tok_live_51Hx', secret: true, visible: false }
  ])

  const newItem = () => {
    nextId += 1
    return { id: nextId, key: '', value: '', secret: false, visible: false }
  }

  const canAdd = computed(() => {
    const last = items.value.at(-1)
    return !last || (last.key.trim() !== '' && last.value !== '')
  })

  const fieldId = (item, part) => `${formId}-${part}-${item.id}`
</script>

<template>
  <AttributeEditor
    v-model:items="items"
    :new-item="newItem"
    :min-items="1"
    :add-disabled="!canAdd"
    add-button-label="Add variable"
    remove-button-label="Remove variable"
    aria-label="Environment variables"
  >
    <template #row="{ item, remove, removable, removeLabel }">
      <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
        <Field>
          <InputGroupRoot size="large">
            <InputGroupAddon>
              <span class="inline-block w-20">
                <Field.Label :for="fieldId(item, 'key')">Key</Field.Label>
              </span>
            </InputGroupAddon>
            <InputGroupInput
              :id="fieldId(item, 'key')"
              v-model="item.key"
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
        </Field>

        <Field>
          <InputGroupRoot size="large">
            <InputGroupAddon>
              <span class="inline-block w-20">
                <Field.Label :for="fieldId(item, 'value')">Value</Field.Label>
              </span>
            </InputGroupAddon>
            <InputGroupInput
              :id="fieldId(item, 'value')"
              v-model="item.value"
              :type="item.secret && !item.visible ? 'password' : 'text'"
              autocomplete="off"
              spellcheck="false"
              autocapitalize="none"
              autocorrect="off"
            />
            <Tooltip
              v-if="item.secret"
              :content="item.visible ? 'Hide value' : 'Show value'"
            >
              <IconButton
                :icon="item.visible ? 'az az-eye-off' : 'az az-eye'"
                variant="outline"
                size="large"
                :aria-label="item.visible ? 'Hide value' : 'Show value'"
                :aria-pressed="item.visible"
                @click="item.visible = !item.visible"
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
        </Field>
      </div>
    </template>
  </AttributeEditor>
</template>
