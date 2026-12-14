'use client';

import { useState, useRef, useEffect } from 'react';
import { ChevronDownIcon } from '@heroicons/react/24/outline';
import { css, cva } from '@/styled-system/css';

const dropdownContainer = cva({
  base: { position: 'relative' },
  variants: {
    variant: {
      status: {},
      field: { flexShrink: 0 },
    },
  },
});

const dropdownTrigger = cva({
  base: {
    height: '36px',
    paddingY: '0',
    paddingX: '3',
    borderRadius: 'radius.md',
    border: '1px solid',
    borderColor: 'color.border.light',
    background: 'white',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    textStyle: 'bodySmall',
  },
  variants: {
    variant: {
      status: {
        color: 'color.text.primary',
        textAlign: 'left',
        justifyContent: 'space-between',
        gap: '2',
        minWidth: '100px',
        '&:hover': {
          borderColor: 'color.border.medium',
        },
      },
      field: {
        color: 'color.text.secondary',
        gap: '1.5',
        whiteSpace: 'nowrap',
        '&:hover': {
          borderColor: 'color.border.medium',
          color: 'color.text.primary',
        },
      },
    },
  },
});

const chevron = cva({
  base: { width: '12px', height: '12px', transition: 'transform 0.15s ease' },
  variants: { open: { true: { transform: 'rotate(180deg)' } } },
});

const dropdownMenu = css({
  position: 'absolute',
  top: 'calc(100% + 4px)',
  left: 0,
  minWidth: '100%',
  background: 'white',
  border: '1px solid',
  borderColor: 'color.border.light',
  borderRadius: 'radius.md',
  boxShadow: 'shadow.md',
  zIndex: 20,
  overflow: 'hidden',
});

const dropdownOption = cva({
  base: {
    display: 'flex',
    alignItems: 'center',
    width: '100%',
    paddingX: '3',
    paddingY: '2',
    textStyle: 'bodySmall',
    color: 'color.text.primary',
    cursor: 'pointer',
    background: 'none',
    border: 'none',
    textAlign: 'left',
    '&:hover': {
      background: 'color.background.secondary',
    },
  },
  variants: {
    selected: {
      true: {
        color: 'color.primary',
        fontWeight: 'semibold',
      },
    },
    nowrap: {
      true: { whiteSpace: 'nowrap' },
    },
  },
});

export interface FilterOption {
  value: string;
  label: string;
}

interface AdminFilterDropdownProps {
  variant: 'status' | 'field';
  value: string;
  onChange: (v: string) => void;
  options: FilterOption[];
  // Overrides the trigger text (the search field resolves it by key, so unknown values show nothing)
  triggerLabel?: string;
}

export default function AdminFilterDropdown({
  variant,
  value,
  onChange,
  options,
  triggerLabel,
}: AdminFilterDropdownProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Only the status filter falls back to its first option
  const selected =
    options.find((o) => o.value === value) ?? (variant === 'status' ? options[0] : undefined);

  return (
    <div ref={ref} className={dropdownContainer({ variant })}>
      <button
        type="button"
        className={dropdownTrigger({ variant })}
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span>{triggerLabel ?? selected?.label}</span>
        <ChevronDownIcon className={chevron({ open })} aria-hidden="true" />
      </button>
      {open && (
        <div className={dropdownMenu} role="listbox">
          {options.map((opt) => (
            <button
              key={opt.value}
              type="button"
              role="option"
              aria-selected={value === opt.value}
              className={dropdownOption({
                selected: value === opt.value,
                nowrap: variant === 'field',
              })}
              onClick={() => {
                onChange(opt.value);
                setOpen(false);
              }}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
