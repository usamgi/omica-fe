import { CloverIcon } from '@/shared/icons';

const CARD = 'relative aspect-3/4 w-full overflow-hidden rounded-3xl';

/** iOS는 안쪽에 흐린 사진이 있으면 카드의 `overflow-hidden`이 둥근 모서리를 자르지 못합니다. 그래서 덮개를 카드와 같은 모양으로 직접 자릅니다. */
const COVER_CLIP = '[clip-path:inset(0_round_var(--radius-3xl))]';

/** 칸 왼쪽 아래의 이름표 */
function NameChip({ name }: { name: string }) {
  return (
    <span className="absolute bottom-2.5 left-2.5 rounded-full bg-white/92 px-2 py-0.5 text-caption-m-semibold text-grey-900">
      {name}
    </span>
  );
}

/** 오늘 아직 안 찍었을 때 맨 앞에 놓이는 내 칸. 누르면 카메라로 갑니다. */
export function ShootCard({ onShoot }: { onShoot: () => void }) {
  return (
    <button
      type="button"
      onClick={onShoot}
      className={`${CARD} flex flex-col items-center justify-center gap-4 bg-salmon-600 text-white`}
    >
      <CloverIcon className="w-11" />
      <span className="flex flex-col gap-1.5">
        <span className="text-body-m-semibold">촬영하기</span>
        <span className="text-caption-m-medium leading-[1.4]">
          촬영해서 다른 친구
          <br />
          사진을 보세요
        </span>
      </span>
      <NameChip name="나" />
    </button>
  );
}

interface PhotoCardProps {
  name: string;
  photo: string;
  /** 내가 그날 안 올렸으면 흐리게 가립니다. */
  isLocked: boolean;
  /** 누르면 사진 상세를 엽니다. */
  onOpen: () => void;
}

/**
 * @description 올린 사진 칸. 가려진 사진은 흐리게 덮습니다.
 *
 * @remarks 화면에서 가린 것일 뿐 원본은 그대로 받습니다. 서버가 붙으면 가려진 사진의 원본은 주지 않게 해야 합니다.
 */
export function PhotoCard({ name, photo, isLocked, onOpen }: PhotoCardProps) {
  return (
    <figure
      aria-label={isLocked ? `${name}의 가려진 사진` : `${name}의 사진`}
      className={`${CARD} bg-grey-50`}
    >
      {isLocked ? (
        <span className={`absolute inset-0 ${COVER_CLIP}`}>
          <img
            src={photo}
            alt=""
            className="absolute -inset-6 size-[calc(100%+3rem)] max-w-none object-cover blur-400"
          />
          <span className="absolute inset-0 bg-white/12" />
        </span>
      ) : (
        <img src={photo} alt="" className="size-full object-cover" />
      )}
      <NameChip name={name} />
      {/* figure 안에 버튼을 펼쳐 둡니다. 버튼 안에는 figure를 넣을 수 없습니다. */}
      <button
        type="button"
        aria-label={`${name}의 사진 크게 보기`}
        onClick={onOpen}
        className="absolute inset-0"
      />
    </figure>
  );
}

/** 아직 안 올린 친구 칸. 이름과 이니셜 아바타를 보여 줍니다. */
export function WaitingCard({ name }: { name: string }) {
  return (
    <div className={`${CARD} flex flex-col items-center justify-center gap-3 bg-grey-200`}>
      <span className="text-body-s-medium text-grey-500">{name}</span>
      <span
        aria-hidden
        className="flex size-16 items-center justify-center rounded-full border-2 border-white bg-salmon-200 text-heading-h2 text-salmon-600"
      >
        {name.charAt(0)}
      </span>
    </div>
  );
}
