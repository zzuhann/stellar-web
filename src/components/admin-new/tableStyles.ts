import { css, cva } from '@/styled-system/css';

export const tableWrapper = css({
  flex: 1,
  overflowX: 'auto',
  paddingX: '4',
  paddingY: '3',
  md: { paddingX: '6' },
});

export const table = css({
  width: '100%',
  borderCollapse: 'collapse',
  display: 'none',
  md: { display: 'table' },
});

export const thead = css({
  borderBottom: '2px solid',
  borderBottomColor: 'color.border.light',
});

export const tr = css({
  borderBottom: '1px solid',
  borderBottomColor: 'color.border.light',
  '&:hover': { background: 'gray.50' },
});

export const td = css({
  paddingX: '3',
  paddingY: '3',
  textStyle: 'bodySmall',
  color: 'color.text.primary',
  verticalAlign: 'middle',
});

export const tdSlug = css({
  paddingX: '3',
  paddingY: '3',
  textStyle: 'bodySmall',
  color: 'gray.600',
  fontFamily: 'monospace',
  verticalAlign: 'middle',
  maxWidth: '260px',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
});

export const tdDate = css({
  paddingX: '3',
  paddingY: '3',
  textStyle: 'bodySmall',
  color: 'color.text.secondary',
  verticalAlign: 'middle',
  whiteSpace: 'nowrap',
});

export const tdActions = css({
  paddingX: '3',
  paddingY: '3',
  verticalAlign: 'middle',
  whiteSpace: 'nowrap',
});

export const actionBtn = cva({
  base: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '32px',
    height: '32px',
    borderRadius: 'radius.md',
    border: '1px solid',
    cursor: 'pointer',
    transition: 'background 0.15s ease, border-color 0.15s ease',
    '& svg': { width: '15px', height: '15px' },
  },
  variants: {
    variant: {
      ghost: {
        background: 'transparent',
        borderColor: 'color.border.light',
        color: 'color.text.secondary',
        '&:hover': {
          background: 'color.background.secondary',
          borderColor: 'color.border.medium',
          color: 'color.text.primary',
        },
      },
      destructive: {
        background: 'transparent',
        borderColor: 'red.200',
        color: 'red.600',
        '&:hover': { background: 'red.50', borderColor: 'red.500' },
        '&:disabled': { opacity: 0.5, cursor: 'not-allowed' },
      },
    },
  },
});

export const actionBtnText = cva({
  base: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '1',
    paddingX: '2.5',
    paddingY: '1.5',
    borderRadius: 'radius.md',
    border: '1px solid',
    cursor: 'pointer',
    textStyle: 'caption',
    fontWeight: 'semibold',
    transition: 'background 0.15s ease, border-color 0.15s ease',
    '& svg': { width: '13px', height: '13px' },
  },
  variants: {
    variant: {
      ghost: {
        background: 'transparent',
        borderColor: 'color.border.light',
        color: 'color.text.secondary',
        '&:hover': {
          background: 'color.background.secondary',
          borderColor: 'color.border.medium',
          color: 'color.text.primary',
        },
      },
      destructive: {
        background: 'transparent',
        borderColor: 'red.200',
        color: 'red.600',
        '&:hover': { background: 'red.50', borderColor: 'red.500' },
        '&:disabled': { opacity: 0.5, cursor: 'not-allowed' },
      },
    },
  },
});

export const mobileList = css({
  display: 'flex',
  flexDirection: 'column',
  md: { display: 'none' },
});

export const mobileRow = css({
  paddingX: '4',
  paddingY: '3',
  borderBottom: '1px solid',
  borderBottomColor: 'color.border.light',
  display: 'flex',
  flexDirection: 'column',
  gap: '1',
  '&:hover': { background: 'gray.50' },
});

export const mobileRowLine1 = css({
  display: 'flex',
  alignItems: 'center',
  gap: '2',
  minWidth: 0,
});

export const mobileRowTitle = css({
  flex: 1,
  textStyle: 'bodySmall',
  fontWeight: 'semibold',
  color: 'color.text.primary',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
  minWidth: 0,
});

export const mobileRowActions = css({
  display: 'flex',
  alignItems: 'center',
  gap: '1',
  flexShrink: 0,
});

export const mobileRowLine2 = css({
  display: 'flex',
  alignItems: 'center',
  gap: '2',
  textStyle: 'caption',
  color: 'gray.600',
  minWidth: 0,
});

export const mobileRowSlug = css({
  fontFamily: 'monospace',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
  maxWidth: '120px',
});

export const stateBox = css({
  paddingX: '4',
  paddingY: '10',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '3',
  textStyle: 'bodySmall',
  color: 'color.text.secondary',
});

export const retryBtn = css({
  paddingX: '4',
  paddingY: '2',
  border: '1px solid',
  borderColor: 'color.border.light',
  borderRadius: 'radius.md',
  background: 'white',
  color: 'color.text.primary',
  textStyle: 'bodySmall',
  cursor: 'pointer',
  '&:hover': { background: 'color.background.secondary' },
});

export const paginationBar = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  paddingX: '4',
  paddingY: '3',
  borderTop: '1px solid',
  borderTopColor: 'color.border.light',
  md: { paddingX: '6' },
});

export const paginationInfo = css({
  textStyle: 'caption',
  color: 'color.text.secondary',
});

export const paginationBtns = css({
  display: 'flex',
  gap: '2',
  alignItems: 'center',
});

export const paginationBtn = cva({
  base: {
    paddingX: '3',
    paddingY: '1.5',
    border: '1px solid',
    borderColor: 'color.border.light',
    borderRadius: 'radius.md',
    background: 'white',
    color: 'color.text.primary',
    textStyle: 'caption',
    cursor: 'pointer',
    '&:hover:not(:disabled)': { background: 'color.background.secondary' },
    '&:disabled': { opacity: 0.4, cursor: 'not-allowed' },
  },
});

export const thStatus = css({
  paddingX: '3',
  paddingY: '2.5',
  textStyle: 'caption',
  fontWeight: 'semibold',
  color: 'color.text.secondary',
  textAlign: 'left',
  whiteSpace: 'nowrap',
  width: '100px',
});

export const thDate = css({
  paddingX: '3',
  paddingY: '2.5',
  textStyle: 'caption',
  fontWeight: 'semibold',
  color: 'color.text.secondary',
  textAlign: 'left',
  whiteSpace: 'nowrap',
  width: '140px',
});

export const statusBadge = cva({
  base: {
    display: 'inline-flex',
    alignItems: 'center',
    paddingX: '2',
    paddingY: '0.5',
    borderRadius: 'radius.sm',
    textStyle: 'caption',
    fontWeight: 'semibold',
    whiteSpace: 'nowrap',
  },
  variants: {
    status: {
      pending: { background: 'amber.50', color: 'amber.600' },
      approved: { background: 'green.50', color: 'green.700' },
      rejected: { background: 'red.50', color: 'red.700' },
      exists: { background: 'gray.100', color: 'gray.600' },
      active: { background: 'green.50', color: 'green.700' },
      inactive: { background: 'gray.100', color: 'gray.500' },
    },
  },
});
