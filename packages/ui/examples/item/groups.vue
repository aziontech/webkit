<script setup>
  import janeDoeAvatar from '@aziontech/ui/assets/placeholder-avatar-1.jpg'
  import johnSmithAvatar from '@aziontech/ui/assets/placeholder-avatar-2.jpg'
  import priyaPatelAvatar from '@aziontech/ui/assets/placeholder-avatar-5.jpg'
  import Avatar from '@aziontech/ui/avatar'
  import Button from '@aziontech/ui/button'
  import Item from '@aziontech/ui/item'
</script>

<template>
  <Item.Group>
    <Item>
      <Item.Media>
        <Avatar
          :src="janeDoeAvatar"
          alt="Jane Doe"
          label="JD"
          size="medium"
        />
      </Item.Media>
      <Item.Content>
        <Item.Title>Jane Doe</Item.Title>
        <Item.Description>jane.doe@example.com</Item.Description>
      </Item.Content>
      <Item.Actions>
        <Button
          label="Add"
          variant="ghost"
          size="small"
          icon="az az-plus"
        />
      </Item.Actions>
    </Item>
    <Item>
      <Item.Media>
        <Avatar
          :src="johnSmithAvatar"
          alt="John Smith"
          label="JS"
          size="medium"
        />
      </Item.Media>
      <Item.Content>
        <Item.Title>John Smith</Item.Title>
        <Item.Description>john.smith@example.com</Item.Description>
      </Item.Content>
      <Item.Actions>
        <Button
          label="Add"
          variant="ghost"
          size="small"
          icon="az az-plus"
        />
      </Item.Actions>
    </Item>
    <Item>
      <Item.Media>
        <Avatar
          :src="priyaPatelAvatar"
          alt="Priya Patel"
          label="PP"
          size="medium"
        />
      </Item.Media>
      <Item.Content>
        <Item.Title>Priya Patel</Item.Title>
        <Item.Description>priya.patel@example.com</Item.Description>
      </Item.Content>
      <Item.Actions>
        <Button
          label="Add"
          variant="ghost"
          size="small"
          icon="az az-plus"
        />
      </Item.Actions>
    </Item>
  </Item.Group>
</template>
