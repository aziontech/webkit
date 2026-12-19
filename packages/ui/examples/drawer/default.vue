<script setup>
  import Button from '@aziontech/ui/button'
  import Drawer from '@aziontech/ui/drawer'
  import Field from '@aziontech/ui/field'
  import Kbd from '@aziontech/ui/kbd'
  import NumberInput from '@aziontech/ui/number-input'
  import Select from '@aziontech/ui/select'
  import {
    toAriaKeyshortcuts,
    useShortcuts,
    useShortcutsEnabled
  } from '@aziontech/ui/use-shortcuts'
  import { reactive, ref, watch } from 'vue'

  const browserCacheOptions = [
    { value: 'honor', label: 'Honor origin headers' },
    { value: 'override', label: 'Override' },
    { value: 'none', label: 'Do not cache' }
  ]
  const browserCacheLabel = (value) =>
    browserCacheOptions.find((option) => option.value === value)?.label ?? ''

  const open = ref(false)
  const form = reactive({ edgeTtl: 3600, browserCache: 'honor' })
  const errors = reactive({ edgeTtl: '' })
  const submitting = ref(false)
  const formEl = ref(null)

  watch(open, (now) => {
    if (!now) return
    Object.assign(form, { edgeTtl: 3600, browserCache: 'honor' })
    errors.edgeTtl = ''
  })

  const submit = () => {
    if (submitting.value) return
    errors.edgeTtl = form.edgeTtl >= 60 ? '' : 'Enter at least 60 seconds.'
    if (errors.edgeTtl) return
    submitting.value = true
    try {
      open.value = false
    } finally {
      submitting.value = false
    }
  }

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()

  useShortcuts({
    keys: 'meta+enter',
    label: 'Save cache settings',
    group: 'Drawer',
    element: formEl,
    when: () => open.value,
    handler: () => formEl.value?.requestSubmit()
  })
</script>

<template>
  <Drawer
    v-model:open="open"
    dismissible
    side="end"
    size="large"
  >
    <Drawer.Trigger>
      <Button
        label="Edit cache settings"
        variant="primary"
      />
    </Drawer.Trigger>
    <Drawer.Content>
      <form
        ref="formEl"
        class="flex min-h-0 flex-1 flex-col"
        aria-label="Cache settings"
        novalidate
        @submit.prevent="submit"
      >
        <Drawer.Header class="w-full">
          <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
            <Drawer.Title>Cache settings</Drawer.Title>
            <Drawer.Description>
              How long edge nodes and browsers keep a copy of each response.
            </Drawer.Description>
          </div>
        </Drawer.Header>
        <Drawer.Body>
          <Field.Set :disabled="submitting">
            <Field.Legend>Expiration</Field.Legend>
            <Field.Description>
              Edge nodes ask the origin again once a copy expires.
            </Field.Description>
            <Field.Group>
              <Field
                required
                :invalid="!!errors.edgeTtl"
              >
                <Field.Label>Edge cache TTL</Field.Label>
                <NumberInput
                  v-model="form.edgeTtl"
                  :min="0"
                  :step="60"
                  @update:model-value="errors.edgeTtl = ''"
                />
                <Field.Description>In seconds. 3600 keeps a copy for one hour.</Field.Description>
                <Field.Error v-if="errors.edgeTtl">{{ errors.edgeTtl }}</Field.Error>
              </Field>
              <Field>
                <Field.Label>Browser cache</Field.Label>
                <Select
                  v-model="form.browserCache"
                  :display-value="browserCacheLabel"
                >
                  <Select.Trigger />
                  <Select.Content>
                    <Select.Item
                      v-for="option in browserCacheOptions"
                      :key="option.value"
                      :value="option.value"
                    >
                      {{ option.label }}
                    </Select.Item>
                  </Select.Content>
                </Select>
                <Field.Description>What the response tells browsers to keep.</Field.Description>
              </Field>
            </Field.Group>
          </Field.Set>
        </Drawer.Body>
        <Drawer.Footer>
          <Button
            type="button"
            label="Cancel"
            variant="outline"
            size="medium"
            :disabled="submitting"
            @click="open = false"
          />
          <Button
            type="submit"
            variant="primary"
            size="medium"
            :loading="submitting"
            :aria-keyshortcuts="shortcutsEnabled ? toAriaKeyshortcuts('meta+enter') : undefined"
          >
            Save
            <Kbd
              meta
              key-name="enter"
              size="small"
              aria-hidden="true"
            />
          </Button>
        </Drawer.Footer>
      </form>
    </Drawer.Content>
  </Drawer>
</template>
