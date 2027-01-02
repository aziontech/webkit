<script setup lang="ts">
  import Button from '../../components/action/button/button.vue'
  import Card from '../../components/content/card/card.vue'
  import { useMockupFrames } from '../../components/content/console-mockup/composables/use-mockup-frames'
  import { formatSampleAgo } from '../../components/content/console-mockup/lib/sample-time'
  import { SAMPLE_SSO_PROVIDER } from '../../components/content/console-mockup/lib/sample-values'
  import ConsoleMockupShellItem from '../../components/content/console-mockup/parts/console-mockup-shell-item.vue'
  import MockupFragment from '../../components/content/console-mockup/parts/mockup-fragment.vue'
  import ItemList from '../../components/content/item/item-list.vue'
  import Tag from '../../components/content/tag/tag.vue'
  import Alert from '../../components/feedback/alert/alert.vue'
  import Switch from '../../components/input/switch/switch.vue'
  import SettingsGroup from '../../components/layout/settings-group/settings-group.vue'
  import SettingsRow from '../../components/layout/settings-row/settings-row.vue'
  import { useTranslate } from '../../composables/use-translate'
  import { consoleMockup } from '../../locales/console-mockup/en'

  defineOptions({ name: 'SsoSignInFragment' })

  const { t, locale } = useTranslate({ consoleMockup })

  interface Props {
    /** Whether this fragment is the one showing. */
    active?: boolean
    /** Whether the pointer is over the fragment's card; the organization's sign-in policy turns multi-factor authentication on while it is, and lifts after. */
    hovered?: boolean
  }

  const props = withDefaults(defineProps<Props>(), { active: true, hovered: false })

  interface Frame {
    enabled: boolean
    enforced: boolean
    forward: number
    back: number
  }

  const FRAMES: Frame[] = [
    { enabled: false, enforced: false, forward: 0, back: 0 },
    { enabled: true, enforced: false, forward: 420, back: 260 },
    { enabled: true, enforced: true, forward: 320, back: 160 }
  ]

  const { frame } = useMockupFrames(FRAMES, {
    active: () => props.active,
    hovered: () => props.hovered
  })
</script>

<template>
  <MockupFragment
    class="[--console-mockup-fade-start:88%]"
    :active="active"
    :width="560"
    :mobile-width="500"
  >
    <div class="flex flex-col gap-(--spacing-lg) py-(--spacing-xs)">
      <ConsoleMockupShellItem :order="0">
        <SettingsGroup :label="t('consoleMockup.password')">
          <Alert
            severity="info"
            :title="t('consoleMockup.managedBy', { provider: SAMPLE_SSO_PROVIDER })"
            :label="t('consoleMockup.managedByDescription')"
          />
        </SettingsGroup>
      </ConsoleMockupShellItem>

      <ConsoleMockupShellItem :order="1">
        <SettingsGroup :label="t('consoleMockup.signInAndAccess')">
          <Card :padded="false">
            <ItemList>
              <SettingsRow
                :title="t('consoleMockup.multiFactorAuthentication')"
                :description="
                  frame.enforced
                    ? t('consoleMockup.mfaEnforcedDescription')
                    : t('consoleMockup.mfaDescription')
                "
                variant="compact"
              >
                <template #title>
                  <span class="flex min-h-(--size-6) flex-wrap items-center gap-(--spacing-xs)">
                    <span>{{ t('consoleMockup.multiFactorAuthentication') }}</span>
                    <Tag
                      v-if="frame.enforced"
                      :label="t('consoleMockup.requiredByOrganization')"
                      severity="warning"
                    />
                  </span>
                </template>
                <Switch
                  :model-value="frame.enabled"
                  :disabled="frame.enforced"
                  :aria-label="t('consoleMockup.multiFactorAuthentication')"
                />
              </SettingsRow>
              <SettingsRow
                :title="t('consoleMockup.personalTokens')"
                variant="compact"
                stackable
              >
                <template #description>
                  <bdi>{{
                    t('consoleMockup.tokensSummary', {
                      count: 3,
                      time: formatSampleAgo(locale, 2, 'hour')
                    })
                  }}</bdi>
                </template>
                <Button
                  :label="t('consoleMockup.manageTokens')"
                  variant="outline"
                  size="small"
                />
              </SettingsRow>
            </ItemList>
          </Card>
        </SettingsGroup>
      </ConsoleMockupShellItem>
    </div>
  </MockupFragment>
</template>
