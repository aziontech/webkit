<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import Item from '@aziontech/ui/item'
  import Link from '@aziontech/ui/link'

  import { MCP_SERVER_URL } from '../agents'
  import type { CreateAgentOnboardingDoor } from '../types'

  const emit = defineEmits<{
    start: [event: MouseEvent, door: CreateAgentOnboardingDoor]
  }>()

  const DOORS: {
    door: CreateAgentOnboardingDoor
    icon: string
    title: string
    description: string
    action: string
  }[] = [
    {
      door: 'git',
      icon: 'az az-github',
      title: 'Import a repository',
      description: 'Deploy from GitHub and redeploy on every push.',
      action: 'Import'
    },
    {
      door: 'template',
      icon: 'az az-sparkles',
      title: 'Start from a template',
      description: 'A framework starter, deployed in about a minute.',
      action: 'Browse'
    },
    {
      door: 'cli',
      icon: 'az az-terminal',
      title: 'Deploy with the CLI',
      description: 'Run azion deploy from the folder you are in.',
      action: 'Open'
    }
  ]
</script>

<template>
  <aside
    class="flex min-w-0 flex-col gap-(--layout-group-gap)"
    aria-labelledby="agent-onboarding-other-ways"
  >
    <h2
      id="agent-onboarding-other-ways"
      class="text-title-sm text-(--text-default)"
    >
      Or start without an agent
    </h2>
    <Card :padded="false">
      <template #default>
        <Item.List>
          <Item
            v-for="entry in DOORS"
            :key="entry.door"
          >
            <Item.Media type="icon">
              <i
                :class="entry.icon"
                class="text-body-lg leading-none text-(--text-default)"
                aria-hidden="true"
              />
            </Item.Media>
            <Item.Content>
              <Item.Title>{{ entry.title }}</Item.Title>
              <Item.Description>{{ entry.description }}</Item.Description>
            </Item.Content>
            <Item.Actions>
              <Button
                :label="entry.action"
                :aria-label="`${entry.action}: ${entry.title}`"
                variant="outline"
                size="small"
                @click="(event: MouseEvent) => emit('start', event, entry.door)"
              />
            </Item.Actions>
          </Item>
        </Item.List>
      </template>
    </Card>
    <p class="text-pretty text-body-sm text-(--text-muted)">
      Any client that speaks MCP works: point it at
      <code class="text-body-code-sm text-(--text-default)">{{ MCP_SERVER_URL }}</code> with a
      personal token. Read the
      <Link
        href="https://www.azion.com/en/documentation/agent-setup/"
        target="_blank"
        inline
        >agent setup guide</Link
      >.
    </p>
  </aside>
</template>
