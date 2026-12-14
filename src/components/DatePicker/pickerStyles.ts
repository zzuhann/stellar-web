import { css, cva } from '@/styled-system/css';

export const pickerInput = cva({
  base: {
    width: '100%',
    paddingY: '3',
    paddingX: '4',
    border: '1px solid',
    borderColor: 'color.border.light',
    borderRadius: 'radius.lg',
    background: 'color.background.primary',
    color: 'color.text.primary',
    textStyle: 'bodySmall',
    transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    cursor: 'pointer',
    opacity: '1',
    '&:hover:not(:disabled)': {
      borderColor: 'color.border.medium',
    },
    '&:focus-visible': {
      outline: 'none',
      borderColor: 'color.primary',
      boxShadow: '0 0 0 3px var(--colors-alpha-primary-10)',
    },
    '@media (min-width: 768px)': {
      padding: '14px 18px',
      textStyle: 'body',
    },
  },
  variants: {
    error: {
      true: {
        borderColor: 'red.600',
      },
    },
    disabled: {
      true: {
        cursor: 'not-allowed',
        opacity: '0.6',
      },
    },
  },
});

export const placeholderText = css({
  color: 'color.text.secondary',
});

export const yearMonthButton = cva({
  base: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    paddingY: '2',
    paddingX: '1',
    border: '1px solid',
    borderColor: 'color.border.light',
    borderRadius: 'radius.md',
    background: 'color.background.primary',
    color: 'color.text.primary',
    textStyle: 'caption',
    cursor: 'pointer',
    transition: 'background 0.2s ease, border-color 0.2s ease',
    '&:hover': {
      background: 'color.background.secondary',
      borderColor: 'color.border.medium',
    },
    '@media (max-width: 410px)': {
      paddingY: '1.5',
      paddingX: '0.5',
    },
  },
  variants: {
    isSelected: {
      true: {
        background: 'color.primary',
        color: 'white',
        fontWeight: 'semibold',
        '&:hover': {
          background: 'color.primary',
        },
      },
    },
  },
});

export const yearMonthGrid = css({
  display: 'grid',
  gridTemplateColumns: 'repeat(3, 1fr)',
  gap: '2',
  marginTop: '2',
});
