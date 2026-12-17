<script setup>
  import Button from '@aziontech/ui/button'
  import CallToAction from '@aziontech/ui/call-to-action'
</script>

<template>
  <CallToAction
    variant="lead"
    eyebrow="Build"
    title="Built by you,"
    title-muted="or your agents."
    description="Same CLI, same docs over MCP, same deploy — whether you run it or your agent does."
  >
    <template #actions>
      <Button
        variant="secondary"
        label="Deploy now"
      />
      <Button
        variant="outline"
        label="Docs"
      />
    </template>
  </CallToAction>
</template>
