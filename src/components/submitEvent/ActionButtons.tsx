import { EventSubmissionFormData } from '@/lib/validations';
import { css, cva } from '@/styled-system/css';
import { useRouter } from 'next/navigation';
import { FieldErrors, UseFormHandleSubmit } from 'react-hook-form';

const buttonGroup = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '3',
  paddingTop: '6',
  '@media (min-width: 480px)': {
    flexDirection: 'row',
    gap: '4',
  },
});

const button = cva({
  base: {
    paddingY: '4',
    paddingX: '6',
    borderRadius: 'radius.lg',
    textStyle: 'body',
    fontWeight: 'semibold',
    transition: 'background 0.2s ease, border-color 0.2s ease, opacity 0.2s ease',
    cursor: 'pointer',
    border: '1px solid',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '2',
    flex: '1',
    '&:disabled': {
      cursor: 'not-allowed',
      transform: 'none',
      boxShadow: 'none',
    },
    '&:focus-visible': {
      outline: '2px solid',
      outlineColor: 'color.primary',
      outlineOffset: '2px',
    },
  },
  variants: {
    variant: {
      primary: {
        background: 'color.primary',
        borderColor: 'color.primary',
        color: 'white',
        '&:disabled': {
          background: 'color.text.disabled',
          borderColor: 'color.text.disabled',
        },
      },
      secondary: {
        background: 'color.background.primary',
        borderColor: 'color.border.light',
        color: 'color.text.primary',
      },
    },
  },
});

const loadingSpinner = css({
  width: '16px',
  height: '16px',
  border: '2px solid transparent',
  borderTop: '2px solid white',
  borderRadius: 'radius.circle',
  animation: 'spin 1s linear infinite',
});

type ActionButtonsProps = {
  mode: 'create' | 'edit' | 'copy';
  currentStep: number;
  handleNextStep: () => void;
  handlePrevStep: () => void;
  onCancel?: () => void;
  createEventPending: boolean;
  updateEventPending: boolean;
  resubmitEventPending: boolean;
  handleSubmit: UseFormHandleSubmit<EventSubmissionFormData>;
  onSubmit: (data: EventSubmissionFormData) => void;
  onInvalidSubmit: (errors: FieldErrors<EventSubmissionFormData>) => void;
  existingEventStatus: 'approved' | 'rejected' | 'pending';
  // First visit after claiming an imported event: the submit reads like create mode
  // (送出投稿 / 投稿中...) while still saving through the edit endpoint
  fromClaim?: boolean;
  // Same case: the left button deletes the event instead of cancelling (a host who
  // claimed it and backs out does not want it)
  onDelete?: () => void;
};

const ActionButtons = ({
  mode,
  currentStep,
  handleNextStep,
  handlePrevStep,
  onCancel,
  createEventPending,
  updateEventPending,
  resubmitEventPending,
  handleSubmit,
  onSubmit,
  onInvalidSubmit,
  existingEventStatus,
  fromClaim = false,
  onDelete,
}: ActionButtonsProps) => {
  const router = useRouter();

  return (
    <div className={buttonGroup}>
      {mode === 'create' && currentStep === 1 ? (
        // 第一步：下一步按鈕
        <>
          <button
            className={button({ variant: 'secondary' })}
            type="button"
            onClick={onCancel || (() => router.push('/'))}
          >
            取消
          </button>
          <button className={button({ variant: 'primary' })} type="button" onClick={handleNextStep}>
            下一步
          </button>
        </>
      ) : mode === 'create' && currentStep === 2 ? (
        // 第二步：上一步 + 送出按鈕
        <>
          <button
            className={button({ variant: 'secondary' })}
            type="button"
            onClick={handlePrevStep}
          >
            上一步
          </button>
          <button
            className={button({ variant: 'primary' })}
            type="button"
            disabled={createEventPending}
            onClick={handleSubmit(onSubmit, onInvalidSubmit)}
          >
            {createEventPending ? (
              <>
                <div className={loadingSpinner} role="status" aria-live="polite">
                  <span className="sr-only">載入中</span>
                </div>
                投稿中...
              </>
            ) : (
              '送出投稿'
            )}
          </button>
        </>
      ) : mode === 'copy' ? (
        // 複製模式：取消 + 送出投稿
        <>
          <button
            className={button({ variant: 'secondary' })}
            type="button"
            onClick={onCancel || (() => router.push('/'))}
          >
            取消
          </button>
          <button
            className={button({ variant: 'primary' })}
            type="button"
            disabled={createEventPending}
            onClick={handleSubmit(onSubmit, onInvalidSubmit)}
          >
            {createEventPending ? (
              <>
                <div className={loadingSpinner} role="status" aria-live="polite">
                  <span className="sr-only">載入中</span>
                </div>
                投稿中...
              </>
            ) : (
              '送出投稿'
            )}
          </button>
        </>
      ) : (
        // 編輯模式：原有的按鈕（認領後第一次進來，左邊是「刪除」）
        <>
          {onDelete ? (
            <button
              className={button({ variant: 'secondary' })}
              type="button"
              disabled={updateEventPending}
              onClick={onDelete}
            >
              刪除
            </button>
          ) : (
            <button
              className={button({ variant: 'secondary' })}
              type="button"
              onClick={onCancel || (() => router.push('/'))}
            >
              取消
            </button>
          )}
          <button
            className={button({ variant: 'primary' })}
            type="button"
            disabled={updateEventPending || resubmitEventPending}
            onClick={handleSubmit(onSubmit, onInvalidSubmit)}
          >
            {updateEventPending ? (
              <>
                <div className={loadingSpinner} role="status" aria-live="polite">
                  <span className="sr-only">載入中</span>
                </div>
                {fromClaim ? '投稿中...' : '更新中...'}
              </>
            ) : resubmitEventPending ? (
              <>
                <div className={loadingSpinner} role="status" aria-live="polite">
                  <span className="sr-only">載入中</span>
                </div>
                重新送出審核中...
              </>
            ) : existingEventStatus === 'rejected' ? (
              '重新送審'
            ) : fromClaim ? (
              '送出投稿'
            ) : (
              '更新'
            )}
          </button>
        </>
      )}
    </div>
  );
};

export default ActionButtons;
