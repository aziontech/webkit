<script setup lang="ts">
  import type { DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import { useRouter } from 'vue-router'

  import { sampleDeployment, sampleNextSteps } from '../blocks/create-deploy-success.sample'
  import CreateDeploySuccess, {
    type DeploySuccessDeployment,
    type DeploySuccessNextStep
  } from '../blocks/create-deploy-success.vue'
  import TopBarCreation from '../blocks/top-bar-creation.vue'
  import { AUTH_PATHS } from '../lib/auth'
  import { useInAppLinks } from '../lib/in-app-links'
  import { account } from '../lib/store'

  const router = useRouter()

  useInAppLinks()

  const deployment: DeploySuccessDeployment = {
    ...sampleDeployment,
    addDomainHref: '/app/workloads/new'
  }

  const nextSteps: DeploySuccessNextStep[] = sampleNextSteps.map(
    ({ icon, title, description }) => ({ icon, title, description })
  )

  const ACCOUNT_ROUTES: Record<string, string> = {
    settings: '/app/settings',
    docs: '/docs',
    logout: AUTH_PATHS.signIn
  }

  const onNavigate = (event: MouseEvent, href: string) => {
    event.preventDefault()
    router.push(href)
  }

  const onAccountSelect = (_event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue) => {
    const path = ACCOUNT_ROUTES[String(value)]
    if (path) router.push(path)
  }
</script>

<template>
  <TopBarCreation
    :account="account"
    back-href=""
    home-href="/app"
    :breadcrumb="[]"
    @navigate="onNavigate"
    @account-select="onAccountSelect"
  />
  <CreateDeploySuccess
    :deployment="deployment"
    :next-steps="nextSteps"
    @manage="router.push('/app/workloads/storefront')"
    @next-step="router.push('/app')"
  />
</template>
