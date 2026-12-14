import { css } from '@/styled-system/css';
export { pageContainer } from '@/components/pageShellStyles';

export const divider = css({
  border: 'none',
  borderTop: '1px solid',
  borderTopColor: 'color.border.light',
  margin: '8 0',
});

export const lastModified = css({
  textStyle: 'bodySmall',
  color: 'color.text.tertiary',
  marginTop: '10',
});

export const link = css({
  color: 'color.text.primary',
  textDecoration: 'underline',
  '&:hover': {
    opacity: 0.7,
  },
});

export const mainContainer = css({
  maxWidth: '800px',
  margin: '0 auto',
  paddingTop: '25',
  paddingX: '4',
  paddingBottom: '16',
  '@media (min-width: 768px)': {
    paddingX: '6',
  },
});

export const orderedList = css({
  listStyleType: 'decimal',
  paddingLeft: '6',
  margin: '0 0 12px 0',
  '& li': {
    textStyle: 'body',
    color: 'color.text.secondary',
    lineHeight: '1.8',
    marginBottom: '8px',
    display: 'list-item',
  },
});

export const pageHeader = css({
  marginBottom: '10',
  '& h1': {
    textStyle: 'h1',
    color: 'color.text.primary',
    margin: '0 0 12px 0',
  },
  '& p': {
    textStyle: 'body',
    color: 'color.text.secondary',
    lineHeight: '1.8',
    margin: '0 0 8px 0',
  },
});

export const paragraph = css({
  textStyle: 'body',
  color: 'color.text.secondary',
  lineHeight: '1.8',
  margin: '0 0 12px 0',
});

export const section = css({
  marginBottom: '10',
});

export const sectionTitle = css({
  textStyle: 'h2',
  color: 'color.text.primary',
  margin: '0 0 16px 0',
});
