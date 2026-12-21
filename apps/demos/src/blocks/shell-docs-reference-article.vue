<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import CodeBlock from '@aziontech/ui/code-block'
  import Diagram from '@aziontech/ui/diagram'
  import DocCallout from '@aziontech/ui/doc-callout'
  import DocCard from '@aziontech/ui/doc-card'
  import DocCardGroup from '@aziontech/ui/doc-card-group'
  import DocFrame from '@aziontech/ui/doc-frame'
  import DocHeading from '@aziontech/ui/doc-heading'
  import DocPageHeader, { type DocPageHeaderAction } from '@aziontech/ui/doc-page-header'
  import DocPreviousNext from '@aziontech/ui/doc-previous-next'
  import DocProse from '@aziontech/ui/doc-prose'
  import Link from '@aziontech/ui/link'

  import { crumbs, metaActions, ruleTabs, scope } from './shell-docs.reference-data'
  import { useShellDocsPage } from './shell-docs.use-shell-docs-page'

  const emit = defineEmits<{
    /** A control on the meta line was pressed: Copy as Markdown, View as Markdown or a link. */
    'action-click': [event: MouseEvent, item: DocPageHeaderAction]
  }>()

  useShellDocsPage('applications-overview')
</script>

<template>
  <article
    data-block="shell/shell-docs"
    class="layout-column-content layout-boundary-inline flex flex-col gap-(--spacing-lg) pt-(--spacing-md) pb-(--spacing-2xl)"
  >
    <DocPageHeader
      title="Applications"
      description="Route requests to your origins, cache responses, and run code with the rules of an Application."
      :breadcrumbs="crumbs"
      last-updated="2026-11-11"
      :meta-actions="metaActions"
      @action-click="(event, item) => emit('action-click', event, item)"
    />
    <DocProse>
      <DocCallout variant="info">
        Rolling out: this page describes API v4. Accounts still on v3 keep the previous reference.
      </DocCallout>
      <p>
        An application holds the rules a
        <Link
          inline
          href="/docs/workloads"
          >workload</Link
        >
        applies to every request: where it goes, what is cached and which
        <Link
          inline
          href="/docs/functions"
          >function</Link
        >
        runs.
      </p>
      <div
        data-doc-block
        data-doc-chrome
        class="flex flex-wrap gap-(--spacing-sm)"
      >
        <Button
          label="Quickstart"
          variant="primary"
          size="medium"
          href="/docs/applications/quickstart"
        />
        <Button
          label="Applications reference"
          variant="secondary"
          size="medium"
          href="/docs/reference/applications"
        />
      </div>

      <DocHeading
        anchor="request-path"
        :level="2"
        >Request path</DocHeading
      >
      <DocFrame
        caption="A request through an application: its rules send it to cached assets, a function or your API"
      >
        <Diagram name="applications" />
      </DocFrame>

      <DocHeading
        anchor="rule-structure"
        :level="2"
        >Rule structure</DocHeading
      >
      <p>
        Send the rule below to
        <code>POST /v4/workspace/applications/&lt;id&gt;/request_rules</code> to create it.
      </p>
      <CodeBlock
        data-doc-block
        :tabs="ruleTabs"
        default-value="json"
      />

      <DocHeading
        anchor="scope-and-limits"
        :level="2"
        >Scope and limits</DocHeading
      >
      <ul>
        <li
          v-for="item in scope"
          :key="item.term"
        >
          <strong>{{ item.term }}.</strong> {{ item.text }}
        </li>
      </ul>

      <DocHeading
        anchor="next-steps"
        :level="2"
        >Next steps</DocHeading
      >
      <DocCardGroup :columns="2">
        <DocCard
          title="Quickstart"
          icon="az az-bolt"
          href="/docs/applications/quickstart"
          >Create an application and bind it to a workload.</DocCard
        >
        <DocCard
          title="Rules Engine"
          icon="az az-sliders-horizontal"
          href="/docs/applications/rules-engine"
          >Criteria and behaviors, phase by phase.</DocCard
        >
      </DocCardGroup>
    </DocProse>
    <DocPreviousNext :next="{ label: 'Quickstart', href: '/docs/applications/quickstart' }" />
  </article>
</template>
