<script setup lang="ts">
  import ImageGallery from '@aziontech/ui/image-gallery'

  const items = [
    {
      key: 'harbor',
      src:
        'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoP' +
        'SI2NDAiIGhlaWdodD0iNjQwIiB2aWV3Qm94PSIwIDAgNjQgNjQiPjxwYXRoIGZpbGw9IiNmNGE2NzIiIGQ9Ik0w' +
        'IDBoNjR2NjRIMHoiLz48Y2lyY2xlIGN4PSI0NCIgY3k9IjI4IiByPSI4IiBmaWxsPSIjZmZmMWQ2Ii8+PHBhdGg' +
        'gZmlsbD0iI2MyNjI0YSIgZD0iTTAgNDBsMTQtOCAxMiA2IDE2LTEwIDIyIDEydjI0SDB6Ii8+PHBhdGggZmlsbD' +
        '0iIzJiNGE2ZiIgZD0iTTAgNDRoNjR2MjBIMHoiLz48cGF0aCBmaWxsPSIjZmZmIiBkPSJNMjAgMjh2MThoLTl6T' +
        'TIyIDI0djIyaDEyeiIvPjxwYXRoIGZpbGw9IiM3YTJlMjIiIGQ9Ik04IDQ4aDMwbC01IDZIMTN6Ii8+PC9zdmc+',
      alt: 'Sailing boat in a harbor at sunset'
    },
    {
      key: 'dunes',
      src:
        'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoP' +
        'SI2NDAiIGhlaWdodD0iNjQwIiB2aWV3Qm94PSIwIDAgNjQgNjQiPjxwYXRoIGZpbGw9IiM4ZWNhZTYiIGQ9Ik0w' +
        'IDBoNjR2NjRIMHoiLz48Y2lyY2xlIGN4PSIxOCIgY3k9IjE2IiByPSI3IiBmaWxsPSIjZmZlOGEzIi8+PHBhdGg' +
        'gZmlsbD0iI2U5Yjg3MiIgZD0iTTAgMzhxMTgtMTIgMzQgMHQzMC00djMwSDB6Ii8+PHBhdGggZmlsbD0iI2M5OG' +
        'E0NSIgZD0iTTAgNTBxMjAtMTQgNDAtMnQyNC00djIwSDB6Ii8+PC9zdmc+',
      alt: 'Sand dunes under a clear sky'
    },
    {
      key: 'forest',
      src:
        'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoP' +
        'SI2NDAiIGhlaWdodD0iNjQwIiB2aWV3Qm94PSIwIDAgNjQgNjQiPjxwYXRoIGZpbGw9IiNjZmU1ZDUiIGQ9Ik0w' +
        'IDBoNjR2NjRIMHoiLz48Y2lyY2xlIGN4PSI0NiIgY3k9IjE2IiByPSI2IiBmaWxsPSIjZmZmIi8+PHBhdGggZml' +
        'sbD0iIzdmYWU4ZSIgZD0iTTAgMzZsMTYtMTQgMTQgMTIgMTQtMTYgMjAgMTh2MjhIMHoiLz48cGF0aCBmaWxsPS' +
        'IjMjQ1NDNmIiBkPSJNMCA2NFY0OGw2LTE0IDYgMTQgNi0yMCA3IDIwIDYtMTIgNiAxMiA3LTIyIDcgMjIgNi0xM' +
        'yA3IDEzdjE2eiIvPjwvc3ZnPg==',
      alt: 'Pine forest in front of misty hills'
    },
    {
      key: 'aurora',
      src:
        'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoP' +
        'SI2NDAiIGhlaWdodD0iNjQwIiB2aWV3Qm94PSIwIDAgNjQgNjQiPjxwYXRoIGZpbGw9IiMxMzFiM2YiIGQ9Ik0w' +
        'IDBoNjR2NjRIMHoiLz48cGF0aCBmaWxsPSIjM2ZkNmEwIiBkPSJNMCAxNHExNiAxNCAzMiA0dDMyLTJ2OHEtMTY' +
        'tNi0zMiA0VDAgMjZ6Ii8+PHBhdGggZmlsbD0iIzdiNmNmMCIgZD0iTTAgMjhxMTYgMTAgMzIgMnQzMi00djZxLT' +
        'E2LTQtMzIgNFQwIDM4eiIvPjxwYXRoIGZpbGw9IiNlOGVlZmMiIGQ9Ik0wIDUybDE4LTE2IDEyIDEwIDE0LTE0I' +
        'DIwIDE4djE0SDB6Ii8+PHBhdGggZmlsbD0iIzVhNmE5ZSIgZD0iTTAgNThxMzItOCA2NCAwdjZIMHoiLz48L3N2' +
        'Zz4=',
      alt: 'Northern lights over snowy mountains'
    }
  ]
</script>

<template>
  <ImageGallery
    class="max-w-(--container-md)"
    :items="items"
  />
</template>
