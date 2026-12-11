import { type ClientBrand, clientBrand } from '../../../../assets/logos/clients/brands'
import type { ThirdPartyLogoTreatment } from '../../../content/third-party-logo/third-party-logo.vue'
import { faceInk, hidesWhiteMark } from './face-ink'

interface FaceCell {
  name: string
  brand?: ClientBrand
  logoTreatment?: ThirdPartyLogoTreatment
}

const NO_BRAND: ClientBrand = {
  base: 'var(--bg-canvas)',
  glow: 'var(--bg-canvas)'
}

export const brandOf = (cell: FaceCell): ClientBrand =>
  cell.brand ?? clientBrand(cell.name) ?? NO_BRAND

export const faceTheme = (cell: FaceCell): 'light' | 'dark' =>
  faceInk(brandOf(cell)) === 'dark' ? 'light' : 'dark'

export const logoTreatmentOf = (cell: FaceCell): ThirdPartyLogoTreatment =>
  cell.logoTreatment ?? (hidesWhiteMark(brandOf(cell)) ? 'knockout' : 'color')

export const MARK_TREATMENT_CLASS =
  'data-[treatment=monochrome]:brightness-0 dark:data-[treatment=monochrome]:invert data-[treatment=knockout]:brightness-0'
