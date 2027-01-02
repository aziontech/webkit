<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import type { DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import DropdownMenuItem from '@aziontech/ui/dropdown-menu-item'
  import DropdownMenuRoot from '@aziontech/ui/dropdown-menu-root'
  import DropdownMenuTrigger from '@aziontech/ui/dropdown-menu-trigger'
  import FileTokenGroup from '@aziontech/ui/file-token-group'
  import IconButton from '@aziontech/ui/icon-button'
  import Kbd from '@aziontech/ui/kbd'
  import SplitButton, { type SplitButtonItem } from '@aziontech/ui/split-button'
  import Tooltip from '@aziontech/ui/tooltip'
  import { toAriaKeyshortcuts, useShortcutsEnabled } from '@aziontech/ui/use-shortcuts'
  import { computed } from 'vue'

  import { TICKET_COPY, type TicketCopy } from './detail-ticket.ticket-copy'
  import type {
    DetailTicketReplyMode,
    DetailTicketResponse,
    DetailTicketSendPayload
  } from './detail-ticket.vue'

  export interface ComposerFooterProps {
    /** Reply to the customer or internal note. */
    mode: DetailTicketReplyMode
    /** Files attached to the draft. */
    files: File[]
    /** Saved replies Insert response offers. */
    responses: DetailTicketResponse[]
    /** The draft holds nothing to send. */
    empty: boolean
    /** The draft is being sent. */
    sending: boolean
    /** The composer cannot be used yet. */
    disabled: boolean
    /** Command Enter sends the draft now, so the primary shows the key. */
    shortcut?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<TicketCopy>
  }

  const props = withDefaults(defineProps<ComposerFooterProps>(), {
    shortcut: false,
    labels: () => ({})
  })

  const emit = defineEmits<{
    attach: [event: MouseEvent]
    insert: [event: MouseEvent | KeyboardEvent, response: DetailTicketResponse]
    'remove-file': [event: MouseEvent, index: number]
    send: [event: MouseEvent | KeyboardEvent, status: DetailTicketSendPayload['status']]
  }>()

  const copy = computed<TicketCopy>(() => ({ ...TICKET_COPY, ...props.labels }))

  const sendItems = computed<SplitButtonItem[]>(() => [
    { label: copy.value.sendAndSetPending, value: 'Pending', icon: 'az az-clock' },
    { label: copy.value.sendAndSetSolved, value: 'Solved', icon: 'az az-circle-check' }
  ])

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const keyshortcuts = computed(() =>
    props.shortcut && shortcutsEnabled.value ? toAriaKeyshortcuts('meta+enter') : undefined
  )

  const tokens = computed(() => props.files.map((file) => ({ file })))
  const busy = computed(() => props.disabled || props.sending)

  const onInsert = (event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue) => {
    const response = props.responses.find((entry) => entry.key === value)
    if (response) emit('insert', event, response)
  }

  const onSendItem = (event: MouseEvent | KeyboardEvent, item: SplitButtonItem) =>
    emit('send', event, item.value === 'Solved' ? 'Solved' : 'Pending')
</script>

<template>
  <div class="flex w-full min-w-0 flex-col gap-(--spacing-xs)">
    <FileTokenGroup
      v-if="tokens.length"
      :items="tokens"
      orientation="horizontal"
      :readonly="busy"
      :aria-label="copy.attachedFiles"
      @remove="(event, payload) => emit('remove-file', event, payload.index)"
    />
    <div class="flex w-full min-w-0 flex-wrap items-center gap-(--spacing-xs)">
      <Tooltip :content="copy.attachFiles">
        <IconButton
          icon="az az-paperclip"
          variant="ghost"
          size="medium"
          :aria-label="copy.attachFiles"
          :disabled="busy"
          @click="(event: MouseEvent) => emit('attach', event)"
        />
      </Tooltip>
      <DropdownMenuRoot
        side="top"
        align="start"
        :disabled="busy || !responses.length"
        @select="onInsert"
      >
        <DropdownMenuTrigger>
          <Button
            :label="copy.insertResponse"
            icon="az az-chevron-down"
            icon-position="trailing"
            variant="ghost"
            size="medium"
            :disabled="busy || !responses.length"
          />
        </DropdownMenuTrigger>
        <DropdownMenuItem
          v-for="response in responses"
          :key="response.key"
          :value="response.key"
          :label="response.label"
        />
      </DropdownMenuRoot>
      <div class="ms-auto flex shrink-0 items-center gap-(--spacing-xs)">
        <SplitButton
          v-if="mode === 'reply'"
          :label="copy.send"
          icon="az az-send"
          :items="sendItems"
          size="medium"
          :loading="sending"
          :disabled="disabled || empty"
          :aria-keyshortcuts="keyshortcuts"
          @click="(event: MouseEvent) => emit('send', event, '')"
          @item-click="onSendItem"
        >
          <template #trailing>
            <Kbd
              v-if="shortcut"
              meta
              key-name="enter"
              size="small"
              aria-hidden="true"
              data-testid="composer-footer__send-key"
            />
          </template>
        </SplitButton>
        <Button
          v-else
          :label="copy.addNote"
          icon="az az-lock"
          variant="secondary"
          size="medium"
          :loading="sending"
          :loading-label="copy.addingNote"
          :disabled="disabled || empty"
          :disabled-reason="copy.noteMissing"
          :aria-keyshortcuts="keyshortcuts"
          @click="(event: MouseEvent) => emit('send', event, '')"
        >
          {{ copy.addNote }}
          <Kbd
            v-if="shortcut"
            meta
            key-name="enter"
            size="small"
            aria-hidden="true"
          />
        </Button>
      </div>
    </div>
  </div>
</template>
