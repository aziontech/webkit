<script setup lang="ts">
  import ImageGallery from '@aziontech/ui/image-gallery'

  const items = [
    {
      key: 'dunes',
      src:
        'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoP' +
        'SI2NDAiIGhlaWdodD0iNjQwIiB2aWV3Qm94PSIwIDAgNjQgNjQiPjxwYXRoIGZpbGw9IiM4ZWNhZTYiIGQ9Ik0w' +
        'IDBoNjR2NjRIMHoiLz48Y2lyY2xlIGN4PSIxOCIgY3k9IjE2IiByPSI3IiBmaWxsPSIjZmZlOGEzIi8+PHBhdGg' +
        'gZmlsbD0iI2U5Yjg3MiIgZD0iTTAgMzhxMTgtMTIgMzQgMHQzMC00djMwSDB6Ii8+PHBhdGggZmlsbD0iI2M5OG' +
        'E0NSIgZD0iTTAgNTBxMjAtMTQgNDAtMnQyNC00djIwSDB6Ii8+PC9zdmc+',
      alt: 'Sand dunes under a clear sky'
    }
  ]
</script>

<template>
  <ImageGallery
    class="max-w-(--container-md)"
    :items="items"
    loading
    :expected-count="4"
  />
</template>
