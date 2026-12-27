<script setup lang="ts">
  import CodeBlock from '@aziontech/ui/code-block'
  import { computed } from 'vue'

  import { TEMPLATE_BROWSER_COPY, type TemplateBrowserCopy } from './view-template-browser.template-browser-copy'

  export interface StarterReadmeProps {
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<TemplateBrowserCopy>
  }

  const props = withDefaults(defineProps<StarterReadmeProps>(), { labels: () => ({}) })

  const LOCAL_COMMANDS = 'npm install\nnpm run dev'

  const copy = computed<TemplateBrowserCopy>(() => ({ ...TEMPLATE_BROWSER_COPY, ...props.labels }))
</script>

<template>
  <h4>{{ copy.readmeDeployTitle }}</h4>
  <p>{{ copy.readmeDeployBody }}</p>
  <h4>{{ copy.readmeLocalTitle }}</h4>
  <CodeBlock
    :code="LOCAL_COMMANDS"
    language="bash"
  />
  <h4>{{ copy.readmeSettingsTitle }}</h4>
  <ul>
    <li>{{ copy.readmeSettingsBuild }}</li>
    <li>{{ copy.readmeSettingsEnvironment }}</li>
  </ul>
</template>
