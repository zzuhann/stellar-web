'use client';

import { useState, useEffect, useRef } from 'react';
import { useForm, FieldErrors } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { css } from '@/styled-system/css';
import { eventSubmissionSchema, EventSubmissionFormData } from '@/lib/validations';
import { useAuth } from '@/lib/auth-context';
import ArtistSelectionModal from '../forms/ArtistSelectionModal';
import ConfirmModal from '@/components/ui/ConfirmModal';
import { useRouter } from 'next/navigation';
import { CreateEventRequest, UpdateEventRequest, Artist, CoffeeEvent } from '@/types';
import showToast from '@/lib/toast';
import { firebaseTimestampToDate, dateToTaipeiDateString, dateToTaipeiTimeString } from '@/utils';
import { scrollToFirstErrorField } from '@/utils/formHelpers';
import { buildReservationPayload } from './reservationPayload';
import { buildDatetimePayload } from './datetimePayload';
import { EVENT_FORM_FIELD_ORDER } from './fieldOrder';
import StepIndicator from './StepIndicator';
import ChooseArtistSection from './ChooseArtistSection';
import EventInfoSection from './EventInfoSection';
import useCreateEventMutation from './hooks/useCreateEventMutation';
import usePreselectedArtist from './hooks/usePreselectedArtist';
import useUpdateEventMutation from './hooks/useUpdateEventMutation';
import useResubmitEventMutation from './hooks/useResubmitEventMutation';
import useDeleteEventMutation from '@/components/MySubmissions/hooks/useDeleteEventMutation';
import ActionButtons from './ActionButtons';

const formContainer = css({
  width: '100%',
  maxWidth: '800px',
  margin: '0 auto',
  background: 'color.background.primary',
  border: '1px solid',
  borderColor: 'color.border.light',
  borderRadius: 'radius.lg',
  boxShadow: 'shadow.md',
  padding: '8',
  '@media (min-width: 768px)': {
    padding: '10',
  },
});

const formHeader = css({
  textAlign: 'center',
  marginBottom: '8',
  paddingBottom: '6',
  borderBottom: '1px solid',
  borderBottomColor: 'color.border.light',
  '& h1': {
    textStyle: 'h2',
    color: 'color.text.primary',
    marginBottom: '2',
    marginTop: '0',
    marginX: '0',
    '@media (min-width: 768px)': {
      textStyle: 'h1',
    },
  },
  '& p': {
    textStyle: 'bodySmall',
    color: 'color.text.secondary',
    margin: 'unset',
    '@media (min-width: 768px)': {
      textStyle: 'body',
    },
  },
});

const form = css({
  minWidth: '0',
  border: '0',
  padding: '0',
  margin: '0',
  display: 'flex',
  flexDirection: 'column',
  gap: '6',
});

const emailSection = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '2',
  padding: '5',
  background: 'color.background.secondary',
  borderRadius: 'radius.lg',
  border: '1px solid',
  borderColor: 'color.border.light',
});

const emailSectionTitle = css({
  textStyle: 'bodySmall',
  fontWeight: 'medium',
  color: 'color.text.primary',
  margin: '0',
  '@media (min-width: 768px)': {
    textStyle: 'body',
  },
});

const emailSectionDesc = css({
  textStyle: 'caption',
  color: 'color.text.secondary',
  margin: '0',
});

const emailInput = css({
  width: '100%',
  paddingY: '3',
  paddingX: '4',
  border: '1px solid',
  borderColor: 'color.border.light',
  borderRadius: 'radius.lg',
  background: 'color.background.primary',
  color: 'color.text.primary',
  textStyle: 'body',
  transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
  '&::placeholder': {
    color: 'color.text.disabled',
  },
  '&:focus-visible': {
    outline: 'none',
    borderColor: 'color.primary',
    boxShadow: '0 0 0 3px var(--colors-alpha-primary-10)',
  },
});

const emailError = css({
  textStyle: 'caption',
  color: 'red.600',
  marginTop: '1',
  marginX: '0',
  marginBottom: '0',
});

const warningText = css({
  textStyle: 'bodySmall',
  color: 'red.600 !important',
  margin: 'unset',
  marginTop: '2 !important',
  '@media (min-width: 768px)': {
    textStyle: 'body',
  },
});

const claimNotice = css({
  marginTop: '3',
  marginBottom: '3',
  background: 'color.info.background',
  border: '1px solid',
  borderColor: 'color.info.border',
  borderRadius: 'radius.lg',
  paddingY: '2.5',
  paddingX: '3.5',
  textStyle: 'caption',
  lineHeight: '1.55',
  color: 'color.info.text',
});

interface EventSubmissionFormProps {
  mode?: 'create' | 'edit' | 'copy';
  existingEvent?: CoffeeEvent;
  onSuccess?: (event: CoffeeEvent) => void;
  onCancel?: () => void;
  // Create mode only: artist to preselect from ?artistId=
  preselectArtistId?: string;
  entryPoint?: 'submit_artist_page';
  // Edit mode only: the host just claimed this imported event from its preview link
  fromClaim?: boolean;
}

function EventSubmissionForm({
  mode = 'create',
  existingEvent,
  onSuccess,
  onCancel,
  preselectArtistId,
  fromClaim = false,
  entryPoint,
}: EventSubmissionFormProps) {
  // 步驟：edit/copy mode直接跳到第二步，create mode 從第一步開始
  const [currentStep, setCurrentStep] = useState(mode === 'edit' || mode === 'copy' ? 2 : 1);
  const [locationCoordinates, setLocationCoordinates] = useState<{
    lat: number;
    lng: number;
  } | null>(existingEvent?.location.coordinates || null);
  const [locationAddress, setLocationAddress] = useState(existingEvent?.location.address || '');
  const [locationCity, setLocationCity] = useState(existingEvent?.location.city || '');
  const [locationPlaceId, setLocationPlaceId] = useState<string | undefined>(
    existingEvent?.location.placeId
  );
  const [artistSelectionModalOpen, setArtistSelectionModalOpen] = useState(false);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [pendingSubmitData, setPendingSubmitData] = useState<EventSubmissionFormData | null>(null);
  const [submitterEmail, setSubmitterEmail] = useState('');
  const [submitterEmailError, setSubmitterEmailError] = useState('');
  const [selectedArtists, setSelectedArtists] = useState<Artist[]>(() => {
    if (existingEvent?.artists) {
      // 將 CoffeeEvent.artists 轉換為 Artist 格式（用於顯示）
      return existingEvent.artists.map((artist) => ({
        id: artist.id,
        stageName: artist.name,
        realName: undefined,
        profileImage: artist.profileImage,
        status: 'approved' as const,
        createdBy: '',
        createdAt: {
          _seconds: 0,
          _nanoseconds: 0,
        },
        updatedAt: {
          _seconds: 0,
          _nanoseconds: 0,
        },
      }));
    }
    return [];
  });
  const [mainImageUrl, setMainImageUrl] = useState<string>(existingEvent?.mainImage || '');
  const [detailImageUrls, setDetailImageUrls] = useState<string[]>(() => {
    if (existingEvent?.detailImage) {
      return Array.isArray(existingEvent.detailImage)
        ? existingEvent.detailImage
        : [existingEvent.detailImage];
    }
    return [];
  });
  const { user } = useAuth();
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
    setValue,
    control,
  } = useForm<EventSubmissionFormData>({
    resolver: zodResolver(eventSubmissionSchema),
    // 關掉預設聚焦行為，改由 handleInvalidSubmit + fieldRefs 統一處理捲動/聚焦（涵蓋自訂元件）
    shouldFocusError: false,
    defaultValues: existingEvent
      ? {
          title: existingEvent.title,
          description: existingEvent.description,
          addressName: existingEvent.location.name,
          startDate: dateToTaipeiDateString(firebaseTimestampToDate(existingEvent.datetime.start)),
          // The stored end of an untilGone event is a synthetic takedown date, not a real end date
          endDate: dateToTaipeiDateString(
            firebaseTimestampToDate(
              existingEvent.untilGone ? existingEvent.datetime.start : existingEvent.datetime.end
            )
          ),
          instagram: existingEvent.socialMedia.instagram || '',
          threads: existingEvent.socialMedia.threads || '',
          mainImage: existingEvent.mainImage || '',
          detailImage: Array.isArray(existingEvent.detailImage)
            ? existingEvent.detailImage
            : existingEvent.detailImage
              ? [existingEvent.detailImage]
              : [],
          artistIds: existingEvent.artists.map((artist) => artist.id),
          reservationUrl: existingEvent.reservation?.url || '',
          reservationDate: existingEvent.reservation?.startAt
            ? dateToTaipeiDateString(firebaseTimestampToDate(existingEvent.reservation.startAt))
            : '',
          reservationTime: existingEvent.reservation?.startAt
            ? dateToTaipeiTimeString(firebaseTimestampToDate(existingEvent.reservation.startAt))
            : '',
          untilGone: !!existingEvent.untilGone,
        }
      : undefined,
  });

  const createEventMutation = useCreateEventMutation({ onSuccess, entryPoint });
  const updateEventMutation = useUpdateEventMutation({
    onSuccess,
    successMessage: fromClaim ? '投稿成功' : undefined,
  });
  const resubmitEventMutation = useResubmitEventMutation({ onSuccess });
  const deleteEventMutation = useDeleteEventMutation();
  const isPending =
    createEventMutation.isPending ||
    updateEventMutation.isPending ||
    resubmitEventMutation.isPending;

  const handlePlaceSelect = (place: {
    place_id: string;
    address: string;
    coordinates: { lat: number; lng: number };
    name: string;
    city?: string;
  }) => {
    setValue('addressName', place.name, {
      shouldValidate: true,
      shouldDirty: true,
    });
    setLocationCoordinates(place.coordinates);
    setLocationAddress(place.address);
    setLocationCity(place.city || '');
    setLocationPlaceId(place.place_id);
  };

  const { markUserChanged } = usePreselectedArtist({
    artistId: mode === 'create' ? preselectArtistId : undefined,
    // The artistIds form value follows selectedArtists via the sync effect below.
    onPreselect: (artist) => setSelectedArtists([artist]),
  });

  const handleArtistSelect = (artist: Artist) => {
    markUserChanged();
    // 檢查是否已經選擇過這個藝人
    const isAlreadySelected = selectedArtists.some((selected) => selected.id === artist.id);
    if (!isAlreadySelected) {
      const newSelectedArtists = [...selectedArtists, artist];
      setSelectedArtists(newSelectedArtists);
      // 更新表單值，使用藝人ID陣列
      const artistIds = newSelectedArtists.map((a) => a.id);
      setValue('artistIds', artistIds, {
        shouldValidate: true,
        shouldDirty: true,
      });
    }
  };

  const removeArtist = (artistId: string) => {
    markUserChanged();
    const newSelectedArtists = selectedArtists.filter((artist) => artist.id !== artistId);
    setSelectedArtists(newSelectedArtists);

    if (newSelectedArtists.length > 0) {
      const artistIds = newSelectedArtists.map((a) => a.id);
      setValue('artistIds', artistIds, {
        shouldValidate: true,
        shouldDirty: true,
      });
    } else {
      setValue('artistIds', [], {
        shouldValidate: true,
        shouldDirty: true,
      });
    }
  };

  const openArtistSelectionModal = () => {
    setArtistSelectionModalOpen(true);
  };

  const handleNextStep = () => {
    if (currentStep === 1) {
      // 檢查是否已選擇藝人
      if (selectedArtists.length === 0) {
        showToast.warning('請至少選擇一個藝人');
        return;
      }
      setCurrentStep(2);
    }
  };

  const handlePrevStep = () => {
    if (currentStep === 2) {
      setCurrentStep(1);
    }
  };

  const handleChangeImages = (imageUrls: string[]) => {
    setDetailImageUrls(imageUrls);
    setValue('detailImage', imageUrls, {
      shouldValidate: false,
      shouldDirty: false,
    });
  };

  // 是否有任何 changes
  const checkForChanges = () => {
    if (mode !== 'edit' || !existingEvent) {
      return true; // 非編輯模式（create/copy）一律允許送出
    }

    // 檢查表單欄位改變
    const formHasChanges = isDirty;

    // 檢查主圖改變
    const mainImageChanged = mainImageUrl !== (existingEvent.mainImage || '');

    // 檢查詳細圖片改變
    const originalDetailImages = existingEvent.detailImage
      ? Array.isArray(existingEvent.detailImage)
        ? existingEvent.detailImage
        : [existingEvent.detailImage]
      : [];
    const detailImagesChanged =
      detailImageUrls.length !== originalDetailImages.length ||
      detailImageUrls.some((url, index) => url !== originalDetailImages[index]);

    // 檢查藝人選擇改變
    const originalArtistIds = existingEvent.artists?.map((artist) => artist.id) || [];
    const selectedArtistIds = selectedArtists.map((artist) => artist.id);
    const artistsChanged =
      originalArtistIds.length !== selectedArtistIds.length ||
      originalArtistIds.some((id) => !selectedArtistIds.includes(id));

    // 檢查地點改變
    const locationChanged =
      locationAddress !== (existingEvent.location.address || '') ||
      locationCoordinates?.lat !== existingEvent.location.coordinates?.lat ||
      locationCoordinates?.lng !== existingEvent.location.coordinates?.lng;

    return (
      formHasChanges || mainImageChanged || detailImagesChanged || artistsChanged || locationChanged
    );
  };

  const validateSubmitterEmail = (email: string): boolean => {
    if (!email) return true;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setSubmitterEmailError('請輸入正確的 email 格式');
      return false;
    }
    setSubmitterEmailError('');
    return true;
  };

  const onSubmit = async (data: EventSubmissionFormData) => {
    if (!user) {
      showToast.warning('請先登入');
      return;
    }

    if (!validateSubmitterEmail(submitterEmail)) return;

    // 檢查是否有變更
    if (!checkForChanges()) {
      // After a claim the event is already pending review: submitting it unchanged is still
      // a submission, so it behaves like create mode (投稿成功 → 我的投稿)
      if (fromClaim) {
        showToast.success('投稿成功');
        // Same redirect as a real submit: the caller's onSuccess (SubmitEventClient always
        // passes one), else straight to 我的投稿
        if (onSuccess && existingEvent) onSuccess(existingEvent);
        else router.push(`/my-submissions?tab=event`);
        return;
      }
      showToast.success('更新成功');
      return;
    }

    // 如果是編輯模式且狀態是 rejected，顯示確認彈窗
    if (mode === 'edit' && existingEvent?.status === 'rejected') {
      setPendingSubmitData(data);
      setConfirmModalOpen(true);
      return;
    }

    await submitEventData(data);
  };

  // 同步 selectedArtists 和 detailImageUrls 到表單
  useEffect(() => {
    setValue(
      'artistIds',
      selectedArtists.map((artist) => artist.id)
    );
  }, [selectedArtists, setValue]);

  useEffect(() => {
    setValue('detailImage', detailImageUrls);
  }, [detailImageUrls, setValue]);

  // 初始化時同步值
  useEffect(() => {
    setValue(
      'artistIds',
      selectedArtists.map((artist) => artist.id)
    );
    setValue('detailImage', detailImageUrls);
    if (mainImageUrl) {
      setValue('mainImage', mainImageUrl);
    }
  }, [detailImageUrls, mainImageUrl, selectedArtists, setValue]);

  // 送出驗證失敗時捲動到第一個錯誤欄位，順序比照畫面由上到下排列
  const fieldRefs = useRef<Record<string, HTMLElement | null>>({});
  const setFieldRef = (name: string) => (el: HTMLElement | null) => {
    fieldRefs.current[name] = el;
  };
  const handleInvalidSubmit = (errors: FieldErrors<EventSubmissionFormData>) => {
    scrollToFirstErrorField(
      EVENT_FORM_FIELD_ORDER,
      (name) => !!errors[name as keyof EventSubmissionFormData],
      fieldRefs.current
    );
  };

  const submitEventData = async (data: EventSubmissionFormData) => {
    if (mode === 'create' || mode === 'copy') {
      const eventData: CreateEventRequest = {
        title: data.title,
        artistIds: selectedArtists.map((artist) => artist.id),
        description: data.description || '',
        datetime: buildDatetimePayload(data),
        untilGone: !!data.untilGone,
        location: {
          name: data.addressName,
          address: locationAddress,
          city: locationCity,
          placeId: locationPlaceId,
          coordinates: locationCoordinates || {
            // 如果沒有座標，使用台北市中心座標
            lat: 25.033,
            lng: 121.5654,
          },
        },
        socialMedia: {
          instagram: data.instagram || undefined,
          threads: data.threads || undefined,
        },
        mainImage: mainImageUrl || undefined,
        detailImage: detailImageUrls,
        reservation: buildReservationPayload(data),
        ...(submitterEmail ? { submitterEmail } : {}),
      };

      createEventMutation.mutate(eventData, {
        onSuccess: () => {
          router.push(`/my-submissions?tab=event`);
        },
      });
    } else if (mode === 'edit' && existingEvent) {
      const updateData: UpdateEventRequest = {
        title: data.title,
        description: data.description || '',
        datetime: buildDatetimePayload(data),
        untilGone: !!data.untilGone,
        location: {
          name: data.addressName,
          address: locationAddress,
          city: locationCity,
          placeId: locationPlaceId,
          coordinates: locationCoordinates || existingEvent.location.coordinates,
        },
        socialMedia: {
          instagram: data.instagram || undefined,
          threads: data.threads || undefined,
        },
        mainImage: mainImageUrl || undefined,
        detailImage: detailImageUrls,
        reservation: buildReservationPayload(data),
      };

      updateEventMutation.mutate(
        { id: existingEvent.id, data: updateData },
        {
          onSuccess: () => {
            // 如果原本狀態是 rejected，call 重新審核 API
            if (existingEvent.status === 'rejected') {
              resubmitEventMutation.mutate(existingEvent.id);
            } else if (!onSuccess) {
              // Callers passing onSuccess (e.g. admin edit) own the redirect
              router.push(`/my-submissions?tab=event`);
            }
          },
        }
      );
    }
  };

  const handleConfirmSubmit = () => {
    if (pendingSubmitData) {
      submitEventData(pendingSubmitData);
      setConfirmModalOpen(false);
      setPendingSubmitData(null);
    }
  };

  const handleCancelConfirm = () => {
    setConfirmModalOpen(false);
    setPendingSubmitData(null);
  };

  return (
    <div className={formContainer}>
      <div className={formHeader}>
        <h1>{mode === 'edit' ? '編輯' : mode === 'copy' ? '複製投稿' : '投稿'}</h1>
        {mode !== 'edit' && <p>審核通過之後其他使用者可以在地圖/列表上看到此生日應援!</p>}
        {mode === 'edit' && fromClaim && (
          <p role="note" className={claimNotice}>
            認領成功！目前未公開，送出投稿後將由管理員審核後上架，之後還是可以從我的投稿修改。
          </p>
        )}
        <p className={warningText} role="alert">
          注意：文案、圖片內容若使用中文呈現，<b>需 100% 為正體字</b>。若非正體字，審核將不會通過。
        </p>
      </div>

      {mode === 'create' && currentStep === 1 && <StepIndicator currentStep={currentStep} />}

      <form aria-label="生日應援投稿表單" aria-busy={isPending}>
        <fieldset className={form} disabled={isPending}>
          {/* 第一步：選擇藝人 */}
          {(currentStep === 1 || mode === 'edit' || mode === 'copy') && (
            <ChooseArtistSection
              mode={mode === 'copy' ? 'edit' : mode}
              selectedArtists={selectedArtists}
              openArtistSelectionModal={openArtistSelectionModal}
              removeArtist={removeArtist}
              register={register}
              errors={errors}
              setFieldRef={setFieldRef}
            />
          )}

          {/* 第二步：其他活動資訊 */}
          {(currentStep === 2 || mode === 'edit' || mode === 'copy') && (
            <EventInfoSection
              register={register}
              control={control}
              setValue={setValue}
              errors={errors}
              mainImageUrl={mainImageUrl}
              onUploadComplete={(imageUrl) => {
                setMainImageUrl(imageUrl);
                setValue('mainImage', imageUrl, {
                  shouldValidate: true,
                  shouldDirty: true,
                });
                showToast.success('主視覺圖片上傳成功');
              }}
              onMainImageRemove={() => {
                setMainImageUrl('');
                setValue('mainImage', '', { shouldValidate: true, shouldDirty: true });
              }}
              isPending={isPending}
              handlePlaceSelect={handlePlaceSelect}
              handleChangeImages={handleChangeImages}
              detailImageUrls={detailImageUrls}
              setFieldRef={setFieldRef}
            />
          )}

          {/* 匿名用戶 email 欄位 */}
          {user?.isAnonymous && (mode === 'create' || mode === 'copy') && currentStep === 2 && (
            <div className={emailSection}>
              <p className={emailSectionTitle}>你的信箱（選填）</p>
              <p className={emailSectionDesc}>
                如果你想要取得最新的審核狀態，可以填寫你的電子信箱，我們會在審核後寄信通知你～！
              </p>
              <input
                className={emailInput}
                type="email"
                maxLength={254}
                name="email"
                autoComplete="email"
                placeholder="example@email.com"
                value={submitterEmail}
                onChange={(e) => {
                  setSubmitterEmail(e.target.value);
                  if (submitterEmailError) setSubmitterEmailError('');
                }}
                onBlur={() => validateSubmitterEmail(submitterEmail)}
              />
              {submitterEmailError && <p className={emailError}>{submitterEmailError}</p>}
            </div>
          )}

          <ActionButtons
            mode={mode}
            currentStep={currentStep}
            handleNextStep={handleNextStep}
            handlePrevStep={handlePrevStep}
            onCancel={onCancel}
            createEventPending={createEventMutation.isPending}
            updateEventPending={updateEventMutation.isPending}
            resubmitEventPending={resubmitEventMutation.isPending}
            handleSubmit={handleSubmit}
            onSubmit={onSubmit}
            onInvalidSubmit={handleInvalidSubmit}
            existingEventStatus={existingEvent?.status || 'pending'}
            fromClaim={fromClaim}
            onDelete={fromClaim && existingEvent ? () => setDeleteModalOpen(true) : undefined}
          />
        </fieldset>
      </form>

      {/* 藝人選擇 Modal - 只在 create mode 顯示 */}
      {mode === 'create' && currentStep === 1 && (
        <ArtistSelectionModal
          isOpen={artistSelectionModalOpen}
          onClose={() => setArtistSelectionModalOpen(false)}
          onArtistSelect={handleArtistSelect}
          selectedArtistIds={selectedArtists.map((artist) => artist.id)}
        />
      )}

      {/* 確認彈窗 - 只在 edit mode 且狀態為 rejected 時顯示 */}
      <ConfirmModal
        isOpen={confirmModalOpen}
        title="確認重新送審"
        message="是否確認所有資訊都正確？送出之後將會重新送審。"
        onConfirm={handleConfirmSubmit}
        onCancel={handleCancelConfirm}
        confirmText="確認送出"
        cancelText="取消"
        isLoading={updateEventMutation.isPending || resubmitEventMutation.isPending}
      />

      {/* 認領後第一次進來按「刪除」：同我的投稿的刪除，成功後導到我的投稿 */}
      {fromClaim && existingEvent && (
        <ConfirmModal
          isOpen={deleteModalOpen}
          title="確認刪除"
          message={`確定要刪除「${existingEvent.title}」嗎？此操作無法復原。`}
          onConfirm={() =>
            deleteEventMutation.mutate(
              {
                eventId: existingEvent.id,
                slug: existingEvent.slug,
                artistSlugs: existingEvent.artists?.map((a) => a.slug ?? a.id) ?? [],
              },
              {
                onSuccess: () => router.push('/my-submissions?tab=event'),
                onSettled: () => setDeleteModalOpen(false),
              }
            )
          }
          onCancel={() => setDeleteModalOpen(false)}
          confirmText="刪除"
          cancelText="取消"
          isLoading={deleteEventMutation.isPending}
        />
      )}
    </div>
  );
}

export default EventSubmissionForm;
