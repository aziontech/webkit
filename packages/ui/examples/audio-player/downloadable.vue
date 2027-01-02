<script setup>
  import speech from '@aziontech/ui/assets/placeholder-audio.webm'
  import AudioPlayer from '@aziontech/ui/audio-player'
</script>

<template>
  <AudioPlayer
    :src="speech"
    title="Weekly traffic report"
    downloadable
    file-name="weekly-traffic-report.webm"
  />
</template>
