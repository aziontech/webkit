<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import FieldError from '@aziontech/ui/field-error'
  import Input from '@aziontech/ui/input'
  import Item from '@aziontech/ui/item'
  import ListState from '@aziontech/ui/list-state'
  import Skeleton from '@aziontech/ui/skeleton'
  import ToggleGroup from '@aziontech/ui/toggle-group'
  import { onRadioListKeydown, radioListTabIndex } from '@aziontech/ui/utils/radio-list'
  import { computed } from 'vue'

  import {
    type ServiceWizardForm,
    type ServiceWizardNames,
    type ServiceWizardPicker,
    wireSubWidths,
    wireWidths
  } from '../lib/service-wizard'
  import { WIZARD_COPY, type WizardCopy } from '../lib/wizard-copy'

  export interface DeploymentPickerProps {
    /** The names the service, deployment and domain get. */
    names: ServiceWizardNames
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<WizardCopy>
  }

  const props = withDefaults(defineProps<DeploymentPickerProps>(), { labels: () => ({}) })

  /** The domain and deployment answers. */
  const form = defineModel<ServiceWizardForm>('form', { required: true })

  /** The deployment picker. */
  const deploymentPicker = defineModel<ServiceWizardPicker>('picker', { required: true })

  const copy = computed<WizardCopy>(() => ({ ...WIZARD_COPY, ...props.labels }))
</script>

<template>
  <div class="mt-(--layout-section-gap)">
    <Card
      :padded="false"
      :title="copy.deploymentTitle"
    >
      <template #default>
        <div class="flex flex-col gap-(--spacing-lg) p-(--spacing-md) pb-0">
          <p class="text-body-sm text-(--text-muted)">
            {{ copy.deploymentIntro }}
          </p>

          <ToggleGroup
            v-model="form.deploymentMode"
            :options="copy.deploymentModes"
            size="large"
            fluid
            :aria-label="copy.deploymentModeLabel"
          />
        </div>

        <div
          v-if="form.deploymentMode !== 'existing'"
          class="mt-(--spacing-md) border-t border-(--border-default) p-(--spacing-md)"
        >
          <Item.List>
            <Item size="small">
              <Item.Media>
                <span
                  class="flex size-8 shrink-0 items-center justify-center rounded-(--shape-control) border border-(--border-default) bg-(--bg-surface-raised)"
                >
                  <i
                    class="az az-cloud-upload text-body-md leading-none text-(--text-default)"
                    aria-hidden="true"
                  />
                </span>
              </Item.Media>
              <Item.Content>
                <Item.Title>{{ names.deployment || copy.deploymentFromDomain }}</Item.Title>
                <Item.Description>
                  {{ copy.deploymentNewNote }}
                </Item.Description>
              </Item.Content>
            </Item>
          </Item.List>
        </div>

        <div
          v-else
          class="min-w-0 pt-(--spacing-md)"
        >
          <div
            v-if="deploymentPicker.paged || deploymentPicker.message"
            :data-field-invalid="deploymentPicker.message || null"
            class="flex flex-col gap-(--spacing-xs) px-(--spacing-md) pb-(--spacing-md)"
          >
            <Input
              v-if="deploymentPicker.paged"
              v-model="deploymentPicker.query"
              size="large"
              class="w-full"
              :placeholder="copy.searchDeployments"
              :aria-label="copy.searchDeployments"
            >
              <template #leading>
                <i
                  class="az az-search"
                  aria-hidden="true"
                />
              </template>
            </Input>

            <FieldError v-if="deploymentPicker.message">{{ deploymentPicker.message }}</FieldError>
          </div>

          <div class="border-t border-(--border-default)">
            <div
              role="radiogroup"
              :aria-label="copy.deployments"
            >
              <Item.List>
                <Item
                  v-for="option in deploymentPicker.visible"
                  :key="option.value"
                  size="small"
                  clickable
                  role="radio"
                  @keydown="onRadioListKeydown"
                  :aria-checked="option.value === deploymentPicker.chosen"
                  :tabindex="
                    radioListTabIndex(
                      option.value,
                      deploymentPicker.chosen,
                      deploymentPicker.visible.map((entry) => entry.value)
                    )
                  "
                  @click="deploymentPicker.chosen = option.value"
                >
                  <Item.Media>
                    <span
                      class="flex size-8 shrink-0 items-center justify-center rounded-(--shape-control) border border-(--border-default) bg-(--bg-surface-raised)"
                    >
                      <i
                        class="az az-cloud-upload text-body-md leading-none text-(--text-default)"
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
                      v-if="option.value === deploymentPicker.chosen"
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

                <template v-if="deploymentPicker.loading">
                  <Item
                    v-for="index in deploymentPicker.nextBatch"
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
                :count="deploymentPicker.visible.length"
                :filtered="Boolean(deploymentPicker.query.trim())"
                :empty-title="copy.noDeployments"
                :no-match="copy.noDeploymentMatch(deploymentPicker.query)"
                :more-rows="deploymentPicker.remaining > 0"
                :loading-more="deploymentPicker.loading"
                @load-more="deploymentPicker.loadMore"
              />
            </div>
          </div>
        </div>
      </template>
    </Card>
  </div>
</template>
