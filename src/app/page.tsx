import { HydrationBoundary, QueryClient, dehydrate } from '@tanstack/react-query';
import HomePage from '@/components/HomePage';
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

export const revalidate = 3600;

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
    <HydrationBoundary state={dehydrate(queryClient)}>
      <Suspense fallback={<Loading style={{ height: '100dvh' }} />}>
        <HomePage />
      </Suspense>
    </HydrationBoundary>
  );
}
