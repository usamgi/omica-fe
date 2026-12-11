import { EmojiIcon, CommentIcon, LockIcon, MoreIcon } from '@/shared/icons';
import { CaptionChip } from '@/shared/ui/caption-chip';
import { PhotoAuthor } from '@/shared/ui/photo-author';

import type { GroupPhoto, PhotoSticker } from './group-photo';
import type { PhotoPoint } from './sticker-placement';
import type { AttachedSticker } from './use-photo-stickers';

interface GroupPhotoSlideProps {
  photo: GroupPhoto;
  /** 이모티콘 숨기기를 켜면 이모티콘만 흐려져 사라집니다. 한마디는 남습니다. */
  isHidden: boolean;
  /** 방금 붙은 이모티콘. 이 사진의 것이면 붙는 움직임을 그립니다. */
  attached: AttachedSticker | null;
  onMore: () => void;
  onShoot: () => void;
}

/**
 * @description 사진 상세의 사진 카드 안. 사진, 올린 사람, 이모티콘, 한마디를 겹쳐 그립니다.
 *
 * @remarks 가려진 사진(ROM-04i)은 사진과 이모티콘을 흐리게 덮고 반응 수와 촬영하기를 올립니다. 카드 크기와 둥글기는 `PhotoCarousel`이 정합니다.
 */
export function GroupPhotoSlide({
  photo,
  isHidden,
  attached,
  onMore,
  onShoot,
}: GroupPhotoSlideProps) {
  const { isLocked } = photo;
  const justAttached = attached?.photoId === photo.id ? attached : null;

  return (
    <>
      <img
        src={photo.url}
        alt=""
        draggable={false}
        // 가려진 사진은 흐린 가장자리가 비지 않게 키웁니다.
        className={`size-full object-cover ${isLocked ? 'scale-120 blur-[13px] brightness-80' : ''}`}
      />
      {/* 올린 사람과 …이 잘 보이게 위쪽을 어둡게 깝니다. */}
      <div className="absolute inset-0 bg-linear-to-b from-[#1f2124b8] to-transparent to-31%" />
      <div className={`absolute inset-0 ${isLocked ? 'opacity-60 blur-[5px]' : ''}`}>
        <div
          className={`absolute inset-0 transition-opacity duration-200 ${isHidden ? 'opacity-0' : ''}`}
        >
          {justAttached?.touch ? (
            <TouchMark key={`touch-${justAttached.stickerId}`} point={justAttached.touch} />
          ) : null}
          {photo.stickers.map((sticker) => (
            <Sticker
              key={sticker.id}
              sticker={sticker}
              isNew={sticker.id === justAttached?.stickerId}
            />
          ))}
        </div>
        {photo.caption ? (
          <div className="absolute inset-x-px bottom-4 flex justify-center">
            <CaptionChip caption={photo.caption} />
          </div>
        ) : null}
      </div>
      {isLocked ? (
        <LockedOverlay photo={photo} onShoot={onShoot} />
      ) : (
        <div className="absolute top-5 left-5">
          <PhotoAuthor
            name={photo.authorName}
            avatarUrl={photo.authorAvatarUrl}
            timeText={photo.timeText}
          />
        </div>
      )}
      <button
        type="button"
        aria-label="사진 메뉴"
        onClick={onMore}
        className="absolute top-6 right-4 size-6 text-white-opacity-900"
      >
        <MoreIcon />
      </button>
    </>
  );
}

/** 비율 좌표를 사진 위 절대 위치로 바꿉니다. */
function positionOf({ x, y }: PhotoPoint) {
  return { left: `${x * 100}%`, top: `${y * 100}%` };
}

interface StickerProps {
  sticker: PhotoSticker;
  /** 방금 붙었으면 커졌다 자리 잡고, 둘레에 흰 원이 퍼집니다 (ROM-04b). */
  isNew: boolean;
}

/** 사진 위 이모티콘 한 개. 52px 칸 가운데에 34px 글자로 그립니다. */
function Sticker({ sticker, isNew }: StickerProps) {
  return (
    <>
      {isNew ? (
        <span
          aria-hidden
          style={positionOf(sticker)}
          className="absolute size-16 -translate-1/2 animate-sticker-ring rounded-full border-[2.5px] border-white bg-white/22 motion-reduce:hidden"
        />
      ) : null}
      <span
        aria-hidden
        style={{ ...positionOf(sticker), rotate: `${sticker.rotation ?? 0}deg` }}
        className={`absolute flex size-13 -translate-1/2 items-center justify-center text-[34px] leading-[34px] drop-shadow-[0_2px_8px_#10346614] ${isNew ? 'animate-sticker-attach motion-reduce:animate-none' : ''}`}
      >
        {sticker.emoji}
      </span>
    </>
  );
}

/** 놓은 자리가 차서 비켜 붙었을 때 손 뗀 자리에 남는 자국 (ROM-04p) */
function TouchMark({ point }: { point: PhotoPoint }) {
  return (
    <span
      aria-hidden
      style={positionOf(point)}
      className="absolute size-11 -translate-1/2 animate-sticker-touch rounded-full border-[1.5px] border-white/80 bg-white/35 motion-reduce:hidden"
    />
  );
}

interface LockedOverlayProps {
  photo: GroupPhoto;
  onShoot: () => void;
}

/** 가려진 사진의 덮개. 반응 수, 자물쇠, 안내, 촬영하기를 올립니다. */
function LockedOverlay({ photo, onShoot }: LockedOverlayProps) {
  return (
    <div className="absolute inset-0 bg-grey-opacity-300">
      <p className="absolute top-5 left-1/2 flex h-9 -translate-x-1/2 items-center gap-3 rounded-full bg-grey-opacity-700 px-4 text-body-s-semibold text-white inset-ring inset-ring-white-opacity-100 backdrop-blur-400">
        <span className="flex items-center gap-1">
          <EmojiIcon />
          <span className="sr-only">이모티콘</span>
          {photo.stickers.length}
        </span>
        <span className="flex items-center gap-1">
          <CommentIcon className="size-4" />
          <span className="sr-only">댓글</span>
          {photo.commentCount}
        </span>
      </p>
      <div className="absolute inset-x-0 top-38 flex flex-col items-center gap-6">
        <span className="flex size-16 items-center justify-center rounded-full bg-white-opacity-100 text-white inset-ring inset-ring-white-opacity-100 backdrop-blur-400">
          <LockIcon />
        </span>
        <div className="flex flex-col items-center gap-1 text-center">
          <p className="text-title-name text-white">내 사진을 올리면 열려요</p>
          <p className="text-body-s-medium text-grey-300">
            오늘 한 장만 올리면 사진과 반응을 볼 수 있어요
          </p>
        </div>
        <button
          type="button"
          onClick={onShoot}
          className="h-12 w-37.5 rounded-full border border-grey-200 bg-white text-body-m-semibold text-grey-900"
        >
          촬영하기
        </button>
      </div>
    </div>
  );
}
