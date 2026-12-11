<script setup>
  import DocProse from '@aziontech/ui/doc-prose'
</script>

<template>
  <div class="flex flex-col gap-(--spacing-xl)">
    <DocProse variant="page">
      <h4>Purge one URL</h4>
      <p>Use Real-Time Purge when one object changed at the origin.</p>
      <ul>
        <li>A purge reaches every data center in a few seconds.</li>
      </ul>
    </DocProse>
    <DocProse variant="answer">
      <h4>Purge one URL</h4>
      <p>Use Real-Time Purge when one object changed at the origin.</p>
      <ul>
        <li>A purge reaches every data center in a few seconds.</li>
      </ul>
      <blockquote>
        <p>A purge does not change the origin.</p>
      </blockquote>
    </DocProse>
  </div>
</template>
