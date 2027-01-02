<script setup lang="ts">
  import Avatar from '@aziontech/ui/avatar'
  import Card from '@aziontech/ui/card'
  import Field from '@aziontech/ui/field'
  import MultiSelect from '@aziontech/ui/multi-select'
  import Select from '@aziontech/ui/select'
  import Skeleton from '@aziontech/ui/skeleton'
  import { computed, ref, watch } from 'vue'

  import { TICKET_COPY, type TicketCopy } from './detail-ticket.ticket-copy'
  import {
    priorityOptions,
    TICKET_STATUSES,
    TICKET_TYPES,
    ticketStatusLabel,
    ticketTypeLabel
  } from './detail-ticket.ticket-fields'
  import type {
    DetailTicketAgent,
    DetailTicketField,
    DetailTicketPropertyChange,
    DetailTicketTicket
  } from './detail-ticket.vue'

  export interface TicketPropertiesProps {
    /** The ticket; absent while it loads. */
    ticket?: DetailTicketTicket
    /** Agents the ticket can be assigned to. */
    agents: DetailTicketAgent[]
    /** Groups the ticket can move to. */
    groups: string[]
    /** Tags offered in the Tags field. */
    tagOptions: string[]
    /** The ticket is loading. */
    loading?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<TicketCopy>
  }

  const props = withDefaults(defineProps<TicketPropertiesProps>(), {
    ticket: undefined,
    loading: false,
    labels: () => ({})
  })

  const emit = defineEmits<{
    change: [change: DetailTicketPropertyChange]
  }>()

  const copy = computed<TicketCopy>(() => ({ ...TICKET_COPY, ...props.labels }))

  const UNASSIGNED = 'unassigned'
  const presence = computed<Record<string, string>>(() => ({
    online: copy.value.presenceOnline,
    away: copy.value.presenceAway,
    busy: copy.value.presenceBusy,
    offline: copy.value.presenceOffline
  }))

  const extraTags = ref<string[]>([])

  const EMPTY = { status: '', priority: '', type: '', group: '', assignee: UNASSIGNED, tags: [] }

  function seed(): Record<DetailTicketField, string | string[]> {
    const ticket = props.ticket
    if (!ticket) return { ...EMPTY }
    const { status, priority, type, group, assignee, tags } = ticket
    return { status, priority, type, group, assignee: assignee || UNASSIGNED, tags }
  }

  const values = ref<Record<DetailTicketField, string | string[]>>(seed())

  watch(
    () => props.ticket,
    () => (values.value = seed())
  )

  const assignee = computed(() =>
    props.agents.find((agent) => agent.name === values.value.assignee)
  )
  const unlistedAssignee = computed(() =>
    assignee.value || values.value.assignee === UNASSIGNED ? '' : (values.value.assignee as string)
  )
  const tags = computed(() => [
    ...new Set([...props.tagOptions, ...extraTags.value, ...(values.value.tags as string[])])
  ])
  const groupOptions = computed(() =>
    [...new Set([...props.groups, values.value.group as string])]
      .filter(Boolean)
      .map((value) => ({ value, label: value }))
  )
  const singleFields = computed(() => {
    const c = copy.value
    return [
      {
        field: 'status' as const,
        label: c.status,
        options: TICKET_STATUSES.map((value) => ({ value, label: ticketStatusLabel(c, value) }))
      },
      { field: 'priority' as const, label: c.priority, options: priorityOptions(c) },
      {
        field: 'type' as const,
        label: c.type,
        options: TICKET_TYPES.map((value) => ({ value, label: ticketTypeLabel(c, value) }))
      },
      { field: 'group' as const, label: c.group, options: groupOptions.value }
    ]
  })

  const set = (field: DetailTicketField, value: string | string[]) => {
    values.value = { ...values.value, [field]: value }
    const out = field === 'assignee' && value === UNASSIGNED ? '' : value
    emit('change', { field, value: out })
  }

  const addTag = (_event: MouseEvent | KeyboardEvent, tag: string) => {
    extraTags.value = [...extraTags.value, tag]
    set('tags', [...(values.value.tags as string[]), tag])
  }
</script>

<template>
  <Card :title="copy.propertiesTitle">
    <div
      v-if="!ticket && loading"
      class="flex flex-col gap-(--spacing-md)"
      aria-hidden="true"
    >
      <Skeleton
        v-for="row in 6"
        :key="row"
        height="2rem"
      />
    </div>
    <div
      v-else-if="ticket"
      class="flex flex-col gap-(--spacing-md)"
    >
      <Field
        v-for="item in singleFields"
        :key="item.field"
      >
        <Field.Label>{{ item.label }}</Field.Label>
        <Select
          :model-value="values[item.field] as string"
          size="medium"
          @update:model-value="(value: string) => set(item.field, value)"
        >
          <Select.Trigger class="w-full" />
          <Select.Content>
            <Select.Item
              v-for="option in item.options"
              :key="option.value"
              :value="option.value"
              >{{ option.label }}</Select.Item
            >
          </Select.Content>
        </Select>
      </Field>
      <Field>
        <Field.Label>{{ copy.assignee }}</Field.Label>
        <div class="flex min-w-0 items-center gap-(--spacing-xs)">
          <Avatar
            v-if="assignee"
            :src="assignee.avatar"
            :label="assignee.name"
            :alt="assignee.name"
            :presence="assignee.presence"
            size="small"
            class="shrink-0"
          />
          <Select
            :model-value="values.assignee as string"
            size="medium"
            class="min-w-0 grow"
            @update:model-value="(value: string) => set('assignee', value)"
          >
            <Select.Trigger class="w-full" />
            <Select.Content>
              <Select.Item :value="UNASSIGNED">{{ copy.unassigned }}</Select.Item>
              <Select.Item
                v-if="unlistedAssignee"
                :value="unlistedAssignee"
                >{{ unlistedAssignee }}</Select.Item
              >
              <Select.Item
                v-for="agent in agents"
                :key="agent.email"
                :value="agent.name"
              >
                {{ agent.name }}
                <template
                  v-if="agent.presence"
                  #tag
                >
                  <span class="text-body-xs text-(--text-muted)">{{
                    presence[agent.presence]
                  }}</span>
                </template>
              </Select.Item>
            </Select.Content>
          </Select>
        </div>
      </Field>
      <Field>
        <Field.Label>{{ copy.tags }}</Field.Label>
        <MultiSelect
          :model-value="values.tags as string[]"
          variant="chips"
          searchable
          allow-custom
          :placeholder="copy.tagsPlaceholder"
          @update:model-value="(value: string[]) => set('tags', value)"
          @create="addTag"
        >
          <MultiSelect.Trigger />
          <MultiSelect.Content>
            <MultiSelect.Item
              v-for="tag in tags"
              :key="tag"
              :value="tag"
              >{{ tag }}</MultiSelect.Item
            >
          </MultiSelect.Content>
        </MultiSelect>
      </Field>
    </div>
  </Card>
</template>
