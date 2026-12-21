import { useState } from 'react';
import { Navigate, useParams } from 'react-router';

import { PhotoErrorState } from '@/pages/groups/photo-detail/PhotoErrorState';
import type { DetailPhoto, PhotoDay } from '@/pages/profile/profile-types';
import type { MyPhotoPageResponse } from '@/services/photos/photo-types';
import { useMyDayPhotos } from '@/services/photos/use-my-day-photos';
import { ApiError } from '@/shared/api/api-fetch';
import { useGoBack } from '@/shared/hooks/use-go-back';
import { MoreIcon } from '@/shared/icons';
import { useStatusBarStyle } from '@/shared/lib/use-status-bar-style';
import { CaptionChip } from '@/shared/ui/caption-chip';
import { PageIndicator } from '@/shared/ui/page-indicator';
import { PhotoCarousel } from '@/shared/ui/photo-carousel';
import { useToast } from '@/shared/ui/toast';
import { TopBar } from '@/shared/ui/top-bar';

import { formatTakenAt } from './format-taken-at';

/** 사진 메뉴(사진 삭제)가 아직 없어서 더보기를 누르면 띄우는 안내입니다. */
const NOT_READY_MESSAGE = '아직 준비 중이에요';

const SCREEN =
  'flex min-h-full flex-col gap-4 bg-grey-900 pt-[env(safe-area-inset-top)] pb-[max(2.125rem,env(safe-area-inset-bottom))]';

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/** 서버의 그날 사진을 넘겨 볼 하루치로 바꿉니다. 그날 올린 사진이 없으면 `null`입니다. */
function toPhotoDay({ content }: MyPhotoPageResponse): PhotoDay | null {
  const [first] = content;
  if (!first) return null;

  return {
    word: first.missionWord,
    photos: content.map((photo): DetailPhoto => ({
      id: photo.photoId,
      url: photo.originalUrl,
      caption: photo.caption,
      takenAt: photo.createdAt,
    })),
  };
}

/**
 * @description 프로필 사진 상세 화면
 *
 * @remarks
 * 주소의 날짜(`/profile/photos/2026-11-10`)로 그날 올린 내 사진을 서버에서 읽어 좌우로 넘겨 봅니다.
 * 날짜 모양이 아니거나 그날 올린 사진이 없으면 프로필로 돌려보냅니다. 읽지 못하면 원인 코드를 보여 줍니다.
 * @internal
 * @name PhotoDetailPage
 */
export function PhotoDetailPage() {
  const { date = '' } = useParams();
  const isValidDate = DATE_PATTERN.test(date);
  const { data: day, isPending, error } = useMyDayPhotos(date, toPhotoDay, isValidDate);
  const goBack = useGoBack('/profile');
  useStatusBarStyle('light');

  if (!isValidDate || day === null) return <Navigate to="/profile" replace />;

  if (isPending) {
    return (
      <main aria-busy className={SCREEN}>
        <TopBar mode="dark" onBack={goBack} />
      </main>
    );
  }

  if (!day) {
    return (
      <main className={SCREEN}>
        <TopBar mode="dark" onBack={goBack} />
        <PhotoErrorState code={error instanceof ApiError ? error.code : 'UNKNOWN'} />
      </main>
    );
  }

  return <PhotoDayCarousel day={day} onBack={goBack} />;
}

interface PhotoDayCarouselProps {
  day: PhotoDay;
  onBack: () => void;
}

/** 하루치 사진을 좌우로 넘겨 봅니다. Top Bar는 그날의 단어와 보고 있는 사진의 올린 때입니다. */
function PhotoDayCarousel({ day, onBack }: PhotoDayCarouselProps) {
  const showToast = useToast();
  const [index, setIndex] = useState(0);
  const photo = day.photos[index];

  return (
    <main className={SCREEN}>
      <TopBar
        mode="dark"
        onBack={onBack}
        title={day.word}
        subtitle={formatTakenAt(photo.takenAt)}
      />
      <div className="flex flex-col gap-4">
        <PhotoCarousel
          items={day.photos}
          getKey={(item) => item.id}
          index={index}
          onIndexChange={setIndex}
          renderSlide={(item) => (
            <>
              <img src={item.url} alt="" draggable={false} className="size-full object-cover" />
              <button
                type="button"
                aria-label="사진 메뉴"
                onClick={() => showToast(NOT_READY_MESSAGE, { hasCheck: false })}
                className="absolute top-6 right-4 size-6 text-white-opacity-900"
              >
                <MoreIcon />
              </button>
              {item.caption ? (
                <div className="absolute inset-x-px bottom-5 flex justify-center">
                  <CaptionChip caption={item.caption} />
                </div>
              ) : null}
            </>
          )}
        />
        <PageIndicator count={day.photos.length} current={index} />
      </div>
    </main>
  );
}
