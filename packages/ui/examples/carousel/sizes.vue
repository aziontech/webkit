<script setup>
  import Carousel from '@aziontech/ui/carousel'
  import FeatureItem from '@aziontech/ui/feature-item'
</script>

<template>
  <Carousel
    variant="cards"
    aria-label="Card sizes"
  >
    <Carousel.Item size="small">
      <FeatureItem
        title="Small"
        description="Short quotes and links, so the next card peeks into view."
        :heading-level="3"
      />
    </Carousel.Item>
    <Carousel.Item size="medium">
      <FeatureItem
        title="Medium"
        description="Use cases and feature cards with a title and a short paragraph."
        :heading-level="3"
      />
    </Carousel.Item>
    <Carousel.Item size="large">
      <FeatureItem
        title="Large"
        description="Customer quotes with a full sentence of praise and the name and role of the person."
        :heading-level="3"
      />
    </Carousel.Item>
  </Carousel>
</template>
