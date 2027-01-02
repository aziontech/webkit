<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Card from '@aziontech/ui/card'
  import Field from '@aziontech/ui/field'
  import Switch from '@aziontech/ui/switch'
  import { computed } from 'vue'

  import { WIZARD_COPY, type WizardCopy } from './create-wizard.wizard-copy'

  export interface ModuleStepProps {
    /** The name of the policy chosen, which has IP filtering off. */
    choice: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<WizardCopy>
  }

  const props = withDefaults(defineProps<ModuleStepProps>(), { labels: () => ({}) })

  /** Turns IP filtering on when the list is created. */
  const enableModule = defineModel<boolean>({ required: true })

  const copy = computed<WizardCopy>(() => ({ ...WIZARD_COPY, ...props.labels }))
</script>

<template>
  <Card :padded="false">
    <template #default>
      <div class="flex flex-col gap-(--spacing-md) p-(--spacing-md)">
        <Alert
          severity="warning"
          size="small"
          :label="copy.moduleAlert(choice)"
        />

        <Field.Label>
          <Field orientation="horizontal">
            <Switch v-model="enableModule" />
            <Field.Content>
              <Field.Title>{{ copy.moduleSwitchTitle }}</Field.Title>
              <Field.Description>
                {{ copy.moduleSwitchDescription(choice) }}
              </Field.Description>
            </Field.Content>
          </Field>
        </Field.Label>

        <p class="text-body-sm text-(--text-muted)">
          {{ copy.moduleNote }}
        </p>
      </div>
    </template>
  </Card>
</template>
