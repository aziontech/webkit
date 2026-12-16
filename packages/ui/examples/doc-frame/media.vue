<script setup>
  import placeholderClip from '@aziontech/ui/assets/placeholder-clip.webm'
  import placeholderImage from '@aziontech/ui/assets/placeholder-image.svg'
  import DocFrame from '@aziontech/ui/doc-frame'
</script>

<template>
  <div class="flex flex-col gap-(--spacing-lg)">
    <DocFrame
      :src="placeholderImage"
      :width="1200"
      :height="800"
      fetch-priority="high"
      alt="Step 3 of Create application: the imported repository, the name, build and deploy commands, and the firewall toggle"
    >
      <template #caption>Console, <strong>Create application</strong> — step 3</template>
    </DocFrame>
    <DocFrame
      :src="placeholderClip"
      :width="640"
      :height="400"
      alt="Creating an application from a Git repository, start to step 3"
      caption="The same flow, from the method to the deploy"
    />
  </div>
</template>
