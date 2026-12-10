<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import FieldError from '@aziontech/ui/field-error'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import PageHeader from '@aziontech/ui/page-header'
  import Select from '@aziontech/ui/select'
  import SettingsRow from '@aziontech/ui/settings-row'
  import { toast } from '@aziontech/ui/toast'
  import { computed, nextTick, reactive, ref, watch } from 'vue'

  import { useDrawerGuard } from '../composables/use-drawer-guard'
  import { DRAWER_COPY, type DrawerCopy } from '../lib/drawer-copy'
  import { sampleRuleOrigins } from '../sample'
  import FormDrawer from './form-drawer.vue'
  import UnsavedChangesDialog from './unsaved-changes-dialog.vue'

  const props = withDefaults(
    defineProps<{
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<DrawerCopy>
    }>(),
    { labels: () => ({}) }
  )

  const copy = computed<DrawerCopy>(() => ({ ...DRAWER_COPY, ...props.labels }))

  let nextId = 0
  const uid = () => (nextId += 1)

  const origins = ref([...sampleRuleOrigins])
  const originLabel = (value: string) =>
    origins.value.find((origin) => origin.value === value)?.label ?? ''

  const rules = ref([{ id: 'rule-1', name: 'route-api', originId: 'origin-api' }])

  const parentOpen = ref(false)
  const form = reactive({ name: '', originId: '' })
  const errors = reactive({ name: '', originId: '' })
  const submitting = ref(false)

  const CREATE_ORIGIN = '__create-origin__'
  const originSelectOpen = ref(false)

  const childOpen = ref(false)
  const childForm = reactive({ name: '', address: '' })
  const childErrors = reactive({ name: '', address: '' })
  const childSubmitting = ref(false)

  const onOriginModel = (value: string) => {
    if (value === CREATE_ORIGIN) {
      originSelectOpen.value = false
      childOpen.value = true
      return
    }
    form.originId = value
    errors.originId = ''
  }

  const openParent = () => {
    parentOpen.value = true
  }

  watch(parentOpen, (open) => {
    if (!open) return
    form.name = ''
    form.originId = ''
    errors.name = ''
    errors.originId = ''
    nextTick(() => guard.commit())
  })

  const submitParent = () => {
    errors.name = form.name.trim() ? '' : copy.value.required
    errors.originId = form.originId ? '' : copy.value.originRequired
    if (errors.name || errors.originId) return
    rules.value = [
      ...rules.value,
      { id: `rule-${uid()}`, name: form.name.trim(), originId: form.originId }
    ]
    parentOpen.value = false
    toast.success(copy.value.added(form.name.trim()))
  }

  watch(childOpen, (open) => {
    if (!open) return
    childForm.name = ''
    childForm.address = ''
    childErrors.name = ''
    childErrors.address = ''
    nextTick(() => childGuard.commit())
  })

  const submitChild = () => {
    childErrors.name = childForm.name.trim() ? '' : copy.value.required
    childErrors.address = childForm.address.trim() ? '' : copy.value.required
    if (childErrors.name || childErrors.address) return
    const value = `origin-${uid()}`
    origins.value = [{ value, label: childForm.name.trim() }, ...origins.value]
    form.originId = value
    errors.originId = ''
    childOpen.value = false
  }

  const { guard, onOpenChange: onParentOpenChange } = useDrawerGuard({
    open: parentOpen,
    busy: () => submitting.value,
    source: () => form,
    onDiscard: (baseline) => Object.assign(form, baseline)
  })

  const { guard: childGuard, onOpenChange: onChildOpenChange } = useDrawerGuard({
    open: childOpen,
    busy: () => childSubmitting.value,
    source: () => childForm,
    onDiscard: (baseline) => Object.assign(childForm, baseline)
  })
</script>

<template>
  <div
    data-block="create/create-drawer"
    class="layout-boundary flex min-h-0 flex-1 flex-col"
  >
    <PageHeader
      :title="copy.rulesEngine"
      :description="copy.rulesDescription"
      size="small"
    >
      <template #actions>
        <Button
          :label="copy.addRule"
          icon="az az-plus"
          variant="outline"
          size="medium"
          @click="openParent"
        />
      </template>
    </PageHeader>

    <ul class="layout-section-start flex flex-col gap-(--spacing-xs)">
      <li
        v-for="rule in rules"
        :key="rule.id"
        class="flex items-center justify-between rounded-(--shape-card) border border-(--border-default) bg-(--bg-surface) px-(--spacing-md) py-(--spacing-sm)"
      >
        <span class="text-label-code-sm text-(--text-default)">{{ rule.name }}</span>
        <span class="text-body-xs text-(--text-muted)">{{ originLabel(rule.originId) }}</span>
      </li>
    </ul>

    <FormDrawer
      :open="parentOpen"
      :title="copy.addRule"
      :description="copy.addRuleDescription"
      :shortcut-label="copy.addRule"
      :labels="labels"
      :busy="submitting"
      spaced
      @update:open="onParentOpenChange"
      @submit="submitParent"
    >
      <section class="flex flex-col gap-(--layout-group-gap)">
        <p class="text-heading-2xs text-(--text-default)">{{ copy.general }}</p>
        <Card :padded="false">
          <template #default>
            <Item.List>
              <SettingsRow
                required
                :title="copy.nameTitle"
                :description="copy.ruleNameDescription"
              >
                <div class="flex w-full items-center justify-end gap-(--spacing-xs)">
                  <div class="flex w-full flex-col gap-(--spacing-xs)">
                    <Input
                      v-model="form.name"
                      size="large"
                      :disabled="submitting"
                      class="w-full"
                      :aria-label="copy.nameTitle"
                      :placeholder="copy.ruleNamePlaceholder"
                      required
                      :invalid="!!errors.name"
                      :aria-describedby="errors.name ? 'rule-name-error' : undefined"
                      @update:model-value="errors.name = ''"
                    />
                    <FieldError
                      v-if="errors.name"
                      id="rule-name-error"
                      >{{ errors.name }}</FieldError
                    >
                  </div>
                </div>
              </SettingsRow>
            </Item.List>
          </template>
        </Card>
      </section>

      <section class="flex flex-col gap-(--layout-group-gap)">
        <p class="text-heading-2xs text-(--text-default)">{{ copy.behavior }}</p>
        <Card :padded="false">
          <template #default>
            <Item.List>
              <SettingsRow
                required
                :title="copy.origin"
                :description="copy.originRowDescription"
              >
                <div class="flex w-full items-center justify-end gap-(--spacing-xs)">
                  <div class="flex w-full flex-col gap-(--spacing-xs)">
                    <Select
                      :model-value="form.originId"
                      v-model:open="originSelectOpen"
                      size="large"
                      :disabled="submitting"
                      class="w-full"
                      :placeholder="copy.selectOrigin"
                      required
                      :invalid="!!errors.originId"
                      :display-value="originLabel"
                      @update:model-value="onOriginModel"
                    >
                      <Select.Trigger
                        id="rule-origin"
                        :aria-label="copy.origin"
                        :aria-describedby="errors.originId ? 'rule-origin-error' : undefined"
                      />
                      <Select.Content>
                        <Select.Item
                          v-for="origin in origins"
                          :key="origin.value"
                          :value="origin.value"
                        >
                          {{ origin.label }}
                        </Select.Item>
                        <template #footer>
                          <Select.Item
                            :value="CREATE_ORIGIN"
                            icon="az az-circle-plus"
                            class="w-full"
                          >
                            {{ copy.createOrigin }}
                          </Select.Item>
                        </template>
                      </Select.Content>
                    </Select>
                    <FieldError
                      v-if="errors.originId"
                      id="rule-origin-error"
                      >{{ errors.originId }}</FieldError
                    >
                  </div>
                </div>
              </SettingsRow>
            </Item.List>
          </template>
        </Card>
      </section>
    </FormDrawer>

    <FormDrawer
      :open="childOpen"
      :title="copy.createOrigin"
      :description="copy.createOriginDescription"
      :shortcut-label="copy.createOrigin"
      :labels="labels"
      :busy="childSubmitting"
      size="medium"
      spaced
      @update:open="onChildOpenChange"
      @submit="submitChild"
    >
      <section class="flex flex-col gap-(--layout-group-gap)">
        <p class="text-heading-2xs text-(--text-default)">{{ copy.general }}</p>
        <Card :padded="false">
          <template #default>
            <Item.List>
              <SettingsRow
                required
                :title="copy.nameTitle"
                :description="copy.childOriginNameDescription"
              >
                <div class="flex w-full items-center justify-end gap-(--spacing-xs)">
                  <div class="flex w-full flex-col gap-(--spacing-xs)">
                    <Input
                      v-model="childForm.name"
                      size="large"
                      :disabled="childSubmitting"
                      class="w-full"
                      :aria-label="copy.nameTitle"
                      :placeholder="copy.originNamePlaceholder"
                      required
                      :invalid="!!childErrors.name"
                      :aria-describedby="childErrors.name ? 'origin-name-error' : undefined"
                      @update:model-value="childErrors.name = ''"
                    />
                    <FieldError
                      v-if="childErrors.name"
                      id="origin-name-error"
                      >{{ childErrors.name }}</FieldError
                    >
                  </div>
                </div>
              </SettingsRow>
              <SettingsRow
                required
                :title="copy.address"
                :description="copy.childAddressDescription"
                stackable
              >
                <div class="flex w-full items-center justify-end gap-(--spacing-xs)">
                  <div class="flex w-full flex-col gap-(--spacing-xs)">
                    <Input
                      v-model="childForm.address"
                      size="large"
                      :disabled="childSubmitting"
                      class="w-full"
                      :aria-label="copy.address"
                      :placeholder="copy.addressPlaceholder"
                      required
                      :invalid="!!childErrors.address"
                      :aria-describedby="childErrors.address ? 'origin-address-error' : undefined"
                      @update:model-value="childErrors.address = ''"
                    />
                    <FieldError
                      v-if="childErrors.address"
                      id="origin-address-error"
                      >{{ childErrors.address }}</FieldError
                    >
                  </div>
                </div>
              </SettingsRow>
            </Item.List>
          </template>
        </Card>
      </section>
    </FormDrawer>

    <UnsavedChangesDialog
      :guard="guard"
      data-testid="unsaved-changes-dialog"
    />

    <UnsavedChangesDialog
      :guard="childGuard"
      data-testid="child-unsaved-changes-dialog"
    />
  </div>
</template>
