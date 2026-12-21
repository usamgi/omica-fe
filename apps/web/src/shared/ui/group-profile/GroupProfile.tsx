import { CheckIcon } from '@/shared/icons';

interface GroupProfileProps {
  emoji: string;
  name: string;
  /** `개설일: 2026.11.24`처럼 쓴 개설일. 없으면 줄을 그리지 않습니다. */
  createdDate?: string;
  /** `success`는 그룹에 들어왔을 때 쓰는 큰 모양입니다. 동심원 위 이모지에 체크 배지와 축하 조각이 붙습니다. */
  variant?: 'default' | 'success';
}

/**
 * 축하 조각. 시안(GRP-04 그룹 프로필 success)의 177×135 영역 안 위치를 비율로 옮겼습니다.
 * 모양은 마름모(`diamond`), 짧은 막대(`bar`), 점(`dot`) 셋입니다.
 */
const CONFETTI = [
  { shape: 'diamond', className: 'top-[13%] left-[4%] h-6 w-3' },
  { shape: 'diamond', className: 'top-[3%] right-[5%] h-6 w-3' },
  { shape: 'diamond', className: 'top-[59%] right-0 h-4 w-2' },
  { shape: 'bar', className: 'top-0 left-[28%] h-2 w-1 -rotate-30' },
  { shape: 'bar', className: 'top-[52%] left-0 h-1 w-3 rotate-15' },
  { shape: 'dot', className: 'top-[75%] left-[8%] size-2' },
  { shape: 'bar', className: 'bottom-[2%] right-[6%] h-1 w-3 -rotate-30' },
] as const;

const CONFETTI_SHAPE_CLASS = {
  diamond: 'bg-salmon-500 [clip-path:polygon(50%_0,100%_50%,50%_100%,0_50%)]',
  bar: 'rounded-full bg-salmon-400',
  dot: 'rounded-full bg-salmon-400',
} as const;

/** 그룹 대표 이모지와 이름, 개설일을 가운데 정렬로 보여 줍니다. */
export function GroupProfile({ emoji, name, createdDate, variant = 'default' }: GroupProfileProps) {
  return (
    <div className="flex flex-col items-center gap-2">
      {variant === 'success' ? (
        <SuccessEmoji emoji={emoji} />
      ) : (
        <span
          aria-hidden
          className="flex size-16 items-center justify-center rounded-full border-2 border-white bg-salmon-200 text-display-word tracking-normal text-salmon-600"
        >
          {/* 이모지 글꼴이 Pretendard 기준선에 얹혀 1px쯤 위로 뜨는 것을 내려 원 가운데에 맞춘다 */}
          <span className="translate-y-px">{emoji}</span>
        </span>
      )}
      <p className="text-title-name text-grey-900">{name}</p>
      {createdDate ? <p className="text-caption-m-medium text-grey-400">{createdDate}</p> : null}
    </div>
  );
}

/** 동심원 두 겹 위의 큰 이모지와 체크 배지, 둘레의 축하 조각 */
function SuccessEmoji({ emoji }: { emoji: string }) {
  return (
    <div aria-hidden className="relative h-33.75 w-44.25">
      {CONFETTI.map(({ shape, className }, index) => (
        <span key={index} className={`absolute ${CONFETTI_SHAPE_CLASS[shape]} ${className}`} />
      ))}
      <span className="absolute top-3.5 left-7.25 flex size-29.5 items-center justify-center rounded-full bg-salmon-200">
        <span className="flex size-21 items-center justify-center rounded-full bg-salmon-300/40 text-[60px] leading-none">
          {emoji}
        </span>
      </span>
      <span className="absolute top-25.25 left-31 flex size-8.5 items-center justify-center rounded-full border-2 border-white bg-salmon-600 text-white">
        <CheckIcon className="size-5" />
      </span>
    </div>
  );
}
