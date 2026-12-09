import { useState } from 'react';

/** 사진 자르기 칸의 가로세로 비율(370×493) */
const VIEWFINDER_RATIO = 370 / 493;

interface CropViewfinderProps {
  photoUrl: string;
}

/**
 * 자를 사진 위에 원을 띄우고 원 바깥을 어둡게 덮습니다.
 *
 * @remarks
 * 사진은 비율을 지킨 채 칸 안에 들어가고, 칸보다 세로로 길면 좌우가 빕니다. 어둡게 덮는 것은 사진 위뿐입니다.
 * 원의 지름은 칸 폭의 260/370입니다.
 */
export function CropViewfinder({ photoUrl }: CropViewfinderProps) {
  const [photoRatio, setPhotoRatio] = useState<number | null>(null);
  const isTallerThanViewfinder = photoRatio !== null && photoRatio < VIEWFINDER_RATIO;

  return (
    <div className="@container flex aspect-[370/493] w-full items-center justify-center overflow-hidden rounded-[2.5rem] bg-grey-1000">
      <div
        className={`relative overflow-hidden ${isTallerThanViewfinder ? 'h-full' : 'w-full'} ${photoRatio === null ? 'invisible' : ''}`}
        style={{ aspectRatio: photoRatio ?? undefined }}
      >
        <img
          src={photoUrl}
          alt="자를 사진"
          className="size-full object-cover"
          onLoad={(event) =>
            setPhotoRatio(event.currentTarget.naturalWidth / event.currentTarget.naturalHeight)
          }
        />
        <div className="absolute top-1/2 left-1/2 size-[calc(100cqw*260/370)] -translate-x-1/2 -translate-y-1/2 rounded-full shadow-[0_0_0_100vmax_var(--color-grey-opacity-600)] outline-2 outline-white" />
      </div>
    </div>
  );
}
