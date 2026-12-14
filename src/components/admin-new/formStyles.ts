import { css, cva } from '@/styled-system/css';

// Shared by AdminVenueForm and AdminVenueTagSection; each adds its own height/padding via cx
export const inputFieldBase = css({
  width: '100%',
  paddingX: '3',
  border: '1px solid',
  borderColor: 'color.border.light',
  borderRadius: 'radius.md',
  background: 'white',
  color: 'color.text.primary',
  textStyle: 'bodySmall',
  '&::placeholder': { color: 'color.text.disabled' },
  '&:focus-visible': { outline: 'none', borderColor: 'color.primary' },
  '&[aria-invalid="true"]': { borderColor: 'red.400' },
  '&:disabled': { background: 'gray.50', color: 'color.text.secondary', cursor: 'not-allowed' },
});

export const chevronIcon = cva({
  base: { width: '14px', height: '14px', transition: 'transform 0.15s ease', flexShrink: 0 },
  variants: { open: { true: { transform: 'rotate(180deg)' } } },
});
