'use client';

import { useRef } from 'react';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import { css } from '@/styled-system/css';
import { useSearchModalStore } from '@/store/useSearchModalStore';

const container = css({
  display: 'flex',
  flexDirection: 'column',
});

const title = css({
  textStyle: 'h1',
  color: 'color.text.primary',
  margin: '0',
});

// Each phrase stays on one line when it fits, so the break lands after 找到 instead of splitting 台灣.
const phrase = css({
  display: 'inline-block',
  textWrap: 'balance',
});

const subtitle = css({
  textStyle: 'bodySmall',
  color: 'color.text.secondary',
  marginTop: '3',
  marginBottom: '0',
});

const searchBox = css({
  marginTop: '5',
  width: '100%',
  height: '12',
  display: 'flex',
  alignItems: 'center',
  gap: '2',
  paddingX: '4',
  border: '1px solid',
  borderColor: 'color.border.medium',
  borderRadius: 'radius.sm',
  background: 'color.background.primary',
  boxShadow: 'shadow.sm',
  color: 'color.text.secondary',
  textStyle: 'body',
  textAlign: 'left',
  cursor: 'pointer',
  transition: 'border-color 0.15s ease',
  '&:hover': {
    borderColor: 'color.primary',
  },
  '&:focus-visible': {
    outline: '2px solid',
    outlineColor: 'color.primary',
    outlineOffset: '2px',
  },
});

// Rendered outside the homepage Suspense/useSearchParams boundary so it lands in the ISR HTML (see specs/features/homepage-hero).
export default function HomeHero() {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const open = useSearchModalStore((state) => state.open);

  return (
    <section className={container} aria-labelledby="home-hero-title">
      <h1 id="home-hero-title" className={title}>
        <span className={phrase}>在這裡，你可以找到</span>
        <span className={phrase}>在台灣舉辦的生日應援</span>
      </h1>
      <p className={subtitle}>透過地圖，發現在自己附近的生咖</p>
      <button
        ref={buttonRef}
        type="button"
        className={searchBox}
        aria-haspopup="dialog"
        onClick={() => open('home_hero', buttonRef)}
      >
        <MagnifyingGlassIcon width={20} height={20} aria-hidden="true" />
        搜尋藝人、團體或角色
      </button>
    </section>
  );
}
