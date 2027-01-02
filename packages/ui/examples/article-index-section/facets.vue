<script setup>
  import ArticleIndexSection from '@aziontech/ui/article-index-section'
</script>

<template>
  <ArticleIndexSection
    filters="facets"
    anchor="resources"
    title="Explore all resources"
    row-label="Read article"
    more-label="Load more"
    aria-label="Resources"
    empty-title="No resources match these filters"
    empty-description="Try another content type or industry."
    empty-action-label="View all resources"
    :facets="[
      {
        id: 'contentType',
        label: 'Content type',
        allLabel: 'All content types',
        options: ['E-books', 'Blog', 'Comparisons']
      },
      {
        id: 'industry',
        label: 'Industry',
        allLabel: 'All industries',
        options: ['Financial', 'Retail', 'Technology']
      }
    ]"
    :items="[
      {
        id: 'security-applications-apis-ai-agents',
        href: 'https://www.azion.com/en/lp/security-applications-apis-ai-agents/',
        image: 'https://www.azion.com/assets/content/blog/uploads/Rich%20contentsdark.png',
        meta: 'E-books • OCT 15, 2026',
        title: 'Security for applications, APIs, and AI agents',
        description:
          'Learn how to bring security policies into deployment, automate protection, and monitor traffic.',
        facets: { contentType: ['E-books'], industry: ['Financial', 'Retail'] }
      },
      {
        id: 'azion-mcp-servers-generally-available',
        href: 'https://www.azion.com/en/blog/azion-mcp-servers-generally-available/',
        image: 'https://www.azion.com/assets/content/blog/uploads/mcp-ga/Azion-MCP.svg',
        meta: 'Blog • OCT 14, 2026',
        title: 'Azion MCP servers: Connect Your Coding Agent to Azion',
        description: 'Azion MCP servers connect coding agents to the Azion documentation and API.',
        facets: { contentType: ['Blog'], industry: ['Technology'] }
      },
      {
        id: 'cloudflare-to-azion-alternative-guide',
        href: 'https://www.azion.com/en/lp/cloudflare-to-azion-alternative-guide/',
        image: 'https://www.azion.com/assets/content/lp/uploads/og-image/og-img-cf-to-azion.png',
        meta: 'Comparisons • OCT 3, 2026',
        title: 'Cloudflare Alternative Comparison: Azion vs Cloudflare',
        description: 'Azion vs Cloudflare: the same platform on every plan.',
        facets: { contentType: ['Comparisons'], industry: ['Retail', 'Technology'] }
      }
    ]"
  />
</template>
