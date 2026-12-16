<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Combobox from '@aziontech/ui/combobox'
  import FieldError from '@aziontech/ui/field-error'
  import Input from '@aziontech/ui/input'
  import SettingsRow from '@aziontech/ui/settings-row'
  import { computed, nextTick, ref } from 'vue'

  import type { TicketCopy } from './create-ticket.ticket-copy'
  import type { CreateTicketContact } from './create-ticket.vue'
  import TicketPersonOption from './create-ticket-ticket-person-option.vue'

  export interface TicketRequesterFieldProps {
    /** The contacts the search offers. */
    contacts: CreateTicketContact[]
    /** The contacts are still arriving. */
    loading?: boolean
    /** Locks every control while the request runs. */
    disabled?: boolean
    /** Why the picked requester is missing; empty when valid. */
    requesterError?: string
    /** Why the new contact's name is missing; empty when valid. */
    nameError?: string
    /** Why the new contact's email is missing or wrong; empty when valid. */
    emailError?: string
    /** The block's copy, resolved by the band. */
    copy: TicketCopy
  }

  const props = withDefaults(defineProps<TicketRequesterFieldProps>(), {
    loading: false,
    disabled: false,
    requesterError: '',
    nameError: '',
    emailError: ''
  })

  const requesterEmail = defineModel<string>('requesterEmail', { default: '' })
  const contactName = defineModel<string>('contactName', { default: '' })
  const contactEmail = defineModel<string>('contactEmail', { default: '' })
  const newContact = defineModel<boolean>('newContact', { default: false })

  const nameEl = ref<InstanceType<typeof Input> | null>(null)

  const listOpen = ref(false)

  const focusSearch = async () => {
    document.getElementById('create-ticket-requester')?.focus({ preventScroll: true })
    await nextTick()
    listOpen.value = false
  }

  const addContact = async () => {
    newContact.value = true
    await nextTick()
    nameEl.value?.focus()
  }

  const searchContacts = async () => {
    newContact.value = false
    await nextTick()
    focusSearch()
  }

  const options = computed(() =>
    props.contacts.map((contact) => ({
      value: contact.email,
      label: contact.name,
      description: contact.email
    }))
  )

  const avatarOf = (email: string) =>
    props.contacts.find((contact) => contact.email === email)?.avatar ?? ''

  defineExpose({
    /** Moves focus to the first requester control. */
    focus: () => (newContact.value ? nameEl.value?.focus() : focusSearch()),
    /** Closes the contact list that focusing the search opened. */
    closeList: () => {
      listOpen.value = false
    }
  })
</script>

<template>
  <SettingsRow
    v-if="!newContact"
    required
    stackable
    :title="copy.requester"
    :description="copy.requesterDescription"
  >
    <div class="flex w-full flex-col gap-(--spacing-xs)">
      <Combobox
        id="create-ticket-requester"
        v-model="requesterEmail"
        v-model:open="listOpen"
        :options="options"
        :allow-custom="false"
        :loading="loading"
        :disabled="disabled"
        :invalid="Boolean(requesterError)"
        :aria-describedby="requesterError ? 'create-ticket-requester-message' : undefined"
        size="large"
        :placeholder="copy.searchContacts"
        :aria-label="copy.requester"
        :no-match="copy.noContactMatch"
        required
        clearable
      >
        <template #option="{ option }">
          <TicketPersonOption
            :name="option.label ?? option.value"
            :detail="option.value"
            :avatar="avatarOf(option.value)"
          />
        </template>
      </Combobox>
      <FieldError
        v-if="requesterError"
        id="create-ticket-requester-message"
        >{{ requesterError }}</FieldError
      >
      <Button
        type="button"
        :label="copy.addNewContact"
        icon="az az-user-plus"
        variant="ghost"
        size="small"
        class="self-start"
        :disabled="disabled"
        @click="addContact"
      />
    </div>
  </SettingsRow>
  <template v-else>
    <SettingsRow
      required
      stackable
      :title="copy.contactName"
      :description="copy.contactNameDescription"
    >
      <div class="flex w-full flex-col gap-(--spacing-xs)">
        <Input
          ref="nameEl"
          v-model="contactName"
          size="large"
          class="w-full"
          :aria-label="copy.contactName"
          autocomplete="off"
          required
          :disabled="disabled"
          :invalid="Boolean(nameError)"
          :aria-describedby="nameError ? 'create-ticket-contact-name-message' : undefined"
        />
        <FieldError
          v-if="nameError"
          id="create-ticket-contact-name-message"
          >{{ nameError }}</FieldError
        >
      </div>
    </SettingsRow>
    <SettingsRow
      required
      stackable
      :title="copy.contactEmail"
      :description="copy.contactEmailDescription"
    >
      <div class="flex w-full flex-col gap-(--spacing-xs)">
        <Input
          v-model="contactEmail"
          type="email"
          size="large"
          class="w-full"
          :aria-label="copy.contactEmail"
          autocomplete="off"
          required
          :disabled="disabled"
          :invalid="Boolean(emailError)"
          :aria-describedby="emailError ? 'create-ticket-contact-email-message' : undefined"
        />
        <FieldError
          v-if="emailError"
          id="create-ticket-contact-email-message"
          >{{ emailError }}</FieldError
        >
        <Button
          type="button"
          :label="copy.searchContacts"
          icon="az az-search"
          variant="ghost"
          size="small"
          class="self-start"
          :disabled="disabled"
          @click="searchContacts"
        />
      </div>
    </SettingsRow>
  </template>
</template>
