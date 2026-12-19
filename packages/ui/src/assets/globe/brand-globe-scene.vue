<script setup lang="ts">
  import Brand from '../../components/content/brand/brand.vue'
  import NetworkMap from '../../components/content/network-map/network-map.vue'

  defineOptions({ name: 'BrandGlobeScene', inheritAttrs: false })
</script>

<template>
  <div
    v-bind="$attrs"
    class="flex h-full w-full items-center justify-center p-(--spacing-xl)"
  >
    <div class="@container relative aspect-square w-full max-w-120">
      <NetworkMap
        projection="globe"
        animated
        density="none"
        :scale="1"
        :opacity="0.6"
      />
      <div
        class="absolute left-1/2 top-1/2 flex aspect-square w-[29.4%] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-[5.5cqw] border-[0.92cqw] border-transparent [background:linear-gradient(var(--illustration-surface),var(--illustration-surface))_padding-box,linear-gradient(45deg,var(--illustration-surface),var(--illustration-primary)_35%,var(--illustration-primary)_65%,var(--illustration-surface))_border-box]"
      >
        <Brand
          variant="reduced"
          size="large"
          aria-hidden="true"
        />
      </div>
    </div>
  </div>
</template>
