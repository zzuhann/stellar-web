import { css } from '@/styled-system/css';
import { previewButton } from './styles';

const bar = css({
  position: 'fixed',
  left: 0,
  right: 0,
  bottom: 0,
  zIndex: 30,
  background: 'white',
  borderTop: '1px solid',
  borderTopColor: 'color.border.light',
  boxShadow: '0 -2px 8px rgba(0, 0, 0, 0.06)',
});

const barInner = css({
  maxWidth: '500px',
  marginX: 'auto',
  paddingTop: '3',
  paddingX: '4',
  paddingBottom: 'calc(token(spacing.5) + env(safe-area-inset-bottom))',
  display: 'flex',
  flexDirection: 'column',
  gap: '2.5',
});

const hint = css({
  textStyle: 'caption',
  color: 'color.text.secondary',
  textAlign: 'center',
  margin: 0,
});

interface PreviewActionBarProps {
  onClaim: () => void;
  onPublish: () => void;
}

// 預覽頁底部：「我要自己編輯」「直接上架」（畫布 ⑤）
export default function PreviewActionBar({ onClaim, onPublish }: PreviewActionBarProps) {
  return (
    <div className={bar}>
      <div className={barInner}>
        <p className={hint}>資料未齊？</p>
        <button type="button" className={previewButton({ variant: 'outline' })} onClick={onClaim}>
          我要自己編輯
        </button>
        <button
          type="button"
          className={previewButton({ variant: 'primary', size: 'lg' })}
          onClick={onPublish}
        >
          直接上架
        </button>
      </div>
    </div>
  );
}
