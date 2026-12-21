import { CloseIcon } from '@/shared/icons';

/** 아무도 안 올린 날에 사진 칸 대신 보여 줍니다. */
export function EmptyDay() {
  return (
    <div className="flex flex-col items-center gap-6 px-6 pt-32">
      <span className="flex size-16 items-center justify-center rounded-full border border-grey-600 bg-grey-opacity-100 text-grey-900 backdrop-blur-400">
        <CloseIcon />
      </span>
      <div className="flex flex-col gap-2 text-center">
        <p className="text-title-name text-grey-1000">참여한 멤버가 없어요</p>
        <p className="text-body-s-medium text-grey-500">다른 날짜를 선택해주세요</p>
      </div>
    </div>
  );
}
