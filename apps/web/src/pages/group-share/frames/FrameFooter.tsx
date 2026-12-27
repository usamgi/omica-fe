import logoColor from '@/pages/group-share/assets/logo-color.webp';
import logoWhite from '@/pages/group-share/assets/logo-white.webp';

interface FrameFooterProps {
  logo: 'color' | 'white';
}

/** 프레임 맨 아래의 로고와 문구입니다. 사진과의 간격은 프레임마다 달라 호출부가 띄웁니다. */
export function FrameFooter({ logo }: FrameFooterProps) {
  return (
    <div className="relative flex items-end justify-between pb-5.5">
      <img
        src={logo === 'color' ? logoColor : logoWhite}
        alt="Omica"
        className="h-[1.525rem] w-[6.195rem]"
      />
      <p className={`text-caption-m-medium ${logo === 'color' ? 'text-grey-500' : 'text-white'}`}>
        오늘의 미션 카메라
      </p>
    </div>
  );
}
