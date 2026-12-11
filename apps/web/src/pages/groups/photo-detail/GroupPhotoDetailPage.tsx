import { useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router';

import { EyeIcon } from '@/shared/icons';
import { PageIndicator } from '@/shared/ui/page-indicator';
import { PhotoCarousel } from '@/shared/ui/photo-carousel';
import { TopBar } from '@/shared/ui/top-bar';

import { MAX_MY_STICKERS, type GroupPhoto } from './group-photo';
import { GroupPhotoSlide } from './GroupPhotoSlide';
import { getMockGroupPhotos } from './mock/group-photos';
import { PhotoErrorState } from './PhotoErrorState';
import { PhotoReactionBar } from './PhotoReactionBar';
import { PhotoToast } from './PhotoToast';
import { usePhotoToast } from './use-photo-toast';

/** 이모티콘 붙이기, 숨기기, 한마디, 댓글, 사진 메뉴가 아직 없어서 띄우는 안내입니다. */
const NOT_READY_MESSAGE = '아직 준비 중이에요';
/** 가려진 사진에서 반응이나 한마디를 남기려 할 때의 안내 (ROM-04i) */
const LOCKED_MESSAGE = '내 사진을 올리면 반응·한마디를 남길 수 있어요';

const SCREEN = 'flex min-h-full flex-col bg-grey-900 pt-[env(safe-area-inset-top)]';

/**
 * @description 그룹 사진 상세 화면 (ROM-04)
 *
 * @remarks
 * 주소(`/groups/:groupId/photos/:date/:photoId`)의 그룹과 날짜로 그날 올린 사진을 찾아 좌우로 넘겨 봅니다. 사진을 찾지 못하면 에러 안내(ROM-04s)를 보입니다.
 * 그룹 API가 없어서 `mock/group-photos.ts`를 씁니다. 이모티콘·한마디·댓글·사진 메뉴는 하위 이슈에서 붙이고, 그전에는 준비 중 토스트를 띄웁니다.
 * @name GroupPhotoDetailPage
 */
export function GroupPhotoDetailPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { groupId = '', date = '', photoId = '' } = useParams();
  const data = getMockGroupPhotos(groupId, date);
  const startIndex = data?.photos.findIndex(({ id }) => id === photoId) ?? -1;
  // 앞 화면이 있으면 돌아가고, 주소로 바로 들어왔으면 그룹 상세로 바꿔 끼운다
  const goBack = () =>
    location.key === 'default' ? navigate(`/groups/${groupId}`, { replace: true }) : navigate(-1);

  if (!data || startIndex < 0) {
    return (
      <main className={SCREEN}>
        <TopBar mode="dark" onBack={goBack} />
        <PhotoErrorState code="RESOURCE_NOT_FOUND" />
      </main>
    );
  }

  return (
    <PhotoDetail
      groupName={data.groupName}
      photos={data.photos}
      startIndex={startIndex}
      onBack={goBack}
      // 사진 상세를 닫고 카메라로 간다. 카메라에서 뒤로 가면 그룹 상세다
      onShoot={() => navigate('/camera', { replace: true })}
    />
  );
}

interface PhotoDetailProps {
  groupName: string;
  photos: GroupPhoto[];
  startIndex: number;
  onBack: () => void;
  onShoot: () => void;
}

function PhotoDetail({ groupName, photos, startIndex, onBack, onShoot }: PhotoDetailProps) {
  const [index, setIndex] = useState(startIndex);
  const { toast, show: showToast } = usePhotoToast();
  const photo = photos[index];
  const showNotReady = () => showToast(photo.isLocked ? LOCKED_MESSAGE : NOT_READY_MESSAGE);
  const myStickerCount = photo.stickers.filter(({ isMine }) => isMine).length;

  return (
    <main className={`${SCREEN} gap-4 pb-[max(2.875rem,env(safe-area-inset-bottom))]`}>
      <TopBar
        mode="dark"
        onBack={onBack}
        title={groupName}
        action={{ icon: <EyeIcon />, label: '이모티콘 숨기기', onClick: showNotReady }}
      />
      <div className="relative">
        <PhotoCarousel
          items={photos}
          getKey={({ id }) => id}
          index={index}
          onIndexChange={setIndex}
          renderSlide={(item) => (
            <GroupPhotoSlide
              photo={item}
              onMore={() => showToast(NOT_READY_MESSAGE)}
              onShoot={onShoot}
            />
          )}
        />
        <PhotoToast {...toast} />
      </div>
      {/* 남는 높이를 채워 이모티콘 줄과 입력 줄을 화면 아래로 붙인다 */}
      <div className="flex-1">
        <PageIndicator count={photos.length} current={index} />
      </div>
      <PhotoReactionBar
        isLocked={photo.isLocked}
        myStickerCount={Math.min(myStickerCount, MAX_MY_STICKERS)}
        commentCount={photo.commentCount}
        onEmoji={showNotReady}
        onMoreEmoji={showNotReady}
        onCaption={showNotReady}
        onComments={showNotReady}
      />
    </main>
  );
}
