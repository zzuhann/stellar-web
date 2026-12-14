import { css, cva } from '@/styled-system/css';

export const modalHeader = css({
  padding: '5',
  borderBottom: '1px solid',
  borderBottomColor: 'color.border.light',
  display: 'flex',
  alignItems: 'center',
  gap: '4',
  minWidth: 0,
  '@media (max-width: 480px)': {
    padding: '4',
    gap: '3',
  },
});

export const modalOverlay = cva({
  base: {
    position: 'fixed',
    inset: 0,
    background: 'alpha.black.50',
    zIndex: 1000,
    display: 'flex',
    alignItems: 'flex-end',
    justifyContent: 'center',
    transition: 'opacity 0.3s ease-out, visibility 0.3s ease-out',
    '@media (min-width: 768px)': {
      alignItems: 'center',
    },
  },
  variants: {
    isOpen: {
      true: {
        opacity: 1,
        visibility: 'visible',
      },
      false: {
        opacity: 0,
        visibility: 'hidden',
      },
    },
  },
});

export const searchInput = css({
  flex: 1,
  minWidth: 0,
  background: 'transparent',
  border: 'none',
  color: 'color.text.primary',
  textStyle: 'body',
  outline: 'none',
  '&::placeholder': {
    color: 'color.text.secondary',
  },
});
