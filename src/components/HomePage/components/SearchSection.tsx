import { forwardRef } from 'react';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import { css } from '@/styled-system/css';

const container = css({
  position: 'relative',
  display: 'flex',
  alignItems: 'center',
  gap: '2',
  background: 'color.background.secondary',
  border: '1px solid',
  borderColor: 'color.border.light',
  borderRadius: 'radius.lg',
  paddingX: '4',
  paddingY: '2',
  marginTop: '2',
  appearance: 'none',
  marginX: '0',
  marginBottom: '0',
  font: 'inherit',
  textAlign: 'left',
  width: '100%',
  cursor: 'pointer',
  '&:focus-visible': {
    outline: '2px solid',
    outlineColor: 'color.primary',
    outlineOffset: '2px',
  },
});

const searchInput = css({
  flex: 1,
  background: 'transparent',
  border: 'none',
  color: 'color.text.primary',
  textStyle: 'bodySmall',
  outline: 'none',
  padding: '0',
  minHeight: '20px',
  display: 'flex',
  alignItems: 'center',
});

interface SearchSectionProps {
  onSearchClick: () => void;
}

const SearchSection = forwardRef<HTMLButtonElement, SearchSectionProps>(function SearchSection(
  { onSearchClick },
  ref
) {
  return (
    <button
      ref={ref}
      type="button"
      aria-haspopup="dialog"
      className={container}
      onClick={onSearchClick}
      aria-label="搜尋藝人、團體、角色的生日應援"
    >
      <MagnifyingGlassIcon width={20} height={20} color="var(--color-text-secondary)" aria-hidden />
      <span className={searchInput}>搜尋藝人、團體、角色的生日應援</span>
    </button>
  );
});

export default SearchSection;
