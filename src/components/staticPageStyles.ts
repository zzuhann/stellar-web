import { css } from '@/styled-system/css';
export { pageContainer } from '@/components/pageShellStyles';

export const divider = css({
  border: 'none',
  borderTop: '1px solid',
  borderTopColor: 'color.border.light',
  margin: '0',
});

export const staticBodyText = css({
  textStyle: 'bodySmall',
  color: 'color.text.secondary',
  margin: '0',
  lineHeight: '1.8',
});

export const emailLink = css({
  color: 'color.link',
  textDecoration: 'underline',
  textUnderlineOffset: '2px',
  _hover: { color: 'color.linkHover' },
});

export const inner = css({
  maxWidth: '600px',
  margin: '0 auto',
  paddingTop: '25',
  paddingX: '8',
  paddingBottom: '16',
  '@media (min-width: 768px)': {
    paddingX: '6',
  },
});
