<script setup>
  import LinkDirectoryColumn from '@aziontech/ui/link-directory-column'
  import LinkDirectoryItem from '@aziontech/ui/link-directory-item'
  import LinkDirectoryRoot from '@aziontech/ui/link-directory-root'
</script>

<template>
  <LinkDirectoryRoot
    aria-label="Platform roadmap"
    :columns="2"
  >
    <LinkDirectoryColumn title="Available now">
      <LinkDirectoryItem
        icon="az az-functions"
        title="Functions"
        description="Run serverless code closer to users"
        href="/functions"
      />
      <LinkDirectoryItem
        icon="az az-sql-database"
        title="SQL Database"
        description="Relational database built for distributed applications"
        href="/sql-database"
      />
    </LinkDirectoryColumn>
    <LinkDirectoryColumn title="On the way">
      <LinkDirectoryItem
        icon="az az-ai-inference"
        title="AI Inference"
        description="Run AI models closer to users"
      />
      <LinkDirectoryItem
        icon="az az-ai-gateway"
        title="AI Gateway"
        description="Secure, manage, and optimize AI traffic"
      />
    </LinkDirectoryColumn>
  </LinkDirectoryRoot>
</template>
