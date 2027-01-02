<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import { onRadioListFocusKeydown, radioListTabIndex } from '@aziontech/ui/utils/radio-list'
  import { type ComponentPublicInstance, computed, nextTick, ref } from 'vue'

  import CreateDeployTemplate, {
    type DeployTemplateLabels,
    type DeployTemplateTemplate
  } from '../create-deploy-template.vue'
  import { DEPLOY_TEMPLATE_COPY, type DeployTemplateCopy } from '../deploy-template-copy'
  import type { DeployTemplateService } from '../types'

  export interface WhereItRunsPageProps {
    /** The template to deploy. Left out, the page says there is nothing to deploy. */
    template?: DeployTemplateTemplate
    /** The services the project can deploy to. Empty, only Create service and Continue without a service are offered. */
    services?: DeployTemplateService[]
    /** The signed-in account, the avatar label; empty, a neutral avatar. */
    account?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: DeployTemplateLabels
  }

  const props = withDefaults(defineProps<WhereItRunsPageProps>(), {
    template: undefined,
    services: () => [],
    account: '',
    labels: () => ({})
  })

  const copy = computed<DeployTemplateCopy>(() => ({ ...DEPLOY_TEMPLATE_COPY, ...props.labels }))

  const VISIBLE = 6

  const phase = ref<'where' | 'connect'>('where')
  const service = ref('')
  const serviceName = computed(
    () => props.services.find((option) => option.value === service.value)?.label || service.value
  )
  const query = ref('')
  const creating = ref(false)
  const newName = ref('')
  const pageEl = ref<ComponentPublicInstance | null>(null)
  const nameFieldEl = ref<InstanceType<typeof Input> | null>(null)

  const matches = computed(() => {
    const term = query.value.trim().toLowerCase()
    if (!term) return props.services
    return props.services.filter((option) =>
      [option.label, option.description].some((field) => field.toLowerCase().includes(term))
    )
  })
  const visible = computed(() => {
    const head = matches.value.slice(0, VISIBLE)
    if (!service.value || head.some((option) => option.value === service.value)) return head
    const picked = matches.value.find((option) => option.value === service.value)
    return picked ? [picked, ...head.slice(0, VISIBLE - 1)] : head
  })
  const hidden = computed(() => Math.max(0, matches.value.length - visible.value.length))

  const choose = async (value: string) => {
    service.value = value
    phase.value = 'connect'
    await nextTick()
    const page: HTMLElement | undefined = pageEl.value?.$el
    page?.querySelector<HTMLElement>('[data-phase="connect"]')?.focus()
  }

  const startCreating = () => {
    newName.value = query.value.trim()
    creating.value = true
    nextTick(() => nameFieldEl.value?.focus())
  }

  const cancelCreating = () => {
    creating.value = false
    newName.value = ''
  }

  const confirmCreating = () => {
    const name = newName.value.trim()
    if (!name) return
    creating.value = false
    choose(name)
  }

  const onSearchEnter = () => {
    const [first] = matches.value
    if (first) {
      choose(first.value)
      return
    }
    startCreating()
  }
</script>

<template>
  <CreateDeployTemplate
    ref="pageEl"
    data-block="create/create-deploy-template"
    :template="template"
    :account="account"
    :service="serviceName"
    :labels="labels"
  >
    <template
      v-if="phase === 'where'"
      #default
    >
      <section
        data-phase="where"
        class="flex w-full flex-col gap-(--spacing-xl)"
        aria-labelledby="deploy-template-where-title"
      >
        <Card class="w-full">
          <template #default>
            <div class="flex flex-col gap-(--spacing-lg)">
              <div class="flex flex-col gap-(--spacing-2xs)">
                <h1
                  id="deploy-template-where-title"
                  class="text-title-nested text-(--text-default)"
                >
                  {{ copy.whereTitle }}
                </h1>
                <p class="text-body-sm text-pretty text-(--text-muted)">
                  {{ copy.whereDescription }}
                </p>
              </div>

              <div class="flex w-full min-w-0 flex-col gap-(--spacing-xs)">
                <Input
                  v-model="query"
                  size="large"
                  class="w-full"
                  :placeholder="copy.searchServices"
                  :aria-label="copy.searchServices"
                  autocomplete="off"
                  @keydown.enter.prevent="onSearchEnter"
                />

                <div
                  v-if="creating"
                  class="flex flex-col gap-(--spacing-sm) rounded-(--shape-card) border border-(--border-default) bg-(--bg-surface) p-(--spacing-md)"
                >
                  <Field>
                    <Field.Label>{{ copy.newService }}</Field.Label>
                    <Input
                      ref="nameFieldEl"
                      v-model="newName"
                      size="large"
                      :placeholder="copy.newServicePlaceholder"
                      @keydown.enter.prevent="confirmCreating"
                    />
                  </Field>
                  <div class="flex items-center justify-end gap-(--spacing-sm)">
                    <Button
                      type="button"
                      :label="copy.backLabel"
                      variant="ghost"
                      size="medium"
                      @click="cancelCreating"
                    />
                    <Button
                      type="button"
                      :label="copy.continueLabel"
                      variant="primary"
                      size="medium"
                      :disabled="!newName.trim()"
                      @click="confirmCreating"
                    />
                  </div>
                </div>

                <div
                  v-else
                  class="flex flex-col"
                  role="radiogroup"
                  :aria-label="copy.servicesLabel"
                >
                  <Item
                    v-for="option in visible"
                    :key="option.value"
                    size="small"
                    clickable
                    role="radio"
                    @keydown="onRadioListFocusKeydown"
                    :aria-checked="service === option.value"
                    :tabindex="
                      radioListTabIndex(
                        option.value,
                        service,
                        visible.map((entry) => entry.value)
                      )
                    "
                    @click="choose(option.value)"
                  >
                    <Item.Media>
                      <i
                        class="az az-server text-body-md leading-none text-(--text-muted)"
                        aria-hidden="true"
                      />
                    </Item.Media>
                    <Item.Content>
                      <Item.Title>{{ option.label }}</Item.Title>
                      <Item.Description>{{ option.description }}</Item.Description>
                    </Item.Content>
                    <Item.Actions>
                      <i
                        v-if="service === option.value"
                        class="az az-circle-on text-body-sm leading-none text-(--text-default)"
                        aria-hidden="true"
                      />
                      <i
                        v-else
                        class="az az-circle text-body-sm leading-none text-(--text-muted)"
                        aria-hidden="true"
                      />
                    </Item.Actions>
                  </Item>

                  <p
                    v-if="hidden"
                    class="px-(--spacing-md) py-(--spacing-xs) text-body-sm text-(--text-muted)"
                  >
                    {{ copy.moreServices(hidden) }}
                  </p>
                  <p
                    v-else-if="!matches.length"
                    class="px-(--spacing-md) py-(--spacing-xs) text-body-sm text-(--text-muted)"
                  >
                    {{ query.trim() ? copy.noServiceMatch(query.trim()) : copy.noServices }}
                  </p>

                  <Item
                    size="small"
                    clickable
                    @click="startCreating"
                  >
                    <Item.Media>
                      <i
                        class="az az-plus text-body-md leading-none text-(--text-muted)"
                        aria-hidden="true"
                      />
                    </Item.Media>
                    <Item.Content>
                      <Item.Title>{{ copy.createService }}</Item.Title>
                    </Item.Content>
                  </Item>
                </div>
              </div>
            </div>
          </template>
        </Card>

        <div class="flex justify-center">
          <Button
            type="button"
            :label="copy.skipService"
            variant="ghost"
            size="small"
            @click="choose('')"
          />
        </div>
      </section>
    </template>
  </CreateDeployTemplate>
</template>
