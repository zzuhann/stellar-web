import { css } from '@/styled-system/css';

export const eventArtistAvatar = css({
  width: '24px',
  height: '24px',
  borderRadius: 'radius.circle',
  overflow: 'hidden',
  backgroundSize: 'cover',
  backgroundPosition: 'center',
  backgroundRepeat: 'no-repeat',
  backgroundColor: 'color.background.secondary',
  flexShrink: 0,
});

export const eventArtistItem = css({
  display: 'flex',
  alignItems: 'center',
  gap: '1',
});

export const eventArtistName = css({
  textStyle: 'bodySmall',
  fontWeight: 'medium',
  color: 'alpha.white.90',
});

export const eventArtistSection = css({
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: '1',
  textStyle: 'bodySmall',
  color: 'alpha.white.90',
  marginBottom: '2',
});

export const eventArtistSeparator = css({
  textStyle: 'bodySmall',
  color: 'alpha.white.70',
  marginY: '0',
  marginX: '0.5',
});

export const verticalEventCardContainer = css({
  display: 'flex',
  flexDirection: 'column',
  background: 'white',
  border: '1px solid',
  borderColor: 'color.border.light',
  borderRadius: 'radius.lg',
  overflow: 'hidden',
  transition: 'transform 0.2s ease, box-shadow 0.2s ease',
  boxShadow: 'shadow.sm',
  position: 'relative',
  '&:hover': {
    transform: 'translateY(-2px)',
    boxShadow: 'shadow.md',
  },
});
