import { css } from '@/styled-system/css';

export const pageContainer = css({
  minHeight: '100vh',
  background: 'color.background.primary',
});

export const mainContainer = css({
  maxWidth: '600px',
  margin: '0 auto',
  paddingTop: '25',
  paddingX: '4',
  paddingBottom: '10',
  '@media (min-width: 768px)': {
    paddingX: '6',
    paddingBottom: '15',
  },
});

export const contentWrapper = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '6',
});
