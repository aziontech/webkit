<script setup>
  import DocTableOfContents from '@aziontech/ui/doc-table-of-contents'
</script>

<template>
  <div class="w-full max-w-(--container-3xs)">
    <DocTableOfContents
      :items="[
        { id: 'overview', text: 'Overview', depth: 2 },
        { id: 'templates', text: 'Templates', depth: 3 },
        { id: 'presets', text: 'Framework presets', depth: 3 },
        { id: 'domains', text: 'Domains', depth: 2 },
        { id: 'certificates', text: 'Certificates', depth: 3 }
      ]"
      active-key="presets"
      :groups="[
        {
          label: 'Repository',
          links: [
            { label: 'View source', href: 'https://github.com/aziontech', icon: 'az az-github' }
          ]
        },
        {
          label: 'Community',
          links: [
            { label: 'Discord', href: 'https://discord.gg', icon: 'az az-comments' },
            { label: 'Forum', href: 'https://forum.example.com', icon: 'az az-users' }
          ]
        }
      ]"
    />
  </div>
</template>
