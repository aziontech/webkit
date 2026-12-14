<script setup>
  import HoverCard from '@aziontech/ui/hover-card'
  import Link from '@aziontech/ui/link'
  import StatusIndicator from '@aziontech/ui/status-indicator'
</script>

<template>
  <div class="flex w-full max-w-(--container-sm) flex-col gap-(--spacing-xs)">
    <span class="text-label-sm text-(--text-muted)">Application</span>
    <HoverCard
      side="bottom"
      align="start"
    >
      <HoverCard.Trigger>
        <Link
          href="https://example.com/applications/acme-store"
          label="acme-store"
          size="small"
        />
      </HoverCard.Trigger>
      <HoverCard.Content>
        <div class="flex items-center justify-between gap-(--spacing-sm)">
          <span class="text-label-md text-(--text-default)">acme-store</span>
          <StatusIndicator
            label="Active"
            severity="success"
          />
        </div>
        <dl class="grid grid-cols-2 gap-(--spacing-xs) text-body-sm">
          <dt class="text-(--text-muted)">Region</dt>
          <dd class="text-(--text-default)">United States</dd>
          <dt class="text-(--text-muted)">Last deploy</dt>
          <dd class="text-(--text-default)"><bdi>2026-11-12 14:30 UTC</bdi></dd>
          <dt class="text-(--text-muted)">Domain</dt>
          <dd class="text-(--text-default)"><bdi>app.example.com</bdi></dd>
        </dl>
      </HoverCard.Content>
    </HoverCard>
  </div>
</template>
