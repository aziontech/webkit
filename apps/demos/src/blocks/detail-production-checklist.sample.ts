import type { ProductionChecklistStep } from './detail-production-checklist.vue'

export const sampleSteps: ProductionChecklistStep[] = [
  {
    id: 'domain',
    icon: 'az az-globe',
    title: 'Add a custom domain',
    description:
      'Serve this service on a domain of your own, with a free HTTPS certificate, instead of the generated hostname.',
    actionLabel: 'Add domain',
    done: true,
    doneNote: 'Serving shop.example.com.'
  },
  {
    id: 'policy',
    icon: 'az az-shield',
    title: 'Enable a security policy',
    description:
      'Attach a policy so requests are inspected before they reach the service. Rate limiting, access rules, and IP allowlists.',
    actionLabel: 'Attach policy',
    done: false,
    doneNote: ''
  },
  {
    id: 'customPage',
    icon: 'az az-file',
    title: 'Set custom error pages',
    description: 'Answer 4xx and 5xx with your own page instead of the default response.',
    actionLabel: 'Add error page',
    done: false,
    doneNote: ''
  }
]

const completedNotes: Partial<Record<string, string>> = {
  policy: 'Protected by policy-production.',
  customPage: 'Serving Branded 404.'
}

export const sampleCompletedSteps: ProductionChecklistStep[] = sampleSteps.map((step) => {
  const doneNote = completedNotes[step.id]
  return doneNote ? { ...step, done: true, doneNote } : { ...step }
})
