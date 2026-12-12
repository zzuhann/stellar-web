'use client';

import { useRef } from 'react';
import { useSearchModalStore } from '@/store/useSearchModalStore';

export default function AboutSearchButton({ className }: { className: string }) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const open = useSearchModalStore((state) => state.open);

  return (
    <button
      ref={buttonRef}
      type="button"
      className={className}
      aria-haspopup="dialog"
      onClick={() => open('about_page', buttonRef)}
    >
      馬上搜尋
    </button>
  );
}
