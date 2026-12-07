<script setup lang="ts">
  import CliTerminalStage from '../../components/content/console-mockup/parts/cli-terminal-stage.vue'

  defineOptions({ name: 'CliTerminalDeployWidget' })

  interface Props {
    /** Whether this widget is the one showing; the session plays only while it is. */
    active?: boolean
  }

  withDefaults(defineProps<Props>(), { active: true })
</script>

<template>
  <CliTerminalStage
    script="deploy"
    :active="active"
  />
</template>
