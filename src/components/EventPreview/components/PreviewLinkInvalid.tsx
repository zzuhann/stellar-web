import Link from 'next/link';
import { css } from '@/styled-system/css';
import { standaloneInner, standalonePage } from './styles';

const inner = css({ gap: '4', paddingTop: '20' });

const title = css({
  margin: 0,
  fontSize: '20px',
  lineHeight: '28px',
  fontWeight: 'bold',
  color: 'stellarBlue.700',
});

const contactLink = css({
  textStyle: 'bodySmall',
  color: 'color.link',
  padding: '2',
  '&:hover': { color: 'color.linkHover' },
});

// 連結已失效（畫布 ⑥）。已上架的連結不會到這裡（直接導到正式活動頁），所以沒有「前往正式活動頁」
export default function PreviewLinkInvalid() {
  return (
    <div className={standalonePage}>
      <main className={`${standaloneInner} ${inner}`}>
        <svg
          role="img"
          aria-label="連結已失效"
          width="64"
          height="64"
          viewBox="0 0 64 64"
          fill="none"
          stroke="var(--colors-stellar-blue-200)"
          strokeWidth="3"
          strokeLinecap="round"
        >
          <path d="M27 37l-4 4a8 8 0 0 1-11-11l6-6a8 8 0 0 1 11 0" />
          <path d="M37 27l4-4a8 8 0 0 1 11 11l-6 6a8 8 0 0 1-11 0" />
          <path d="M14 14l36 36" />
        </svg>
        <h1 className={title}>這個連結已失效</h1>
        <Link href="/contact" prefetch={false} className={contactLink}>
          如果有疑問，可以聯絡我們
        </Link>
      </main>
    </div>
  );
}
