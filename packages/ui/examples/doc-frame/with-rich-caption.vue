<script setup>
  import placeholderImage from '@aziontech/ui/assets/placeholder-image.svg'
  import DocFrame from '@aziontech/ui/doc-frame'
  import Link from '@aziontech/ui/link'
</script>

<template>
  <DocFrame
    :src="placeholderImage"
    alt="Step 3 of Create application: the imported repository, the name, build and deploy commands, and the firewall toggle"
  >
    <template #caption>
      The application is live once <strong>Create and deploy</strong> finishes. See the
      <Link
        inline
        href="https://www.azion.com/en/documentation/"
        >CLI reference</Link
      >
      or run <code>azion deploy</code>.
    </template>
  </DocFrame>
</template>
