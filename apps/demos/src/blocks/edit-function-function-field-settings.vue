<script setup lang="ts">
  import FieldError from '@aziontech/ui/field-error'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import Select from '@aziontech/ui/select'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'
  import Textarea from '@aziontech/ui/textarea'
  import { computed } from 'vue'

  import { FUNCTION_COPY, type FunctionCopy } from './edit-function.function-copy'
  import {
    fieldTypeLabel,
    fieldTypes,
    itemTypeLabel,
    itemTypes,
    linesToList,
    listToLines,
    resetForType
  } from './edit-function.function-editor'
  import type { UseFunctionFieldsReturn } from './edit-function.use-function-fields'
  import type { FunctionEditorField } from './edit-function.vue'

  export interface FunctionFieldSettingsProps {
    /** Prefix of the ids inside the argument form. */
    formId: string
    /** The field list the row belongs to. */
    fields: UseFunctionFieldsReturn
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<FunctionCopy>
  }

  const props = withDefaults(defineProps<FunctionFieldSettingsProps>(), { labels: () => ({}) })

  const field = defineModel<FunctionEditorField>('field', { required: true })

  const copy = computed<FunctionCopy>(() => ({ ...FUNCTION_COPY, ...props.labels }))
</script>

<template>
  <Item.List>
    <SettingsRow
      stackable
      :title="copy.fieldName"
      :description="copy.fieldNameDescription"
    >
      <div class="contents">
        <Input
          :id="formId + '-key-' + field.id"
          v-model="field.key"
          size="medium"
          :placeholder="copy.fieldNamePlaceholder"
          autocomplete="off"
          :spellcheck="false"
          class="w-full"
          :aria-label="copy.fieldName"
          :invalid="!!fields.keyError(field)"
          :aria-describedby="fields.keyError(field) ? formId + '-message-' + field.id : undefined"
          @blur="fields.touch(field.id)"
        />
      </div>
      <FieldError
        v-if="fields.keyError(field)"
        :id="formId + '-message-' + field.id"
        >{{ fields.keyError(field) }}</FieldError
      >
    </SettingsRow>
    <SettingsRow
      stackable
      :title="copy.fieldType"
      :description="copy.fieldTypeDescription"
    >
      <Select
        :options="fieldTypes(copy)"
        v-model="field.type"
        size="medium"
        class="w-full"
        :display-value="(type: string) => fieldTypeLabel(copy, type)"
        @update:model-value="resetForType(field)"
      >
        <Select.Trigger :aria-label="copy.fieldType" />
        <Select.Content />
      </Select>
    </SettingsRow>
    <SettingsRow
      stackable
      :title="copy.fieldLabel"
      :description="copy.fieldLabelDescription"
    >
      <Input
        v-model="field.title"
        size="medium"
        :placeholder="field.key || copy.fieldLabelPlaceholder"
        autocomplete="off"
        class="w-full"
        :aria-label="copy.fieldLabel"
      />
    </SettingsRow>
    <SettingsRow
      stackable
      :title="copy.fieldDescription"
      :description="copy.fieldDescriptionDescription"
    >
      <Input
        v-model="field.description"
        size="medium"
        :placeholder="copy.fieldDescriptionPlaceholder"
        autocomplete="off"
        class="w-full"
        :aria-label="copy.fieldDescription"
      />
    </SettingsRow>
    <SettingsRow
      :title="copy.fieldRequired"
      :description="copy.fieldRequiredDescription"
      variant="compact"
    >
      <Switch
        v-model="field.required"
        :aria-label="copy.fieldRequired"
      />
    </SettingsRow>
    <Item size="small">
      <div
        class="flex w-full gap-(--spacing-sm)"
        :class="field.type === 'array' ? 'flex-col items-stretch' : 'items-center'"
      >
        <Item.Content>
          <Item.Title>{{ copy.fieldDefault }}</Item.Title>
          <Item.Description>{{ copy.fieldDefaultDescription }}</Item.Description>
        </Item.Content>
        <div
          class="flex"
          :class="
            field.type === 'boolean'
              ? 'justify-end'
              : field.type === 'array'
                ? 'w-full'
                : 'max-w-(--container-3xs) flex-1 justify-end'
          "
        >
          <Item.Actions class="w-full">
            <Switch
              v-if="field.type === 'boolean'"
              v-model="field.default"
              :aria-label="copy.fieldDefault"
            />
            <div
              v-else
              class="flex w-full min-w-0 flex-col gap-(--spacing-xs)"
            >
              <Select
                v-if="field.type === 'select'"
                v-model="field.default"
                size="medium"
                class="w-full"
                :placeholder="copy.noDefault"
                :disabled="field.options.length === 0"
              >
                <Select.Trigger :aria-label="copy.fieldDefault" />
                <Select.Content>
                  <Select.Item
                    v-for="option in field.options"
                    :key="option"
                    :value="option"
                  >
                    {{ option }}
                  </Select.Item>
                </Select.Content>
              </Select>
              <div
                v-else-if="field.type === 'array'"
                class="contents"
              >
                <Textarea
                  :model-value="listToLines(field.default)"
                  :rows="3"
                  :placeholder="copy.oneValuePerLine"
                  class="w-full"
                  :aria-label="copy.fieldDefault"
                  @update:model-value="field.default = linesToList($event)"
                />
              </div>
              <div
                v-else
                class="contents"
              >
                <Input
                  v-model="field.default"
                  size="medium"
                  :inputmode="
                    field.type === 'integer' || field.type === 'number' ? 'numeric' : undefined
                  "
                  :placeholder="copy.noDefault"
                  autocomplete="off"
                  class="w-full"
                  :aria-label="copy.fieldDefault"
                />
              </div>
            </div>
          </Item.Actions>
        </div>
      </div>
    </Item>
    <SettingsRow
      stackable
      v-if="field.type === 'string'"
      :title="copy.minimumLength"
    >
      <Input
        v-model="field.minLength"
        size="medium"
        inputmode="numeric"
        :placeholder="copy.noMinimum"
        class="w-full"
        :aria-label="copy.minimumLength"
      />
    </SettingsRow>
    <SettingsRow
      stackable
      key="settings-row-2"
      v-if="field.type === 'string'"
      :title="copy.maximumLength"
    >
      <Input
        v-model="field.maxLength"
        size="medium"
        inputmode="numeric"
        :placeholder="copy.noMaximum"
        class="w-full"
        :aria-label="copy.maximumLength"
      />
    </SettingsRow>
    <SettingsRow
      key="settings-row-3"
      v-if="field.type === 'string'"
      :title="copy.pattern"
      :description="copy.patternDescription"
      variant="stacked"
    >
      <div class="contents">
        <Input
          v-model="field.pattern"
          size="medium"
          :placeholder="copy.patternPlaceholder"
          autocomplete="off"
          :spellcheck="false"
          class="w-full"
          :aria-label="copy.pattern"
        />
      </div>
    </SettingsRow>
    <SettingsRow
      stackable
      key="settings-row-4"
      v-if="field.type === 'integer' || field.type === 'number'"
      :title="copy.minimum"
    >
      <Input
        v-model="field.minimum"
        size="medium"
        inputmode="numeric"
        :placeholder="copy.noMinimum"
        class="w-full"
        :aria-label="copy.minimum"
      />
    </SettingsRow>
    <SettingsRow
      stackable
      key="settings-row-5"
      v-if="field.type === 'integer' || field.type === 'number'"
      :title="copy.maximum"
    >
      <Input
        v-model="field.maximum"
        size="medium"
        inputmode="numeric"
        :placeholder="copy.noMaximum"
        class="w-full"
        :aria-label="copy.maximum"
      />
    </SettingsRow>
    <SettingsRow
      key="settings-row-6"
      v-if="field.type === 'select'"
      :title="copy.choices"
      :description="copy.choicesDescription"
      variant="stacked"
    >
      <div class="contents">
        <Textarea
          :model-value="listToLines(field.options)"
          :rows="3"
          :placeholder="copy.choicesPlaceholder"
          class="w-full"
          :aria-label="copy.choices"
          @update:model-value="field.options = linesToList($event)"
        />
      </div>
    </SettingsRow>
    <SettingsRow
      stackable
      key="settings-row-7"
      v-if="field.type === 'array'"
      :title="copy.listOf"
      :description="copy.listOfDescription"
    >
      <Select
        :options="itemTypes(copy)"
        v-model="field.itemType"
        size="medium"
        class="w-full"
        :display-value="(type: string) => itemTypeLabel(copy, type)"
      >
        <Select.Trigger :aria-label="copy.listOf" />
        <Select.Content />
      </Select>
    </SettingsRow>
  </Item.List>
</template>
