import { css } from '@/styled-system/css';

export const whiteSpinner14 = css({
  width: '14px',
  height: '14px',
  border: '2px solid transparent',
  borderTopColor: 'white',
  borderRadius: 'radius.circle',
  animation: 'spin 1s linear infinite',
  flexShrink: 0,
});

export const whiteSpinner16 = css({
  width: '16px',
  height: '16px',
  border: '2px solid transparent',
  borderTop: '2px solid white',
  borderRadius: 'radius.circle',
  animation: 'spin 1s linear infinite',
});

export const mapCardSpinner = css({
  width: '24px',
  height: '24px',
  border: '2px solid rgba(0,0,0,0.15)',
  borderTopColor: 'rgba(0,0,0,0.5)',
  borderRadius: '50%',
  animation: 'spin 0.6s linear infinite',
});
