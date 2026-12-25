import type { BoardPhoto } from '@/pages/home/home-types';
import { InvitePlusIcon } from '@/pages/home/icons/InvitePlusIcon';
import { CloverIcon } from '@/shared/icons';

import { CLOVER_MASK } from './clover-mask';
import { NameChip } from './NameChip';

const CARD = 'relative h-50 w-37.5 overflow-hidden rounded-3xl';
/** 누를 수 있는 칸의 커서. 보드를 끄는 동안은 잡은 손 모양으로 둡니다. */
const PRESSABLE = 'cursor-pointer group-data-dragging/board:cursor-grabbing';
/** 가려진 칸은 누를 칸이 아니라 끌 보드로 보이게 합니다. */
const DRAGGABLE = 'cursor-grab group-data-dragging/board:cursor-grabbing';

/** 가려진 칸에서 사진이 비치는 클로버 창의 자리와 크기입니다. */
const WINDOW_MASK_STYLE = {
  maskImage: CLOVER_MASK,
  maskPosition: '43px 58px',
  maskSize: '64px 61.84px',
  maskRepeat: 'no-repeat',
} as const;

/** iOS는 안쪽에 흐린 사진이 있으면 카드의 `overflow-hidden`이 둥근 모서리를 자르지 못합니다. 그래서 덮개를 카드와 같은 모양으로 직접 자릅니다. */
const COVER_CLIP = '[clip-path:inset(0_round_var(--radius-3xl))]';

/** 아직 사진이 없는 자리입니다. */
export function EmptyCard() {
  return (
    <div className={`${CARD} bg-grey-100`}>
      <CloverIcon className="absolute top-19.5 left-13.25 w-11 text-grey-200" />
    </div>
  );
}

interface ShootCardProps {
  onShoot: () => void;
}

/** 오늘 아직 안 찍었을 때 가운데에 놓이는 내 칸입니다. */
export function ShootCard({ onShoot }: ShootCardProps) {
  return (
    <button
      type="button"
      onClick={onShoot}
      className={`${CARD} ${PRESSABLE} bg-salmon-600 text-white shadow-[0_8px_20px] shadow-salmon-600/35 motion-safe:animate-shoot-pulse`}
    >
      <CloverIcon className="absolute top-11.25 left-13.25 w-11" />
      <span className="absolute inset-x-0 top-24.75 text-body-l-semibold leading-[normal] font-bold">
        촬영하기
      </span>
      <span className="absolute inset-x-0 top-31.25 text-caption-m-medium leading-[1.4] opacity-92">
        내 사진을 올리면
        <br />
        열려요
      </span>
      <NameChip name="나" />
    </button>
  );
}

/** 사진과 이름 칩 위에 덮는 테두리 층. 카드에 `border`를 주면 사진이 그만큼 작아집니다. */
const MY_BORDER =
  "after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:opacity-85 after:inset-ring-3 after:inset-ring-salmon-600 after:content-[''] motion-safe:after:animate-my-card";

interface MyPhotoCardProps {
  photo: BoardPhoto;
  onOpen: (photo: BoardPhoto) => void;
  /** 방금 찍어 올린 사진 */
  isLanding: boolean;
}

/** 내가 오늘 올린 사진 칸입니다. */
export function MyPhotoCard({ photo, onOpen, isLanding }: MyPhotoCardProps) {
  return (
    <button
      type="button"
      data-photo-id={photo.id}
      aria-label="내 사진"
      onClick={() => onOpen(photo)}
      className={`${CARD} ${PRESSABLE} ${MY_BORDER} shadow-400 ${isLanding ? 'motion-safe:animate-card-land' : ''}`}
    >
      <img src={photo.photoUrl} alt="" decoding="async" className="size-full object-cover" />
      <NameChip name={photo.authorName} />
    </button>
  );
}

interface FriendPhotoCardProps {
  photo: BoardPhoto;
  /** 열린 사진을 누르면 불립니다. */
  onOpen: (photo: BoardPhoto) => void;
  /** 가려진 사진을 누르면 불립니다. */
  onOpenLocked: (photo: BoardPhoto) => void;
  /** 덮개가 걷히기 시작할 때까지의 시간. 가운데에서 먼 칸일수록 깁니다. */
  revealDelayMs: number;
}

/**
 * @description 친구 사진 칸. 열리지 않은 사진은 흐린 덮개로 가리고 클로버 창으로만 살짝 보입니다.
 *
 * @remarks
 * `photo.isOpen`이 바뀌면 덮개가 서서히 걷힙니다. 화면에서 가린 것일 뿐, 서버가 열리지 않은 사진의 원본 주소도 내려 줍니다. 원본을 주지 않게 바꾸는 일은 백엔드에 요청할 일입니다.
 * @internal
 */
export function FriendPhotoCard({
  photo,
  onOpen,
  onOpenLocked,
  revealDelayMs,
}: FriendPhotoCardProps) {
  const { isOpen } = photo;

  return (
    <button
      type="button"
      data-photo-id={photo.id}
      aria-label={isOpen ? `${photo.authorName}의 사진` : `${photo.authorName}의 가려진 사진`}
      onClick={() => (isOpen ? onOpen(photo) : onOpenLocked(photo))}
      className={`${CARD} ${isOpen ? PRESSABLE : DRAGGABLE} shadow-400`}
    >
      <img
        src={photo.photoUrl}
        alt=""
        decoding="async"
        className="absolute inset-0 size-full object-cover"
      />
      <span
        aria-hidden
        className={`absolute inset-0 ${COVER_CLIP} transition-opacity duration-700 ease-in-out motion-reduce:transition-none ${isOpen ? 'opacity-0' : 'opacity-100'}`}
        style={{ transitionDelay: `${revealDelayMs}ms` }}
      >
        <img
          src={photo.photoUrl}
          alt=""
          decoding="async"
          className="absolute -top-3.5 -left-3.5 size-[calc(100%+1.75rem)] max-w-none object-cover blur-200"
        />
        <span className="absolute inset-0" style={WINDOW_MASK_STYLE}>
          <img src={photo.photoUrl} alt="" decoding="async" className="size-full object-cover" />
          <span className="absolute inset-0 bg-grey-50 opacity-20" />
        </span>
      </span>
      <NameChip name={photo.authorName} />
    </button>
  );
}

interface InviteCardProps {
  onInvite: () => void;
}

/** 친구 사진이 적을 때 내 칸 바로 위에 놓이는 초대 칸입니다. */
export function InviteCard({ onInvite }: InviteCardProps) {
  return (
    <button
      type="button"
      onClick={onInvite}
      className={`${CARD} ${PRESSABLE} flex flex-col items-center justify-center gap-4 bg-grey-100`}
    >
      <span className="text-body-l-semibold leading-6 font-bold text-grey-500">친구 초대하기</span>
      <span className="flex size-12 items-center justify-center rounded-full bg-white-opacity-800 text-grey-400">
        <InvitePlusIcon className="size-5" />
      </span>
    </button>
  );
}
