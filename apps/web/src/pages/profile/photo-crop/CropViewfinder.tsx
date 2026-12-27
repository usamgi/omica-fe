import { useRef, type Dispatch, type SetStateAction } from 'react';

import { VIEWFINDER_RATIO, type SquareCrop } from './crop-profile-photo';
import { useCropGesture, type PhotoSize } from './use-crop-gesture';

interface CropViewfinderProps {
  photoUrl: string;
  /** 원본 사진 크기. 사진을 읽기 전에는 `null`이고 그동안 칸이 비어 있습니다. */
  photo: PhotoSize | null;
  /** 원이 덮는 정사각형(원본 사진 픽셀). 끌고 벌리면 `onCropChange`로 바뀝니다. */
  crop: SquareCrop | null;
  onCropChange: Dispatch<SetStateAction<SquareCrop | null>>;
  /** 사진을 읽으면 원본 크기로 불립니다. */
  onPhotoLoad: (photo: PhotoSize) => void;
}

/**
 * 자를 사진 위에 원을 띄우고 원 바깥을 어둡게 덮습니다. 원은 끌어서 옮기고 두 손가락으로 크기를 맞춥니다.
 *
 * @remarks
 * 사진은 비율을 지킨 채 칸 안에 들어가고, 칸보다 세로로 길면 좌우가 빕니다. 어둡게 덮는 것은 사진 위뿐입니다.
 * 원의 자리와 크기는 원본 사진 픽셀이라, 사진 칸에 대한 비율로 그립니다.
 */
export function CropViewfinder({
  photoUrl,
  photo,
  crop,
  onCropChange,
  onPhotoLoad,
}: CropViewfinderProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const photoRatio = photo ? photo.width / photo.height : null;
  const isTallerThanViewfinder = photoRatio !== null && photoRatio < VIEWFINDER_RATIO;
  useCropGesture(boxRef, photo, onCropChange);

  return (
    <div className="flex aspect-[370/493] w-full items-center justify-center overflow-hidden rounded-[2.5rem] bg-grey-1000">
      <div
        ref={boxRef}
        className={`relative touch-none overflow-hidden select-none ${isTallerThanViewfinder ? 'h-full' : 'w-full'} ${photoRatio === null ? 'invisible' : ''}`}
        style={{ aspectRatio: photoRatio ?? undefined }}
      >
        <img
          src={photoUrl}
          alt="자를 사진"
          draggable={false}
          className="size-full object-cover"
          onLoad={(event) =>
            onPhotoLoad({
              width: event.currentTarget.naturalWidth,
              height: event.currentTarget.naturalHeight,
            })
          }
        />
        {photo && crop ? (
          <div
            className="absolute rounded-full shadow-[0_0_0_100vmax_var(--color-grey-opacity-600)] outline-2 outline-white"
            style={{
              left: `${(crop.x / photo.width) * 100}%`,
              top: `${(crop.y / photo.height) * 100}%`,
              width: `${(crop.size / photo.width) * 100}%`,
              height: `${(crop.size / photo.height) * 100}%`,
            }}
          />
        ) : null}
      </div>
    </div>
  );
}
