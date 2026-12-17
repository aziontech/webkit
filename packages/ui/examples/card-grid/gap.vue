<script setup>
  import Card from '@aziontech/ui/card'
  import CardGridRoot from '@aziontech/ui/card-grid-root'
</script>

<template>
  <CardGridRoot
    variant="gap"
    :columns="3"
  >
    <Card>
      <h3 class="m-0 text-heading-xs text-(--text-default)">Deploy from Git</h3>
      <p class="mt-(--spacing-xs) mb-0 text-body-md text-(--text-muted)">
        Every branch gets its own preview URL.
      </p>
    </Card>
    <Card>
      <h3 class="m-0 text-heading-xs text-(--text-default)">Cache at the edge</h3>
      <p class="mt-(--spacing-xs) mb-0 text-body-md text-(--text-muted)">
        Static assets are served from the location closest to each user.
      </p>
    </Card>
    <Card>
      <h3 class="m-0 text-heading-xs text-(--text-default)">Stop bad bots</h3>
      <p class="mt-(--spacing-xs) mb-0 text-body-md text-(--text-muted)">
        Automated traffic is blocked before it reaches your code.
      </p>
    </Card>
  </CardGridRoot>
</template>
