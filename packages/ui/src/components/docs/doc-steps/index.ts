import DocStepsRoot from './doc-steps.vue'
import DocStepsStep from './doc-steps-step.vue'

type CompoundDocSteps = typeof DocStepsRoot & {
  Step: typeof DocStepsStep
}

const DocSteps = Object.assign(DocStepsRoot, {
  Step: DocStepsStep
}) as CompoundDocSteps

export default DocSteps
export { useDocStepsContext } from './composables/use-doc-steps-context'
export type { DocStepsHeadingLevel, DocStepsProps } from './doc-steps.vue'
export type { DocStepsStepProps } from './doc-steps-step.vue'
export type { DocStepsContext } from './injection-key'
