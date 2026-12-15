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
  import Switch from '@aziontech/ui/switch'
  import { toast } from '@aziontech/ui/toast'
  import { useLeaveGuard } from '@aziontech/ui/use-leave-guard'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { computed, nextTick, reactive, ref, useId, watch } from 'vue'
  import { useRouter } from 'vue-router'

  import {
    childrenOf,
    createWorkspace,
    currentWorkspace,
    findAccount,
    openGroupCreate,
    organizationOf,
    organizations,
    switchWorkspace,
    workspaceCreateOpen,
    workspaceCreateParentId
  } from '../lib/workspaces'

  const CREATE_GROUP = '__create-group__'

  const router = useRouter()
  const uid = useId()
  const nameId = `${uid}-name`
  const organizationFieldId = `${uid}-organization`
  const groupFieldId = `${uid}-group`
  const { enabled: shortcutsEnabled } = useShortcutsEnabled()

  const formEl = ref<HTMLFormElement | null>(null)
  const form = reactive({ name: '', organizationId: '', groupId: '', switchTo: true })
  const errors = reactive({ name: '', groupId: '' })
  const saving = ref(false)

  const organizationOptions = computed<SelectOptionItem[]>(() =>
    organizations.value.map((entry) => ({ label: entry.name, value: entry.id }))
  )
  const organization = computed(() => findAccount(form.organizationId))
  const groupOptions = computed<SelectOptionItem[]>(() =>
    childrenOf(form.organizationId).map((entry) => ({ label: entry.name, value: entry.id }))
  )
  const groupLabel = (value: string) =>
    groupOptions.value.find((option) => option.value === value)?.label ?? ''
  const groupSelectOpen = ref(false)

  const startingPlace = () => {
    const asked = findAccount(workspaceCreateParentId.value)
    if (asked?.type === 'group') return { organizationId: asked.parentId ?? '', groupId: asked.id }
    if (asked?.type === 'organization')
      return { organizationId: asked.id, groupId: childrenOf(asked.id)[0]?.id ?? '' }
    const here = currentWorkspace.value
    const organizationId = organizationOf(here?.id ?? null)?.id ?? organizations.value[0]?.id ?? ''
    return { organizationId, groupId: here?.parentId ?? childrenOf(organizationId)[0]?.id ?? '' }
  }

  const leaveGuard = useLeaveGuard(() => form, {
    enabled: () => workspaceCreateOpen.value && !saving.value,
    onDiscard: (baseline) => Object.assign(form, baseline)
  })

  const requestOpen = async (next: boolean) => {
    if (next) workspaceCreateOpen.value = true
    else if (await leaveGuard.confirmLeave()) workspaceCreateOpen.value = false
  }

  watch(
    workspaceCreateOpen,
    (open) => {
      if (!open) return
      Object.assign(form, { name: '', switchTo: true, ...startingPlace() })
      Object.assign(errors, { name: '', groupId: '' })
      saving.value = false
      leaveGuard.commit()
      nextTick(() => document.getElementById(nameId)?.focus())
    },
    { immediate: true }
  )

  const onOrganizationChange = () => {
    form.groupId = childrenOf(form.organizationId)[0]?.id ?? ''
    errors.groupId = ''
  }

  const onGroupModel = (value: string) => {
    if (value === CREATE_GROUP) {
      groupSelectOpen.value = false
      openGroupCreate(form.organizationId, (group) => {
        form.organizationId = group.parentId ?? form.organizationId
        form.groupId = group.id
        errors.groupId = ''
      })
      return
    }
    form.groupId = value
    errors.groupId = ''
  }

  const validate = () => {
    const name = form.name.trim()
    const taken = childrenOf(form.groupId).some(
      (entry) => entry.name.toLowerCase() === name.toLowerCase()
    )
    errors.name = !name
      ? 'Enter a name for the workspace.'
      : taken
        ? 'This group already has a workspace with this name.'
        : ''
    errors.groupId = form.groupId ? '' : 'Choose the group the workspace belongs to.'
    return !errors.name && !errors.groupId
  }

  const submit = () => {
    if (saving.value) return
    if (!validate()) {
      nextTick(() => document.getElementById(errors.name ? nameId : groupFieldId)?.focus())
      return
    }
    saving.value = true
    setTimeout(() => {
      const workspace = createWorkspace({
        name: form.name.trim(),
        groupId: form.groupId,
        labels: []
      })
      leaveGuard.commit()
      workspaceCreateOpen.value = false
      saving.value = false
      if (form.switchTo) {
        switchWorkspace(workspace.id)
        toast.success(`${workspace.name} created. You are now working in it.`, { closable: true })
        router.push('/console')
        return
      }
      toast.success(`${workspace.name} created.`, { closable: true })
    }, 700)
  }

  useShortcuts({
    keys: 'meta+enter',
    label: 'Create workspace',
    group: 'Drawer',
    element: formEl,
    when: () => workspaceCreateOpen.value,
    handler: () => formEl.value?.requestSubmit()
  })
</script>

<template>
  <Drawer
    :open="workspaceCreateOpen"
    side="end"
    size="large"
    @update:open="requestOpen"
  >
    <DrawerContent>
      <form
        ref="formEl"
        class="flex min-h-0 flex-1 flex-col"
        aria-label="Create workspace"
        novalidate
        @submit.prevent="submit"
      >
        <PanelHeader class="w-full">
          <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
            <DrawerTitle>Create workspace</DrawerTitle>
            <DrawerDescription>
              A workspace holds your workloads, domains and other resources. It lives in a group of
              an organization.
            </DrawerDescription>
          </div>
        </PanelHeader>
        <PanelBody>
          <fieldset
            class="m-0 flex min-w-0 flex-col border-0 p-0"
            :disabled="saving"
          >
            <legend class="sr-only">Create workspace</legend>
            <SettingsGroup
              label="General"
              hint="What the workspace is called, and where it sits: Organization, then Group."
            >
              <div class="flex w-full min-w-0 flex-col gap-(--spacing-lg)">
                <Field
                  required
                  :invalid="!!errors.name"
                >
                  <Field.Label :for="nameId">Name</Field.Label>
                  <Input
                    :id="nameId"
                    v-model="form.name"
                    size="large"
                    autocomplete="off"
                    @update:model-value="errors.name = ''"
                  />
                  <Field.Error v-if="errors.name">{{ errors.name }}</Field.Error>
                  <Field.Description v-else
                    >Shown in the header crumb and in the workspace switcher.</Field.Description
                  >
                </Field>
                <Field required>
                  <Field.Label :for="organizationFieldId">Organization</Field.Label>
                  <Select
                    v-model="form.organizationId"
                    :options="organizationOptions"
                    size="large"
                    class="w-full"
                    @update:model-value="onOrganizationChange"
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
                </Field>
                <Field
                  required
                  :invalid="!!errors.groupId"
                >
                  <Field.Label :for="groupFieldId">Group</Field.Label>
                  <Select
                    v-model:open="groupSelectOpen"
                    :model-value="form.groupId"
                    size="large"
                    class="w-full"
                    :placeholder="groupOptions.length ? 'Choose a group' : 'No groups yet'"
                    :display-value="groupLabel"
                    @update:model-value="onGroupModel"
                  >
                    <Select.Trigger
                      :id="groupFieldId"
                      class="w-full"
                    />
                    <Select.Content>
                      <Select.Item
                        v-for="option in groupOptions"
                        :key="option.value"
                        :value="option.value"
                        >{{ option.label }}</Select.Item
                      >
                      <template #footer>
                        <Select.Item
                          :value="CREATE_GROUP"
                          icon="az az-circle-plus"
                          class="w-full"
                          >Create group</Select.Item
                        >
                      </template>
                    </Select.Content>
                  </Select>
                  <Field.Error v-if="errors.groupId">{{ errors.groupId }}</Field.Error>
                  <Field.Description
                    key="field.description-1"
                    v-else-if="!groupOptions.length"
                    >{{ organization?.name }} has no groups yet. Choose Create group to make
                    one.</Field.Description
                  >
                  <Field.Description
                    key="field.description-2"
                    v-else
                    >Role bindings of the group reach the workspace.</Field.Description
                  >
                </Field>
              </div>
            </SettingsGroup>
            <SettingsGroup label="After creating">
              <Field.Label class="w-full">
                <Field orientation="horizontal">
                  <Switch v-model="form.switchTo" />
                  <Field.Content>
                    <Field.Title>Switch to this workspace</Field.Title>
                    <Field.Description
                      >Open the new workspace right away. Otherwise you stay in the current
                      one.</Field.Description
                    >
                  </Field.Content>
                </Field>
              </Field.Label>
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
              Create workspace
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
