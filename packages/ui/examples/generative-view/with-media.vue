<script setup lang="ts">
  import GenerativeView from '@aziontech/ui/generative-view'
  import type { GenerativeTree } from '@aziontech/ui/utils/generative'

  const tree: GenerativeTree = [
    {
      component: 'FilePreview',
      key: 'dashboard',
      props: {
        fileName: 'traffic-dashboard.webp',
        mimeType: 'image/webp',
        bytes: 48210,
        src: '/thumbnails/blocks/dashboard/dashboard-analytics--light.webp'
      }
    },
    {
      component: 'ImageGallery',
      key: 'screenshots',
      props: {
        items: [
          {
            key: 'checkout',
            src: 'https://media.example.com/checkout-error.png',
            alt: 'Checkout page with a 502 error',
            fileName: 'checkout-error.png'
          },
          {
            key: 'cart',
            src: 'https://images.example.com/cart-timeout.png',
            alt: 'Cart page timing out',
            fileName: 'cart-timeout.png'
          }
        ]
      }
    }
  ]
</script>

<template>
  <GenerativeView
    :tree="tree"
    aria-label="Screenshots for the acme-store incident"
  />
</template>
