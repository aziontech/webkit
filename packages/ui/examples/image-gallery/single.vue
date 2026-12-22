<script setup lang="ts">
  import ImageGallery from '@aziontech/ui/image-gallery'

  const items = [
    {
      key: 'lake',
      src:
        'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoP' +
        'SI5NjAiIGhlaWdodD0iNjQwIiB2aWV3Qm94PSIwIDAgOTYgNjQiPjxwYXRoIGZpbGw9IiNhOGNkZWEiIGQ9Ik0w' +
        'IDBoOTZ2NjRIMHoiLz48Y2lyY2xlIGN4PSI3MiIgY3k9IjE2IiByPSI3IiBmaWxsPSIjZmZmNmRiIi8+PHBhdGg' +
        'gZmlsbD0iIzVmN2ZhMyIgZD0iTTAgNDBsMjAtMjQgMTQgMTQgMTYtMjAgMjQgMjYgOC02IDE0IDEwdjI0SDB6Ii' +
        '8+PHBhdGggZmlsbD0iIzJmNmQ4YyIgZD0iTTAgNDJoOTZ2MjJIMHoiLz48cGF0aCBmaWxsPSIjZmZmIiBkPSJNM' +
        'jAgMTZsLTcgOC41MDAgNi0yIDUgMyAyLTR6TTUwIDEwbC03IDkgNi0yIDUgNCA0LTN6Ii8+PHBhdGggZmlsbD0i' +
        'IzdmYjNjOSIgZD0iTTEyIDUwaDMwdjEuNTAwSDEyek01NCA1NmgyNnYxLjUwMEg1NHoiLz48L3N2Zz4=',
      alt: 'Snowy mountains over a calm lake',
      fileName: 'acme-mountain-lake.svg'
    }
  ]
</script>

<template>
  <ImageGallery :items="items" />
</template>
