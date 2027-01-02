<script setup>
  import Carousel from '@aziontech/ui/carousel'
  import Quote from '@aziontech/ui/quote'
</script>

<template>
  <Carousel
    variant="cards"
    aria-label="Customer testimonials"
  >
    <template #controls>
      <Carousel.Previous />
      <Carousel.Next />
    </template>
    <Carousel.Item>
      <Quote
        text="We moved checkout to the edge in a single sprint. Pages now answer in under 50 ms in every region."
        name="Jane Doe"
        job-title="VP of Engineering, Acme Inc."
      />
    </Carousel.Item>
    <Carousel.Item>
      <Quote
        text="Launch week triples our traffic. The platform absorbs it without a capacity conversation."
        name="John Smith"
        job-title="Head of Platform, Acme Inc."
      />
    </Carousel.Item>
    <Carousel.Item>
      <Quote
        text="Easy to set up and easy to integrate, with the speed and low latency that make a real difference."
        name="Sam Lee"
        job-title="Site Reliability Lead, Acme Inc."
      />
    </Carousel.Item>
    <Carousel.Item>
      <Quote
        text="The security team reads one dashboard instead of five, and no rule runs on our own servers."
        name="Alex Morgan"
        job-title="Head of Information Security, Acme Inc."
      />
    </Carousel.Item>
  </Carousel>
</template>
