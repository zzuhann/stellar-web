import { css, cva } from '@/styled-system/css';

export const previewButton = cva({
  base: {
    width: '100%',
    height: '48px',
    borderRadius: 'radius.md',
    border: '1px solid',
    textStyle: 'body',
    fontWeight: 'semibold',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '2',
    cursor: 'pointer',
    textDecoration: 'none',
    transition: 'background 0.15s ease, border-color 0.15s ease',
    '&:disabled': { opacity: 0.6, cursor: 'not-allowed' },
    '&:focus-visible': {
      outline: '2px solid',
      outlineColor: 'color.primary',
      outlineOffset: '2px',
    },
  },
  variants: {
    variant: {
      primary: {
        background: 'color.primary',
        borderColor: 'color.primary',
        color: 'white',
        '&:hover:not(:disabled)': { background: 'color.primaryHover' },
      },
      outline: {
        background: 'white',
        borderColor: 'gray.400',
        color: 'color.primary',
        '&:hover:not(:disabled)': { background: 'color.background.secondary' },
      },
      neutral: {
        background: 'white',
        borderColor: 'color.border.medium',
        color: 'color.text.primary',
        '&:hover:not(:disabled)': { background: 'color.background.secondary' },
      },
    },
    size: {
      md: {},
      lg: { height: '52px', fontSize: '17px', fontWeight: 'bold' },
    },
  },
  defaultVariants: { variant: 'primary', size: 'md' },
});

// Standalone screen (link invalid): centred column under the global header
export const standalonePage = css({
  minHeight: '100dvh',
  background: 'white',
  paddingTop: '70px',
});

export const standaloneInner = css({
  maxWidth: '500px',
  marginX: 'auto',
  paddingX: '6',
  paddingTop: '10',
  paddingBottom: 'calc(120px + env(safe-area-inset-bottom))',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '6',
  textAlign: 'center',
});

// Shared by the claim dialogs and the publish countdown dialog
export const dialogRoot = css({ position: 'relative', zIndex: 60 });

export const dialogBackdrop = css({
  position: 'fixed',
  inset: 0,
  background: 'rgba(20, 30, 40, 0.45)',
});

export const dialogPanel = css({
  width: '100%',
  maxWidth: '440px',
  background: 'white',
  borderRadius: 'radius.xl',
  padding: '6',
  display: 'flex',
  flexDirection: 'column',
  gap: '4',
  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.18)',
});

export const dialogTitle = css({
  margin: 0,
  fontSize: '20px',
  lineHeight: '28px',
  fontWeight: 'bold',
  color: 'stellarBlue.700',
});

export const buttonRow = css({ display: 'flex', gap: '2.5' });
