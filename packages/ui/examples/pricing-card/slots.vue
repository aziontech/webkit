<script setup>
  import Button from '@aziontech/ui/button'
  import PricingCard from '@aziontech/ui/pricing-card'
</script>

<template>
  <PricingCard
    title="Pro"
    pricing-details="Billed annually or $25/mo billed monthly."
    actions-position="middle"
    variant="contained"
    show-tag
    tag-label="Popular"
    value="20"
    prefix="$"
    suffix="/ month"
  >
    <ul
      class="m-0 flex list-none flex-col gap-(--spacing-xs) p-0 text-body-sm text-(--text-default)"
    >
      <li class="flex items-center gap-(--spacing-xs)">
        <i
          class="az az-check text-(--primary)"
          aria-hidden="true"
        />
        Unlimited rules engine
      </li>
      <li class="flex items-center gap-(--spacing-xs)">
        <i
          class="az az-check text-(--primary)"
          aria-hidden="true"
        />
        Global edge deployment
      </li>
      <li class="flex items-center gap-(--spacing-xs)">
        <i
          class="az az-check text-(--primary)"
          aria-hidden="true"
        />
        Advanced observability
      </li>
      <li class="flex items-center gap-(--spacing-xs)">
        <i
          class="az az-check text-(--primary)"
          aria-hidden="true"
        />
        24/7 support
      </li>
    </ul>
    <template #actions>
      <Button
        label="Start with Pro"
        variant="primary"
        size="large"
        class="w-full"
      />
    </template>
  </PricingCard>
</template>
