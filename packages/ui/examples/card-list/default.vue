<script setup>
  import CardList from '@aziontech/ui/card-list'
  import StatusIndicator from '@aziontech/ui/status-indicator'

  const applications = [
    {
      id: 'app-1',
      name: 'storefront',
      status: 'Active',
      domain: 'shop.example.com',
      requests: '1.2M'
    },
    {
      id: 'app-2',
      name: 'checkout',
      status: 'Active',
      domain: 'pay.example.com',
      requests: '310K'
    },
    { id: 'app-3', name: 'blog', status: 'Inactive', domain: 'blog.example.com', requests: '0' },
    { id: 'app-4', name: 'docs', status: 'Active', domain: 'docs.example.com', requests: '88K' }
  ]
</script>

<template>
  <CardList :items="applications">
    <template #header="{ item }">{{ item.name }}</template>
    <template #default="{ item }">
      <dl class="grid grid-cols-[auto_1fr] gap-x-(--spacing-sm) gap-y-(--spacing-2xs)">
        <dt class="text-(--text-muted)">Status</dt>
        <dd>
          <StatusIndicator
            :label="item.status"
            :severity="item.status === 'Active' ? 'success' : 'neutral'"
          />
        </dd>
        <dt class="text-(--text-muted)">Domain</dt>
        <dd class="min-w-0 wrap-anywhere">
          <bdi>{{ item.domain }}</bdi>
        </dd>
        <dt class="text-(--text-muted)">Requests</dt>
        <dd class="tabular-nums"><bdi>{{ item.requests }}</bdi></dd>
      </dl>
    </template>
  </CardList>
</template>
