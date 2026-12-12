'use client';

import { useEffect, useRef } from 'react';
import { css } from '@/styled-system/css';
import BottomSheet from '@/components/ui/BottomSheet';

const title = css({
  textStyle: 'h4',
  color: 'color.text.primary',
  textAlign: 'center',
  marginBottom: '2',
  marginTop: '0',
});

const description = css({
  textStyle: 'bodySmall',
  color: 'color.text.secondary',
  textAlign: 'center',
  marginBottom: '6',
  marginTop: '0',
});

const primaryButton = css({
  display: 'block',
  width: '100%',
  height: '48px',
  backgroundColor: 'color.primary',
  color: 'white',
  border: 'none',
  borderRadius: 'radius.lg',
  textStyle: 'button',
  cursor: 'pointer',
  transition: 'background 0.2s ease, opacity 0.2s ease',
  '&:hover': {
    opacity: '0.9',
  },
  '&:focus-visible': {
    outline: '2px solid',
    outlineColor: 'white',
    outlineOffset: '2px',
  },
});

const secondaryButton = css({
  display: 'block',
  width: '100%',
  height: '48px',
  backgroundColor: 'transparent',
  color: 'color.text.primary',
  border: '1px solid',
  borderColor: 'color.border.medium',
  borderRadius: 'radius.lg',
  textStyle: 'button',
  cursor: 'pointer',
  marginTop: '3',
  transition: 'background 0.2s ease',
  '&:hover': {
    backgroundColor: 'color.background.secondary',
  },
  '&:focus-visible': {
    outline: '2px solid',
    outlineColor: 'color.primary',
    outlineOffset: '2px',
  },
});

interface LoginPromptSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginToFavorite: () => void;
  onShare: () => void;
}

export default function LoginPromptSheet({
  isOpen,
  onClose,
  onLoginToFavorite,
  onShare,
}: LoginPromptSheetProps) {
  const loginButtonRef = useRef<HTMLButtonElement>(null);
  const shareButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (isOpen) {
      loginButtonRef.current?.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      if (e.key === 'Escape') {
        onClose();
        return;
      }

      if (e.key === 'Tab') {
        const first = loginButtonRef.current;
        const last = shareButtonRef.current;
        if (!first || !last) return;

        if (e.shiftKey) {
          if (document.activeElement === first) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} ariaLabel="加入我想去" overlayTone="rgba">
      <h2 className={title}>想去這個活動？</h2>
      <p className={description}>登入後可以加入「我想去」，或直接分享給朋友</p>
      <button ref={loginButtonRef} className={primaryButton} onClick={onLoginToFavorite}>
        登入並加入
      </button>
      <button ref={shareButtonRef} className={secondaryButton} onClick={onShare}>
        分享此活動
      </button>
    </BottomSheet>
  );
}
