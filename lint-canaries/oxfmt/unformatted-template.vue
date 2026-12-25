<script setup lang="ts">
// CANARY — must keep failing `oxfmt --check`.
// Script content is not indented (vueIndentScriptAndStyle: true) and the
// template puts several attributes on one line (singleAttributePerLine: true).
// This tree is in the ignorePatterns of the root .oxfmtrc.json, so repo-wide
// `oxfmt --write` sweeps never "fix" it; the canary runner formats it with a
// copy of the config that has no ignorePatterns.
const props = defineProps({ label: { type: String, default: 'Deploy' } })
</script>

<template>
  <button type="button" data-kind="primary" data-size="large" :title="props.label">{{ props.label }}</button>
</template>
