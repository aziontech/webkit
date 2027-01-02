<script setup>
  import DocTableOfContents from '@aziontech/ui/doc-table-of-contents'

  const onSelect = (event, item) => document.getElementById(item.id)?.scrollIntoView()
</script>

<template>
  <div class="w-full max-w-(--container-3xs)">
    <DocTableOfContents
      :items="[
        { id: 'deploy', text: 'Deploy an application', depth: 2 },
        { id: 'what-you-get', text: 'What you get', depth: 3 },
        { id: 'build-command', text: 'Build command', depth: 3 },
        { id: 'bind-a-domain', text: 'Bind a domain', depth: 2 }
      ]"
      active-key="what-you-get"
      :groups="[
        {
          label: 'Repository',
          links: [
            { label: 'View source', href: 'https://github.com/aziontech', icon: 'az az-github' }
          ]
        }
      ]"
      @select="onSelect"
    />
  </div>
</template>
