<script setup>
  import ScrollArea from '@aziontech/ui/scroll-area'

  const requests = [
    {
      time: '14:02:11',
      method: 'GET',
      path: '/products?category=shoes&sort=price-asc&page=1',
      status: 200
    },
    {
      time: '14:02:12',
      method: 'GET',
      path: '/products/acme-runner-2/images/large/front.webp',
      status: 200
    },
    {
      time: '14:02:14',
      method: 'POST',
      path: '/cart/items?session=8f2c91a4-55d0-4b7e-9d7c-1e3a0f6b2c88',
      status: 201
    },
    {
      time: '14:02:15',
      method: 'GET',
      path: '/cart?session=8f2c91a4-55d0-4b7e-9d7c-1e3a0f6b2c88',
      status: 200
    },
    {
      time: '14:02:19',
      method: 'GET',
      path: '/checkout/shipping-options?zip=94105&country=US',
      status: 200
    },
    {
      time: '14:02:23',
      method: 'POST',
      path: '/checkout/payment-intents?currency=USD&amount=4900',
      status: 402
    },
    {
      time: '14:02:31',
      method: 'POST',
      path: '/checkout/payment-intents?currency=USD&amount=4900',
      status: 201
    },
    {
      time: '14:02:32',
      method: 'GET',
      path: '/orders/ord_7f3d2a/confirmation?locale=en-US',
      status: 200
    },
    {
      time: '14:02:40',
      method: 'GET',
      path: '/account/orders?status=open&limit=20&offset=0',
      status: 200
    },
    {
      time: '14:02:41',
      method: 'GET',
      path: '/static/fonts/rubik-latin-400-normal.woff2',
      status: 304
    }
  ]
</script>

<template>
  <div
    class="h-[200px] max-w-(--container-xs) rounded-(--shape-control) border border-(--border-default)"
  >
    <ScrollArea
      orientation="both"
      aria-label="Request log"
      class="h-full"
    >
      <ol
        class="m-0 flex w-max list-none flex-col gap-(--spacing-2xs) p-(--spacing-sm) text-label-code-sm"
      >
        <li
          v-for="request in requests"
          :key="request.time + request.path"
          class="flex gap-(--spacing-sm) whitespace-nowrap"
        >
          <span class="text-(--text-muted)"><bdi>{{ request.time }}</bdi></span>
          <span class="text-(--text-default)">{{ request.method }} {{ request.path }}</span>
          <span class="text-(--text-muted)"><bdi>{{ request.status }}</bdi></span>
        </li>
      </ol>
    </ScrollArea>
  </div>
</template>
