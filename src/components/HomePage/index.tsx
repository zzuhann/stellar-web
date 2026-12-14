'use client';

import { useRef } from 'react';
import { QueryStateProvider } from '@/hooks/useQueryStateContext';
import WeekNavigation from '@/components/HomePage/components/WeekNavigation';
import BirthdayTab from '@/components/HomePage/components/BirthdayTab';
import EventsTab from '@/components/HomePage/components/EventsTab';
import useWeekNavigation from './hook/useWeekNavigation';
import useTabState from './hook/useTabState';
import useWeeklyEvents from './hook/useWeeklyEvents';
import useBirthdayArtists from './hook/useBirthdayArtists';
import { css } from '@/styled-system/css';
import TrendingEventsSection from '@/components/HomePage/components/TrendingEventsSection';
import ReservationSection from '@/components/HomePage/components/ReservationSection';
import TopArtistsSection from '@/components/HomePage/components/TopArtistsSection';
import HomeVenuesSection from '@/components/HomePage/components/HomeVenuesSection';
import useSearchModalTrigger from '@/hooks/useSearchModalTrigger';

const contentWrapper = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '4',
});

const HEADER_HEIGHT = 70;

function HomePageContent() {
  const { ref: searchTriggerRef, openSearch: onSearchClick } =
    useSearchModalTrigger<HTMLButtonElement>('search_section');
  const weekSectionRef = useRef<HTMLElement>(null);

  const { currentWeekStart, goToPreviousWeek, goToNextWeek, isCurrentWeek, currentWeekEnd } =
    useWeekNavigation();

  const { activeTab, handleTabChange } = useTabState();

  const scrollToWeekSection = () => {
    if (!weekSectionRef.current) return;
    const top = weekSectionRef.current.getBoundingClientRect().top + window.scrollY - HEADER_HEIGHT;
    window.scrollTo({ top, behavior: 'smooth' });
  };

  const onTabChange = (tab: 'birthday' | 'events') => {
    handleTabChange(tab);
    scrollToWeekSection();
  };

  const handlePreviousWeek = (tab: 'birthday' | 'events') => {
    goToPreviousWeek(tab);
    scrollToWeekSection();
  };

  const handleNextWeek = () => {
    goToNextWeek();
    scrollToWeekSection();
  };

  const { weekBirthdayArtists, isLoading: isArtistsLoading } = useBirthdayArtists();
  const { weeklyEvents, isLoading: isEventsLoading } = useWeeklyEvents();

  return (
    <section className={contentWrapper} aria-label="首頁">
      {/* 擁有最多生咖的藝人 */}
      <TopArtistsSection />

      {/* 熱門生咖、生日應援 */}
      <TrendingEventsSection />

      {/* 預約中・即將開放（client 端依當下時間重算） */}
      <ReservationSection />

      {/* 隨機探索生咖場地 */}
      <HomeVenuesSection />

      <section aria-label="每週壽星與生日應援" ref={weekSectionRef}>
        <WeekNavigation
          currentWeekStart={currentWeekStart}
          currentWeekEnd={currentWeekEnd}
          isCurrentWeek={isCurrentWeek}
          activeTab={activeTab}
          onPreviousWeek={handlePreviousWeek}
          onNextWeek={handleNextWeek}
          onTabChange={onTabChange}
        />

        {activeTab === 'birthday' && (
          <div role="tabpanel" id="birthday-panel" aria-labelledby="birthday-tab">
            <BirthdayTab
              artists={weekBirthdayArtists}
              loading={isArtistsLoading}
              onSearchClick={onSearchClick}
              searchTriggerRef={searchTriggerRef}
            />
          </div>
        )}

        {activeTab === 'events' && (
          <div role="tabpanel" id="events-panel" aria-labelledby="events-tab">
            <EventsTab events={weeklyEvents} loading={isEventsLoading} />
          </div>
        )}
      </section>
    </section>
  );
}

export default function HomePage() {
  return (
    <QueryStateProvider>
      <HomePageContent />
    </QueryStateProvider>
  );
}
