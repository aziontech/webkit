<script setup>
  import SiteFooterSection from '@aziontech/ui/site-footer-section'

  const columns = [
    {
      title: 'Products',
      links: [
        {
          label: 'Functions',
          href: '/products/functions'
        },
        {
          label: 'Cache',
          href: '/products/cache'
        },
        {
          label: 'Object Storage',
          href: '/products/object-storage'
        },
        {
          label: 'SQL Database',
          href: '/products/sql-database'
        },
        {
          label: 'WAF',
          href: '/products/waf'
        },
        {
          label: 'Edge DNS',
          href: '/products/dns'
        },
        {
          label: 'Data Stream',
          href: '/products/data-stream'
        }
      ]
    },
    {
      title: 'Solutions',
      links: [
        {
          label: 'Web Apps',
          href: '/solutions/web-apps'
        },
        {
          label: 'AI',
          href: '/solutions/ai'
        },
        {
          label: 'Application Security',
          href: '/solutions/application-security'
        },
        {
          label: 'Financial Services',
          href: '/solutions/financial-services'
        },
        {
          label: 'Retail',
          href: '/solutions/retail'
        },
        {
          label: 'Technology',
          href: '/solutions/technology'
        }
      ]
    },
    {
      title: 'Developers',
      links: [
        {
          label: 'Docs',
          href: '/docs'
        },
        {
          label: 'API Reference',
          href: '/docs/api'
        },
        {
          label: 'Dev Tools',
          href: '/dev-tools'
        },
        {
          label: 'Release Notes',
          href: '/release-notes'
        },
        {
          label: 'Marketplace',
          href: '/marketplace'
        },
        {
          label: 'Status',
          href: 'https://status.azion.com',
          target: '_blank'
        }
      ]
    },
    {
      title: 'Company',
      links: [
        {
          label: 'About',
          href: '/about'
        },
        {
          label: 'Customers',
          href: '/customers'
        },
        {
          label: 'Partners',
          href: '/partners'
        },
        {
          label: 'Careers',
          href: '/careers'
        },
        {
          label: 'Blog',
          href: '/blog'
        },
        {
          label: 'Contact',
          href: '/contact'
        }
      ]
    }
  ]

  const socials = [
    {
      icon: 'az az-github',
      label: 'Azion on GitHub',
      href: 'https://github.com/aziontech'
    },
    {
      icon: 'az az-linkedin',
      label: 'Azion on LinkedIn',
      href: 'https://www.linkedin.com/company/aziontech'
    },
    {
      icon: 'az az-youtube',
      label: 'Azion on YouTube',
      href: 'https://www.youtube.com/aziontech'
    },
    {
      icon: 'az az-x-brand',
      label: 'Azion on X',
      href: 'https://x.com/aziontech'
    },
    {
      icon: 'az az-instagram',
      label: 'Azion on Instagram',
      href: 'https://www.instagram.com/aziontech'
    },
    {
      icon: 'az az-discord',
      label: 'Azion on Discord',
      href: 'https://discord.gg/azion'
    },
    {
      icon: 'az az-reddit',
      label: 'Azion on Reddit',
      href: 'https://www.reddit.com/r/aziontech'
    }
  ]

  const languages = ['EN', 'PT-BR', 'ES']
</script>

<template>
  <SiteFooterSection
    variant="site"
    aria-label="Footer"
    home="/"
    home-aria-label="Azion home"
    :columns="columns"
    :socials="socials"
    status-label="All systems operational"
    status-severity="success"
    :languages="languages"
    language-aria-label="Language"
  />
</template>
