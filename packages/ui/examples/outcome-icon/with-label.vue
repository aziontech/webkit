<script setup>
  import KeyValueList from '@aziontech/ui/key-value-list'
  import OutcomeIcon from '@aziontech/ui/outcome-icon'
</script>

<template>
  <KeyValueList
    :columns="3"
    aria-label="Deployment settings"
  >
    <KeyValueList.Item label="Canary">
      <span class="flex min-w-0 items-center gap-(--spacing-xs)">
        <OutcomeIcon
          size="small"
          aria-hidden="true"
        />
        <span class="text-(--text-default)">Enabled</span>
      </span>
    </KeyValueList.Item>
    <KeyValueList.Item label="Skew protection">
      <span class="flex min-w-0 items-center gap-(--spacing-xs)">
        <OutcomeIcon
          severity="neutral"
          size="small"
          aria-hidden="true"
        />
        <span class="text-(--text-muted)">Disabled</span>
      </span>
    </KeyValueList.Item>
    <KeyValueList.Item label="Certificate">
      <span class="flex min-w-0 items-center gap-(--spacing-xs)">
        <OutcomeIcon
          size="small"
          aria-label="Verified"
        />
        <span
          class="truncate text-(--text-default)"
          dir="ltr"
          >*.example.com</span
        >
      </span>
    </KeyValueList.Item>
    <KeyValueList.Item label="Certificate of shop.example.com">
      <span class="flex min-w-0 items-center gap-(--spacing-xs)">
        <OutcomeIcon
          severity="neutral"
          size="small"
          aria-hidden="true"
        />
        <span class="text-(--text-muted)">No certificate</span>
      </span>
    </KeyValueList.Item>
  </KeyValueList>
</template>
