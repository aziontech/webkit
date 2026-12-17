<script setup>
  import McpAppFrame from '@aziontech/ui/mcp-app-frame'

  const widgetUrls = {
    'ui://status/overview': 'https://example.com/'
  }

  const resource = {
    uri: 'ui://status/overview',
    mimeType: 'text/html;profile=mcp-app'
  }

  const resolveUrl = (resource) => widgetUrls[resource.uri] ?? ''
</script>

<template>
  <div class="w-full max-w-(--container-3xl)">
    <McpAppFrame
      :resource="resource"
      :resolve-url="resolveUrl"
      title="Status overview from the status tool"
    />
  </div>
</template>
