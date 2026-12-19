<script setup lang="ts">
  import PageHeader from '@aziontech/ui/page-header'
  import { toast } from '@aziontech/ui/toast'
  import { computed, ref } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import { sampleSteps } from '../blocks/detail-production-checklist.sample'
  import ProductionChecklist, {
    type ProductionChecklistStep
  } from '../blocks/detail-production-checklist.vue'
  import { findResource } from '../lib/store'

  const route = useRoute()
  const router = useRouter()
  const id = computed(() => String(route.params.id ?? ''))
  const name = computed(() => findResource(id.value)?.name ?? id.value)
  const steps = ref<ProductionChecklistStep[]>(sampleSteps.map((step) => ({ ...step })))

  const DONE: Record<string, { toast: string; note: string }> = {
    policy: { toast: 'Security policy attached.', note: 'Protected by policy-production.' },
    customPage: { toast: 'Custom error pages set.', note: 'Serving Branded 404.' }
  }

  const complete = (step: ProductionChecklistStep) => {
    const done = DONE[step.id]
    if (!done) return
    setTimeout(() => {
      steps.value = steps.value.map((entry) =>
        entry.id === step.id ? { ...entry, done: true, doneNote: done.note } : entry
      )
      toast.success(done.toast, { closable: true })
    }, 600)
  }

  const onStepAction = (_event: MouseEvent, step: ProductionChecklistStep) => {
    if (step.id === 'domain') router.push('/console/domains')
    else complete(step)
  }
</script>

<template>
  <div class="layout-boundary">
    <div class="layout-column flex flex-col">
      <PageHeader
        title="Production checklist"
        :description="`The steps that get ${name} ready to serve production traffic.`"
      />
      <section class="layout-section-start pb-(--layout-section-gap)">
        <ProductionChecklist
          :steps="steps"
          @step-action="onStepAction"
          @done="router.push(`/console/workloads/${id}`)"
        />
      </section>
    </div>
  </div>
</template>
