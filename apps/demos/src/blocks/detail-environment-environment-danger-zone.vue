<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import Item from '@aziontech/ui/item'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed } from 'vue'

  import { ENVIRONMENT_COPY, type EnvironmentCopy } from './detail-environment.environment-copy'

  export interface EnvironmentDangerZoneProps {
    /** The environment name, the typed confirmation phrase. */
    name: string
    /** The domains that stop resolving when it goes. */
    domainNames?: string[]
    /** Why the environment cannot be deleted; empty when it can. */
    disabledReason?: string
    /** The delete request is in flight. */
    deleting?: boolean
    /** Why the delete was refused. */
    error?: string
    /** Replaces any string of the copy catalog, key by key. */
    labels?: Partial<EnvironmentCopy>
  }

  const props = withDefaults(defineProps<EnvironmentDangerZoneProps>(), {
    domainNames: () => [],
    disabledReason: '',
    deleting: false,
    error: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    confirm: [event: Event]
  }>()

  const open = defineModel<boolean>('open', { default: false })

  const { formatList } = useLocale()
  const copy = computed<EnvironmentCopy>(() => ({ ...ENVIRONMENT_COPY, ...props.labels }))
  const consequence = computed(() =>
    copy.value.deleteConsequence(
      props.name,
      props.domainNames.length ? formatList(props.domainNames) : ''
    )
  )
</script>

<template>
  <SettingsGroup :label="copy.dangerZone">
    <Card :padded="false">
      <template #default>
        <Item.List>
          <SettingsRow
            :title="copy.deleteEnvironment"
            :description="copy.deleteDescription(name)"
            variant="compact"
            stackable
          >
            <Button
              :label="copy.deleteEnvironment"
              variant="danger"
              size="medium"
              :disabled="Boolean(disabledReason)"
              :disabled-reason="disabledReason"
              @click="open = true"
            />
          </SettingsRow>
        </Item.List>
      </template>
    </Card>
  </SettingsGroup>
  <ConfirmDialog
    v-model:open="open"
    data-block="detail/detail-environment"
    size="medium"
    :title="copy.deleteEnvironment"
    :confirm-label="copy.deleteEnvironment"
    :loading="deleting"
    :confirmation-phrase="name"
    @confirm="(event: Event) => emit('confirm', event)"
  >
    <div class="flex flex-col gap-(--spacing-md)">
      <Alert
        v-if="error"
        key="delete-error"
        severity="danger"
        :label="error"
      />
      <Alert
        v-else
        key="delete-warning"
        severity="warning"
        :label="copy.deleteWarning"
      />
      <p class="m-0 text-body-sm text-(--text-muted)">{{ consequence }}</p>
    </div>
  </ConfirmDialog>
</template>
