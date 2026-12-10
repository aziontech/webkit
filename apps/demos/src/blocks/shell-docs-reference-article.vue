<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import CodeBlock from '@aziontech/ui/code-block'
  import Diagram from '@aziontech/ui/diagram'
  import DocCallout from '@aziontech/ui/doc-callout'
  import DocCard from '@aziontech/ui/doc-card'
  import DocCardGroup from '@aziontech/ui/doc-card-group'
  import DocFrame from '@aziontech/ui/doc-frame'
  import DocHeading from '@aziontech/ui/doc-heading'
  import DocPageHeader from '@aziontech/ui/doc-page-header'
  import DocPreviousNext from '@aziontech/ui/doc-previous-next'
  import DocProse from '@aziontech/ui/doc-prose'
  import Link from '@aziontech/ui/link'

  import { crumbs, metaActions, ruleTabs, scope } from './shell-docs.reference-data'
  import { useShellDocsPage } from './shell-docs.use-shell-docs-page'

  useShellDocsPage('request-rules')
</script>

<template>
  <article
    data-block="shell/shell-docs"
    class="layout-column-content layout-boundary-inline flex flex-col gap-(--spacing-lg) pt-(--spacing-md) pb-(--spacing-2xl)"
  >
    <DocPageHeader
      title="Request rules"
      description="Create the rules an application applies to each request before it reaches your origin, over the Azion API v4."
      :breadcrumbs="crumbs"
      last-updated="2026-11-11"
      :meta-actions="metaActions"
    />
    <DocProse>
      <DocCallout variant="info">
        Rolling out: this page describes API v4. Accounts still on v3 keep the previous reference.
      </DocCallout>
      <p>
        A request rule belongs to an application, which holds the rules a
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
        data-doc-chrome
        class="flex flex-wrap gap-(--spacing-sm)"
      >
        <Button
          label="First deploy"
          variant="primary"
          size="medium"
          href="/docs/guides/first-deploy"
        />
        <Button
          label="API changelog"
          variant="secondary"
          size="medium"
          href="/docs/changelog"
        />
      </div>

      <DocHeading
        anchor="endpoint"
        :level="2"
        >Endpoint</DocHeading
      >
      <p>
        <code>POST /v4/workspace/applications/&lt;id&gt;/request_rules</code> adds a rule to the end
        of the application's request phase. Authenticate with a personal token in the
        <code>Authorization</code> header.
      </p>
      <DocFrame caption="Request rules run in the application, after the workload's firewall">
        <Diagram name="applications" />
      </DocFrame>

      <DocHeading
        anchor="request-body"
        :level="2"
        >Request body</DocHeading
      >
      <p>
        A rule that applies the cache policy <code>1020</code> to every request under
        <code>/images</code>:
      </p>
      <CodeBlock
        :tabs="ruleTabs"
        default-value="json"
      />

      <DocHeading
        anchor="fields"
        :level="2"
        >Fields</DocHeading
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
          title="First deploy"
          icon="az az-bolt"
          href="/docs/guides/first-deploy"
          >Put an application live before you add rules to it.</DocCard
        >
        <DocCard
          title="Changelog"
          icon="az az-megaphone"
          href="/docs/changelog"
          >What changed in the API, release by release.</DocCard
        >
      </DocCardGroup>
    </DocProse>
    <DocPreviousNext
      :previous="{ label: 'First deploy in a few minutes', href: '/docs/guides/first-deploy' }"
      :next="{ label: 'Changelog', href: '/docs/changelog' }"
    />
  </article>
</template>
