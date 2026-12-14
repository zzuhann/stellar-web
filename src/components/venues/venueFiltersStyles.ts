import { css } from '@/styled-system/css';

export const filterDivider = css({
  width: '1px',
  alignSelf: 'stretch',
  background: 'color.border.light',
  flexShrink: 0,
  marginX: '1',
});

export const searchRow = css({
  paddingX: '4',
  marginBottom: '2.5',
  order: 1,
  '@media (min-width: 768px)': {
    flex: '1 1 200px',
    maxWidth: '360px',
    paddingX: '0',
    marginBottom: '0',
  },
});
