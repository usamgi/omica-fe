import type { SharePhoto } from '@/pages/group-share/share-card';

interface FramePhotoProps {
  photo: SharePhoto;
  chipSide: 'left' | 'right';
  /** 사진 아래 끝에서 이름표를 띄우는 클래스 */
  chipBottom?: string;
  /** 크기와 모서리 클래스 */
  className: string;
}

/** 이름표가 붙은 사진 한 장입니다. */
export function FramePhoto({
  photo,
  chipSide,
  chipBottom = 'bottom-[0.506rem]',
  className,
}: FramePhotoProps) {
  return (
    <figure
      aria-label={`${photo.name}의 사진`}
      className={`relative overflow-hidden bg-grey-100 ${className}`}
    >
      <img src={photo.url} alt="" className="size-full object-cover" />
      <figcaption
        className={`absolute flex h-[1.081rem] items-center rounded-full bg-grey-opacity-400 px-[0.356rem] text-[0.61rem] leading-none font-semibold whitespace-nowrap text-white backdrop-blur-[3.25px] ${chipBottom} ${chipSide === 'left' ? 'left-[0.506rem]' : 'right-[0.506rem]'}`}
      >
        {photo.name}
      </figcaption>
    </figure>
  );
}
