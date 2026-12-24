'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQuery } from '@tanstack/react-query';
import EventDetail from '@/components/EventDetail';
import Loading from '@/components/Loading';
import ApiErrorState from '@/components/ui/ApiErrorState';
import { eventsApi, getApiErrorCode, getApiErrorStatus, handleApiError } from '@/lib/api';
import { ERROR_CODE_MESSAGES } from '@/lib/api/errorCodes';
import { auth } from '@/lib/firebase';
import { useAuth } from '@/lib/auth-context';
import { revalidatePublicPagesAndWait } from '@/lib/revalidate';
import showToast from '@/lib/toast';
import queryKey from '@/hooks/queryKey';
import { useIsInAppBrowser } from '@/hooks/useIsInAppBrowser';
import {
  trackClaimComplete,
  trackClaimStart,
  trackPreviewPublish,
  trackPreviewPublishCancel,
  trackPreviewPublishStart,
  trackPreviewView,
  type PreviewPublishTrigger,
} from '@/lib/analytics/preview';
import { css } from '@/styled-system/css';
import PreviewNotice from './components/PreviewNotice';
import PreviewActionBar from './components/PreviewActionBar';
import PublishCountdown from './components/PublishCountdown';
import PreviewLinkInvalid from './components/PreviewLinkInvalid';
import { ClaimConfirmDialog, ClaimLoginSheet } from './components/ClaimDialogs';

const errorWrapper = css({
  paddingTop: '100px',
  paddingX: '4',
  maxWidth: '500px',
  marginX: 'auto',
});

type ClaimStep = 'login' | 'confirm' | null;

interface EventPreviewClientProps {
  eventId: string;
  previewKey: string;
}

// Where the host lands after claiming: the normal edit page, with the claim notice on top
export function claimedEditPath(eventId: string): string {
  return `/submit-event?edit=${encodeURIComponent(eventId)}&claimed=1`;
}

export function publishedEventPath(id: string, slug: string | null | undefined): string {
  return `/event/${encodeURIComponent(slug || id)}`;
}

export default function EventPreviewClient({ eventId, previewKey }: EventPreviewClientProps) {
  const router = useRouter();
  const { user, userData, loading: authLoading } = useAuth();
  const { isInAppBrowser } = useIsInAppBrowser();
  const [view, setView] = useState<'preview' | 'countdown'>('preview');
  const [claimStep, setClaimStep] = useState<ClaimStep>(null);
  const [claimError, setClaimError] = useState<string | null>(null);
  // While re-reading the link after a 409, hide the stale preview so its buttons can't be pressed
  const [rechecking, setRechecking] = useState(false);
  const viewTrackedRef = useRef(false);

  const isAdmin = userData?.role === 'admin';
  const hasKey = previewKey.length > 0;

  const preview = useQuery({
    queryKey: queryKey.eventPreview(eventId, previewKey),
    queryFn: () => eventsApi.getPreview(eventId, previewKey),
    enabled: hasKey,
    staleTime: 0,
    retry: (failureCount, error) => failureCount < 2 && getApiErrorStatus(error) !== 429,
  });

  const linkState = !hasKey ? 'invalid' : preview.data?.state;
  const event = preview.data?.state === 'valid' ? preview.data.event : null;

  // publish/claim answered 409: re-read the link, so "already published" (e.g. from another tab)
  // redirects to the event page and only a truly dead link shows the invalid page
  const recheckLink = async () => {
    setView('preview');
    setClaimStep(null);
    setRechecking(true);
    const { data, isSuccess } = await preview.refetch();
    setRechecking(false);
    // Still valid (e.g. a brief race): say it failed instead of silently resetting.
    // A failed refetch is left to the ApiErrorState below.
    if (isSuccess && data.state === 'valid') showToast.error('操作沒有完成，請重新整理頁面後再試');
  };

  const publishMutation = useMutation({
    mutationFn: (trigger: PreviewPublishTrigger) =>
      eventsApi.publishPreview(eventId, previewKey).then((result) => ({ result, trigger })),
    onSuccess: async ({ result, trigger }) => {
      trackPreviewPublish(isAdmin, eventId, trigger);
      await revalidatePublicPagesAndWait();
      showToast.success('活動已上架');
      router.replace(publishedEventPath(result.id, result.slug));
    },
    onError: (error) => {
      if (getApiErrorCode(error) === 'PREVIEW_LINK_INVALID') {
        void recheckLink();
        return;
      }
      showToast.error(handleApiError(error, '上架失敗，請稍後再試'));
      setView('preview');
    },
  });

  const claimMutation = useMutation({
    mutationFn: () => eventsApi.claimPreview(eventId, previewKey),
    onSuccess: (result) => {
      trackClaimComplete(isAdmin, eventId);
      setClaimStep(null);
      showToast.success('認領成功');
      router.push(claimedEditPath(result.id));
    },
    onError: (error) => {
      const code = getApiErrorCode(error);
      if (code === 'PREVIEW_LINK_INVALID') {
        void recheckLink();
        return;
      }
      if (code === 'PREVIEW_CLAIM_GOOGLE_REQUIRED') {
        setClaimError('認領活動需要 Google 帳號，請登入 Google。');
        setClaimStep('login');
        return;
      }
      // 401: the api client already signed out and opened the login modal
      setClaimStep(null);
      if (getApiErrorStatus(error) !== 401) {
        showToast.error(handleApiError(error, '認領失敗，請稍後再試'));
      }
    },
  });

  const handleClaimStart = () => {
    // The backend refuses admin claims; say it up front instead of after Google + confirm
    if (isAdmin) {
      showToast.error(ERROR_CODE_MESSAGES.PREVIEW_CLAIM_ADMIN);
      return;
    }
    trackClaimStart(isAdmin, eventId);
    setClaimError(null);
    // Guests (anonymous sign-in) must switch to Google first
    setClaimStep(user && !user.isAnonymous ? 'confirm' : 'login');
  };

  const handlePublishStart = () => {
    trackPreviewPublishStart(isAdmin, eventId);
    setView('countdown');
  };

  const handlePublish = (trigger: PreviewPublishTrigger) => {
    if (publishMutation.isPending) return;
    publishMutation.mutate(trigger);
  };

  const handleCancelPublish = (secondsLeft: number) => {
    trackPreviewPublishCancel(isAdmin, eventId, secondsLeft);
    setView('preview');
  };

  // preview_view once per page, after auth settles so a signed-in admin is never counted
  useEffect(() => {
    if (viewTrackedRef.current || authLoading || !linkState) return;
    viewTrackedRef.current = true;
    trackPreviewView(isAdmin, eventId, linkState);
  }, [authLoading, linkState, isAdmin, eventId]);

  useEffect(() => {
    if (preview.data?.state === 'published') {
      router.replace(publishedEventPath(preview.data.id, preview.data.slug));
    }
  }, [preview.data, router]);

  if (linkState === 'invalid') {
    return <PreviewLinkInvalid />;
  }

  if (preview.isError) {
    return (
      <div className={errorWrapper}>
        <ApiErrorState
          message={handleApiError(preview.error, '預覽載入失敗，請稍後再試')}
          onRetry={() => preview.refetch()}
        />
      </div>
    );
  }

  // Wait for auth too: until the role is known an admin would look like a host (claim, GA)
  if (!event || rechecking || authLoading) {
    return <Loading description="載入中..." style={{ height: '100vh' }} />;
  }

  return (
    <>
      <EventDetail
        event={event}
        preview={{
          top: <PreviewNotice />,
          bottomBar: <PreviewActionBar onClaim={handleClaimStart} onPublish={handlePublishStart} />,
        }}
      />
      <ClaimLoginSheet
        open={claimStep === 'login'}
        errorMessage={claimError}
        isInAppBrowser={isInAppBrowser}
        onClose={() => setClaimStep(null)}
        onSignedIn={() => {
          setClaimError(null);
          setClaimStep('confirm');
        }}
      />
      <ClaimConfirmDialog
        open={claimStep === 'confirm'}
        eventTitle={event.title}
        accountEmail={user?.email ?? auth.currentUser?.email ?? ''}
        claiming={claimMutation.isPending}
        onClose={() => setClaimStep(null)}
        onConfirm={() => claimMutation.mutate()}
      />
      {/* Over the preview, so the host keeps their scroll position on 等一下 */}
      {view === 'countdown' && (
        <PublishCountdown
          eventTitle={event.title}
          publishing={publishMutation.isPending || publishMutation.isSuccess}
          onPublish={handlePublish}
          onCancel={handleCancelPublish}
        />
      )}
    </>
  );
}
