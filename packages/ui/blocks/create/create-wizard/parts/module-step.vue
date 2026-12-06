<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Card from '@aziontech/ui/card'
  import Field from '@aziontech/ui/field'
  import Switch from '@aziontech/ui/switch'

  export interface ModuleStepProps {
    /** The policy chosen, which has IP filtering off. */
    choice: string
  }

  defineProps<ModuleStepProps>()

  /** Turns IP filtering on when the list is created. */
  const enableModule = defineModel<boolean>({ required: true })
</script>

<template>
  <Card :padded="false">
    <template #default>
      <div class="flex flex-col gap-(--spacing-md) p-(--spacing-md)">
        <Alert
          severity="warning"
          size="small"
          :label="
            'An access list is only read by policy rules, and ' +
            choice +
            ' has IP filtering off, so nothing reads this one until the module is on.'
          "
        />

        <Field.Label>
          <Field orientation="horizontal">
            <Switch v-model="enableModule" />
            <Field.Content>
              <Field.Title> Turn on IP filtering </Field.Title>
              <Field.Description>
                {{ 'Turns on IP filtering for ' + choice + ' when this access list is created.' }}
              </Field.Description>
            </Field.Content>
          </Field>
        </Field.Label>

        <p class="text-body-sm text-(--text-muted)">
          Leaving it off still creates the access list. It is not read until someone turns IP
          filtering on.
        </p>
      </div>
    </template>
  </Card>
</template>
