import Wizard from './wizard.vue'
import WizardStep from './wizard-step/wizard-step.vue'

type CompoundWizard = typeof Wizard & {
  Step: typeof WizardStep
}

const WizardRoot = Object.assign(Wizard, {
  Step: WizardStep
}) as CompoundWizard

export default WizardRoot
export { WizardStep }
export { useWizardContext } from './composables/use-wizard-context'
export type {
  WizardContext,
  WizardStepHandle,
  WizardStepMeta,
  WizardStepRecord
} from './injection-key'
export type { WizardProps } from './wizard.vue'
export type { WizardStepProps, WizardStepType } from './wizard-step/wizard-step.vue'
