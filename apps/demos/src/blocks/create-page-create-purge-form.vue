<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Card from '@aziontech/ui/card'
  import FieldDescription from '@aziontech/ui/field-description'
  import Item from '@aziontech/ui/item'
  import RadioGroup from '@aziontech/ui/radio-group'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Textarea from '@aziontech/ui/textarea'
  import { toast } from '@aziontech/ui/toast'
  import { computed, onMounted, reactive, ref, watch } from 'vue'

  import { PAGE_COPY, type PageCopy } from './create-page.page-copy'
  import { useCreateForm } from './create-page.use-create-form'
  import CreationFrame from './create-page-creation-frame.vue'

  interface PurgeError {
    type: 'helper' | 'invalid' | 'required'
    message: string
  }

  export interface CreatePurgeFormProps {
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<PageCopy>
  }

  const props = withDefaults(defineProps<CreatePurgeFormProps>(), { labels: () => ({}) })

  const copy = computed<PageCopy>(() => ({ ...PAGE_COPY, ...props.labels }))
  const breadcrumb = computed(() => [
    { label: copy.value.realTimePurge, href: '/real-time-purge' },
    { label: copy.value.createPurge }
  ])
  const urlType = computed(() => ({
    value: 'url',
    label: copy.value.url,
    noun: copy.value.urlNoun,
    description: copy.value.urlDescription,
    placeholder: copy.value.urlPlaceholder,
    helper: copy.value.urlHelper
  }))
  const types = computed(() => [
    {
      value: 'cachekey',
      label: copy.value.cacheKey,
      noun: copy.value.cacheKeyNoun,
      description: copy.value.cacheKeyDescription,
      placeholder: copy.value.cacheKeyPlaceholder,
      helper: copy.value.cacheKeyHelper
    },
    urlType.value,
    {
      value: 'wildcard',
      label: copy.value.wildcard,
      noun: copy.value.wildcardNoun,
      description: copy.value.wildcardDescription,
      placeholder: copy.value.wildcardPlaceholder,
      helper: copy.value.wildcardHelper
    }
  ])
  const form = reactive({ layer: 'cache', type: 'url', arguments: '' })
  const error = reactive<PurgeError>({ type: 'required', message: '' })

  watch(
    () => [form.type, form.arguments],
    () => {
      error.message = ''
    }
  )

  const selectedType = computed(
    () => types.value.find((type) => type.value === form.type) ?? urlType.value
  )
  const entries = computed(() =>
    form.arguments
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
  )

  const guidance = computed(() => error.message || selectedType.value.helper)

  const lineIssue = (line: string, index: number) => {
    const at = entries.value.length > 1 ? copy.value.lineAt(index + 1) : copy.value.theArgument
    if (/^https?:\/\//i.test(line)) return copy.value.lineProtocol(at)
    if (form.type === 'wildcard' && !line.includes('*')) return copy.value.lineNoAsterisk(at)
    if (form.type === 'url' && line.includes('*')) return copy.value.lineAsterisk(at)
    return ''
  }

  const validate = () => {
    if (!entries.value.length) {
      error.type = 'required'
      error.message = copy.value.required
      return false
    }
    const issue = entries.value.map(lineIssue).find(Boolean)
    if (issue) {
      error.type = 'invalid'
      error.message = issue
      return false
    }
    return true
  }

  const formEl = ref<HTMLFormElement | null>(null)

  const { guard, failure, submitting, submitButton, leave, submit } = useCreateForm({
    source: () => form,
    formEl,
    shortcutLabel: () => copy.value.purge,
    copy,
    validate,
    onCreated: () => toast.success(copy.value.purgeStarted(entries.value.length))
  })

  onMounted(() =>
    formEl.value?.querySelector<HTMLInputElement>('input[name="purge-type"]:checked')?.focus()
  )
</script>

<template>
  <CreationFrame
    data-block="create/create-page"
    :back-label="copy.backToRealTimePurge"
    :breadcrumb="breadcrumb"
    :title="copy.createPurge"
    :description="copy.purgeDescription"
    title-id="create-purge-title"
    :submit-label="copy.purge"
    :submitting="submitting"
    :failure="failure"
    :failure-title="copy.purgeError"
    :labels="labels"
    :submit-button="submitButton"
    :guard="guard"
    :bind-form="(element) => (formEl = element)"
    @leave="leave"
    @submit="submit"
  >
    <SettingsGroup
      :label="copy.target"
      :hint="copy.targetHint"
    >
      <Card :padded="false">
        <template #default>
          <Item.List>
            <SettingsRow
              :title="copy.purgeType"
              :description="copy.purgeTypeDescription"
              variant="stacked"
            >
              <RadioGroup
                v-model="form.type"
                variant="card"
                class="w-full"
                name="purge-type"
                :aria-label="copy.purgeType"
              >
                <RadioGroup.Item
                  v-for="option in types"
                  :key="option.value"
                  :value="option.value"
                  :description="option.description"
                  >{{ option.label }}</RadioGroup.Item
                >
              </RadioGroup>
            </SettingsRow>
          </Item.List>
        </template>
      </Card>
    </SettingsGroup>

    <SettingsGroup
      :label="copy.argumentsTitle"
      :hint="copy.argumentsHint(selectedType.noun)"
    >
      <Card :padded="false">
        <template #default>
          <Item.List>
            <SettingsRow
              required
              :title="copy.listTitle"
              :description="selectedType.description"
              variant="stacked"
            >
              <template #title> {{ copy.listHeading(selectedType.label) }} </template>
              <Textarea
                monospace
                v-model="form.arguments"
                class="w-full"
                :rows="6"
                :aria-label="copy.listAriaLabel(selectedType.label)"
                :placeholder="selectedType.placeholder"
                required
                :invalid="!!error.message"
                aria-describedby="create-purge-arguments-message"
                :spellcheck="false"
                autocomplete="off"
              />

              <FieldDescription id="create-purge-arguments-message">{{
                guidance
              }}</FieldDescription>
            </SettingsRow>
          </Item.List>
        </template>
      </Card>

      <Alert
        severity="warning"
        size="small"
        :label="copy.purgeWarning"
      />
    </SettingsGroup>
  </CreationFrame>
</template>
