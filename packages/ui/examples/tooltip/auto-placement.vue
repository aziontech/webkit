<script setup>
  import IconButton from '@aziontech/ui/icon-button'
  import Tooltip from '@aziontech/ui/tooltip'

  const domains = [
    'example.com',
    'app.example.com',
    'api.example.com',
    'docs.example.com',
    'assets.example.com',
    'store.example.com',
    'staging.example.com',
    'preview.example.com'
  ]

  function copy(domain) {
    navigator.clipboard?.writeText(domain).catch(() => {})
  }
</script>

<template>
  <ul
    aria-label="Domains"
    class="h-[16rem] w-full max-w-(--container-md) overflow-y-auto rounded-(--shape-card) border border-(--border-default)"
  >
    <li
      v-for="domain in domains"
      :key="domain"
      class="flex items-center justify-between gap-(--spacing-sm) px-(--spacing-md) py-(--spacing-xs) not-last:border-b not-last:border-(--border-default)"
    >
      <span class="min-w-0 truncate text-body-md text-(--text-default)">{{ domain }}</span>
      <Tooltip
        :content="`Copy ${domain}`"
        side="auto"
      >
        <IconButton
          icon="az az-copy"
          :aria-label="`Copy ${domain}`"
          variant="ghost"
          size="medium"
          @click="copy(domain)"
        />
      </Tooltip>
    </li>
  </ul>
</template>
