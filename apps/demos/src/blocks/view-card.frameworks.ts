/** How the card or row draws an application: its framework logo, or the application glyph. */
export interface ApplicationGlyph {
  /** The icon class. */
  icon: string
  /** The framework name, empty when the application has none. */
  label: string
}

const FRAMEWORKS: Record<string, ApplicationGlyph> = {
  angular: { icon: 'az-color az-angular', label: 'Angular' },
  astro: { icon: 'az-color az-astro', label: 'Astro' },
  docusaurus: { icon: 'az-color az-docusaurus', label: 'Docusaurus' },
  eleventy: { icon: 'az-color az-eleventy', label: 'Eleventy' },
  gatsby: { icon: 'az-color az-gatsby', label: 'Gatsby' },
  hexo: { icon: 'az-color az-hexo', label: 'Hexo' },
  html: { icon: 'az-color az-html', label: 'HTML' },
  hugo: { icon: 'az-color az-hugo', label: 'Hugo' },
  javascript: { icon: 'az-color az-javascript', label: 'JavaScript' },
  jekyll: { icon: 'az-color az-jekyll', label: 'Jekyll' },
  next: { icon: 'az-color az-nextjs', label: 'Next.js' },
  nuxt: { icon: 'az-color az-nuxt', label: 'Nuxt' },
  preact: { icon: 'az-color az-preact', label: 'Preact' },
  qwik: { icon: 'az-color az-qwik', label: 'Qwik' },
  react: { icon: 'az-color az-react', label: 'React' },
  remix: { icon: 'az-color az-remix', label: 'Remix' },
  stencil: { icon: 'az-color az-stencil', label: 'Stencil' },
  svelte: { icon: 'az-color az-svelte', label: 'Svelte' },
  typescript: { icon: 'az-color az-typescript', label: 'TypeScript' },
  vitepress: { icon: 'az-color az-vitepress', label: 'VitePress' },
  vue: { icon: 'az-color az-vue', label: 'Vue' },
  vuepress: { icon: 'az-color az-vuepress', label: 'VuePress' }
}

const APPLICATION: ApplicationGlyph = { icon: 'az az-applications', label: '' }

export const glyphOf = (framework: string | undefined): ApplicationGlyph =>
  (framework && FRAMEWORKS[framework]) || APPLICATION
