'use client';

import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import { css } from '@/styled-system/css';
import useSearchModalTrigger from '@/hooks/useSearchModalTrigger';

const headerSearchButton = css({
  display: 'none',
  background: 'none',
  border: 'none',
  color: 'color.text.primary',
  cursor: 'pointer',
  padding: '2',
  // Explicit min size (not just the box) to guarantee the 44x44 touch target regardless of icon/padding sizing drift.
  minWidth: '44px',
  minHeight: '44px',
  borderRadius: 'radius.sm',
  transition: 'background 0.2s ease',
  '&:hover': {
    background: 'color.background.secondary',
  },
  '&:focus-visible': {
    outline: '2px solid',
    outlineColor: 'color.primary',
    outlineOffset: '2px',
  },
  '@media (max-width: 768px)': {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

// Mobile-only header entry point for ArtistSearchModal (desktop keeps DesktopNav text-link only nav).
export default function HeaderSearchButton() {
  const { ref, openSearch } = useSearchModalTrigger<HTMLButtonElement>('header');

  return (
    <button
      ref={ref}
      type="button"
      aria-haspopup="dialog"
      className={headerSearchButton}
      onClick={openSearch}
      aria-label="搜尋藝人"
    >
      <MagnifyingGlassIcon width={20} height={20} aria-hidden="true" />
    </button>
  );
}
