<script setup lang="ts">
  import { computed } from 'vue'

  import Card from '../../components/content/card/card.vue'
  import ConsoleMockupShellItem from '../../components/content/console-mockup/parts/console-mockup-shell-item.vue'
  import MockupFragment from '../../components/content/console-mockup/parts/mockup-fragment.vue'
  import Item from '../../components/content/item/index'
  import { useTranslate } from '../../composables/use-translate'
  import { consoleMockup } from '../../locales/console-mockup/en'

  defineOptions({ name: 'ApplicationsCreateMethodFragment' })

  const { t } = useTranslate({ consoleMockup })

  interface Props {
    /** Whether this fragment is the one showing. */
    active?: boolean
  }

  withDefaults(defineProps<Props>(), { active: true })

  const METHODS = computed(() => [
    {
      icon: 'az az-github',
      title: t('consoleMockup.importFromGit'),
      description: t('consoleMockup.importFromGitDescription')
    },
    {
      icon: 'az az-azion-cli',
      title: t('consoleMockup.syncWithAzionCli'),
      description: t('consoleMockup.syncWithAzionCliDescription')
    },
    {
      icon: 'az az-layout-grid',
      title: t('consoleMockup.startFromATemplate'),
      description: t('consoleMockup.startFromATemplateDescription')
    }
  ])
</script>

<template>
  <MockupFragment
    class="[--console-mockup-fade-start:80%]"
    :active="active"
  >
    <div class="py-(--spacing-xs)">
      <ConsoleMockupShellItem :order="0">
        <Card
          :padded="false"
          :title="t('consoleMockup.startMethod')"
        >
          <template #default>
            <Item.List>
              <Item
                v-for="method in METHODS"
                :key="method.title"
                size="small"
              >
                <Item.Media>
                  <span
                    class="flex size-8 shrink-0 items-center justify-center rounded-(--shape-control) border border-(--border-default) bg-(--bg-surface-raised)"
                  >
                    <i
                      :class="method.icon"
                      class="text-body-md leading-none text-(--text-default)"
                      aria-hidden="true"
                    />
                  </span>
                </Item.Media>
                <Item.Content>
                  <Item.Title>{{ method.title }}</Item.Title>
                  <Item.Description>{{ method.description }}</Item.Description>
                </Item.Content>
                <Item.Actions>
                  <i
                    class="az az-chevron-right text-(--text-muted) rtl:-scale-x-100"
                    aria-hidden="true"
                  />
                </Item.Actions>
              </Item>
            </Item.List>
          </template>
        </Card>
      </ConsoleMockupShellItem>
    </div>
  </MockupFragment>
</template>
