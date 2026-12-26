import { RetryIcon } from '@/pages/camera/icons/RetryIcon';
import { CaptionChip } from '@/shared/ui/caption-chip';

interface ShotSummaryProps {
  /** 보낼 사진의 주소. object URL이면 만들고 해제하는 것은 호출부가 맡습니다. */
  photoUrl: string;
  /** 비어 있으면 한마디 칩을 그리지 않습니다. */
  caption: string;
  /** 다시 찍기 칩. 이미 올린 사진처럼 다시 찍을 수 없으면 넘기지 않습니다. */
  retake?: {
    onRetake: () => void;
    /** 보내는 중이면 `true` */
    isDisabled: boolean;
  };
}

/**
 * @description 공유 화면 위쪽의 보낼 사진 썸네일과 한마디, 다시 찍기 칩
 *
 * @internal
 */
export function ShotSummary({ photoUrl, caption, retake }: ShotSummaryProps) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative h-79.75 w-61.25 overflow-hidden rounded-3xl">
        <img src={photoUrl} alt="보낼 사진" className="size-full object-cover" />
        {caption ? (
          <div className="absolute inset-x-4 bottom-4 flex justify-center">
            <CaptionChip caption={caption} size="small" />
          </div>
        ) : null}
      </div>
      {retake ? (
        <button
          type="button"
          onClick={retake.onRetake}
          disabled={retake.isDisabled}
          className="flex h-10 cursor-pointer items-center gap-0.5 rounded-full border border-grey-200 px-4 text-grey-400 disabled:cursor-default"
        >
          <RetryIcon className="size-6" />
          <span className="text-label-m-semibold">다시 찍기</span>
        </button>
      ) : null}
    </div>
  );
}
