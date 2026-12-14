'use client';

import Link from 'next/link';
import useSearchModalTrigger from '@/hooks/useSearchModalTrigger';

// A real link to the homepage search, upgraded to open the modal once hydrated (no-JS and crawlers keep the link).
export default function AboutSearchButton({ className }: { className: string }) {
  const { ref, openSearch } = useSearchModalTrigger<HTMLAnchorElement>('about_page');

  return (
    <Link
      ref={ref}
      href="/"
      className={className}
      aria-haspopup="dialog"
      // onNavigate (not onClick) leaves Cmd/Ctrl+click opening / in a new tab
      onNavigate={(e) => {
        e.preventDefault();
        openSearch();
      }}
    >
      馬上搜尋
    </Link>
  );
}
