<script setup>
  import Button from '@aziontech/ui/button'
  import CardGridCell from '@aziontech/ui/card-grid-cell'
  import CardGridRoot from '@aziontech/ui/card-grid-root'
</script>

<template>
  <CardGridRoot
    variant="frame"
    :columns="3"
  >
    <CardGridCell variant="canvas">Functions run your code in every region.</CardGridCell>
    <CardGridCell>Object Storage keeps your assets next to it.</CardGridCell>
    <CardGridCell
      variant="none"
      :padded="false"
    >
      <Button
        href="https://example.com/signup"
        label="Start building for free"
        icon="az az-arrow-right"
        icon-position="trailing"
        class="min-h-full w-full"
      />
    </CardGridCell>
  </CardGridRoot>
</template>
