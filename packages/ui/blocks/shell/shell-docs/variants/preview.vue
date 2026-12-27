<script setup lang="ts">
  import {
    sampleFooterColumns,
    sampleNavigation,
    sampleOutlineGroups,
    sampleSections,
    sampleSocials,
    sampleStatus
  } from '../sample'
  import ShellDocs from '../shell-docs.vue'

  defineSlots<{
    /** The page body shown inside the shell; the stand-in guide when empty. */
    default?(): unknown
  }>()
</script>

<template>
  <ShellDocs
    :sections="sampleSections"
    :navigation="sampleNavigation"
    :outline-groups="sampleOutlineGroups"
    :footer-columns="sampleFooterColumns"
    :socials="sampleSocials"
    :status="sampleStatus"
  >
    <template
      v-if="$slots.default"
      #default
    >
      <slot />
    </template>
  </ShellDocs>
</template>
