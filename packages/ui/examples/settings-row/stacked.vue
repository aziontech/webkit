<script setup>
  import Card from '@aziontech/ui/card'
  import Item from '@aziontech/ui/item'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Textarea from '@aziontech/ui/textarea'
  import { ref } from 'vue'

  const billingEmails = ref('')
</script>

<template>
  <Card :padded="false">
    <template #default>
      <Item.List>
        <SettingsRow
          title="Billing emails"
          description="Billing is forwarded to every address listed here. Separate each one with a semicolon ( ; )."
          variant="stacked"
        >
          <Textarea
            v-model="billingEmails"
            class="w-full"
            :rows="3"
            aria-label="Billing emails"
          />
        </SettingsRow>
      </Item.List>
    </template>
  </Card>
</template>
