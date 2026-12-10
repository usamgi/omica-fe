import { useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';

import { MOCK_PHOTO_DAYS } from '@/pages/profile/mock/photo-detail';
import { PageIndicator } from '@/shared/ui/page-indicator';
import { useToast } from '@/shared/ui/toast';
import { TopBar } from '@/shared/ui/top-bar';

import { formatTakenAt } from './format-taken-at';
import { PhotoCarousel } from './PhotoCarousel';

/** 사진 메뉴(사진 삭제)가 아직 없어서 더보기를 누르면 띄우는 안내입니다. */
const NOT_READY_MESSAGE = '아직 준비 중이에요';

/**
 * @description 프로필 사진 상세 화면
 *
 * @remarks
 * 주소의 날짜(`/profile/photos/2026-11-10`)로 그날 올린 사진을 찾아 좌우로 넘겨 봅니다. 그런 날이 없으면 프로필로 돌려보냅니다.
 * 서버가 붙기 전에는 `mock/photo-detail.ts`의 2026년 11월 사진을 씁니다.
 * @internal
 * @name PhotoDetailPage
 */
export function PhotoDetailPage() {
  const navigate = useNavigate();
  const showToast = useToast();
  const { date = '' } = useParams();
  const [index, setIndex] = useState(0);
  const day = MOCK_PHOTO_DAYS[date];

  if (!day) return <Navigate to="/profile" replace />;

  const photo = day.photos[index];

  return (
    <main className="flex min-h-full flex-col gap-4 bg-grey-900 pt-[env(safe-area-inset-top)] pb-[max(2.125rem,env(safe-area-inset-bottom))]">
      <TopBar
        mode="dark"
        onBack={() => navigate(-1)}
        title={day.word}
        subtitle={formatTakenAt(photo.takenAt)}
      />
      <div className="flex flex-col gap-4">
        <PhotoCarousel
          photos={day.photos}
          index={index}
          onIndexChange={setIndex}
          onMore={() => showToast(NOT_READY_MESSAGE, { hasCheck: false })}
        />
        <PageIndicator count={day.photos.length} current={index} />
      </div>
    </main>
  );
}
