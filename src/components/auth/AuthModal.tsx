'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { useAuth } from '@/lib/auth-context';
import { useScrollLock } from '@/hooks/useScrollLock';
import { useFocusTrap } from '@/hooks/useFocusTrap';
import SignInForm from './SignInForm';
import { css, cva } from '@/styled-system/css';

const modalOverlay = cva({
  base: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'alpha.black.50',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 50,
    padding: '4',
    transition: 'opacity 0.3s ease, visibility 0.3s ease-out',
  },
  variants: {
    isOpen: {
      true: {
        opacity: 1,
        visibility: 'visible',
      },
      false: {
        opacity: 0,
        visibility: 'hidden',
      },
    },
  },
});

const modalContent = cva({
  base: {
    background: 'color.background.primary',
    width: '100%',
    maxWidth: '480px',
    borderRadius: 'radius.lg',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
    marginY: 0,
    marginX: '4',
    transition: 'transform 0.3s cubic-bezier(0.32, 0.72, 0, 1)',
  },
  variants: {
    isOpen: {
      true: {
        transform: 'scale(1) translateY(0)',
      },
      false: {
        transform: 'scale(0.95) translateY(-20px)',
      },
    },
  },
});

const modalHeader = css({
  paddingX: '4',
  paddingTop: '4',
  paddingBottom: '0',
  display: 'flex',
  justifyContent: 'flex-end',
  flexShrink: '0',
});

const closeButton = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '32px',
  height: '32px',
  borderRadius: 'radius.md',
  color: 'color.text.secondary',
  cursor: 'pointer',
  transition: 'background 0.2s ease, color 0.2s ease',
  '&:hover': {
    background: 'color.background.secondary',
    color: 'color.text.primary',
  },
});

const contentContainer = css({
  flex: 1,
  paddingX: '5',
  paddingBottom: '5',
  paddingTop: '0',
  overflowY: 'auto',
  minHeight: 0,
});

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'signin' | 'signup' | 'reset';
}

export default function AuthModal({ isOpen, onClose }: AuthModalProps) {
  const router = useRouter();
  const { redirectUrl } = useAuth();

  useScrollLock(isOpen);
  const focusTrapRef = useFocusTrap<HTMLDivElement>(isOpen);

  const handleSuccess = () => {
    onClose();

    if (redirectUrl) {
      setTimeout(() => {
        router.push(redirectUrl);
      }, 100);
    }
  };

  const handleClose = () => {
    onClose();
  };

  useEffect(() => {
    if (!isOpen) {
      return;
    }
  }, [isOpen]);

  return (
    <div className={modalOverlay({ isOpen })} onClick={handleClose}>
      <div
        ref={focusTrapRef}
        className={modalContent({ isOpen })}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="登入"
      >
        <div className={modalHeader}>
          <button className={closeButton} onClick={handleClose} aria-label="關閉登入視窗">
            <XMarkIcon width={20} height={20} aria-hidden="true" />
          </button>
        </div>

        <div className={contentContainer}>
          <SignInForm onSuccess={handleSuccess} />
        </div>
      </div>
    </div>
  );
}
