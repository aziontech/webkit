<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import DrawerContent from '@aziontech/ui/drawer-content'
  import DrawerDescription from '@aziontech/ui/drawer-description'
  import Drawer from '@aziontech/ui/drawer-root'
  import DrawerTitle from '@aziontech/ui/drawer-title'
  import EmptyState from '@aziontech/ui/empty-state'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelHeader from '@aziontech/ui/panel-header'
  import PlanFeatureList from '@aziontech/ui/plan-feature-list'
  import Tag from '@aziontech/ui/tag'
  import ToggleGroup from '@aziontech/ui/toggle-group'
  import { computed } from 'vue'

  import { CHANGE_PLAN_DRAWER_COPY, type ChangePlanDrawerCopy } from './account-change-plan-drawer.change-plan-drawer-copy'
  import type {
    ChangePlanDrawerPeriod,
    ChangePlanDrawerPlan
  } from './account-change-plan-drawer.vue'

  export interface ChangePlanCompareProps {
    /** The tiers to compare. */
    plans: ChangePlanDrawerPlan[]
    /** The billing periods of the switch. */
    periods: { value: ChangePlanDrawerPeriod; label: string }[]
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ChangePlanDrawerCopy>
  }

  const props = withDefaults(defineProps<ChangePlanCompareProps>(), {
    labels: () => ({})
  })

  const changePlanOpen = defineModel<boolean>('open', { required: true })
  const changePlanPeriod = defineModel<ChangePlanDrawerPeriod>('period', { required: true })

  const emit = defineEmits<{
    choose: [event: MouseEvent, plan: ChangePlanDrawerPlan]
  }>()

  const copy = computed<ChangePlanDrawerCopy>(() => ({
    ...CHANGE_PLAN_DRAWER_COPY,
    ...props.labels
  }))

  const billingPeriods = computed(() => props.periods)
  const pricedPlans = computed(() =>
    props.plans.map((plan) => ({ ...plan, ...plan.card[changePlanPeriod.value] }))
  )
</script>

<template>
  <Drawer
    v-model:open="changePlanOpen"
    side="end"
    size="large"
  >
    <DrawerContent :aria-label="copy.changePlan">
      <PanelHeader class="w-full">
        <DrawerTitle>{{ copy.changePlan }}</DrawerTitle>
      </PanelHeader>
      <PanelBody>
        <div class="@container flex w-full flex-col items-center gap-(--spacing-md)">
          <DrawerDescription class="w-full">
            {{ copy.compareDescription }}
          </DrawerDescription>
          <EmptyState
            v-if="!plans.length"
            size="medium"
            icon="az az-credit-card"
            :title="copy.noPlans"
            :description="copy.noPlansDescription"
          />
          <ToggleGroup
            v-if="plans.length"
            v-model="changePlanPeriod"
            :options="billingPeriods"
            :aria-label="copy.billingPeriod"
          />
          <div
            v-if="plans.length"
            data-slot="plan-grid"
            class="flex w-full min-w-0 flex-col gap-(--spacing-md)"
          >
            <div
              v-for="plan in pricedPlans"
              :key="plan.id"
              class="flex min-w-0"
            >
              <Card
                class="w-full"
                data-slot="plan-card"
              >
                <template #header>
                  <div class="flex w-full min-w-0 items-center gap-(--spacing-xs)">
                    <h3 class="min-w-0 text-title-sm text-(--text-default) [word-break:break-word]">
                      {{ plan.name }}
                    </h3>
                    <Tag
                      v-if="plan.current"
                      :label="copy.currentPlan"
                      severity="neutral"
                      size="small"
                    />
                  </div>
                </template>
                <div
                  class="grid w-full min-w-0 grid-cols-1 gap-(--spacing-lg) @md:grid-cols-[minmax(0,11rem)_minmax(0,1fr)]"
                >
                  <div class="flex w-full min-w-0 flex-col gap-(--spacing-2xs)">
                    <p
                      data-slot="plan-price"
                      class="m-0 flex flex-wrap items-baseline gap-x-(--spacing-2xs)"
                    >
                      <span class="text-heading-md text-(--text-default) tabular-nums"
                        ><bdi>{{
                          plan.showPrefix ? `${plan.prefix}${plan.value}` : plan.value
                        }}</bdi></span
                      >
                      <span
                        v-if="plan.showSuffix && plan.suffix"
                        class="text-body-sm text-(--text-muted)"
                        >{{ plan.suffix }}</span
                      >
                    </p>
                    <p
                      v-if="plan.details"
                      class="m-0 text-body-sm text-(--text-muted)"
                    >
                      {{ plan.details }}
                    </p>
                  </div>
                  <div class="flex w-full min-w-0 flex-col gap-(--spacing-md)">
                    <p
                      v-if="plan.featuresTitle"
                      class="m-0 text-body-sm text-(--text-muted)"
                    >
                      {{ plan.featuresTitle }}
                    </p>
                    <PlanFeatureList :items="plan.features" />
                  </div>
                </div>
                <template
                  v-if="!plan.current"
                  #footer
                >
                  <Button
                    :label="plan.actionLabel"
                    :variant="plan.action === 'upgrade' ? 'primary' : 'outline'"
                    size="large"
                    class="w-full"
                    @click="(event: MouseEvent) => emit('choose', event, plan)"
                  />
                </template>
              </Card>
            </div>
          </div>
        </div>
      </PanelBody>
    </DrawerContent>
  </Drawer>
</template>
