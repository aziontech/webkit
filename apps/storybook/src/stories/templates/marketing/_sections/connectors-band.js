import awsColor from '@aziontech/webkit/assets/aws-extended-color.svg'
import awsReversed from '@aziontech/webkit/assets/aws-extended-reversed.svg'
import azureColor from '@aziontech/webkit/assets/azure-symbol-color.svg'
import gcpColor from '@aziontech/webkit/assets/gcp-symbol-color.svg'
import magaluColor from '@aziontech/webkit/assets/magalu-extended-color.svg'

export const SITE_SECTION = {
  _id: 'connectors-band',
  props: {
    anchor: 'cloud-marketplaces',
    eyebrow: 'Azion on cloud marketplaces',
    title: 'Azion where your customers already buy cloud',
    description:
      'Your customers can buy the Azion Platform through Microsoft Marketplace with the Azure budget they already approved, and run it in front of applications hosted on any cloud to cut latency and block attacks.',
    primaryAction: { label: 'Become a partner', href: '#apply', trailing: true },
    marks: [
      { key: 'azure', alt: 'Microsoft Azure', src: azureColor, width: '46%' },
      { key: 'aws', alt: 'Amazon Web Services', src: awsColor, darkSrc: awsReversed, width: '58%' },
      { key: 'gcp', alt: 'Google Cloud', src: gcpColor, width: '52%' },
      { key: 'magalu', alt: 'Magalu Cloud', src: magaluColor, width: '70%' }
    ]
  }
}
