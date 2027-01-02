<script setup>
  import McpAppFrame from '@aziontech/ui/mcp-app-frame'

  const widgetUrls = {
    'ui://status/overview': 'https://example.com/'
  }

  const resource = {
    uri: 'ui://unknown/report',
    mimeType: 'text/uri-list',
    text: 'https://example.org/report'
  }

  const resolveUrl = (resource) => widgetUrls[resource.uri] ?? ''
</script>

<template>
  <div class="w-full max-w-(--container-3xl)">
    <McpAppFrame
      :resource="resource"
      :resolve-url="resolveUrl"
      title="Report from an unknown tool"
    />
  </div>
</template>
