export const DOCS_COPY = {
  githubLink: 'Azion on GitHub (opens in a new tab)',
  console: 'Console',
  theme: 'Theme',

  ctaTitle: 'Ready to build?',
  ctaBody: 'Deploy your first application in minutes.',
  startForFree: 'Start for free',
  seePlans: 'See our plans',

  footer: 'Footer',
  homeLink: 'Azion home',
  socialLink: (platform: string) => `${platform} (opens in a new tab)`,
  systemsOperational: 'All systems operational',
  languageEnglish: 'English',
  languagePortuguese: 'Português (Brasil)',

  articleSection: 'Functions',
  articleTitle: 'Getting started',
  articleDescription:
    'Create a function, instantiate it in an application, and verify the response from the edge.',
  prerequisitesHeading: 'Prerequisites',
  prerequisitesText:
    'An Azion account and an application that already answers on its Azion domain.',
  createHeading: 'Create the function',
  createText:
    'Open Functions in the console, select Create function, paste your handler and save it.',
  instantiateHeading: 'Instantiate it in your application',
  instantiateText:
    "On the application's Functions tab, add an instance pointing at the function you just created.",
  verifyHeading: 'Verify the response',
  verifyText: 'Request the domain and read the header the function sets.',
  nextStepsHeading: 'Next steps',
  nextStepsText: 'Read the limits before you move a production route onto the function.',

  docsHome: 'Docs',
  topicChildrenHeading: 'In this section',
  topicRelatedHeading: 'Related pages'
}

export type DocsCopy = typeof DOCS_COPY
