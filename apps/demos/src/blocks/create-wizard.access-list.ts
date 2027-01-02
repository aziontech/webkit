import type { CreateWizardListType } from './create-wizard.types'
import type { WizardCopy } from './create-wizard.wizard-copy'

export interface ListField {
  label: string
  placeholder: string
  helper: string
}

export const typeOptions = (copy: WizardCopy) => [
  { value: 'asn', label: copy.typeAsn, description: copy.typeAsnDescription },
  { value: 'ip_cidr', label: copy.typeIpCidr, description: copy.typeIpCidrDescription },
  { value: 'countries', label: copy.typeCountries, description: copy.typeCountriesDescription }
]

export const listFieldsFor = (copy: WizardCopy): Record<CreateWizardListType, ListField> => ({
  asn: { label: copy.listLabel, placeholder: copy.asnPlaceholder, helper: copy.asnHelper },
  ip_cidr: {
    label: copy.listLabel,
    placeholder: copy.ipCidrPlaceholder,
    helper: copy.ipCidrHelper
  },
  countries: {
    label: copy.countriesLabel,
    placeholder: copy.countriesPlaceholder,
    helper: copy.countriesHelper
  }
})

export const PREVIEW = 5

export const consumersFor = (copy: WizardCopy) => [
  {
    by: copy.consumerPolicyRules,
    path: 'rules[].criteria[].argument',
    as: copy.consumerNetworkList
  },
  {
    by: copy.consumerRuleSets,
    path: 'rule_sets[].match.network_list',
    as: copy.consumerNetworkList
  }
]
