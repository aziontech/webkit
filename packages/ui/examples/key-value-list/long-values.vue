<script setup lang="ts">
  import KeyValueList from '@aziontech/ui/key-value-list'
  import StatusIndicator from '@aziontech/ui/status-indicator'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import Tag from '@aziontech/ui/tag'

  const service = 'acme-store-customer-portal-checkout-api-eu-west-production'
  const resource = 'checkout-session-token-validation-function-eu-west-production'
  const bucket = 'acme-store-customer-portal-static-assets-eu-west-production'
  const domain = 'checkout.customer-portal.eu-west.production.acme-store.example.com'
</script>

<template>
  <KeyValueList aria-label="Deployment details">
    <KeyValueList.Item label="Status">
      <StatusIndicator
        severity="success"
        label="Ready"
      />
    </KeyValueList.Item>
    <KeyValueList.Item label="Duration"><bdi>1m 1s</bdi></KeyValueList.Item>
    <KeyValueList.Item label="Service">
      <TableCellLink
        :label="service"
        :to="`/services/${service}`"
        destination="Services"
        icon="az az-server"
      />
    </KeyValueList.Item>
    <KeyValueList.Item label="Resource">
      <TableCellLink
        :label="resource"
        :to="`/resources/${resource}`"
        destination="Resources"
        icon="az az-box"
      />
    </KeyValueList.Item>
    <KeyValueList.Item label="Storage">
      <TableCellLink
        :label="bucket"
        :to="`/storage/${bucket}`"
        destination="Object Storage"
        icon="az az-inbox"
      />
      <Tag
        severity="neutral"
        icon="az az-tag"
        label="20260722112530"
      />
    </KeyValueList.Item>
    <KeyValueList.Item label="Domain">
      <TableCellLink
        :label="domain"
        :href="`https://${domain}`"
        icon="az az-globe"
        copyable
      />
    </KeyValueList.Item>
    <KeyValueList.Item
      label="Notes"
      expandable
    >
      Moves the checkout API to the new session format. The old tokens stay valid for seven days, so
      customers who are signed in do not need to sign in again. After that, the validation function
      refuses the old format and the portal asks for a new sign-in. Watch the error rate during the
      first hour, and roll back to the previous version if it passes one percent.
    </KeyValueList.Item>
  </KeyValueList>
</template>
