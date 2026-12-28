export const SITE_SECTION = {
  _id: 'step-grid',
  props: {
    anchor: 'how-to-publish',
    title: 'How to publish on Azion Marketplace',
    description:
      "Fill out one form and Azion's partner team guides you from the integration to your first customer.",
    primaryAction: { label: 'Become a partner', href: '#apply', trailing: true },
    items: [
      {
        title: 'Apply',
        description:
          'Fill out the partner form with your company and your software, and a partner specialist contacts you.'
      },
      {
        title: 'Integrate',
        description:
          "Build or adapt your template or function for the Azion Platform with help from Azion's technical team."
      },
      {
        title: 'Create your offer',
        description:
          'Choose how you charge, from free to consumption based, and set up private offers for the customers who need them.'
      },
      {
        title: 'Launch and sell',
        description:
          'Your listing goes live in Azion Console, and Azion works with you on joint marketing and co-selling.'
      }
    ]
  }
}
