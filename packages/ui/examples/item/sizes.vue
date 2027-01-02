<script setup>
  import Button from '@aziontech/ui/button'
  import Item from '@aziontech/ui/item'
</script>

<template>
  <div class="flex w-full flex-col gap-(--spacing-md)">
    <Item
      variant="outline"
      size="medium"
    >
      <Item.Content>
        <Item.Title>storefront-prod</Item.Title>
        <Item.Description>Deployed from main</Item.Description>
      </Item.Content>
      <Item.Actions>
        <Button
          label="Open"
          variant="outline"
          size="small"
        />
      </Item.Actions>
    </Item>
    <Item
      variant="outline"
      size="small"
    >
      <Item.Content>
        <Item.Title>site-assets</Item.Title>
        <Item.Description>Deployed from main</Item.Description>
      </Item.Content>
      <Item.Actions>
        <Button
          label="Open"
          variant="outline"
          size="small"
        />
      </Item.Actions>
    </Item>
  </div>
</template>
