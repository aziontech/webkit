<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import FieldError from '@aziontech/ui/field-error'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import type { MarkdownEditorMention } from '@aziontech/ui/markdown-editor'
  import PriorityTag from '@aziontech/ui/priority-tag'
  import Select from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed } from 'vue'

  import { TICKET_COPY, type TicketCopy } from './create-ticket.ticket-copy'
  import { channelOptions, priorityOptions, typeOptions } from './create-ticket.ticket-form'
  import type {
    CreateTicketChannel,
    CreateTicketPriority,
    CreateTicketType
  } from './create-ticket.vue'
  import TicketDescriptionField from './create-ticket-ticket-description-field.vue'

  export interface TicketRequestBandProps {
    /** The agents the description's @ menu offers. */
    mentions: MarkdownEditorMention[]
    /** Locks every control while the request runs. */
    disabled?: boolean
    /** The messages a submit found, empty for a valid field. */
    errors: { subject: string; description: string }
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<TicketCopy>
  }

  const props = withDefaults(defineProps<TicketRequestBandProps>(), {
    disabled: false,
    labels: () => ({})
  })

  const subject = defineModel<string>('subject', { default: '' })
  const description = defineModel<string>('description', { default: '' })
  const attachments = defineModel<File[]>('attachments', { default: () => [] })
  const channel = defineModel<CreateTicketChannel | ''>('channel', { default: '' })
  const type = defineModel<CreateTicketType | ''>('type', { default: '' })
  const priority = defineModel<CreateTicketPriority | ''>('priority', { default: '' })

  const { t } = useLocale()

  const copy = computed<TicketCopy>(() => ({ ...TICKET_COPY, ...props.labels }))

  const channelLabel = (value: unknown) => {
    const option = channelOptions.find((entry) => entry.value === value)
    return option ? String(copy.value[option.labelKey]) : ''
  }

  const typeLabel = (value: unknown) => {
    const option = typeOptions.find((entry) => entry.value === value)
    return option ? String(copy.value[option.labelKey]) : ''
  }
</script>

<template>
  <SettingsGroup
    :label="copy.request"
    :hint="copy.requestHint"
  >
    <Card :padded="false">
      <template #default>
        <Item.List>
          <SettingsRow
            required
            stackable
            :title="copy.subject"
            :description="copy.subjectDescription"
          >
            <div class="flex w-full flex-col gap-(--spacing-xs)">
              <Input
                v-model="subject"
                size="large"
                class="w-full"
                :aria-label="copy.subject"
                autocomplete="off"
                required
                :disabled="disabled"
                :invalid="Boolean(errors.subject)"
                :aria-describedby="errors.subject ? 'create-ticket-subject-message' : undefined"
              />
              <FieldError
                v-if="errors.subject"
                id="create-ticket-subject-message"
                >{{ errors.subject }}</FieldError
              >
            </div>
          </SettingsRow>
          <TicketDescriptionField
            v-model="description"
            v-model:attachments="attachments"
            :mentions="mentions"
            :disabled="disabled"
            :error="errors.description"
            :labels="labels"
          />
          <SettingsRow
            stackable
            :title="copy.channel"
            :description="copy.channelDescription"
          >
            <Select
              v-model="channel"
              size="large"
              :placeholder="copy.channelPlaceholder"
              :aria-label="copy.channel"
              :display-value="channelLabel"
              :disabled="disabled"
            >
              <Select.Trigger />
              <Select.Content>
                <Select.Item
                  v-for="option in channelOptions"
                  :key="option.value"
                  :value="option.value"
                  :icon="option.icon"
                  >{{ channelLabel(option.value) }}</Select.Item
                >
              </Select.Content>
            </Select>
          </SettingsRow>
          <SettingsRow
            stackable
            :title="copy.type"
            :description="copy.typeDescription"
          >
            <Select
              v-model="type"
              size="large"
              :placeholder="copy.typePlaceholder"
              :aria-label="copy.type"
              :display-value="typeLabel"
              :disabled="disabled"
            >
              <Select.Trigger />
              <Select.Content>
                <Select.Item
                  v-for="option in typeOptions"
                  :key="option.value"
                  :value="option.value"
                  >{{ typeLabel(option.value) }}</Select.Item
                >
              </Select.Content>
            </Select>
          </SettingsRow>
          <SettingsRow
            stackable
            :title="copy.priority"
            :description="copy.priorityDescription"
          >
            <Select
              v-model="priority"
              size="large"
              :placeholder="copy.priorityPlaceholder"
              :aria-label="copy.priority"
              :display-value="(value) => (value ? t(`priorityTag.${value}`) : '')"
              :disabled="disabled"
            >
              <Select.Trigger />
              <Select.Content>
                <Select.Item
                  v-for="option in priorityOptions"
                  :key="option"
                  :value="option"
                  ><PriorityTag :priority="option"
                /></Select.Item>
              </Select.Content>
            </Select>
          </SettingsRow>
        </Item.List>
      </template>
    </Card>
  </SettingsGroup>
</template>
