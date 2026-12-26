<script setup>
  import SparkChart from '@aziontech/ui/spark-chart'
  import Tag from '@aziontech/ui/tag'
</script>

<template>
  <ul
    class="@container/cards flex w-full max-w-(--container-md) flex-col rounded-(--shape-card) border border-(--border-default) bg-(--bg-surface)"
  >
    <li
      class="flex flex-wrap items-center gap-x-(--spacing-md) gap-y-(--spacing-2xs) border-b border-(--border-default) px-(--spacing-md) py-(--spacing-sm)"
    >
      <div class="flex min-w-0 basis-full flex-col @md/cards:basis-0 @md/cards:flex-1">
        <span class="truncate text-label-md text-(--text-default)">Requests</span>
        <span class="truncate text-label-sm text-(--text-muted)">Applications</span>
      </div>
      <div class="me-auto w-24 shrink-0 @md/cards:me-0">
        <SparkChart
          size="small"
          color="success"
          :values="[310, 290, 340, 380, 360, 420, 410, 470, 450, 520, 500, 560]"
        />
      </div>
      <span class="w-16 shrink-0 text-end text-label-md text-(--text-default) tabular-nums"
        ><bdi>3.4M</bdi></span
      >
      <div class="flex w-14 shrink-0 justify-end">
        <Tag
          severity="success"
          size="small"
          label="+8.2%"
        />
      </div>
    </li>
    <li
      class="flex flex-wrap items-center gap-x-(--spacing-md) gap-y-(--spacing-2xs) border-b border-(--border-default) px-(--spacing-md) py-(--spacing-sm)"
    >
      <div class="flex min-w-0 basis-full flex-col @md/cards:basis-0 @md/cards:flex-1">
        <span class="truncate text-label-md text-(--text-default)">Blocked threats</span>
        <span class="truncate text-label-sm text-(--text-muted)">Firewall</span>
      </div>
      <div class="me-auto w-24 shrink-0 @md/cards:me-0">
        <SparkChart
          size="small"
          color="success"
          :values="[640, 610, 650, 580, 560, 590, 520, 500, 470, 480, 430, 410]"
        />
      </div>
      <span class="w-16 shrink-0 text-end text-label-md text-(--text-default) tabular-nums"
        ><bdi>48.2K</bdi></span
      >
      <div class="flex w-14 shrink-0 justify-end">
        <Tag
          severity="success"
          size="small"
          label="-12.4%"
        />
      </div>
    </li>
    <li
      class="flex flex-wrap items-center gap-x-(--spacing-md) gap-y-(--spacing-2xs) border-b border-(--border-default) px-(--spacing-md) py-(--spacing-sm)"
    >
      <div class="flex min-w-0 basis-full flex-col @md/cards:basis-0 @md/cards:flex-1">
        <span class="truncate text-label-md text-(--text-default)">Cache hit ratio</span>
        <span class="truncate text-label-sm text-(--text-muted)">Cache</span>
      </div>
      <div class="me-auto w-24 shrink-0 @md/cards:me-0">
        <SparkChart
          size="small"
          color="success"
          :values="[91.2, 91.8, 92.4, 92.1, 93.0, 93.6, 94.1, 93.9, 94.8, 95.3, 95.8, 96.2]"
        />
      </div>
      <span class="w-16 shrink-0 text-end text-label-md text-(--text-default) tabular-nums"
        ><bdi>96.2%</bdi></span
      >
      <div class="flex w-14 shrink-0 justify-end">
        <Tag
          severity="success"
          size="small"
          label="+1.6%"
        />
      </div>
    </li>
    <li
      class="flex flex-wrap items-center gap-x-(--spacing-md) gap-y-(--spacing-2xs) px-(--spacing-md) py-(--spacing-sm)"
    >
      <div class="flex min-w-0 basis-full flex-col @md/cards:basis-0 @md/cards:flex-1">
        <span class="truncate text-label-md text-(--text-default)">Origin latency</span>
        <span class="truncate text-label-sm text-(--text-muted)">p95, origin fetch</span>
      </div>
      <div class="me-auto w-24 shrink-0 @md/cards:me-0">
        <SparkChart
          size="small"
          color="success"
          :values="[182, 176, 190, 171, 168, 160, 164, 152, 149, 141, 138, 132]"
        />
      </div>
      <span class="w-16 shrink-0 text-end text-label-md text-(--text-default) tabular-nums"
        ><bdi dir="ltr">132 ms</bdi></span
      >
      <div class="flex w-14 shrink-0 justify-end">
        <Tag
          severity="success"
          size="small"
          label="-4.3%"
        />
      </div>
    </li>
  </ul>
</template>
