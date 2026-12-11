'use client';

import { useEffect, useRef, useState } from 'react';
import { css } from '@/styled-system/css';

type StatCounterProps = {
  target: number;
  suffix?: string;
  label: string;
  duration?: number;
};

const wrapper = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '1',
  alignItems: 'center',
});

const numberStyle = css({
  textStyle: 'h1',
  color: 'color.text.primary',
  lineHeight: '1',
});

const labelStyle = css({
  textStyle: 'caption',
  color: 'color.text.secondary',
  letterSpacing: '0.05em',
});

const StatCounter = ({ target, suffix = '', label, duration = 1500 }: StatCounterProps) => {
  // SSR renders the real number so crawlers and link previews never see "0+"
  const [count, setCount] = useState(target);
  const [started, setStarted] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // Only animate when offscreen on load, so the visible number never resets to 0
    if (el.getBoundingClientRect().top < window.innerHeight) return;
    setCount(0);

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStarted(true);
          observer.disconnect();
        }
      },
      { threshold: 0.5 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!started) return;

    let raf: number;
    const startTime = performance.now();

    const animate = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(eased * target));
      if (progress < 1) raf = requestAnimationFrame(animate);
    };

    raf = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(raf);
  }, [started, target, duration]);

  return (
    <div ref={ref} className={wrapper}>
      <span className={numberStyle}>
        {count.toLocaleString('en-US')}
        {suffix}
      </span>
      <span className={labelStyle}>{label}</span>
    </div>
  );
};

export default StatCounter;
