<script setup lang="ts">
  import { toast } from '@aziontech/ui/toast'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { ref } from 'vue'

  import CertificateDrawer from '../parts/certificate-drawer.vue'
  import { sampleCertificateValues, sampleNow } from '../sample'

  const open = ref(false)
  const loading = ref(false)
  const { formatDate } = useLocale()

  const onSubmit = (_event: Event, values: { name: string; notAfter: Date }) => {
    loading.value = true
    setTimeout(() => {
      loading.value = false
      open.value = false
      const until = formatDate(values.notAfter, { dateStyle: 'medium', timeZone: 'UTC' })
      toast.success(`${values.name} created.`, {
        description: `Valid until ${until}. Bind it to a workload to serve it.`
      })
    }, 900)
  }
</script>

<template>
  <CertificateDrawer
    v-model:open="open"
    :loading="loading"
    :default-values="sampleCertificateValues"
    :now="sampleNow"
    @submit="onSubmit"
  />
</template>
