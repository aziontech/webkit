<script setup lang="ts">
  // CANARY — must keep failing azion-ui/require-input-group-field (an InputGroup with no text field draws the field outline around a button-like row).
  import CopyButton from '@aziontech/ui/copy-button'
  import InputGroup from '@aziontech/ui/input-group'
  import Select from '@aziontech/ui/select'
</script>

<template>
  <InputGroup size="small">
    <Select
      size="small"
      aria-label="Package manager"
    />
    <InputGroup.Addon>npm i @aziontech/ui</InputGroup.Addon>
    <CopyButton
      variant="ghost"
      value="npm i @aziontech/ui"
    />
  </InputGroup>
</template>
