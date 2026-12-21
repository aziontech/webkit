<script setup lang="ts">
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
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { computed, ref, watch } from 'vue'

  import { RESOURCE_COPY, type ResourceCopy } from './edit-resource.resource-copy'

  export interface DeployableAddDomainDrawerProps {
    /** The domain to change; left out, the drawer adds one. */
    domain?: string
    /** The domains the resource already answers on; adding one of them again is refused. */
    taken?: string[]
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourceCopy>
  }

  const props = withDefaults(defineProps<DeployableAddDomainDrawerProps>(), {
    domain: '',
    taken: () => [],
    labels: () => ({})
  })

  const emit = defineEmits<{
    add: [event: Event, domain: string]
  }>()

  const open = defineModel<boolean>('open', { default: false })

  const copy = computed<ResourceCopy>(() => ({ ...RESOURCE_COPY, ...props.labels }))

  const title = computed(() => (props.domain ? copy.value.editDomain : copy.value.addDomain))
  const submitLabel = computed(() => (props.domain ? copy.value.save : copy.value.addDomain))

  const HOST = /^(?=.{1,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/
  const host = ref('')
  const domainError = ref('')

  watch(open, (now) => {
    if (!now) return
    host.value = props.domain
    domainError.value = ''
  })

  const problem = (value: string) => {
    if (!value) return copy.value.domainRequired
    if (!HOST.test(value)) return copy.value.domainInvalid
    return props.taken.includes(value) ? copy.value.domainTaken : ''
  }

  const submit = (event: Event) => {
    const value = host.value.trim().toLowerCase()
    domainError.value = problem(value)
    if (domainError.value) return
    emit('add', event, value)
    open.value = false
  }

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const formEl = ref<HTMLFormElement | null>(null)

  useShortcuts({
    keys: 'meta+enter',
    label: copy.value.addDomain,
    group: copy.value.shortcutGroupDrawer,
    element: formEl,
    when: () => open.value,
    handler: () => formEl.value?.requestSubmit()
  })
</script>

<template>
  <Drawer
    v-model:open="open"
    side="end"
    size="large"
  >
    <DrawerContent>
      <form
        ref="formEl"
        class="flex h-full min-h-0 flex-col"
        novalidate
        data-testid="deployable-add-domain-drawer"
        @submit.prevent="submit"
      >
        <PanelHeader class="w-full">
          <DrawerTitle>{{ title }}</DrawerTitle>
        </PanelHeader>
        <PanelBody>
          <div class="flex flex-col gap-(--spacing-md)">
            <DrawerDescription>{{ copy.addDomainDescription }}</DrawerDescription>
            <Field
              required
              :invalid="!!domainError"
            >
              <Field.Label>{{ copy.domainTitle }}</Field.Label>
              <Input
                v-model="host"
                size="large"
                class="w-full"
                autocomplete="off"
                :placeholder="copy.domainPlaceholder"
                data-autofocus
                @update:model-value="domainError = ''"
              />
              <Field.Error v-if="domainError">{{ domainError }}</Field.Error>
            </Field>
          </div>
        </PanelBody>
        <PanelFooter>
          <Button
            type="button"
            :label="copy.cancel"
            variant="outline"
            @click="open = false"
          />
          <Button
            type="submit"
            variant="primary"
            :aria-keyshortcuts="shortcutsEnabled ? toAriaKeyshortcuts('meta+enter') : undefined"
          >
            {{ submitLabel }}
            <Kbd
              meta
              key-name="enter"
              size="small"
              aria-hidden="true"
            />
          </Button>
        </PanelFooter>
      </form>
    </DrawerContent>
  </Drawer>
</template>
