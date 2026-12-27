<script setup lang="ts">
  import type { DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import { useRouter } from 'vue-router'

  import {
    sampleDeployment,
    sampleNextSteps,
    sampleResources
  } from '../blocks/create-deploy-success.sample'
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
    addDomainHref: '/console/workloads/new'
  }

  const nextSteps: DeploySuccessNextStep[] = sampleNextSteps.map(
    ({ icon, title, description }) => ({ icon, title, description })
  )

  const NEXT_ROUTES: Record<string, string> = {
    'Customize domain': '/console/domains/create',
    'Point traffic': '/console/edge-dns',
    'View analytics': '/console/observe/analytics'
  }

  const onNextStep = (_event: MouseEvent, step: DeploySuccessNextStep) =>
    router.push(NEXT_ROUTES[step.title] ?? '/console')

  const ACCOUNT_ROUTES: Record<string, string> = {
    settings: '/console/settings',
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
  <div class="h-(--demo-viewport-height) overflow-auto">
    <TopBarCreation
      :account="account"
      back-href=""
      home-href="/console"
      :breadcrumb="[]"
      @navigate="onNavigate"
      @account-select="onAccountSelect"
    />
    <CreateDeploySuccess
      :deployment="deployment"
      :resources="sampleResources"
      :next-steps="nextSteps"
      @manage="router.push('/console/workloads/storefront')"
      @next-step="onNextStep"
    />
  </div>
</template>
