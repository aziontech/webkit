<script setup>
  import arezzoLogo from '@aziontech/ui/assets/arezzo-extended-color.svg'
  import arezzoLogoDark from '@aziontech/ui/assets/arezzo-extended-reversed.svg'
  import b2wLogo from '@aziontech/ui/assets/b2w-extended-color.svg'
  import b2wLogoDark from '@aziontech/ui/assets/b2w-extended-reversed.svg'
  import caixaLogo from '@aziontech/ui/assets/caixa-extended-color.svg'
  import caixaLogoDark from '@aziontech/ui/assets/caixa-extended-reversed.svg'
  import exameLogo from '@aziontech/ui/assets/exame-extended-color.svg'
  import exameLogoDark from '@aziontech/ui/assets/exame-extended-reversed.svg'
  import ifoodLogo from '@aziontech/ui/assets/ifood-extended-color.svg'
  import ifoodLogoDark from '@aziontech/ui/assets/ifood-extended-reversed.svg'
  import itauLogo from '@aziontech/ui/assets/itau-extended-color.svg'
  import itauLogoDark from '@aziontech/ui/assets/itau-extended-reversed.webp'
  import magaluLogo from '@aziontech/ui/assets/magalu-extended-color.svg'
  import magaluLogoDark from '@aziontech/ui/assets/magalu-extended-reversed.svg'
  import marisaLogo from '@aziontech/ui/assets/marisa-extended-color.svg'
  import marisaLogoDark from '@aziontech/ui/assets/marisa-extended-reversed.svg'
  import netshoesLogo from '@aziontech/ui/assets/netshoes-extended-color.svg'
  import netshoesLogoDark from '@aziontech/ui/assets/netshoes-extended-reversed.svg'
  import rennerLogo from '@aziontech/ui/assets/renner-extended-color.svg'
  import rennerLogoDark from '@aziontech/ui/assets/renner-extended-reversed.svg'
  import stoneLogo from '@aziontech/ui/assets/stone-extended-color.svg'
  import zoopLogo from '@aziontech/ui/assets/zoop-extended-color.svg'
  import LogoWall from '@aziontech/ui/logo-wall'
  import RegistrationFrame from '@aziontech/ui/registration-frame'
</script>

<template>
  <RegistrationFrame>
    <LogoWall
      aria-label="Clients running on Azion"
      :items="[
        {
          src: magaluLogo,
          srcDark: magaluLogoDark,
          alt: 'Magalu',
          href: 'https://www.azion.com/en/success-case/magalu/'
        },
        {
          src: ifoodLogo,
          srcDark: ifoodLogoDark,
          alt: 'iFood',
          shape: 'compact'
        },
        { src: stoneLogo, alt: 'Stone' },
        {
          src: netshoesLogo,
          srcDark: netshoesLogoDark,
          alt: 'Netshoes',
          href: 'https://www.azion.com/en/success-case/netshoes/'
        },
        {
          src: zoopLogo,
          alt: 'Zoop',
          href: 'https://www.azion.com/en/success-case/zoop-case-performance-at-scale/'
        },
        {
          src: itauLogo,
          srcDark: itauLogoDark,
          alt: 'Itaú',
          shape: 'compact'
        },
        {
          src: exameLogo,
          srcDark: exameLogoDark,
          alt: 'Exame',
          href: 'https://www.azion.com/en/success-case/exame/'
        },
        {
          src: rennerLogo,
          srcDark: rennerLogoDark,
          alt: 'Renner',
          href: 'https://www.azion.com/en/success-case/renner/'
        },
        {
          src: marisaLogo,
          srcDark: marisaLogoDark,
          alt: 'Marisa',
          href: 'https://www.azion.com/en/success-case/marisa/'
        },
        {
          src: b2wLogo,
          srcDark: b2wLogoDark,
          alt: 'B2W',
          href: 'https://www.azion.com/en/success-case/b2w/'
        },
        { src: arezzoLogo, srcDark: arezzoLogoDark, alt: 'Arezzo' },
        { src: caixaLogo, srcDark: caixaLogoDark, alt: 'Caixa' }
      ]"
    />
  </RegistrationFrame>
</template>
