<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Field from '@aziontech/ui/field'
  import FieldError from '@aziontech/ui/field-error'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import ListState from '@aziontech/ui/list-state'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Skeleton from '@aziontech/ui/skeleton'
  import Switch from '@aziontech/ui/switch'
  import ToggleGroup from '@aziontech/ui/toggle-group'
  import { onRadioListKeydown, radioListTabIndex } from '@aziontech/ui/utils/radio-list'
  import { computed, reactive, ref, watch } from 'vue'

  import { usePagedList } from '../composables/use-paged-list'
  import type { ResourcePickerOption } from '../create-resource-picker.vue'
  import { RESOURCE_PICKER_COPY, type ResourcePickerCopy } from '../resource-picker-copy'
  import { sampleFirewallModules as firewallModules, sampleFirewalls } from '../sample'

  export interface FirewallBindingProps {
    /** The firewalls that can be bound; searched and paged in the browser. Left out, the sample renders. */
    firewalls?: ResourcePickerOption[]
    /** The next page is loading: skeleton rows follow the visible ones and Load more spins. */
    loading?: boolean
    /** The required message shown above the list, or under the Name field in New. */
    error?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ResourcePickerCopy>
  }

  const props = withDefaults(defineProps<FirewallBindingProps>(), {
    firewalls: undefined,
    loading: false,
    error: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    /** Load more was pressed; the next five matches are revealed. */
    'load-more': [event: MouseEvent]
  }>()

  const copy = computed<ResourcePickerCopy>(() => ({ ...RESOURCE_PICKER_COPY, ...props.labels }))

  const firewallModes = computed(() => [
    { label: copy.value.existingFirewall, value: 'existing' },
    { label: copy.value.newFirewall, value: 'new' }
  ])
  const projectName = 'web-app'
  const wireWidths = ['62%', '48%', '70%', '54%', '44%']
  const wireSubWidths = ['84%', '66%', '78%', '58%', '72%']

  const usePicker = () => {
    const chosen = ref('')
    const message = computed(() => props.error)
    const loading = computed(() => props.loading)
    const { showMore, ...list } = usePagedList(() => props.firewalls ?? sampleFirewalls, chosen)

    const loadMore = (event: MouseEvent) => {
      if (loading.value || !list.remaining.value) return
      showMore()
      emit('load-more', event)
    }

    return reactive({ ...list, chosen, message, loading, loadMore })
  }

  const enabled = ref(true)
  const mode = ref('new')
  const name = ref('')
  const modules = reactive<Record<string, boolean>>({
    waf: true,
    networkShield: false,
    botManager: false
  })
  const firewallPicker = usePicker()

  watch(
    [enabled, mode],
    () => {
      if (enabled.value && mode.value === 'new' && !name.value)
        name.value = projectName + '-firewall'
    },
    { immediate: true }
  )
</script>

<template>
  <div
    data-block="create/create-resource-picker"
    class="layout-column-form"
  >
    <Card :padded="false">
      <template #default>
        <Item.List>
          <SettingsRow
            :title="copy.firewallToggle"
            :description="copy.firewallToggleDescription"
            variant="compact"
          >
            <Switch
              v-model="enabled"
              :aria-label="copy.firewallToggle"
            />
          </SettingsRow>
        </Item.List>

        <div
          :data-state="enabled ? 'open' : 'closed'"
          class="grid grid-rows-[0fr] transition-[grid-template-rows] duration-moderate-02 ease-expressive-entrance data-[state=open]:grid-rows-[1fr] motion-reduce:transition-none"
        >
          <div
            class="min-w-0 overflow-hidden"
            :inert="!enabled"
          >
            <div class="border-t border-(--border-default)">
              <div class="flex flex-col gap-(--spacing-lg) p-(--spacing-md) pb-0">
                <ToggleGroup
                  v-model="mode"
                  :options="firewallModes"
                  size="large"
                  fluid
                  :aria-label="copy.firewallSourceLabel"
                />

                <div
                  v-if="mode === 'new'"
                  class="pb-(--spacing-md)"
                >
                  <Field
                    required
                    :invalid="!!firewallPicker.message"
                  >
                    <Field.Label
                      for="firewall-name"
                      :hint="copy.firewallNameHint"
                      >{{ copy.firewallNameLabel }}</Field.Label
                    >
                    <Input
                      id="firewall-name"
                      v-model="name"
                      size="large"
                      :placeholder="copy.firewallNamePlaceholder"
                    />
                    <Field.Description>{{
                      firewallPicker.message || copy.nameHint
                    }}</Field.Description>
                  </Field>
                </div>
              </div>

              <div
                v-if="mode === 'existing'"
                class="min-w-0 pt-(--spacing-md)"
              >
                <div
                  v-if="firewallPicker.paged || firewallPicker.message"
                  :data-field-invalid="firewallPicker.message || null"
                  class="flex flex-col gap-(--spacing-xs) px-(--spacing-md) pb-(--spacing-md)"
                >
                  <Input
                    v-if="firewallPicker.paged"
                    v-model="firewallPicker.query"
                    size="large"
                    class="w-full"
                    :placeholder="copy.searchFirewalls"
                    :aria-label="copy.searchFirewalls"
                  >
                    <template #leading>
                      <i
                        class="az az-search"
                        aria-hidden="true"
                      />
                    </template>
                  </Input>

                  <FieldError v-if="firewallPicker.message">{{
                    firewallPicker.message
                  }}</FieldError>
                </div>

                <div class="border-t border-(--border-default)">
                  <div
                    role="radiogroup"
                    :aria-label="copy.firewallsLabel"
                  >
                    <Item.List>
                      <Item
                        v-for="option in firewallPicker.visible"
                        :key="option.value"
                        size="small"
                        clickable
                        role="radio"
                        @keydown="onRadioListKeydown"
                        :aria-checked="option.value === firewallPicker.chosen"
                        :tabindex="
                          radioListTabIndex(
                            option.value,
                            firewallPicker.chosen,
                            firewallPicker.visible.map((entry) => entry.value)
                          )
                        "
                        @click="firewallPicker.chosen = option.value"
                      >
                        <Item.Media>
                          <span
                            class="flex size-8 shrink-0 items-center justify-center rounded-(--shape-control) border border-(--border-muted) bg-(--bg-surface-raised)"
                          >
                            <i
                              class="az az-firewall text-body-md leading-none text-(--text-default)"
                              aria-hidden="true"
                            />
                          </span>
                        </Item.Media>
                        <Item.Content>
                          <Item.Title>{{ option.label }}</Item.Title>
                          <Item.Description>{{ option.description }}</Item.Description>
                        </Item.Content>
                        <Item.Actions>
                          <i
                            v-if="option.value === firewallPicker.chosen"
                            class="az az-circle-on shrink-0 text-(--text-default)"
                            aria-hidden="true"
                          />
                          <i
                            v-else
                            class="az az-circle shrink-0 text-(--text-muted)"
                            aria-hidden="true"
                          />
                        </Item.Actions>
                      </Item>

                      <template v-if="firewallPicker.loading">
                        <Item
                          v-for="index in firewallPicker.nextBatch"
                          :key="'wire-' + index"
                          size="small"
                          aria-hidden="true"
                        >
                          <Item.Media>
                            <Skeleton
                              variant="rectangle"
                              width="2rem"
                              height="2rem"
                            />
                          </Item.Media>
                          <Item.Content>
                            <div class="flex flex-col gap-(--spacing-xs)">
                              <Skeleton
                                :width="wireWidths[(index - 1) % wireWidths.length]"
                                height="0.875rem"
                              />
                              <Skeleton
                                :width="wireSubWidths[(index - 1) % wireSubWidths.length]"
                                height="0.75rem"
                              />
                            </div>
                          </Item.Content>
                        </Item>
                      </template>
                    </Item.List>
                  </div>

                  <div class="px-(--spacing-sm) py-(--spacing-2xs) empty:hidden">
                    <ListState
                      size="small"
                      :count="firewallPicker.visible.length"
                      :filtered="Boolean(firewallPicker.query.trim())"
                      :no-match="copy.firewallNoMatch(firewallPicker.query)"
                      :more-rows="firewallPicker.remaining > 0"
                      :loading-more="firewallPicker.loading"
                      @load-more="firewallPicker.loadMore"
                    />
                  </div>
                </div>
              </div>

              <div
                v-else
                class="border-t border-(--border-default)"
              >
                <h3
                  class="px-(--spacing-md) pb-(--spacing-xs) pt-(--spacing-md) text-label-sm text-(--text-muted)"
                >
                  {{ copy.firewallModules }}
                </h3>
                <Item.List>
                  <SettingsRow
                    v-for="module in firewallModules"
                    :key="module.key"
                    :title="module.title"
                    :description="module.description"
                    variant="compact"
                  >
                    <Switch
                      v-if="module.locked"
                      key="locked"
                      :model-value="true"
                      disabled
                      :aria-label="module.title"
                    />
                    <Switch
                      v-else
                      key="editable"
                      v-model="modules[module.key]"
                      :aria-label="module.title"
                    />
                  </SettingsRow>
                </Item.List>
              </div>
            </div>
          </div>
        </div>
      </template>
    </Card>
  </div>
</template>
