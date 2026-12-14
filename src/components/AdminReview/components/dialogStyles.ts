import { css } from '@/styled-system/css';

export const dialogTitle = css({
  fontSize: 'lg',
  fontWeight: 'semibold',
  color: 'color.text.primary',
});

export const fieldLabel = css({
  display: 'block',
  fontSize: 'sm',
  fontWeight: 'medium',
  color: 'color.text.primary',
});

export const cancelButton = css({
  minHeight: '44px',
  borderRadius: 'radius.xl',
  paddingX: '4',
  fontSize: 'sm',
  fontWeight: 'medium',
  color: 'color.text.primary',
  background: 'none',
  border: 'none',
  cursor: 'pointer',
  '&:hover': { background: 'gray.100' },
  '&:focus-visible': {
    outline: '2px solid',
    outlineColor: 'color.primary',
    outlineOffset: '2px',
  },
  '&:disabled': { cursor: 'not-allowed', opacity: 0.5 },
});

export const dialogFooter = css({
  position: 'sticky',
  bottom: 0,
  display: 'flex',
  justifyContent: 'flex-end',
  gap: '3',
  borderTop: '1px solid',
  borderTopColor: 'color.border.light',
  background: 'white',
  paddingX: '6',
  paddingY: '4',
});

export const bodyContainer = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '4',
  paddingX: '6',
  paddingY: '5',
});
