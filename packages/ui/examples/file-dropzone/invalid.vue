<script setup>
  import Button from '@aziontech/ui/button'
  import Field from '@aziontech/ui/field'
  import FileDropzone from '@aziontech/ui/file-dropzone'
  import { useFilePicker } from '@aziontech/ui/use-file-picker'
  import { computed, ref } from 'vue'

  const picker = useFilePicker({ accept: '.pem' })
  const certificate = ref('')
  const invalid = computed(() => !certificate.value)

  const add = (files) => {
    if (files[0]) certificate.value = files[0].name
  }
  const browse = async () => add(await picker.open())
</script>

<template>
  <Field
    :invalid="invalid"
    class="w-full max-w-(--container-md)"
  >
    <Field.Title>Certificate</Field.Title>
    <FileDropzone
      accept=".pem"
      :multiple="false"
      description="One PEM file."
      @drop="(event, files) => add(files)"
    >
      <Button
        label="Browse files"
        variant="secondary"
        size="medium"
        @click="browse"
      />
    </FileDropzone>
    <Field.Error v-if="invalid">Add the certificate file to continue.</Field.Error>
    <p
      v-else
      class="text-body-sm text-(--text-default)"
    >
      File: {{ certificate }}
    </p>
  </Field>
</template>
