import { css } from '@/styled-system/css';

// Every homepage section title shares one style so they can't drift apart (#237).
export const sectionHeading = css({
  textStyle: 'bodyStrong',
  color: 'color.text.primary',
});
