import { HydrationBoundary, QueryClient, dehydrate } from '@tanstack/react-query';
import HomePage from '@/components/HomePage';
import HomeHero from '@/components/HomePage/components/HomeHero';
import { getWeekStart, getWeekEnd, formatDateForAPI } from '@/utils/weekHelpers';
import {
  birthdayArtistsQuery,
  topArtistsQuery,
  trendingEventsQuery,
  weeklyEventsQuery,
} from '@/hooks/homeQueries';
import { Suspense } from 'react';
import Loading from '@/components/Loading';
import type { Metadata } from 'next';
import { css } from '@/styled-system/css';

export const revalidate = 3600;

const pageContainer = css({
  minHeight: '100vh',
  background: 'color.background.primary',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
});

const mainContainer = css({
  maxWidth: '600px',
  paddingTop: '25',
  paddingX: '8',
  paddingBottom: '10',
  margin: '0 auto',
  width: '100%',
  display: 'flex',
  flexDirection: 'column',
  // + TopArtistsSection's own marginTop (5) ≈ the design system's section spacing (spacing-8)
  gap: '3',
  '@media (min-width: 768px)': {
    paddingX: '6',
    paddingBottom: '15',
  },
});

export const metadata: Metadata = {
  alternates: {
    canonical: 'https://www.stellar-zone.com/',
  },
};

export default async function Home() {
  const queryClient = new QueryClient();

  // 計算當前週的日期範圍
  const now = new Date();
  const weekStart = getWeekStart(now);
  const weekEnd = getWeekEnd(weekStart);
  const startDate = formatDateForAPI(weekStart);
  const endDate = formatDateForAPI(weekEnd);

  // 對於 events，從今天開始（避免顯示已結束的活動）
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const eventStartDate = today.toISOString();
  const endDateISO = new Date(weekEnd.getTime() + 24 * 60 * 60 * 1000 - 1).toISOString();

  // Fire and forget — short staleTime (5 min), client will fetch on its own
  queryClient.prefetchQuery(birthdayArtistsQuery(startDate, endDate));
  queryClient.prefetchQuery(weeklyEventsQuery(eventStartDate, endDateISO));

  // Await for above-the-fold image URLs to land in HTML
  await Promise.all([
    queryClient.prefetchQuery(trendingEventsQuery(10)),
    queryClient.prefetchQuery(topArtistsQuery(50)),
  ]);

  return (
    <main className={pageContainer} id="main-content">
      <div className={mainContainer}>
        {/* Outside Suspense: HomePage uses useSearchParams, which makes everything inside the boundary client-only */}
        <HomeHero />
        <HydrationBoundary state={dehydrate(queryClient)}>
          <Suspense fallback={<Loading />}>
            <HomePage />
          </Suspense>
        </HydrationBoundary>
      </div>
    </main>
  );
}
