<script setup lang="ts">
  import { computed } from 'vue'

  import Card from '../../components/content/card/card.vue'
  import { useMockupFrames } from '../../components/content/console-mockup/composables/use-mockup-frames'
  import ConsoleMockupShellItem from '../../components/content/console-mockup/parts/console-mockup-shell-item.vue'
  import MockupFragment from '../../components/content/console-mockup/parts/mockup-fragment.vue'
  import Table from '../../components/data/table/index'
  import Checkbox from '../../components/input/checkbox/checkbox.vue'
  import SettingsGroup from '../../components/layout/settings-group/settings-group.vue'
  import { useTranslate } from '../../composables/use-translate'
  import { consoleMockup } from '../../locales/console-mockup/en'

  defineOptions({ name: 'TeamPermissionsFragment' })

  const { t } = useTranslate({ consoleMockup })

  interface Props {
    /** Whether this fragment is the one showing. */
    active?: boolean
    /** Whether the pointer is over the fragment's card; a teammate lets the team edit domains while it is, and takes it back after. */
    hovered?: boolean
  }

  const props = withDefaults(defineProps<Props>(), { active: true, hovered: false })

  interface Frame {
    cursor: { key: string; x?: number; y?: number }
    press: boolean
    domains: boolean
    forward: number
    back: number
  }

  const REST = { key: 'certificates.edit', x: 0.9, y: 1.4 }
  const DOMAINS = { key: 'domains.edit', x: 0.6, y: 0.6 }

  const FRAMES: Frame[] = [
    { cursor: REST, press: false, domains: false, forward: 0, back: 0 },
    { cursor: DOMAINS, press: false, domains: false, forward: 160, back: 420 },
    { cursor: DOMAINS, press: true, domains: false, forward: 520, back: 120 },
    { cursor: DOMAINS, press: false, domains: true, forward: 120, back: 160 }
  ]

  const { frame } = useMockupFrames(FRAMES, {
    active: () => props.active,
    hovered: () => props.hovered
  })

  const GROUPS = computed(() => {
    const domains = frame.value.domains
    return [
      {
        key: 'applications',
        label: t('consoleMockup.applications'),
        all: domains,
        resources: [
          { key: 'applications', label: t('consoleMockup.applications'), view: true, edit: true },
          { key: 'domains', label: t('consoleMockup.domains'), view: domains, edit: domains }
        ]
      },
      {
        key: 'security',
        label: t('consoleMockup.security'),
        all: false,
        resources: [
          { key: 'firewall', label: t('consoleMockup.firewall'), view: true, edit: false },
          { key: 'certificates', label: t('consoleMockup.certificates'), view: true, edit: false }
        ]
      }
    ]
  })
</script>

<template>
  <MockupFragment
    class="[--console-mockup-fade-start:88%]"
    :active="active"
    :width="480"
    :mobile-width="420"
    :cursor="frame.cursor"
    cursor-name="Alex"
    :pressed="frame.press"
  >
    <div class="py-(--spacing-xs)">
      <ConsoleMockupShellItem :order="0">
        <SettingsGroup :label="t('consoleMockup.permissions')">
          <Card>
            <Table
              bordered
              :aria-label="t('consoleMockup.permissions')"
            >
              <Table.Header>
                <Table.Row>
                  <Table.HeadCell principal>{{ t('consoleMockup.resource') }}</Table.HeadCell>
                  <Table.HeadCell align="center">{{
                    t('consoleMockup.viewPermission')
                  }}</Table.HeadCell>
                  <Table.HeadCell align="center">{{
                    t('consoleMockup.editPermission')
                  }}</Table.HeadCell>
                </Table.Row>
              </Table.Header>
              <Table.Body
                v-for="group in GROUPS"
                :key="group.key"
              >
                <Table.Row>
                  <Table.Cell principal>
                    <span class="flex items-center gap-(--spacing-xs)">
                      <Checkbox
                        :model-value="group.all"
                        :indeterminate="!group.all"
                        :aria-label="group.label"
                      />
                      <span class="text-label-md text-(--text-default)">{{ group.label }}</span>
                    </span>
                  </Table.Cell>
                  <Table.Cell align="center" />
                  <Table.Cell align="center" />
                </Table.Row>
                <Table.Row
                  v-for="resource in group.resources"
                  :key="resource.key"
                >
                  <Table.Cell principal>
                    <span class="ps-(--spacing-xl) text-body-sm text-(--text-default)">{{
                      resource.label
                    }}</span>
                  </Table.Cell>
                  <Table.Cell align="center">
                    <Checkbox
                      :model-value="resource.view"
                      :aria-label="t('consoleMockup.viewResource', { resource: resource.label })"
                    />
                  </Table.Cell>
                  <Table.Cell align="center">
                    <span
                      class="inline-flex"
                      :data-cursor="`${resource.key}.edit`"
                    >
                      <Checkbox
                        :model-value="resource.edit"
                        :aria-label="t('consoleMockup.editResource', { resource: resource.label })"
                      />
                    </span>
                  </Table.Cell>
                </Table.Row>
              </Table.Body>
            </Table>
          </Card>
        </SettingsGroup>
      </ConsoleMockupShellItem>
    </div>
  </MockupFragment>
</template>
