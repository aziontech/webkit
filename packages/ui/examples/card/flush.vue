<script setup>
  import Card from '@aziontech/ui/card'
  import Item from '@aziontech/ui/item'
</script>

<template>
  <Card
    title="Domains"
    :padded="false"
    class="w-full max-w-[512px]"
  >
    <template #default>
      <Item.List>
        <Item>
          <Item.Media type="icon">
            <i
              class="az az-globe text-[length:inherit] leading-none"
              aria-hidden="true"
            />
          </Item.Media>
          <Item.Content>
            <Item.Title>acme-store.example.com</Item.Title>
            <Item.Description>Points to this workload</Item.Description>
          </Item.Content>
        </Item>
        <Item>
          <Item.Media type="icon">
            <i
              class="az az-globe text-[length:inherit] leading-none"
              aria-hidden="true"
            />
          </Item.Media>
          <Item.Content>
            <Item.Title>www.acme-store.example.com</Item.Title>
            <Item.Description>Redirects to acme-store.example.com</Item.Description>
          </Item.Content>
        </Item>
      </Item.List>
    </template>
  </Card>
</template>
