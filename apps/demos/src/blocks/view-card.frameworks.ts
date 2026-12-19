const FRAMEWORK_ICONS: Record<string, string> = {
  angular: 'az-color az-angular',
  astro: 'az-color az-astro',
  docusaurus: 'az-color az-docusaurus',
  eleventy: 'az-color az-eleventy',
  gatsby: 'az-color az-gatsby',
  hexo: 'az-color az-hexo',
  html: 'az-color az-html',
  hugo: 'az-color az-hugo',
  javascript: 'az-color az-javascript',
  jekyll: 'az-color az-jekyll',
  next: 'az-color az-nextjs',
  nuxt: 'az-color az-nuxt',
  preact: 'az-color az-preact',
  qwik: 'az-color az-qwik',
  react: 'az-color az-react',
  remix: 'az-color az-remix',
  stencil: 'az-color az-stencil',
  svelte: 'az-color az-svelte',
  typescript: 'az-color az-typescript',
  vitepress: 'az-color az-vitepress',
  vue: 'az-color az-vue',
  vuepress: 'az-color az-vuepress'
}

export const frameworkIcon = (framework: string | undefined): string =>
  (framework && FRAMEWORK_ICONS[framework]) || 'az az-applications'
