import { css } from '@/styled-system/css';

// Every homepage section title shares one style so they can't drift apart (#237).
// minWidth 0 lets it shrink beside the TopArtists search pill; no-op elsewhere.
export const sectionHeading = css({
  textStyle: 'bodyStrong',
  color: 'color.text.primary',
  minWidth: '0',
});
