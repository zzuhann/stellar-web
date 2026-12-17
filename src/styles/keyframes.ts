export const spin = {
  '0%': { transform: 'rotate(0deg)' },
  '100%': { transform: 'rotate(360deg)' },
};

export const shimmer = {
  '0%': { transform: 'translateX(-100%)' },
  '100%': { transform: 'translateX(100%)' },
};

export const slideDown = {
  '0%': { opacity: 0, transform: 'translateY(-8px)' },
  '100%': { opacity: 1, transform: 'translateY(0)' },
};

// Host preview publish countdown: the ring empties over the 5 s (circumference 452 for r=72)
// Empties an SVG ring: set --ring-length to the circle's circumference on the element
export const countdownRing = {
  '0%': { strokeDashoffset: '0' },
  '100%': { strokeDashoffset: 'var(--ring-length)' },
};
