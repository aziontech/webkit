<script setup lang="ts">
  import AttributeEditor from '@aziontech/ui/attribute-editor'
  import Button from '@aziontech/ui/button'
  import Checkbox from '@aziontech/ui/checkbox'
  import Field from '@aziontech/ui/field'
  import FieldDescription from '@aziontech/ui/field-description'
  import FieldError from '@aziontech/ui/field-error'
  import IconButton from '@aziontech/ui/icon-button'
  import InputGroupAddon from '@aziontech/ui/input-group-addon'
  import InputGroupInput from '@aziontech/ui/input-group-input'
  import InputGroupRoot from '@aziontech/ui/input-group-root'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import Textarea from '@aziontech/ui/textarea'
  import ToggleGroup from '@aziontech/ui/toggle-group'
  import Tooltip from '@aziontech/ui/tooltip'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed, nextTick } from 'vue'

  import { useVariablesFormContext, type VariablesEntry } from './edit-variables.use-variables-form'
  import { VARIABLES_COPY, type VariablesCopy } from './edit-variables.variables-copy'
  import { SECRET_MASK } from './edit-variables.variables-rows'

  export interface VariablesEntriesProps {
    /** One saved variable is being edited: no import tools, at most one row. */
    editing?: boolean
    /** The edited variable is a saved secret: its Secret checkbox is locked. */
    secretLocked?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<VariablesCopy>
  }

  const props = withDefaults(defineProps<VariablesEntriesProps>(), {
    editing: false,
    secretLocked: false,
    labels: () => ({})
  })

  defineSlots<{
    /** Tools placed before Upload. */
    toolbar(): unknown
    /** Content placed above the rows in the Form view. */
    panel(): unknown
  }>()

  const {
    formId,
    entries,
    view,
    jsonText,
    jsonError,
    submitted,
    noVariables,
    canAdd,
    createEntry,
    keyError,
    valueError,
    setKey,
    pasteIntoKey,
    pickEnvFile,
    changeView,
    skippedLines
  } = useVariablesFormContext()

  const copy = computed<VariablesCopy>(() => ({ ...VARIABLES_COPY, ...props.labels }))
  const viewOptions = computed(() => [
    { label: copy.value.viewForm, value: 'Form' },
    { label: copy.value.viewJson, value: 'JSON' }
  ])

  const { formatList } = useLocale()
  const skippedText = computed(() => {
    const lines = skippedLines.value
    if (!lines.length) return ''
    return copy.value.envInvalid(copy.value.lineList(lines.length, formatList(lines.map(String))))
  })

  const jsonId = `${formId}-json`
  const onViewChange = (next: string | undefined) => {
    if (!next || changeView(next)) return
    nextTick(() => document.getElementById(jsonId)?.focus())
  }

  const fieldId = (entry: VariablesEntry, part: string) => `${formId}-${part}-${entry.id}`
  const messageId = (entry: VariablesEntry, part: string) => `${fieldId(entry, part)}-message`
  const valuePlaceholder = (entry: VariablesEntry) => {
    if (props.secretLocked) return copy.value.keepSecretPlaceholder
    return entry.secret ? SECRET_MASK : ''
  }
  const valueDescribedBy = (entry: VariablesEntry) => {
    if (valueError(entry)) return messageId(entry, 'value')
    return props.secretLocked ? messageId(entry, 'keep') : undefined
  }
  const secretTooltip = (entry: VariablesEntry) =>
    entry.secret ? copy.value.secretOnTooltip : copy.value.markSecret
  const secretAriaLabel = (entry: VariablesEntry) =>
    entry.secret ? copy.value.unmarkSecret : copy.value.markSecret
</script>

<template>
  <SettingsGroup
    :label="copy.variablesSection"
    :hint="copy.variablesHint"
  >
    <div class="flex min-w-0 flex-col gap-(--spacing-sm)">
      <div
        v-if="!editing"
        class="flex items-center gap-(--spacing-xs) self-end"
      >
        <slot name="toolbar" />
        <Button
          :label="copy.upload"
          icon="az az-upload"
          variant="outline"
          size="medium"
          @click="pickEnvFile"
        />
        <ToggleGroup
          :model-value="view"
          :options="viewOptions"
          :aria-label="copy.viewAriaLabel"
          size="medium"
          @update:model-value="onViewChange"
        />
      </div>
      <FieldError
        v-if="skippedText"
        key="skipped-lines"
        data-testid="edit-variables__skipped-lines"
        >{{ skippedText }}</FieldError
      >

      <template v-if="view === 'Form'">
        <slot name="panel" />
        <AttributeEditor
          v-model:items="entries"
          :new-item="createEntry"
          :min-items="1"
          :limit="editing ? 1 : undefined"
          :add-disabled="!canAdd"
          :add-button-label="copy.addVariable"
          :remove-button-label="copy.removeVariable"
          :aria-label="copy.entriesAriaLabel"
        >
          <template #row="{ item, index, remove, removable, removeLabel }">
            <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
              <Field>
                <InputGroupRoot
                  size="large"
                  required
                  :invalid="!!keyError(item)"
                >
                  <InputGroupAddon>
                    <span class="inline-block w-20">
                      <Field.Label :for="fieldId(item, 'key')">{{ copy.keyLabel }}</Field.Label>
                    </span>
                  </InputGroupAddon>
                  <InputGroupInput
                    :id="fieldId(item, 'key')"
                    :model-value="item.key"
                    autocomplete="off"
                    spellcheck="false"
                    :invalid="!!keyError(item)"
                    :aria-describedby="keyError(item) ? messageId(item, 'key') : undefined"
                    @update:model-value="(value) => setKey(item, value)"
                    @paste="pasteIntoKey($event, index)"
                  />
                  <Tooltip
                    v-if="removable"
                    :content="copy.removeVariable"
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
                <InputGroupRoot
                  size="large"
                  required
                  :invalid="!!valueError(item)"
                >
                  <InputGroupAddon>
                    <span class="inline-block w-20">
                      <Field.Label :for="fieldId(item, 'value')">{{ copy.valueLabel }}</Field.Label>
                    </span>
                  </InputGroupAddon>
                  <InputGroupInput
                    :id="fieldId(item, 'value')"
                    v-model="item.value"
                    :type="item.secret && !item.visible ? 'password' : 'text'"
                    :placeholder="valuePlaceholder(item)"
                    autocomplete="off"
                    spellcheck="false"
                    :invalid="!!valueError(item)"
                    :aria-describedby="valueDescribedBy(item)"
                  />
                  <Tooltip
                    v-if="item.secret"
                    :content="item.visible ? copy.hideValue : copy.showValue"
                  >
                    <IconButton
                      :icon="item.visible ? 'az az-eye-off' : 'az az-eye'"
                      variant="outline"
                      size="large"
                      :aria-label="item.visible ? copy.hideValue : copy.showValue"
                      :aria-pressed="item.visible"
                      @click="item.visible = !item.visible"
                    />
                  </Tooltip>
                  <InputGroupAddon>
                    <Tooltip :content="secretTooltip(item)">
                      <Field
                        orientation="horizontal"
                        :disabled="secretLocked"
                      >
                        <Field.Label :for="fieldId(item, 'secret')">{{
                          copy.secretLabel
                        }}</Field.Label>
                        <Checkbox
                          v-model="item.secret"
                          :id="fieldId(item, 'secret')"
                          :aria-label="secretAriaLabel(item)"
                        />
                      </Field>
                    </Tooltip>
                  </InputGroupAddon>
                </InputGroupRoot>
              </Field>
            </div>

            <FieldError
              v-if="keyError(item)"
              key="key-error"
              :id="messageId(item, 'key')"
              >{{ keyError(item)?.message }}</FieldError
            >
            <FieldError
              v-if="valueError(item)"
              key="value-error"
              :id="messageId(item, 'value')"
              >{{ valueError(item)?.message }}</FieldError
            >
            <FieldDescription
              v-else-if="secretLocked"
              key="keep-secret"
              :id="messageId(item, 'keep')"
              >{{ copy.keepSecretHint }}</FieldDescription
            >
          </template>
          <template #limit>{{ copy.editLimit }}</template>
          <template #info>
            <FieldDescription>{{ copy.entryHint(!editing) }}</FieldDescription>
          </template>
        </AttributeEditor>
      </template>

      <template v-else>
        <Textarea
          :id="jsonId"
          v-model="jsonText"
          :aria-label="copy.jsonAriaLabel"
          :invalid="!!jsonError"
          :aria-describedby="jsonError ? jsonId + '-message' : undefined"
        />
        <FieldDescription>
          {{ copy.jsonFormatHint }}
          <code class="text-label-code-sm">{"API_URL":"https://example.com"}</code>
        </FieldDescription>
        <FieldError
          v-if="jsonError"
          :id="jsonId + '-message'"
          >{{ jsonError }}</FieldError
        >
      </template>

      <FieldDescription>{{ copy.secretHint }}</FieldDescription>
      <FieldError
        v-if="submitted && noVariables"
        key="no-variables"
        >{{ copy.noVariables }}</FieldError
      >
    </div>
  </SettingsGroup>
</template>
