'use client';

import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import { searchWrapper, searchIcon, searchInputStyle } from './listPageStyles';

interface AdminSearchBarProps {
  value: string;
  placeholder: string;
  ariaLabel: string;
  onChange: (value: string) => void;
  onCommit: () => void;
}

export default function AdminSearchBar({
  value,
  placeholder,
  ariaLabel,
  onChange,
  onCommit,
}: AdminSearchBarProps) {
  return (
    <div className={searchWrapper}>
      <MagnifyingGlassIcon className={searchIcon} aria-hidden="true" />
      <input
        type="search"
        className={searchInputStyle}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && onCommit()}
        aria-label={ariaLabel}
      />
    </div>
  );
}
