<script setup lang="ts">
  import CopyButton from '../../components/action/copy-button/copy-button.vue'
  import ConsoleMockupShellItem from '../../components/content/console-mockup/parts/console-mockup-shell-item.vue'
  import MockupFragment from '../../components/content/console-mockup/parts/mockup-fragment.vue'
  import Item from '../../components/content/item/index'
  import FieldDescription from '../../components/input/field/field-description/field-description.vue'
  import Input from '../../components/input/input/input.vue'
  import InputGroupRoot from '../../components/input/input-group/input-group.vue'
  import { useTranslate } from '../../composables/use-translate'
  import { consoleMockup } from '../../locales/console-mockup/en'

  defineOptions({ name: 'EdgeDnsNameserverFragment' })

  const { t } = useTranslate({ consoleMockup })

  interface Props {
    /** Whether this fragment is the one showing. */
    active?: boolean
  }

  withDefaults(defineProps<Props>(), { active: true })

  const NAMESERVERS = ['ns1.aziondns.net', 'ns2.aziondns.com', 'ns3.aziondns.org']
</script>

<template>
  <MockupFragment
    class="[--console-mockup-fade-start:78%]"
    :active="active"
  >
    <div class="flex flex-col gap-(--spacing-lg) py-(--spacing-xs)">
      <ConsoleMockupShellItem :order="0">
        <Item
          variant="inline"
          size="small"
          class="flex-col items-stretch gap-(--spacing-sm)"
        >
          <Item.Content>
            <Item.Title>{{ t('consoleMockup.domainName') }}</Item.Title>
            <Item.Description>
              {{ t('consoleMockup.domainNameHint') }}
            </Item.Description>
          </Item.Content>
          <Item.Actions class="w-full justify-start">
            <Input
              model-value="example.com"
              size="medium"
              class="w-full"
              :aria-label="t('consoleMockup.domainName')"
            />
          </Item.Actions>
        </Item>
      </ConsoleMockupShellItem>

      <ConsoleMockupShellItem :order="1">
        <Item
          variant="inline"
          size="small"
          class="flex-col items-stretch gap-(--spacing-sm)"
        >
          <Item.Content>
            <Item.Title>{{ t('consoleMockup.nameservers') }}</Item.Title>
            <Item.Description>
              {{ t('consoleMockup.nameserversHint') }}
            </Item.Description>
          </Item.Content>
          <Item.Actions class="w-full justify-start">
            <div class="flex w-full min-w-0 flex-col gap-(--spacing-xs)">
              <InputGroupRoot
                v-for="(nameserver, index) in NAMESERVERS"
                :key="nameserver"
              >
                <Input
                  :model-value="nameserver"
                  size="medium"
                  monospace
                  class="flex-1"
                  :aria-label="t('consoleMockup.nameserverNumber', { count: index + 1 })"
                  readonly
                />
                <CopyButton
                  variant="ghost"
                  :value="nameserver"
                  :aria-label="t('consoleMockup.copyNameserver', { count: index + 1 })"
                  size="small"
                />
              </InputGroupRoot>
              <FieldDescription>{{ t('consoleMockup.addNameserversHint') }}</FieldDescription>
            </div>
          </Item.Actions>
        </Item>
      </ConsoleMockupShellItem>
    </div>
  </MockupFragment>
</template>
