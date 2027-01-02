<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import CopyButton from '@aziontech/ui/copy-button'
  import FieldDescription from '@aziontech/ui/field-description'
  import FieldError from '@aziontech/ui/field-error'
  import Input from '@aziontech/ui/input'
  import InputGroupRoot from '@aziontech/ui/input-group-root'
  import ItemList from '@aziontech/ui/item-list'
  import Kbd from '@aziontech/ui/kbd'
  import SaveBar from '@aziontech/ui/save-bar'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Switch from '@aziontech/ui/switch'
  import { useShortcutsEnabled } from '@aziontech/ui/use-shortcuts'
  import { focusFirstInvalid } from '@aziontech/ui/utils/focus-invalid'
  import { computed, ref } from 'vue'

  import { DNS_ZONE_COPY, type DnsZoneCopy } from './detail-dns-zone.dns-zone-copy'
  import type { DnsZoneDetailSettings, DnsZoneDetailZone } from './detail-dns-zone.vue'

  export interface DnsZoneSettingsTabProps {
    /** The zone whose nameservers and DNSSEC key the form shows. */
    zone: DnsZoneDetailZone
    /** The save is in flight: the form locks and Save spins. */
    saving: boolean
    /** The form differs from the zone, so the save bar shows. */
    dirty: boolean
    /** Id of the Name error message. */
    nameMessageId: string
    /** Id of the Domain name error message. */
    domainMessageId: string
    /** Id of the nameserver description. */
    nameserverMessageId: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<DnsZoneCopy>
  }

  const props = withDefaults(defineProps<DnsZoneSettingsTabProps>(), { labels: () => ({}) })

  const emit = defineEmits<{
    save: [event: Event]
    shortcut: [event: KeyboardEvent]
    discard: [event: MouseEvent]
  }>()

  const settings = defineModel<DnsZoneDetailSettings>('settings', { required: true })
  const errors = defineModel<{ name: string; domain: string }>('errors', { required: true })

  const copy = computed<DnsZoneCopy>(() => ({ ...DNS_ZONE_COPY, ...props.labels }))

  const formEl = ref<HTMLFormElement | null>(null)
  const onSubmit = (event: Event) => {
    emit('save', event)
    void focusFirstInvalid(formEl.value)
  }
  const onShortcut = (event: KeyboardEvent) => {
    emit('shortcut', event)
    void focusFirstInvalid(formEl.value)
  }

  const { enabled: shortcutsEnabled } = useShortcutsEnabled()
  const dnssecKeys = computed(() => {
    const c = copy.value
    const key = props.zone.dnssecKey
    return [
      { label: c.keyTag, value: key.keyTag, description: c.keyTagDescription },
      { label: c.algorithm, value: key.algorithm, description: c.algorithmDescription },
      { label: c.digestType, value: key.digestType, description: c.digestTypeDescription },
      { label: c.digest, value: key.digest, description: c.digestDescription }
    ]
  })
</script>

<template>
  <section class="flex min-h-0 flex-1 flex-col">
    <form
      ref="formEl"
      class="flex min-h-full min-w-0 flex-col"
      :aria-label="copy.formLabel"
      novalidate
      @submit.prevent="onSubmit"
    >
      <div class="layout-column-form layout-boundary flex min-w-0 flex-1 flex-col">
        <section class="layout-section-start flex min-w-0 flex-col gap-(--layout-section-gap)">
          <fieldset
            class="m-0 flex min-w-0 flex-col border-0 p-0"
            :disabled="saving"
          >
            <legend class="sr-only">{{ copy.formLabel }}</legend>
            <SettingsGroup
              :label="copy.generalLabel"
              :hint="copy.generalHint"
              anchor="general"
            >
              <Card :padded="false">
                <template #default>
                  <ItemList>
                    <SettingsRow
                      :title="copy.nameTitle"
                      required
                      :description="copy.nameDescription"
                    >
                      <Input
                        v-model="settings.name"
                        size="large"
                        class="w-full"
                        :aria-label="copy.nameTitle"
                        autocomplete="off"
                        required
                        :invalid="!!errors.name"
                        :aria-describedby="errors.name ? nameMessageId : undefined"
                        :disabled="saving"
                        @update:model-value="errors.name = ''"
                      />
                      <FieldError
                        v-if="errors.name"
                        :id="nameMessageId"
                        >{{ errors.name }}</FieldError
                      >
                    </SettingsRow>

                    <SettingsRow
                      :title="copy.domainTitle"
                      required
                      :description="copy.domainDescription"
                    >
                      <Input
                        v-model="settings.domain"
                        size="large"
                        class="w-full"
                        :aria-label="copy.domainTitle"
                        autocomplete="off"
                        required
                        :invalid="!!errors.domain"
                        :aria-describedby="errors.domain ? domainMessageId : undefined"
                        :disabled="saving"
                        @update:model-value="errors.domain = ''"
                      />
                      <FieldError
                        v-if="errors.domain"
                        :id="domainMessageId"
                        >{{ errors.domain }}</FieldError
                      >
                    </SettingsRow>
                  </ItemList>
                </template>
              </Card>
            </SettingsGroup>

            <SettingsGroup
              :label="copy.nameserverLabel"
              :hint="copy.nameserverHint"
              anchor="configure-your-nameserver"
            >
              <Card :padded="false">
                <template #default>
                  <ItemList>
                    <SettingsRow
                      :title="copy.nameserversTitle"
                      :description="copy.nameserversDescription"
                      stackable
                    >
                      <div class="flex w-full flex-col gap-(--spacing-xs)">
                        <InputGroupRoot
                          v-for="(ns, index) in zone.nameservers"
                          :key="ns"
                          size="large"
                        >
                          <Input
                            :model-value="ns"
                            size="large"
                            class="min-w-0 flex-1"
                            :aria-label="copy.nameserverAt(index + 1)"
                            monospace
                            readonly
                          />
                          <CopyButton
                            variant="ghost"
                            :value="ns"
                            :aria-label="copy.copyNameserver(index + 1)"
                            size="large"
                          />
                        </InputGroupRoot>
                      </div>
                      <FieldDescription :id="nameserverMessageId">{{
                        copy.nameserversHint
                      }}</FieldDescription>
                    </SettingsRow>
                  </ItemList>
                </template>
              </Card>
            </SettingsGroup>

            <SettingsGroup
              :label="copy.dnssecLabel"
              :hint="copy.dnssecHint"
              anchor="dnssec"
            >
              <Card :padded="false">
                <template #default>
                  <ItemList>
                    <SettingsRow
                      :title="copy.dnssecTitle"
                      :description="copy.dnssecDescription"
                      variant="compact"
                    >
                      <Switch
                        v-model="settings.dnssec"
                        :aria-label="copy.dnssecTitle"
                        :disabled="saving"
                      />
                    </SettingsRow>

                    <template v-if="settings.dnssec">
                      <SettingsRow
                        v-for="key in dnssecKeys"
                        :key="key.label"
                        :title="key.label"
                        :description="key.description"
                        stackable
                      >
                        <InputGroupRoot
                          size="large"
                          class="w-full"
                        >
                          <Input
                            :model-value="key.value"
                            size="large"
                            class="min-w-0 flex-1"
                            :aria-label="key.label"
                            monospace
                            readonly
                          />
                          <CopyButton
                            variant="ghost"
                            :value="key.value"
                            :aria-label="copy.copyKey(key.label)"
                            size="large"
                          />
                        </InputGroupRoot>
                      </SettingsRow>
                    </template>
                  </ItemList>
                </template>
              </Card>
            </SettingsGroup>

            <SettingsGroup
              :label="copy.statusLabel"
              :hint="copy.statusHint"
              anchor="status"
            >
              <Card :padded="false">
                <template #default>
                  <ItemList>
                    <SettingsRow
                      :title="copy.activeTitle"
                      :description="copy.activeDescription"
                      variant="compact"
                    >
                      <Switch
                        v-model="settings.active"
                        :aria-label="copy.activeTitle"
                        :disabled="saving"
                      />
                    </SettingsRow>
                  </ItemList>
                </template>
              </Card>
            </SettingsGroup>
          </fieldset>
        </section>
      </div>
      <Transition
        enter-active-class="transition duration-moderate-02 ease-productive-entrance motion-reduce:transition-none"
        enter-from-class="translate-y-2 opacity-0"
        leave-active-class="transition duration-fast-02 ease-productive-exit motion-reduce:transition-none"
        leave-to-class="translate-y-2 opacity-0"
      >
        <SaveBar
          v-if="dirty || saving"
          shortcut="meta+s"
          @save="onShortcut"
        >
          {{ copy.unsavedChanges }}

          <template #actions>
            <Button
              type="button"
              :label="copy.discard"
              variant="outline"
              size="medium"
              :disabled="saving"
              @click="(event: MouseEvent) => emit('discard', event)"
            />
            <Button
              type="submit"
              variant="primary"
              size="medium"
              :loading="saving"
              :aria-keyshortcuts="shortcutsEnabled ? 'Meta+S Control+S' : undefined"
            >
              {{ copy.save }}
              <Kbd
                meta
                size="small"
                aria-hidden="true"
                >S</Kbd
              >
            </Button>
          </template>
        </SaveBar>
      </Transition>
    </form>
  </section>
</template>
