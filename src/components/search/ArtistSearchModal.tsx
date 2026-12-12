'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { MagnifyingGlassIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { useArtistSearch } from '@/hooks/useArtistSearch';
import { useVenueSearch, VENUE_SEARCH_LIMIT } from '@/hooks/useVenueSearch';
import { useDebounce } from '@/hooks/useDebounce';
import { useScrollLock } from '@/hooks/useScrollLock';
import { useFocusTrap } from '@/hooks/useFocusTrap';
import ArtistCardLink from '../ArtistCard/ArtistCardLink';
import SubmitArtistResultCard from './SubmitArtistResultCard';
import VenueSearchResults, { sectionHeading } from './VenueSearchResults';
import { useAuth } from '@/lib/auth-context';
import EmptyState from '../EmptyState';
import CTAButton from '../CTAButton';
import Loading from '../Loading';
import { css, cva } from '@/styled-system/css';
import { sendGAEvent } from '@next/third-parties/google';
import { SearchModalEntryPoint } from '@/store/useSearchModalStore';
import { trackClickSearchVenueDetail, trackClickSearchVenueListCta } from '@/lib/analytics/venues';
import type { Venue } from '@/types';

const modalOverlay = cva({
  base: {
    position: 'fixed',
    inset: 0,
    background: 'alpha.black.50',
    zIndex: 1000,
    display: 'flex',
    alignItems: 'flex-end',
    justifyContent: 'center',
    transition: 'opacity 0.3s ease-out, visibility 0.3s ease-out',
    '@media (min-width: 768px)': {
      alignItems: 'center',
    },
  },
  variants: {
    isOpen: {
      true: {
        opacity: 1,
        visibility: 'visible',
      },
      false: {
        opacity: 0,
        visibility: 'hidden',
      },
    },
  },
});

const modalContent = cva({
  base: {
    background: 'color.background.primary',
    width: '100%',
    maxWidth: '600px',
    height: '80vh',
    borderRadius: '16px 16px 0 0',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
    transition: 'transform 0.3s cubic-bezier(0.32, 0.72, 0, 1)',
    '@media (min-width: 768px)': {
      borderRadius: '16px',
      margin: '0 16px',
      minHeight: '60vh',
      maxHeight: '80vh',
      transition: 'transform 0.3s cubic-bezier(0.32, 0.72, 0, 1)',
    },
  },
  variants: {
    isOpen: {
      true: {
        transform: 'translateY(0)',
        '@media (min-width: 768px)': {
          transform: 'scale(1) translateY(0)',
        },
      },
      false: {
        transform: 'translateY(100%)',
        '@media (min-width: 768px)': {
          transform: 'scale(0.95) translateY(20px)',
        },
      },
    },
  },
});

const modalHeader = css({
  padding: '5',
  borderBottom: '1px solid',
  borderBottomColor: 'color.border.light',
  display: 'flex',
  alignItems: 'center',
  gap: '4',
  minWidth: 0,
  '@media (max-width: 480px)': {
    padding: '4',
    gap: '3',
  },
});

const closeButton = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '32px',
  height: '32px',
  minWidth: '32px',
  borderRadius: 'radius.md',
  color: 'color.text.secondary',
  cursor: 'pointer',
  transition: 'background 0.2s ease, color 0.2s ease',
  flexShrink: 0,
  '&:hover': {
    background: 'color.background.secondary',
    color: 'color.text.primary',
  },
});

const searchInputContainer = css({
  flex: 1,
  minWidth: 0,
  position: 'relative',
  display: 'flex',
  alignItems: 'center',
  gap: '3',
  background: 'color.background.secondary',
  border: '1px solid',
  borderColor: 'color.border.light',
  borderRadius: 'radius.lg',
  paddingY: '3',
  paddingX: '4',
  '& svg': {
    width: '20px',
    height: '20px',
    color: 'color.text.secondary',
    flexShrink: 0,
  },
  '@media (max-width: 480px)': {
    gap: '2',
  },
});

const searchInput = css({
  flex: 1,
  minWidth: 0,
  background: 'transparent',
  border: 'none',
  color: 'color.text.primary',
  textStyle: 'body',
  outline: 'none',
  '&::placeholder': {
    color: 'color.text.secondary',
  },
});

const resultsContainer = css({
  flex: 1,
  overflowY: 'auto',
  paddingX: '5',
  paddingBottom: '5',
  paddingTop: '0',
  minHeight: 0,
  position: 'relative',
});

const artistList = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '2',
  marginTop: '4',
  marginBottom: '4',
});

const addArtistLine = css({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  justifyContent: 'center',
  columnGap: '1',
  textStyle: 'bodySmall',
  color: 'color.text.secondary',
});

const addArtistLink = css({
  minHeight: '44px',
  paddingX: '1',
  textStyle: 'bodySmall',
  color: 'color.link',
  cursor: 'pointer',
  '&:hover': { color: 'color.linkHover', textDecoration: 'underline' },
  '&:focus-visible': { outline: '2px solid', outlineColor: 'color.primary', outlineOffset: '2px' },
});

// Must match modalOverlay/modalContent's 0.3s transition above so AuthModal opens after this modal has fully faded out.
const SEARCH_MODAL_EXIT_TRANSITION_MS = 300;

interface ArtistSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  triggerRef?: React.RefObject<HTMLElement | null>;
  // Null before the first open in this session, since GlobalSearchModal now mounts this eagerly to preload its chunk.
  entryPoint: SearchModalEntryPoint | null;
}

export default function ArtistSearchModal({
  isOpen,
  onClose,
  triggerRef,
  entryPoint,
}: ArtistSearchModalProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, loading: authLoading, toggleAuthModal } = useAuth();
  const [inputValue, setInputValue] = useState('');
  const debouncedSearchQuery = useDebounce(inputValue, 800);

  const {
    data: searchResults = [],
    isLoading: searchLoading,
    isSuccess: searchSuccess,
    fetchStatus: searchFetchStatus,
  } = useArtistSearch(debouncedSearchQuery);

  const isSubmitArtistEntry = entryPoint === 'submit_artist_page';
  const showResults = debouncedSearchQuery.trim().length > 0;
  const hasResults = searchResults.length > 0;

  // Gate on the entry point, not on data: a disabled query still returns its cache for 5 minutes.
  const venueQuery = useVenueSearch(debouncedSearchQuery, !isSubmitArtistEntry);
  // A failed or timed-out venue request is treated as "no venues", never shown as an error.
  // Cached data counts as settled (a background refetch must not block or hide it), like the artist side.
  const venueData = isSubmitArtistEntry ? undefined : venueQuery.data;
  const venueSettled = isSubmitArtistEntry || venueData !== undefined || venueQuery.isError;
  const venues = venueData?.venues.slice(0, VENUE_SEARCH_LIMIT) ?? [];
  // N comes from the response's total, not the (at most 3) venues returned.
  const venueTotal = venueData ? (venueData.pagination?.total ?? venueData.venues.length) : 0;
  const hasVenues = venues.length > 0;
  const venuePending = showResults && !venueSettled;

  useScrollLock(isOpen);

  // Focus trap with custom return focus element
  const focusTrapRef = useFocusTrap<HTMLDivElement>(isOpen, {
    returnFocusTo: triggerRef,
    disableAutoFocus: true, // We'll manually focus the search input
  });

  const searchInputRef = useRef<HTMLInputElement>(null);
  const authHandoffTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sentSearchTermsRef = useRef(new Set<string>());
  const sentOpenEventRef = useRef(false);

  // Clear input on any isOpen true->false flip (incl. external route-change closes) via useState, not a ref, per React's "adjusting state when a prop changes" pattern (refs can't be touched during render).
  const [previousIsOpen, setPreviousIsOpen] = useState(isOpen);
  if (previousIsOpen !== isOpen) {
    setPreviousIsOpen(isOpen);
    if (!isOpen && inputValue !== '') {
      setInputValue('');
    }
  }

  // Per modal session: focus once and reset dedupe, never on uid changes while open
  useEffect(() => {
    // Reset on close, not on open: StrictMode re-runs the open effect and would re-arm the event
    if (!isOpen) {
      sentOpenEventRef.current = false;
      return;
    }
    searchInputRef.current?.focus();
    sentSearchTermsRef.current.clear();
  }, [isOpen]);

  // One search_artist per open, sent once auth has resolved so a logged-in user isn't recorded as anonymous
  useEffect(() => {
    if (!isOpen || authLoading || sentOpenEventRef.current) return;
    sentOpenEventRef.current = true;
    sendGAEvent('event', 'search_artist', {
      event_page: pathname,
      user_id: user?.uid ?? '',
      content_id: '',
      entry_point: entryPoint,
    });
    // pathname/entryPoint/user are read when the event fires, not tracked
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, authLoading]);

  // GA4 recommended `search` event: search_term maps to the built-in Search term dimension, no custom definition needed
  const searchTerm = debouncedSearchQuery.trim().toLowerCase();
  // 'idle' excludes refetching and paused (offline, even with stale cache), which would report a wrong result_count
  const searchSettled = searchSuccess && searchFetchStatus === 'idle';
  const sendSearchEvent = () => {
    if (!searchTerm || !searchSettled) return;
    // The user already typed another term while this one waits out the debounce: the old term must not be sent
    if (!isSubmitArtistEntry && inputValue.trim().toLowerCase() !== searchTerm) return;
    // Once per term per modal session; case-only edits refetch under a new query key
    if (sentSearchTermsRef.current.has(searchTerm)) return;
    sentSearchTermsRef.current.add(searchTerm);
    sendGAEvent('event', 'search', {
      event_page: pathname,
      user_id: user?.uid ?? '',
      search_term: searchTerm,
      result_count: searchResults.length,
      // submit_artist_page never asks for venues; -1 = failed, timed out, or the user left before venues returned
      ...(isSubmitArtistEntry ? {} : { venue_count: venueData ? venueTotal : -1 }),
      entry_point: entryPoint,
    });
  };

  useEffect(() => {
    if (!isOpen || !venueSettled) return;
    sendSearchEvent();
    // Other values are read at the moment the queries settle
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchTerm, searchSettled, venueSettled]);

  // A user who leaves before the venue lookup returns would otherwise lose this term's search event. Closes that
  // do not go through handleClose (route change) are caught by the effect cleanup below.
  const latestSendSearchRef = useRef(sendSearchEvent);
  useEffect(() => {
    if (isOpen) latestSendSearchRef.current = sendSearchEvent;
  });
  useEffect(() => {
    if (!isOpen) return;
    return () => latestSendSearchRef.current();
  }, [isOpen]);

  const handleClose = () => {
    sendSearchEvent();
    onClose();
  };

  // Listener lives at document level so Escape closes the modal from any focused child (input, result card, or the CTA).
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        // Through the ref: a closure captured here would go stale as the input changes
        latestSendSearchRef.current();
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Cleanup runs both on unmount and before every pathname change, cancelling a pending handoff so AuthModal doesn't pop up after the user has already navigated away.
  useEffect(() => {
    return () => {
      if (authHandoffTimerRef.current) {
        clearTimeout(authHandoffTimerRef.current);
        authHandoffTimerRef.current = null;
      }
    };
  }, [pathname]);

  const handleAddArtistClick = () => {
    // A handoff is already scheduled (e.g. a double-click); toggleAuthModal flips a boolean, so a second call would close AuthModal and drop its redirect.
    if (authHandoffTimerRef.current) return;
    handleClose();
    if (!user) {
      // Delay past this modal's own exit transition, else its fading overlay covers AuthModal and useFocusTrap's rAF return-focus can steal back the focus AuthModal's autofocus just grabbed.
      authHandoffTimerRef.current = setTimeout(() => {
        authHandoffTimerRef.current = null;
        toggleAuthModal('/submit-artist');
      }, SEARCH_MODAL_EXIT_TRANSITION_MS);
    } else {
      router.push('/submit-artist');
    }
  };

  // A modified click keeps the browser default (new tab); a plain one closes first because the pathname may not change.
  const navigateFromResult = (event: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    handleClose();
    router.push(href);
  };

  const trackVenueClick = (venue: Venue, position: number) =>
    trackClickSearchVenueDetail({
      userId: user?.uid,
      venueId: venue.id,
      venueRegion: venue.region,
      listPosition: position,
      entryPoint,
      eventPage: pathname,
    });

  // Middle click fires auxclick, not click: track it and leave the browser default (new tab) alone
  const handleVenueAuxClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    venue: Venue,
    position: number
  ) => {
    if (event.button === 1) trackVenueClick(venue, position);
  };

  const handleViewAllAuxClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (event.button === 1) trackClickSearchVenueListCta({ eventPage: pathname });
  };

  const handleVenueClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    venue: Venue,
    position: number
  ) => {
    trackVenueClick(venue, position);
    navigateFromResult(event, `/venues/${venue.id}`);
  };

  const handleViewAllClick = (event: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    trackClickSearchVenueListCta({ eventPage: pathname });
    navigateFromResult(event, href);
  };

  const venueSection = hasVenues ? (
    <VenueSearchResults
      venues={venues}
      total={venueTotal}
      term={debouncedSearchQuery.trim()}
      onVenueClick={handleVenueClick}
      onViewAllClick={handleViewAllClick}
      onVenueAuxClick={handleVenueAuxClick}
      onViewAllAuxClick={handleViewAllAuxClick}
    />
  ) : null;

  const bottomCta = isSubmitArtistEntry ? (
    <CTAButton onClick={handleClose}>找不到，繼續填寫表單</CTAButton>
  ) : (
    <CTAButton onClick={handleAddArtistClick}>
      找不到嗎？
      <br />
      點擊前往新增 ✨
    </CTAButton>
  );

  return (
    <div
      className={modalOverlay({ isOpen })}
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-label="搜尋藝人"
      aria-hidden={!isOpen}
    >
      <div
        ref={focusTrapRef}
        className={modalContent({ isOpen })}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={modalHeader}>
          <div className={searchInputContainer}>
            <MagnifyingGlassIcon aria-hidden="true" />
            <input
              ref={searchInputRef}
              className={searchInput}
              type="text"
              placeholder="英文名稱/中文名稱/本名/團名"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              autoFocus
              aria-label="搜尋藝人"
            />
          </div>
          <button className={closeButton} onClick={handleClose} aria-label="關閉搜尋">
            <XMarkIcon aria-hidden="true" width={20} height={20} />
          </button>
        </div>

        <div className={resultsContainer}>
          {!showResults ? (
            <EmptyState
              icon="🔍"
              title="搜尋藝人、團體或角色"
              description="輸入名稱來尋找生日應援"
            />
          ) : searchLoading ? (
            <Loading
              description="搜尋中..."
              style={{ background: 'transparent', border: 'none' }}
            />
          ) : hasResults ? (
            <>
              {hasVenues && <h2 className={sectionHeading}>藝人</h2>}
              <div className={artistList}>
                {searchResults.map((artist) =>
                  isSubmitArtistEntry ? (
                    <SubmitArtistResultCard
                      key={artist.id}
                      artist={artist}
                      onBeforeNavigate={(source) => {
                        sendGAEvent('event', 'click_artist', {
                          event_page: pathname,
                          user_id: user?.uid ?? '',
                          content_id: artist.id,
                          entry_point: entryPoint,
                          ui_source: source,
                        });
                        handleClose();
                      }}
                    />
                  ) : (
                    <ArtistCardLink
                      key={artist.id}
                      artist={artist}
                      onBeforeNavigate={() => {
                        sendGAEvent('event', 'click_artist', {
                          event_page: pathname,
                          user_id: user?.uid ?? '',
                          content_id: artist.id,
                          entry_point: entryPoint,
                        });
                        handleClose();
                      }}
                    />
                  )
                )}
              </div>
              {venueSection}
              {bottomCta}
            </>
          ) : venuePending ? (
            <Loading
              description="搜尋中..."
              style={{ background: 'transparent', border: 'none' }}
            />
          ) : hasVenues ? (
            <>
              {venueSection}
              <p className={addArtistLine}>
                在找藝人嗎？
                <button type="button" className={addArtistLink} onClick={handleAddArtistClick}>
                  新增藝人
                </button>
              </p>
            </>
          ) : (
            <>
              <EmptyState
                icon="😔"
                title="找不到符合的結果"
                description="試試其他關鍵字、檢查拼寫是否正確"
              />
              {bottomCta}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
