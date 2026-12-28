<script setup lang="ts">
  import { computed, defineAsyncComponent, nextTick, ref, useAttrs } from 'vue'

  import { useAnnouncer } from '../../../composables/use-announcer'
  import { useFieldControl } from '../../../composables/use-field-control'
  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import IconButton from '../../action/icon-button/icon-button.vue'
  import { LazyTooltip } from '../../overlay/tooltip/lib/lazy-tooltip'
  import AttributeEditor, {
    type AttributeEditorRowErrors
  } from '../attribute-editor/attribute-editor.vue'
  import Input from '../input/input.vue'

  defineOptions({
    name: 'TagEditor',
    inheritAttrs: false
  })

  export type TagEditorTag = {
    key: string
    value: string
    existing?: boolean
    markedForRemoval?: boolean
  }

  export type TagEditorErrors = ({ key?: string; value?: string } | undefined)[]

  export interface TagEditorProps {
    /** Keys offered while typing a key, for example the keys already used in the account. */
    keySuggestions?: string[]
    /** Values offered per key while typing a value. */
    valueSuggestions?: Record<string, string[]>
    /** Most tags allowed; tags marked for removal do not count. */
    limit?: number
    /** Longest key allowed, in characters. */
    keyMaxLength?: number
    /** Longest value allowed, in characters. */
    valueMaxLength?: number
    /** Prefix reserved for the platform; keys may not start with it. Empty allows every prefix. */
    reservedPrefix?: string
    /** Server errors per row, aligned with `tags`; shown in place of the built-in checks. */
    errors?: TagEditorErrors
    /** Disables every control. */
    disabled?: boolean
    /** Accessible name of the list of tags. Empty uses the locale catalog. */
    ariaLabel?: string
  }

  const props = withDefaults(defineProps<TagEditorProps>(), {
    keySuggestions: () => [],
    valueSuggestions: () => ({}),
    limit: 50,
    keyMaxLength: 128,
    valueMaxLength: 256,
    reservedPrefix: '',
    errors: () => [],
    disabled: false,
    ariaLabel: ''
  })

  const tags = defineModel<TagEditorTag[]>('tags', { default: () => [] })

  const attrs = useAttrs()
  const { t } = useTranslate({ tagEditor: en.tagEditor })
  const {
    controlId,
    describedBy,
    labelledBy,
    invalid: isInvalid,
    disabled: isDisabled,
    field
  } = useFieldControl({
    id: () => attrs['id'] as string | undefined,
    describedBy: () => attrs['aria-describedby'] as string | undefined,
    labelledBy: () => attrs['aria-labelledby'] as string | undefined,
    disabled: () => props.disabled
  })
  const checkEmpty = ref(false)

  const Combobox = defineAsyncComponent(() => import('../combobox/combobox.vue'))

  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'tag-editor')

  const KEY_PATTERN = /^[\p{L}\p{N}\s+\-=._:/@]*$/u

  const definition = computed(() => [
    { key: 'key', label: t('tagEditor.key'), required: true },
    { key: 'value', label: t('tagEditor.value') }
  ])

  const active = computed(() => tags.value.filter((tag) => !tag.markedForRemoval))
  const marked = computed(() => tags.value.length - active.value.length)
  const left = computed(() => Math.max(props.limit - active.value.length, 0))

  const keyCounts = computed(() =>
    active.value.reduce((counts, tag) => {
      const key = tag.key.trim()
      if (key) counts.set(key, (counts.get(key) ?? 0) + 1)
      return counts
    }, new Map<string, number>())
  )

  const keyError = (tag: TagEditorTag) => {
    if (tag.markedForRemoval) return undefined
    const key = tag.key.trim()
    if (!key) return checkEmpty.value || tag.value.trim() ? t('tagEditor.keyRequired') : undefined
    if (props.reservedPrefix && key.toLowerCase().startsWith(props.reservedPrefix.toLowerCase()))
      return t('tagEditor.keyReserved', { prefix: props.reservedPrefix })
    if (key.length > props.keyMaxLength)
      return t('tagEditor.tooLong', { max: props.keyMaxLength, count: props.keyMaxLength })
    if (!KEY_PATTERN.test(key)) return t('tagEditor.keyInvalid')
    if ((keyCounts.value.get(key) ?? 0) > 1) return t('tagEditor.keyDuplicate')
    return undefined
  }

  const valueError = (tag: TagEditorTag) => {
    if (tag.markedForRemoval) return undefined
    if (tag.value.length > props.valueMaxLength)
      return t('tagEditor.tooLong', { max: props.valueMaxLength, count: props.valueMaxLength })
    return undefined
  }

  const rowErrors = computed<(AttributeEditorRowErrors | undefined)[]>(() =>
    tags.value.map((tag, index) => {
      const server = props.errors[index]
      const key = server?.key ?? keyError(tag)
      const value = server?.value ?? valueError(tag)
      return key || value ? { key, value } : undefined
    })
  )

  const setTags = (items: TagEditorTag[]) => {
    tags.value = items
  }

  const { announce } = useAnnouncer()

  const setRemoval = async (index: number, markedForRemoval: boolean, event: Event) => {
    const row = event.currentTarget instanceof Element ? event.currentTarget.closest('li') : null
    const list = row?.parentElement
    tags.value = tags.value.map((tag, i) => (i === index ? { ...tag, markedForRemoval } : tag))
    if (markedForRemoval) announce(t('tagEditor.markedForRemoval'))
    await nextTick()
    const part = markedForRemoval ? 'undo' : 'remove'
    list
      ?.querySelector<HTMLElement>(
        `:scope > [data-row="${index}"] [data-testid="${testId.value}__${part}"]`
      )
      ?.focus()
  }

  const newTag = (): TagEditorTag => ({ key: '', value: '' })

  const asOptions = (values: string[] | undefined) => (values ?? []).map((value) => ({ value }))

  const keyOptions = computed(() => asOptions(props.keySuggestions))

  const valueOptions = (key: unknown) => {
    const name = String(key ?? '').trim()
    return asOptions(
      Object.hasOwn(props.valueSuggestions, name) ? props.valueSuggestions[name] : undefined
    )
  }

  const validate = () => {
    checkEmpty.value = true
    return tags.value.every(
      (tag, index) =>
        tag.markedForRemoval ||
        (!props.errors[index]?.key &&
          !props.errors[index]?.value &&
          !keyError(tag) &&
          !valueError(tag))
    )
  }

  defineExpose({ validate })
</script>

<template>
  <div
    data-slot="tag-editor"
    v-bind="$attrs"
    :id="controlId"
    role="group"
    :aria-labelledby="labelledBy"
    :aria-describedby="
      [describedBy, field?.requiredTextId?.value].filter(Boolean).join(' ') || undefined
    "
    :aria-invalid="isInvalid || undefined"
    :data-invalid="isInvalid || null"
    :data-disabled="isDisabled || null"
    class="flex w-full min-w-0 flex-col"
    :data-testid="testId"
  >
    <AttributeEditor
      :items="tags"
      :definition="definition"
      :errors="rowErrors"
      :new-item="newTag"
      :limit="isDisabled ? undefined : limit + marked"
      :disabled="isDisabled"
      :add-button-label="t('tagEditor.add')"
      :remove-button-label="t('tagEditor.remove')"
      :empty-title="t('tagEditor.emptyTitle')"
      :aria-label="ariaLabel || t('tagEditor.label')"
      :data-testid="`${testId}__editor`"
      @update:items="setTags"
    >
      <template #cell-key="{ item, value, update }">
        <Combobox
          v-if="keyOptions.length"
          :model-value="String(value ?? '')"
          :options="keyOptions"
          icon=""
          :placeholder="t('tagEditor.keyPlaceholder')"
          :disabled="isDisabled || Boolean(item.markedForRemoval)"
          :readonly="Boolean(item.existing)"
          :data-testid="`${testId}__key`"
          @search="update"
          @update:model-value="update"
        />
        <Input
          v-else
          :model-value="String(value ?? '')"
          :placeholder="t('tagEditor.keyPlaceholder')"
          :disabled="isDisabled || Boolean(item.markedForRemoval)"
          :readonly="Boolean(item.existing)"
          autocomplete="off"
          :spellcheck="false"
          @update:model-value="update"
        />
      </template>
      <template #cell-value="{ item, value, update }">
        <Combobox
          v-if="valueOptions(item['key']).length"
          :model-value="String(value ?? '')"
          :options="valueOptions(item['key'])"
          icon=""
          :placeholder="t('tagEditor.valuePlaceholder')"
          :disabled="isDisabled || Boolean(item.markedForRemoval)"
          :data-testid="`${testId}__value`"
          @search="update"
          @update:model-value="update"
        />
        <Input
          v-else
          :model-value="String(value ?? '')"
          :placeholder="t('tagEditor.valuePlaceholder')"
          :disabled="isDisabled || Boolean(item.markedForRemoval)"
          autocomplete="off"
          :spellcheck="false"
          @update:model-value="update"
        />
        <span
          v-if="item.markedForRemoval"
          class="pointer-events-none absolute inset-y-0 end-0 flex max-w-[60%] items-center rounded-e-(--shape-control) bg-(--bg-disabled) px-(--spacing-sm) text-body-sm text-(--text-muted)"
          :data-testid="`${testId}__marked`"
          ><span class="truncate">{{ t('tagEditor.markedNote') }}</span></span
        >
      </template>
      <template #row-actions="{ item, index, remove, removable, removeLabel }">
        <LazyTooltip
          v-if="item.markedForRemoval"
          key="undo"
          :content="t('tagEditor.undo')"
        >
          <IconButton
            icon="az az-undo"
            variant="outline"
            size="medium"
            :aria-label="
              t('tagEditor.undoLabel', { index: String(item.key ?? '').trim() || index + 1 })
            "
            :disabled="isDisabled || left === 0"
            :disabled-reason="
              !isDisabled && left === 0 ? t('tagEditor.limitReached', { count: limit }) : ''
            "
            :data-testid="`${testId}__undo`"
            @click="setRemoval(index, false, $event)"
          />
        </LazyTooltip>
        <LazyTooltip
          v-else-if="removable"
          key="remove"
          :content="removeLabel"
        >
          <IconButton
            icon="az az-trash"
            variant="outline"
            size="medium"
            :aria-label="removeLabel"
            :data-testid="`${testId}__remove`"
            @click="(event) => (item.existing ? setRemoval(index, true, event) : remove(event))"
          />
        </LazyTooltip>
      </template>
      <template #limit>
        {{
          left === 0
            ? t('tagEditor.limitReached', { count: limit })
            : t('tagEditor.remaining', { count: left })
        }}
      </template>
    </AttributeEditor>
  </div>
</template>
