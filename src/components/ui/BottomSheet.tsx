import type { ReactNode, Ref } from 'react';
import { css, cva } from '@/styled-system/css';

const overlay = cva({
  base: {
    position: 'fixed',
    inset: '0',
    zIndex: '200',
    transition: 'opacity 280ms ease-out',
  },
  variants: {
    tone: {
      token: { background: 'alpha.black.50' },
      rgba: { background: 'rgba(0,0,0,0.5)' },
    },
  },
});

const sheet = css({
  position: 'fixed',
  bottom: '0',
  left: '0',
  right: '0',
  maxWidth: '480px',
  marginX: 'auto',
  backgroundColor: 'color.background.primary',
  borderTopLeftRadius: 'radius.xl',
  borderTopRightRadius: 'radius.xl',
  boxShadow: 'shadow.xl',
  zIndex: '201',
  paddingX: '4',
  paddingTop: '4',
});

const handleBar = css({
  width: '40px',
  height: '4px',
  backgroundColor: 'color.border.medium',
  borderRadius: '2px',
  marginX: 'auto',
  marginBottom: '4',
  marginTop: '3',
});

interface BottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  ariaLabel: string;
  overlayTone: 'token' | 'rgba';
  sheetRef?: Ref<HTMLDivElement>;
  maxHeight?: string;
  // aria-hidden does not stop Tab; inert does
  inertWhenClosed?: boolean;
  children: ReactNode;
}

export default function BottomSheet({
  isOpen,
  onClose,
  ariaLabel,
  overlayTone,
  sheetRef,
  maxHeight,
  inertWhenClosed = false,
  children,
}: BottomSheetProps) {
  const sheetTransition = isOpen ? 'transform 280ms ease-out' : 'transform 240ms ease-in';

  return (
    <>
      <div
        className={overlay({ tone: overlayTone })}
        style={{ opacity: isOpen ? 1 : 0, pointerEvents: isOpen ? 'auto' : 'none' }}
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        ref={sheetRef}
        className={sheet}
        style={{
          transform: isOpen ? 'translateY(0)' : 'translateY(100%)',
          transition: sheetTransition,
          maxHeight,
          paddingBottom: 'max(calc(env(safe-area-inset-bottom) + 24px), 24px)',
        }}
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel}
        aria-hidden={!isOpen}
        inert={inertWhenClosed ? !isOpen : undefined}
      >
        <div className={handleBar} aria-hidden="true" />
        {children}
      </div>
    </>
  );
}
