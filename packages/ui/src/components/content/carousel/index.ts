import Carousel from './carousel.vue'
import CarouselItem from './carousel-item/carousel-item.vue'
import CarouselNext from './carousel-next/carousel-next.vue'
import CarouselPrevious from './carousel-previous/carousel-previous.vue'

type CompoundCarousel = typeof Carousel & {
  Item: typeof CarouselItem
  Previous: typeof CarouselPrevious
  Next: typeof CarouselNext
}

const CarouselRoot = Object.assign(Carousel, {
  Item: CarouselItem,
  Previous: CarouselPrevious,
  Next: CarouselNext
}) as CompoundCarousel

export default CarouselRoot
export { CarouselItem, CarouselNext, CarouselPrevious }
export type { CarouselVariant } from './carousel.vue'
export type { CarouselProps } from './carousel.vue'
export type { CarouselItemSize } from './carousel-item/carousel-item.vue'
export type { CarouselItemProps } from './carousel-item/carousel-item.vue'
export type { CarouselNextProps } from './carousel-next/carousel-next.vue'
export type { CarouselPreviousProps } from './carousel-previous/carousel-previous.vue'
export { useCarouselContext } from './composables/use-carousel-context'
export type { CarouselContext, CarouselLayout } from './injection-key'
