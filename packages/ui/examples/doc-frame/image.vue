<script setup>
  import placeholderImage from '@aziontech/ui/assets/placeholder-image.svg'
  import DocFrame from '@aziontech/ui/doc-frame'
</script>

<template>
  <DocFrame
    :src="placeholderImage"
    :width="1200"
    :height="800"
    fetch-priority="high"
    alt="Step 3 of Create application: the imported repository, the name, build and deploy commands, and the firewall toggle"
    caption="Console, Create application, step 3"
  />
</template>
