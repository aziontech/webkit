<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { computed, nextTick, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import { sampleTemplate } from '../blocks/create-deploy-template.sample'
  import CreateDeployTemplate, {
    type DeployTemplateTemplate
  } from '../blocks/create-deploy-template.vue'
  import DeployForm, {
    type DeployFormSubmission
  } from '../blocks/create-deploy-template-deploy-form.vue'
  import { sampleTemplates as hubTemplates } from '../blocks/create-hub.sample'
  import { sampleSucceededSteps } from '../blocks/detail-deployment-logs.sample'
  import CreateFlowCard from '../blocks/detail-deployment-logs-create-flow-card.vue'
  import { sampleTemplates as browserTemplates } from '../blocks/view-template-browser.sample'
  import { account } from '../lib/navigation'
  import { useCreateFlowRun } from '../lib/use-create-flow-run'

  const SAMPLE_ID = 'nuxt-ecommerce'
  const CREATION_CENTER = '/app/create'
  const TEMPLATES = '/app/marketplace/templates'

  const route = useRoute()
  const router = useRouter()

  const id = computed(() => String(route.params.id ?? ''))

  const fromGitHub = (name: string, description: string, icon: string, slug: string) => ({
    name,
    description,
    icon,
    provider: 'GitHub',
    providerIcon: 'az az-github',
    scope: 'acme',
    path: `templates/${slug}`
  })

  const template = computed<DeployTemplateTemplate>(() => {
    const browsed = browserTemplates.find((entry) => entry.id === id.value)
    if (browsed) return fromGitHub(browsed.title, browsed.description, browsed.icon, browsed.id)
    const featured = hubTemplates
      .flatMap((section) => section.items)
      .find((entry) => entry.slug === id.value)
    if (featured)
      return fromGitHub(featured.title, featured.description, featured.icon, featured.slug)
    return sampleTemplate
  })

  const ownSettings = computed(() => (id.value === SAMPLE_ID ? undefined : []))

  const submission = ref<DeployFormSubmission | null>(null)

  const runEl = ref<HTMLElement | null>(null)

  const run = useCreateFlowRun(sampleSucceededSteps, () =>
    router.replace({ path: '/app/create/success', query: { template: id.value } })
  )

  const phase = computed(() => {
    if (submission.value) return 'deploying'
    return route.query.step === 'form' ? 'form' : 'connect'
  })

  watch(id, () => {
    submission.value = null
  })

  const toForm = () => router.push({ query: { step: 'form' } })

  const onDeploy = async (_event: MouseEvent | KeyboardEvent, next: DeployFormSubmission) => {
    submission.value = next
    run.start()
    await nextTick()
    runEl.value?.focus()
  }

  const onBack = (event: MouseEvent | KeyboardEvent) => {
    if (submission.value && event instanceof KeyboardEvent) return
    router.push(CREATION_CENTER)
  }
</script>

<template>
  <DeployForm
    v-if="phase !== 'connect'"
    :key="`form-${id}`"
    :template="template"
    :account="account.name"
    :account-src="account.src"
    :default-repo-name="id"
    :settings="ownSettings"
    :variables="ownSettings"
    @back="onBack"
    @browse="router.push(TEMPLATES)"
    @deploy="onDeploy"
  >
    <template
      v-if="submission"
      #default
    >
      <section
        ref="runEl"
        tabindex="-1"
        aria-label="Deployment"
        class="w-full outline-none"
      >
        <CreateFlowCard
          :steps="[...run.steps.value]"
          :repository="`${template.scope}/${template.path}`"
          :destination="submission.scope"
        />
      </section>
    </template>
  </DeployForm>
  <CreateDeployTemplate
    v-else
    :key="`connect-${id}`"
    :template="template"
    :account="account.name"
    :account-src="account.src"
    @back="router.push(CREATION_CENTER)"
    @connect="toForm"
    @skip-git="toForm"
    @account="toast.info('Switching accounts is not part of this mock.')"
    @browse="router.push(TEMPLATES)"
  />
</template>
