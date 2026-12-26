import { RetryIcon } from '@/pages/camera/icons/RetryIcon';
import { CaptionChip } from '@/shared/ui/caption-chip';

interface ShotSummaryProps {
  /** 보낼 사진의 주소. object URL이면 만들고 해제하는 것은 호출부가 맡습니다. */
  photoUrl: string;
  /** 비어 있으면 한마디 칩을 그리지 않습니다. */
  caption: string;
  /** 다시찍기 칩. 이미 올린 사진처럼 다시 찍을 수 없으면 넘기지 않습니다. */
  retake?: {
    onRetake: () => void;
    /** 보내는 중이면 `true` */
    isDisabled: boolean;
  };
}

/**
 * @description 공유 화면 위쪽의 보낼 사진 썸네일과 한마디, 다시찍기 칩
 *
 * @internal
 */
export function ShotSummary({ photoUrl, caption, retake }: ShotSummaryProps) {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative aspect-3/4 w-61.25 overflow-hidden rounded-3xl border-2 border-white shadow-600">
        <img src={photoUrl} alt="보낼 사진" className="size-full object-cover" />
        {caption ? (
          <div className="absolute inset-x-0 bottom-4 flex justify-center">
            <div className="max-w-33.5">
              <CaptionChip caption={caption} size="small" />
            </div>
          </div>
        ) : null}
      </div>
      {retake ? (
        <button
          type="button"
          onClick={retake.onRetake}
          disabled={retake.isDisabled}
          className="flex cursor-pointer items-center gap-0.5 rounded-full border-[1.4px] border-grey-200 py-1 pr-3 pl-2 backdrop-blur-100 disabled:cursor-default"
        >
          <RetryIcon className="size-5 text-grey-400 opacity-50" />
          <span className="text-body-s-medium text-grey-500 opacity-80">다시찍기</span>
        </button>
      ) : null}
    </div>
  );
}
