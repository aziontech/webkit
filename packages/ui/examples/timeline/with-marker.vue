<script setup>
  import janeDoeAvatar from '@aziontech/ui/assets/placeholder-avatar-1.jpg'
  import priyaPatelAvatar from '@aziontech/ui/assets/placeholder-avatar-5.jpg'
  import samLeeAvatar from '@aziontech/ui/assets/placeholder-avatar-6.jpg'
  import Avatar from '@aziontech/ui/avatar'
  import Timeline from '@aziontech/ui/timeline'
</script>

<template>
  <Timeline aria-label="Audit trail of the production firewall">
    <Timeline.Item
      title="Rule “Block bad bots” enabled"
      actor="Jane Doe"
      time="2026-11-21T10:15:00Z"
    >
      <template #marker>
        <Avatar
          :src="janeDoeAvatar"
          label="Jane Doe"
          alt="Jane Doe"
          size="small"
        />
      </template>
    </Timeline.Item>
    <Timeline.Item
      title="API key rotated"
      actor="Sam Lee"
      time="2026-11-20T09:30:00Z"
    >
      <template #marker>
        <Avatar
          :src="samLeeAvatar"
          label="Sam Lee"
          alt="Sam Lee"
          size="small"
        />
      </template>
    </Timeline.Item>
    <Timeline.Item
      title="Firewall created"
      actor="Priya Patel"
      time="2026-11-18T08:00:00Z"
    >
      <template #marker>
        <Avatar
          :src="priyaPatelAvatar"
          label="Priya Patel"
          alt="Priya Patel"
          size="small"
        />
      </template>
    </Timeline.Item>
  </Timeline>
</template>
