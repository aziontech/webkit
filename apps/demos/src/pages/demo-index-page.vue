<script setup lang="ts">
  import index from '@aziontech/ui/catalog/demos.json'
  import EmptyState from '@aziontech/ui/empty-state'
  import Link from '@aziontech/ui/link'
  import PageHeader from '@aziontech/ui/page-header'
  import Table from '@aziontech/ui/table'

  import { liveResourcePath } from '../lib/store'

  type DemoRoute = (typeof index.routes)[number]

  const DOCS = 'https://design.azion.run'

  const AREAS = [
    {
      area: 'app',
      title: 'Console',
      description: 'Console screens: lists, create, detail, settings.'
    },
    { area: 'site', title: 'Site', description: 'Marketing pages built from page sections.' },
    { area: 'docs', title: 'Docs', description: 'Documentation pages built from the docs shell.' }
  ]

  const areas = AREAS.map((entry) => ({
    ...entry,
    routes: (index.routes as DemoRoute[]).filter((route) => route.area === entry.area)
  }))

  const testLabel = (test: DemoRoute['tests'][number]) =>
    test.kind === 'agent-task'
      ? `Agent task ${'id' in test ? test.id : ''}`
      : `Visual ${test.file.split('/').pop()}`
</script>

<template>
  <main class="layout-boundary pb-(--demo-bar-height)">
    <div class="layout-column flex flex-col">
      <PageHeader
        title="Azion UI demos"
        description="Every demo page, the blocks it is built from and the tests that cover it. Start an app from the same pages with npx @aziontech/ui create."
      />
      <section
        v-for="entry in areas"
        :key="entry.area"
        :aria-labelledby="`demo-area-${entry.area}`"
        class="layout-section-start flex flex-col gap-(--spacing-sm) pb-(--layout-section-gap)"
      >
        <div class="flex flex-col gap-(--spacing-2xs)">
          <h2
            :id="`demo-area-${entry.area}`"
            class="text-heading-sm"
          >
            {{ entry.title }}
          </h2>
          <p class="text-body-sm text-(--text-muted)">{{ entry.description }}</p>
        </div>
        <EmptyState
          v-if="!entry.routes.length"
          bordered
          icon="az az-file"
          title="No pages in this area yet"
          description="Its pages appear here once their routes are added."
        />
        <Table
          v-else
          bordered
        >
          <Table.Header>
            <Table.Row>
              <Table.HeadCell principal>Page</Table.HeadCell>
              <Table.HeadCell>Blocks and guidelines</Table.HeadCell>
              <Table.HeadCell>Tests</Table.HeadCell>
            </Table.Row>
          </Table.Header>
          <Table.Body>
            <Table.Row
              v-for="route in entry.routes"
              :key="route.path"
            >
              <Table.Cell principal>
                <span class="flex min-w-0 flex-col gap-(--spacing-2xs)">
                  <span class="text-label-md whitespace-normal wrap-anywhere">
                    <RouterLink
                      v-if="route.url"
                      v-slot="{ href, navigate }"
                      :to="liveResourcePath(route.url)"
                      custom
                    >
                      <Link
                        :href="href"
                        :label="route.title"
                        inline
                        @click="navigate"
                      />
                    </RouterLink>
                    <template v-else>{{ route.title }}</template>
                  </span>
                  <code class="truncate text-body-xs text-(--text-muted)"
                    ><bdi dir="ltr">{{ route.path }}</bdi></code
                  >
                </span>
              </Table.Cell>
              <Table.Cell>
                <span
                  class="flex min-w-0 flex-wrap gap-x-(--spacing-sm) gap-y-(--spacing-2xs) text-body-sm whitespace-normal wrap-anywhere"
                >
                  <Link
                    v-for="block in route.blocks"
                    :key="block.id"
                    :href="`${DOCS}${block.docs}`"
                    :label="block.id"
                    inline
                    target="_blank"
                  />
                </span>
              </Table.Cell>
              <Table.Cell>
                <span class="flex min-w-0 flex-col text-body-xs text-(--text-muted)">
                  <span
                    v-for="test in route.tests"
                    :key="testLabel(test)"
                    >{{ testLabel(test) }}</span
                  >
                  <span v-if="!route.tests.length">None yet</span>
                </span>
              </Table.Cell>
            </Table.Row>
          </Table.Body>
        </Table>
      </section>
    </div>
  </main>
</template>
