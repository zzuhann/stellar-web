'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { useSearchModalStore } from '@/store/useSearchModalStore';

// A real link to the homepage search, upgraded to open the modal once hydrated (no-JS and crawlers keep the link).
export default function AboutSearchButton({ className }: { className: string }) {
  const linkRef = useRef<HTMLAnchorElement>(null);
  const open = useSearchModalStore((state) => state.open);

  return (
    <Link
      ref={linkRef}
      href="/"
      className={className}
      aria-haspopup="dialog"
      // onNavigate (not onClick) leaves Cmd/Ctrl+click opening / in a new tab
      onNavigate={(e) => {
        e.preventDefault();
        open('about_page', linkRef);
      }}
    >
      馬上搜尋
    </Link>
  );
}
