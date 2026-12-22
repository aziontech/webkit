<script setup lang="ts">
  import PageHeader from '@aziontech/ui/page-header'
  import { toast } from '@aziontech/ui/toast'
  import { computed } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import { sampleSteps } from '../blocks/detail-production-checklist.sample'
  import ProductionChecklist, {
    type ProductionChecklistStep
  } from '../blocks/detail-production-checklist.vue'
  import ResourceNotFound from '../blocks/detail-resource-resource-not-found.vue'
  import { findWorkload } from '../lib/certificates'
  import { checklistNotes, completeChecklistStep, findProjectRecord } from '../lib/resource-tabs'

  const route = useRoute()
  const router = useRouter()
  const id = computed(() => String(route.params.id ?? ''))
  const workload = computed(() => findProjectRecord(id.value) ?? findWorkload(id.value))
  const steps = computed<ProductionChecklistStep[]>(() => {
    const notes = checklistNotes(id.value)
    return sampleSteps.map((step) =>
      notes[step.id] ? { ...step, done: true, doneNote: notes[step.id] } : step
    )
  })

  const DONE: Record<string, { toast: string; note: string }> = {
    policy: { toast: 'Security policy attached.', note: 'Protected by policy-production.' },
    customPage: { toast: 'Custom error pages set.', note: 'Serving Branded 404.' }
  }

  const complete = (step: ProductionChecklistStep) => {
    const done = DONE[step.id]
    if (!done) return
    const workloadId = id.value
    setTimeout(() => {
      completeChecklistStep(workloadId, step.id, done.note)
      toast.success(done.toast, { closable: true })
    }, 600)
  }

  const onStepAction = (_event: MouseEvent, step: ProductionChecklistStep) => {
    if (step.id === 'domain') router.push('/console/domains')
    else complete(step)
  }
</script>

<template>
  <ResourceNotFound
    v-if="!workload"
    :name="id"
    resources-href="/console/workloads"
    :show-breadcrumb="false"
  />
  <div
    v-else
    class="layout-boundary"
  >
    <div class="layout-column flex flex-col">
      <PageHeader
        title="Production checklist"
        :description="`The steps that get ${workload.name} ready to serve production traffic.`"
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
