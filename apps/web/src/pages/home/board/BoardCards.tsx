import type { BoardPhoto } from '@/pages/home/home-types';
import { CloverIcon } from '@/pages/home/icons/CloverIcon';
import { PlusIcon } from '@/shared/icons';

import { CLOVER_MASK } from './clover-mask';
import { NameChip } from './NameChip';

const CARD = 'relative h-50 w-37.5 overflow-hidden rounded-3xl';

/** 가려진 칸에서 사진이 비치는 클로버 창의 자리와 크기입니다. */
const WINDOW_MASK_STYLE = {
  maskImage: CLOVER_MASK,
  maskPosition: '43px 58px',
  maskSize: '64px 61.84px',
  maskRepeat: 'no-repeat',
} as const;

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
      className={`${CARD} bg-salmon-600 text-white shadow-[0_8px_20px] shadow-salmon-600/35`}
    >
      <CloverIcon className="absolute top-11.25 left-13.25 w-11" />
      <span className="absolute inset-x-0 top-24.75 text-body-l-semibold leading-[normal] font-bold">
        촬영하기
      </span>
      <span className="absolute inset-x-0 top-31.25 text-caption-m-medium leading-[1.4] opacity-92">
        촬영해서 다른 친구
        <br />
        사진을 보세요
      </span>
      <NameChip name="나" />
    </button>
  );
}

interface PhotoCardProps {
  photo: BoardPhoto;
  onOpen: (photo: BoardPhoto) => void;
}

interface RevealedCardProps extends PhotoCardProps {
  /**
   * @description 내 사진이면 코랄 테두리를 붙입니다.
   * @default false
   */
  isMine?: boolean;
}

/** 열린 사진 칸입니다. */
export function RevealedCard({ photo, onOpen, isMine = false }: RevealedCardProps) {
  return (
    <button
      type="button"
      aria-label={`${photo.authorName}의 사진`}
      onClick={() => onOpen(photo)}
      className={`${CARD} shadow-400 ${isMine ? 'border-3 border-salmon-600' : ''}`}
    >
      <img src={photo.photoUrl} alt="" className="size-full object-cover" />
      <NameChip name={photo.authorName} />
    </button>
  );
}

/**
 * @description 내가 오늘 찍기 전의 친구 사진 칸. 흐리게 가리고 클로버 창으로만 살짝 보입니다.
 *
 * @remarks
 * 화면에서 흐리게 한 것일 뿐 사진 원본은 그대로 받습니다. 서버가 붙으면 내가 올리기 전에는 원본을 주지 않게 해야 합니다.
 * @internal
 */
export function HiddenCard({ photo, onOpen }: PhotoCardProps) {
  return (
    <button
      type="button"
      aria-label={`${photo.authorName}의 사진, 내 사진을 올리면 열려요`}
      onClick={() => onOpen(photo)}
      className={`${CARD} shadow-400`}
    >
      <img src={photo.photoUrl} alt="" className="absolute inset-0 size-full object-cover" />
      <span className="absolute inset-0 bg-white/1 backdrop-blur-200" />
      <span className="absolute inset-0" style={WINDOW_MASK_STYLE}>
        <img src={photo.photoUrl} alt="" className="size-full object-cover" />
        <span className="absolute inset-0 bg-grey-50 opacity-20" />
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
      className={`${CARD} flex flex-col items-center justify-center gap-4 bg-grey-100`}
    >
      <span className="text-body-l-semibold leading-6 font-bold text-grey-500">친구 초대</span>
      <span className="flex size-12 items-center justify-center rounded-full bg-white-opacity-800 text-grey-400">
        <PlusIcon className="size-5" />
      </span>
    </button>
  );
}
