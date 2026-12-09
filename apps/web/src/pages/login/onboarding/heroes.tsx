import doyun from '@/pages/login/photos/doyun.jpg';
import jisu from '@/pages/login/photos/jisu.jpg';
import lockedLeft from '@/pages/login/photos/locked-left.jpg';
import lockedRight from '@/pages/login/photos/locked-right.jpg';
import me from '@/pages/login/photos/me.jpg';
import minji from '@/pages/login/photos/minji.jpg';

/*
 * 시안(402×380 히어로)의 좌표를 그대로 옮겼다. 히어로는 화면 가운데에 402px로 놓이고, 좁은 화면에서는 양옆이 잘린다.
 * 사진은 모두 예시라 장식으로 두고(alt=""), 슬라이드의 제목과 설명이 뜻을 전한다.
 */

/** 1번 슬라이드: 오늘의 단어 카드 뒤로 아직 열리지 않은 친구 사진 두 장 */
export function WordHero() {
  return (
    <>
      <LockedCard
        src={lockedLeft}
        className="top-[58px] left-[18px] h-[272.85px] w-[223.285px]"
        cardClassName="-rotate-[10.03deg]"
      />
      <LockedCard
        src={lockedRight}
        name="상은"
        className="top-[22px] left-[134px] h-[281.499px] w-[236.803px]"
        cardClassName="rotate-[13.88deg]"
      />
      <div className="absolute top-16 left-22 flex h-[293px] w-55 flex-col items-center justify-center gap-2 rounded-[29.8px] bg-white drop-shadow-[0_12px_16px_rgb(16_52_102/14%)]">
        <p className="text-display-word text-grey-900">하늘</p>
        <p className="text-caption-m-semibold text-grey-400">
          오늘의 단어<span className="font-normal"> · </span>11. 26
        </p>
      </div>
    </>
  );
}

/** 2번 슬라이드: 내가 찍은 사진 한 장. 3번 슬라이드의 카드를 키운 모양이다 */
export function MyPhotoHero() {
  return (
    <PhotoCard
      src={me}
      name="나"
      className="top-[37px] left-[86px] origin-top-left scale-[1.7977] rounded-[12.551px]"
    />
  );
}

/** 3번 슬라이드: 내 사진과 친구들 사진 2×2 */
export function FriendsHero() {
  return (
    <>
      <PhotoCard src={me} name="나" className="top-2 left-[67px] rounded-[12.551px]" />
      <PhotoCard src={jisu} name="지수" className="top-2 left-[207px] rounded-[12.551px]" />
      <PhotoCard src={minji} name="민지" className="top-[191px] left-[67px] rounded-[17.356px]" />
      <PhotoCard src={doyun} name="도윤" className="top-[191px] left-[207px] rounded-[17.356px]" />
    </>
  );
}

interface PhotoCardProps {
  src: string;
  name: string;
  /** 히어로 안의 위치와 모서리 둥글기 */
  className: string;
}

/** 이름표가 붙은 3:4 사진 카드 */
function PhotoCard({ src, name, className }: PhotoCardProps) {
  return (
    <div
      className={`absolute flex h-[170.667px] w-32 flex-col items-start justify-end overflow-hidden p-[7.232px] shadow-[0_8.678px_23.141px_rgb(16_52_102/14%)] ${className}`}
    >
      <img src={src} alt="" className="absolute inset-0 size-full object-cover" />
      <span className="relative rounded-full bg-white-opacity-900 px-[5.785px] py-[2.169px] text-[8.678px] leading-normal font-semibold text-grey-900">
        {name}
      </span>
    </div>
  );
}

interface LockedCardProps {
  src: string;
  name?: string;
  /** 기울인 카드를 담는 상자의 위치와 크기 */
  className: string;
  /** 카드의 기울기 */
  cardClassName: string;
}

/** 내가 아직 찍지 않아 흐리게 가린 친구 사진 카드 */
function LockedCard({ src, name, className, cardClassName }: LockedCardProps) {
  return (
    <div className={`absolute flex items-center justify-center ${className}`}>
      <div
        className={`relative flex h-[244.625px] w-[183.468px] flex-col items-start justify-end overflow-hidden rounded-[25.786px] bg-grey-50 p-[10.365px] ${cardClassName}`}
      >
        <img
          src={src}
          alt=""
          className="absolute top-[-24.88px] left-[-24.88px] h-[calc(100%+50.13px)] w-[calc(100%+49.29px)] max-w-none object-cover blur-[10.365px]"
        />
        <div className="absolute inset-0 bg-white-opacity-100" />
        {name ? (
          <span className="relative rounded-full bg-white-opacity-900 px-[8.292px] py-[3.11px] text-[12.439px] leading-normal font-semibold text-grey-900">
            {name}
          </span>
        ) : null}
      </div>
    </div>
  );
}
