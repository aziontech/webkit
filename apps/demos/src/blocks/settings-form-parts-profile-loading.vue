<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import Item from '@aziontech/ui/item'
  import SettingsRow from '@aziontech/ui/settings-row'
  import Skeleton from '@aziontech/ui/skeleton'

  import type { FormCopy } from './settings-form.form-copy'
  import { useFormCopy } from './settings-form.use-form-copy'

  export interface ProfileLoadingProps {
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<FormCopy>
  }

  const props = withDefaults(defineProps<ProfileLoadingProps>(), { labels: () => ({}) })

  const copy = useFormCopy(() => props.labels)

  const sections = [
    { headingWidth: '6rem', rowWidths: ['14rem', '10rem'] },
    { headingWidth: '8rem', rowWidths: ['12rem', '16rem', '11rem'] },
    { headingWidth: '7rem', rowWidths: ['15rem', '9rem', '13rem'] }
  ]
</script>

<template>
  <div
    class="flex min-w-0 flex-col gap-(--layout-section-gap)"
    role="status"
    aria-busy="true"
    :aria-label="copy.accountLoading"
    data-testid="profile-loading"
  >
    <div
      v-for="(section, index) in sections"
      :key="index"
      class="flex min-w-0 flex-col gap-(--spacing-md)"
      data-slot="profile-loading-section"
    >
      <Skeleton
        :width="section.headingWidth"
        height="1.25rem"
      />
      <Card :padded="false">
        <template #default>
          <Item.List>
            <SettingsRow
              v-for="(row, rowIndex) in section.rowWidths"
              :key="rowIndex"
              title=""
            >
              <template #title>
                <div class="flex flex-col gap-(--spacing-2xs)">
                  <Skeleton
                    width="7rem"
                    height="0.875rem"
                  />
                  <Skeleton
                    :width="row"
                    height="0.75rem"
                  />
                </div>
              </template>
              <Skeleton height="2.5rem" />
            </SettingsRow>
          </Item.List>
        </template>
      </Card>
    </div>
  </div>
</template>
