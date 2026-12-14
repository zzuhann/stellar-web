'use client';

import { useRef } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import type { Swiper as SwiperType } from 'swiper';
import { Pagination } from 'swiper/modules';
import { css } from '@/styled-system/css';
import { CoffeeEvent } from '@/types';
import VerticalEventCard, {
  VerticalEventCardSkeleton,
} from '@/components/EventCardCarousel/VerticalEventCard';

import 'swiper/css';
import 'swiper/css/pagination';

const carouselContainer = css({
  position: 'relative',
  width: '100%',
  paddingY: '4',
  paddingX: '0',

  '& .swiper-pagination': {
    position: 'relative !important',
    bottom: 'auto !important',
    marginTop: '4',
  },

  '& .swiper-pagination-bullet': {
    background: 'gray.200 !important',
    opacity: '1 !important',
    width: '10px !important',
    height: '10px !important',
    margin: '0 6px !important',
    position: 'relative',
  },

  // 透明擴大 hit area，bullet 視覺不變但點擊容易
  '& .swiper-pagination-bullet::before': {
    content: '""',
    position: 'absolute',
    top: '-10px',
    left: '-10px',
    right: '-10px',
    bottom: '-10px',
  },

  '& .swiper-pagination-bullet-active': {
    background: 'stellarBlue.500 !important',
  },
});

const swiperStyles = css({
  '& .swiper-slide': {
    height: 'auto',
  },

  // Before Swiper's JS sizes the slides they default to 100% width; these must mirror slidesPerView/spaceBetween/breakpoints below.
  // !important: Swiper's own unlayered `.swiper-slide { width: 100% }` beats Panda's @layer utilities.
  // Raw px on purpose: Swiper's spaceBetween is in px (not tokens), and Panda can't derive css() from the runtime config.
  '&:not(.swiper-initialized) .swiper-slide': {
    width: 'calc((100% - 3px) / 1.5) !important',
    marginRight: '6px',
    '@media (min-width: 480px)': { width: 'calc((100% - 8px) / 2) !important', marginRight: '8px' },
    '@media (min-width: 640px)': {
      width: 'calc((100% - 10px) / 2) !important',
      marginRight: '10px',
    },
    '@media (min-width: 1024px)': {
      width: 'calc((100% - 15px) / 2) !important',
      marginRight: '15px',
    },
  },
});

const slideContent = css({
  height: '100%',
});

interface EventCardCarouselProps {
  events: CoffeeEvent[];
  isLoading: boolean;
  onCardClick?: (eventId: string) => void;
}

export default function EventCardCarousel({
  events,
  isLoading,
  onCardClick,
}: EventCardCarouselProps) {
  const swiperRef = useRef<SwiperType | null>(null);

  if (events.length === 0 && !isLoading) {
    return null;
  }

  return (
    <div
      className={carouselContainer}
      role="region"
      aria-label="即將到來的生日應援輪播"
      aria-busy={isLoading}
    >
      <Swiper
        className={swiperStyles}
        modules={[Pagination]}
        pagination={{
          clickable: true,
          dynamicBullets: true,
        }}
        spaceBetween={6}
        slidesPerView={1.5}
        breakpoints={{
          480: {
            slidesPerView: 2,
            spaceBetween: 8,
          },
          640: {
            slidesPerView: 2,
            spaceBetween: 10,
          },
          1024: {
            slidesPerView: 2,
            spaceBetween: 15,
          },
        }}
        onSwiper={(swiper) => {
          swiperRef.current = swiper;
        }}
      >
        {isLoading &&
          [0, 1].map((i) => (
            <SwiperSlide key={i} aria-label="活動載入中" aria-live="polite">
              <div className={slideContent}>
                <VerticalEventCardSkeleton />
              </div>
            </SwiperSlide>
          ))}

        {!isLoading &&
          events.map((event, index) => (
            <SwiperSlide key={event.id}>
              <div className={slideContent}>
                <VerticalEventCard event={event} onClick={onCardClick} isFirst={index === 0} />
              </div>
            </SwiperSlide>
          ))}
      </Swiper>
    </div>
  );
}
