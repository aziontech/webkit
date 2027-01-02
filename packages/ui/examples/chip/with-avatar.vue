<script setup>
  import janeDoeAvatar from '@aziontech/ui/assets/placeholder-avatar-1.jpg'
  import johnSmithAvatar from '@aziontech/ui/assets/placeholder-avatar-2.jpg'
  import Avatar from '@aziontech/ui/avatar'
  import Chip from '@aziontech/ui/chip'
  import { ref } from 'vue'

  const members = ref([
    { name: 'Jane Doe', initials: 'JD', src: janeDoeAvatar },
    { name: 'John Smith', initials: 'JS', src: johnSmithAvatar },
    { name: 'Priya Patel', initials: 'PP', src: '' }
  ])

  function remove(name) {
    members.value = members.value.filter((member) => member.name !== name)
  }
</script>

<template>
  <div class="flex flex-col gap-(--spacing-md)">
    <div class="flex flex-wrap items-center gap-(--spacing-xs)">
      <Chip
        v-for="member in members"
        :key="member.name"
        :label="member.name"
        variant="outline"
        size="medium"
        removable
        @remove="remove(member.name)"
      >
        <Avatar
          :src="member.src"
          :label="member.initials"
          variant="circle"
          size="small"
          aria-hidden="true"
        />
        <span class="truncate">{{ member.name }}</span>
      </Chip>
    </div>
    <div class="flex flex-wrap items-center gap-(--spacing-xs)">
      <Chip
        label="Jane Doe"
        variant="outline"
        size="small"
        removable
      >
        <Avatar
          :src="janeDoeAvatar"
          label="JD"
          variant="circle"
          size="small"
          aria-hidden="true"
        />
        <span class="truncate">Jane Doe</span>
      </Chip>
      <Chip
        label="John Smith"
        variant="outline"
        size="small"
      >
        <Avatar
          :src="johnSmithAvatar"
          label="JS"
          variant="circle"
          size="small"
          aria-hidden="true"
        />
        <span class="truncate">John Smith</span>
      </Chip>
    </div>
  </div>
</template>
