<script setup lang="ts">
  import Avatar from '@aziontech/ui/avatar'
  import Button from '@aziontech/ui/button'
  import DrawerContent from '@aziontech/ui/drawer-content'
  import DrawerDescription from '@aziontech/ui/drawer-description'
  import Drawer from '@aziontech/ui/drawer-root'
  import DrawerTitle from '@aziontech/ui/drawer-title'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import Kbd from '@aziontech/ui/kbd'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelFooter from '@aziontech/ui/panel-footer'
  import PanelHeader from '@aziontech/ui/panel-header'
  import Select, { type SelectOptionItem } from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import { toast } from '@aziontech/ui/toast'
  import { useLeaveGuard } from '@aziontech/ui/use-leave-guard'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { computed, nextTick, reactive, ref, useId, watch } from 'vue'

  import {
    childrenOf,
    createGroup,
    currentOrganization,
    findAccount,
    groupCreateOpen,
    groupCreateOrganizationId,
    organizations,
    takeGroupCreated,
    workspaceCreateOpen
  } from '../lib/workspaces'

  const uid = useId()
  const nameId = `${uid}-name`
  const organizationFieldId = `${uid}-organization`
  const { enabled: shortcutsEnabled } = useShortcutsEnabled()

  const formEl = ref<HTMLFormElement | null>(null)
  const form = reactive({ name: '', organizationId: '' })
  const error = ref('')
  const saving = ref(false)

  const organizationOptions = computed<SelectOptionItem[]>(() =>
    organizations.value.map((entry) => ({ label: entry.name, value: entry.id }))
  )
  const organization = computed(() => findAccount(form.organizationId))

  const startingOrganization = () => {
    const asked = groupCreateOrganizationId.value
    return findAccount(asked)?.type === 'organization'
      ? asked
      : (currentOrganization.value?.id ?? organizations.value[0]?.id ?? '')
  }

  const leaveGuard = useLeaveGuard(() => form, {
    enabled: () => groupCreateOpen.value && !saving.value,
    onDiscard: (baseline) => Object.assign(form, baseline)
  })

  const requestOpen = async (next: boolean) => {
    if (next) groupCreateOpen.value = true
    else if (await leaveGuard.confirmLeave()) {
      takeGroupCreated()
      groupCreateOpen.value = false
    }
  }

  watch(
    groupCreateOpen,
    (open) => {
      if (!open) return
      form.name = ''
      form.organizationId = startingOrganization()
      error.value = ''
      saving.value = false
      leaveGuard.commit()
      nextTick(() => document.getElementById(nameId)?.focus())
    },
    { immediate: true }
  )

  const validate = () => {
    const name = form.name.trim()
    const taken = childrenOf(form.organizationId).some(
      (entry) => entry.name.toLowerCase() === name.toLowerCase()
    )
    error.value = !name
      ? 'Enter a name for the group.'
      : taken
        ? `${organization.value?.name ?? 'This organization'} already has a group with this name.`
        : ''
    return !error.value
  }

  const submit = () => {
    if (saving.value) return
    if (!validate()) {
      nextTick(() => document.getElementById(nameId)?.focus())
      return
    }
    saving.value = true
    setTimeout(() => {
      const group = createGroup({ name: form.name.trim(), organizationId: form.organizationId })
      toast.success(`${group.name} created.`, {
        description: 'Add workspaces to it next.',
        closable: true
      })
      leaveGuard.commit()
      takeGroupCreated()?.(group)
      groupCreateOpen.value = false
      saving.value = false
    }, 700)
  }

  useShortcuts({
    keys: 'meta+enter',
    label: 'Create group',
    group: 'Drawer',
    element: formEl,
    when: () => groupCreateOpen.value,
    handler: () => formEl.value?.requestSubmit()
  })
</script>

<template>
  <Drawer
    :open="groupCreateOpen"
    side="end"
    :size="workspaceCreateOpen ? 'medium' : 'large'"
    @update:open="requestOpen"
  >
    <DrawerContent>
      <form
        ref="formEl"
        class="flex min-h-0 flex-1 flex-col"
        aria-label="Create group"
        novalidate
        @submit.prevent="submit"
      >
        <PanelHeader class="w-full">
          <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
            <DrawerTitle>Create group</DrawerTitle>
            <DrawerDescription>
              A group organizes workspaces inside an organization. Role bindings set on a group
              apply to every workspace in it.
            </DrawerDescription>
          </div>
        </PanelHeader>
        <PanelBody>
          <fieldset
            class="m-0 flex min-w-0 flex-col border-0 p-0"
            :disabled="saving"
          >
            <legend class="sr-only">Create group</legend>
            <SettingsGroup
              label="General"
              hint="What the group is called, and the organization it belongs to."
            >
              <div class="flex w-full min-w-0 flex-col gap-(--spacing-lg)">
                <Field
                  required
                  :invalid="!!error"
                >
                  <Field.Label :for="nameId">Name</Field.Label>
                  <Input
                    :id="nameId"
                    v-model="form.name"
                    size="large"
                    autocomplete="off"
                    @update:model-value="error = ''"
                  />
                  <Field.Error v-if="error">{{ error }}</Field.Error>
                  <Field.Description v-else
                    >Shown in the workspace switcher and in Manage resources.</Field.Description
                  >
                </Field>
                <Field required>
                  <Field.Label :for="organizationFieldId">Organization</Field.Label>
                  <Select
                    v-model="form.organizationId"
                    :options="organizationOptions"
                    size="large"
                    class="w-full"
                    @update:model-value="error = ''"
                  >
                    <Select.Trigger
                      :id="organizationFieldId"
                      class="w-full"
                    >
                      <template #leading>
                        <Avatar
                          v-if="organization"
                          :label="organization.name"
                          :colors="organization.colors"
                          pattern="marble"
                          size="small"
                          variant="square"
                        />
                      </template>
                    </Select.Trigger>
                    <Select.Content />
                  </Select>
                  <Field.Description
                    >The organization billed for everything inside it.</Field.Description
                  >
                </Field>
              </div>
            </SettingsGroup>
          </fieldset>
        </PanelBody>
        <PanelFooter>
          <div class="flex w-full justify-end gap-(--spacing-xs)">
            <Button
              type="button"
              label="Cancel"
              variant="outline"
              :disabled="saving"
              @click="requestOpen(false)"
            />
            <Button
              type="submit"
              variant="primary"
              :loading="saving"
              :aria-keyshortcuts="shortcutsEnabled ? toAriaKeyshortcuts('meta+enter') : undefined"
            >
              Create group
              <Kbd
                meta
                key-name="enter"
                size="small"
                aria-hidden="true"
              />
            </Button>
          </div>
        </PanelFooter>
      </form>
    </DrawerContent>
  </Drawer>
</template>
