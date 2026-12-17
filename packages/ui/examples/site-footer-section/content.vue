<script setup>
  import SiteFooterSection from '@aziontech/ui/site-footer-section'

  const columns = [
    {
      title: 'Company',
      links: [
        { label: 'About us', href: '/about' },
        { label: 'Careers', href: '/careers' }
      ]
    },
    {
      title: 'Resources',
      links: [
        { label: 'Documentation', href: '/docs' },
        { label: 'Blog', href: '/blog' }
      ]
    }
  ]
</script>

<template>
  <SiteFooterSection
    variant="content"
    aria-label="Footer"
    home="/"
    home-aria-label="Azion home"
    :columns="columns"
    status-label="All systems operational"
    status-severity="success"
  />
</template>
