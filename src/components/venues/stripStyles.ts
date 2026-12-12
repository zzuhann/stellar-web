import { css } from '@/styled-system/css';

export const cardItem = css({
  flex: '0 0 auto',
  // Flex so the link stretches to the row height like the cards did before
  display: 'flex',
  scrollSnapAlign: 'start',
});

export const fadeRight = css({
  position: 'absolute',
  top: 0,
  bottom: '3',
  right: 0,
  width: '40px',
  background: 'linear-gradient(to left, rgba(255,255,255,1) 10%, rgba(255,255,255,0))',
  pointerEvents: 'none',
});

export const section = css({
  paddingTop: '5',
  paddingX: '0',
  paddingBottom: '2',
});

export const sectionTitle = css({
  margin: 0,
  textStyle: 'bodySmall',
  fontWeight: 'bold',
  color: 'color.text.primary',
});

export const track = css({
  display: 'flex',
  gap: '2.5',
  paddingTop: '0',
  paddingX: '4',
  paddingBottom: '3',
  overflowX: 'auto',
  overflowY: 'hidden',
  scrollSnapType: 'x mandatory',
  scrollPaddingLeft: '16px',
  WebkitOverflowScrolling: 'touch',
  scrollbarWidth: 'none',
  '&::-webkit-scrollbar': {
    display: 'none',
  },
});
