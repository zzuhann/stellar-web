import Link from 'next/link';
import { css } from '@/styled-system/css';

const termsText = css({
  textStyle: 'caption',
  color: 'color.text.tertiary',
  textAlign: 'center',
  marginTop: '3',
  '& a': {
    color: 'color.text.secondary',
    textDecoration: 'underline',
  },
});

// 登入按鈕下方的條款同意文字（全站登入、認領活動登入共用）
export default function TermsNote() {
  return (
    <p className={termsText}>
      註冊/登入後即代表您同意我們的{' '}
      <Link href="/terms" target="_blank" prefetch={false}>
        服務條款
      </Link>{' '}
      及{' '}
      <Link href="/privacy" target="_blank" prefetch={false}>
        隱私權政策
      </Link>
    </p>
  );
}
