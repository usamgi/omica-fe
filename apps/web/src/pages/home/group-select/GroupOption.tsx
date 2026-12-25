import type { PhotoGroup } from '@/pages/home/home-types';
import { PlusIcon } from '@/shared/icons';

const CARD = 'h-34 w-33 shrink-0 rounded-[20px] bg-grey-50';

interface GroupOptionProps {
  group: PhotoGroup;
  onSelect: () => void;
}

/** 선택창의 그룹 카드 하나 */
export function GroupOption({ group, onSelect }: GroupOptionProps) {
  const { name, emoji, isLocked, commentCount, reactionCount } = group;

  return (
    <button
      type="button"
      onClick={onSelect}
      className={`${CARD} relative flex cursor-pointer flex-col items-center justify-center gap-1.5 p-2.5`}
    >
      <span
        aria-hidden
        // check-style-disable-next-line — 글자가 아니라 그림으로 쓰는 이모지라 타이포 토큰이 없다
        className="flex size-13 items-center justify-center rounded-full border-[0.6px] border-salmon-300 bg-salmon-200 text-[2rem] leading-none"
      >
        {emoji}
      </span>
      <span className="max-w-full truncate text-label-section text-grey-900">{name}</span>
      <span className="text-caption-m-semibold text-grey-500">
        댓글 {commentCount} · 반응 {reactionCount}
      </span>
      {isLocked ? (
        <span className="absolute top-2 right-2 rounded-lg bg-grey-100 px-1.5 py-0.5 text-caption-m-semibold text-grey-500">
          잠김
        </span>
      ) : null}
    </button>
  );
}

/** 내 사진을 다른 그룹에도 올리러 가는 카드. 그룹 카드 줄의 맨 끝에 둡니다. */
export function AddGroupOption({ onAdd }: { onAdd: () => void }) {
  return (
    <button
      type="button"
      onClick={onAdd}
      className={`${CARD} flex cursor-pointer flex-col items-center justify-center gap-1.5 p-2.5`}
    >
      <span
        aria-hidden
        className="flex size-13 items-center justify-center rounded-full border border-dashed border-grey-300 bg-white text-grey-500"
      >
        <PlusIcon className="size-6" />
      </span>
      <span className="text-label-section text-grey-900">그룹 추가</span>
      <span className="text-caption-m-semibold text-grey-500">다른 그룹에도 올려요</span>
    </button>
  );
}

/** 그룹을 읽는 동안 카드 자리를 지키는 빈 칸 */
export function GroupOptionPlaceholder() {
  return <div aria-hidden className={`${CARD} motion-safe:animate-pulse`} />;
}
