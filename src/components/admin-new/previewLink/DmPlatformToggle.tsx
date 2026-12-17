'use client';

import { css, cva } from '@/styled-system/css';
import { DM_PLATFORM_LABELS, type DmPlatform } from '@/utils/previewLink';

const group = css({ display: 'flex', gap: '2', flexWrap: 'wrap' });

const pill = cva({
  base: {
    height: '36px',
    paddingX: '4',
    borderRadius: '999px',
    border: '1px solid',
    textStyle: 'bodySmall',
    cursor: 'pointer',
    transition: 'background 0.15s ease, border-color 0.15s ease',
    '&:focus-visible': {
      outline: '2px solid',
      outlineColor: 'color.primary',
      outlineOffset: '2px',
    },
  },
  variants: {
    active: {
      true: {
        background: 'color.primary',
        borderColor: 'color.primary',
        color: 'white',
        fontWeight: 'semibold',
      },
      false: {
        background: 'white',
        borderColor: 'color.border.medium',
        color: 'color.text.primary',
        '&:hover': { background: 'color.background.secondary' },
      },
    },
  },
});

interface DmPlatformToggleProps {
  value: DmPlatform;
  onChange: (value: DmPlatform) => void;
}

// 私訊平台：決定複製的預覽連結帶哪個 utm_source
export default function DmPlatformToggle({ value, onChange }: DmPlatformToggleProps) {
  return (
    <div role="group" aria-label="私訊平台" className={group}>
      {(Object.keys(DM_PLATFORM_LABELS) as DmPlatform[]).map((platform) => (
        <button
          key={platform}
          type="button"
          aria-pressed={value === platform}
          className={pill({ active: value === platform })}
          onClick={() => onChange(platform)}
        >
          {DM_PLATFORM_LABELS[platform]}
        </button>
      ))}
    </div>
  );
}
