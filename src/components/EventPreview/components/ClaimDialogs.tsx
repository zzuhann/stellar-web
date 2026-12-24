'use client';

import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { css } from '@/styled-system/css';
import GoogleLoginButton from '@/components/auth/GoogleLoginButton';
import TermsNote from '@/components/auth/TermsNote';
import {
  buttonRow,
  dialogBackdrop as backdrop,
  dialogPanel as confirmPanel,
  dialogRoot,
  dialogTitle as title,
  previewButton,
} from './styles';

const sheetWrapper = css({
  position: 'fixed',
  inset: 0,
  display: 'flex',
  alignItems: 'flex-end',
  justifyContent: 'center',
  md: { alignItems: 'center', padding: '4' },
});

const sheet = css({
  width: '100%',
  maxWidth: '500px',
  background: 'white',
  borderTopRadius: '16px',
  paddingTop: '3',
  paddingX: '6',
  paddingBottom: 'calc(token(spacing.8) + env(safe-area-inset-bottom))',
  display: 'flex',
  flexDirection: 'column',
  gap: '4',
  md: { borderRadius: '16px', paddingBottom: '8' },
});

const grabber = css({
  alignSelf: 'center',
  width: '40px',
  height: '4px',
  borderRadius: '2px',
  background: 'color.border.medium',
  md: { display: 'none' },
});

const headerRow = css({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  gap: '2',
});

const closeButton = css({
  width: '44px',
  height: '44px',
  flexShrink: 0,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: 'color.text.secondary',
  borderRadius: 'radius.md',
  cursor: 'pointer',
  '&:hover': { background: 'color.background.secondary' },
});

const bodyText = css({
  margin: 0,
  textStyle: 'bodySmall',
  lineHeight: '1.6',
  color: 'color.text.secondary',
});

const errorNote = css({
  background: 'amber.50',
  color: 'amber.800',
  borderRadius: 'radius.lg',
  paddingY: '3',
  paddingX: '3.5',
  textStyle: 'caption',
  lineHeight: '1.55',
});

const centerWrapper = css({
  position: 'fixed',
  inset: 0,
  display: 'flex',
  alignItems: 'flex-start',
  justifyContent: 'center',
  paddingX: '5',
  paddingTop: '88px',
});

const accountRow = css({
  display: 'flex',
  alignItems: 'center',
  gap: '2.5',
  background: 'color.background.secondary',
  borderRadius: 'radius.lg',
  paddingY: '2.5',
  paddingX: '3',
  textStyle: 'bodySmall',
  minWidth: 0,
});

const avatar = css({
  width: '32px',
  height: '32px',
  flexShrink: 0,
  borderRadius: 'radius.circle',
  background: 'stellarBlue.50',
});

const accountText = css({ minWidth: 0, overflowWrap: 'anywhere' });

const bulletList = css({
  margin: 0,
  paddingLeft: '5',
  listStyle: 'disc',
  display: 'flex',
  flexDirection: 'column',
  gap: '2',
  textStyle: 'bodySmall',
  lineHeight: '1.6',
  color: 'color.text.primary',
});

interface ClaimLoginSheetProps {
  open: boolean;
  // Shown when the backend refused a guest account (403 PREVIEW_CLAIM_GOOGLE_REQUIRED)
  errorMessage?: string | null;
  isInAppBrowser: boolean;
  onClose: () => void;
  onSignedIn: () => void;
}

// 認領前的 Google 登入（畫布 ⑦）：這裡不提供訪客登入
export function ClaimLoginSheet({
  open,
  errorMessage,
  isInAppBrowser,
  onClose,
  onSignedIn,
}: ClaimLoginSheetProps) {
  return (
    <Dialog open={open} onClose={onClose} className={dialogRoot}>
      <DialogBackdrop className={backdrop} />
      <div className={sheetWrapper}>
        <DialogPanel className={sheet}>
          <span aria-hidden="true" className={grabber} />
          <div className={headerRow}>
            <DialogTitle className={title}>登入以認領這個活動</DialogTitle>
            <button type="button" className={closeButton} onClick={onClose} aria-label="關閉">
              <XMarkIcon width={18} height={18} aria-hidden="true" />
            </button>
          </div>
          <p className={bodyText}>
            認領後，這個活動會出現在你的「我的投稿」，之後由你編輯和送出。第一次登入會自動建立帳號，不用再註冊。
          </p>
          {errorMessage && (
            <div role="alert" className={errorNote}>
              {errorMessage}
            </div>
          )}
          {isInAppBrowser && (
            <div className={errorNote}>
              App 內建瀏覽器可能無法使用 Google
              登入。若登入沒有反應，請點右上角選單，選「用瀏覽器開啟」後再進行認領。
            </div>
          )}
          <div>
            <GoogleLoginButton onSuccess={onSignedIn} />
            <TermsNote />
          </div>
        </DialogPanel>
      </div>
    </Dialog>
  );
}

interface ClaimConfirmDialogProps {
  open: boolean;
  eventTitle: string;
  accountEmail: string;
  claiming: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

// 確認認領（畫布 ⑧）：沒有備註欄
export function ClaimConfirmDialog({
  open,
  eventTitle,
  accountEmail,
  claiming,
  onClose,
  onConfirm,
}: ClaimConfirmDialogProps) {
  const handleClose = () => {
    if (!claiming) onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} className={dialogRoot}>
      <DialogBackdrop className={backdrop} />
      <div className={centerWrapper}>
        <DialogPanel className={confirmPanel}>
          <DialogTitle className={title}>確認認領「{eventTitle}」？</DialogTitle>
          <div className={accountRow}>
            <span aria-hidden="true" className={avatar} />
            <span className={accountText}>
              <b>以這個帳號認領</b>
              <br />
              <span className={css({ color: 'color.text.secondary' })}>{accountEmail}</span>
            </span>
          </div>
          <ul className={bulletList}>
            <li>活動會出現在你的「我的投稿」</li>
            <li>活動送出投稿後，會由團隊進行審核，通過後進行編輯不需再進行審核。</li>
          </ul>
          <div className={buttonRow}>
            <button
              type="button"
              className={previewButton({ variant: 'neutral' })}
              onClick={handleClose}
              disabled={claiming}
            >
              取消
            </button>
            <button
              type="button"
              className={previewButton({ variant: 'primary' })}
              onClick={onConfirm}
              disabled={claiming}
            >
              {claiming ? '認領中…' : '確認認領'}
            </button>
          </div>
        </DialogPanel>
      </div>
    </Dialog>
  );
}
