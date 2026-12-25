interface FrameHeaderProps {
  groupName: string;
  word: string;
  dateText: string;
  /** 흰 바탕은 `dark`, 그림 바탕은 `light` */
  tone: 'dark' | 'light';
}

const TONES = {
  dark: { caption: 'text-grey-500', groupName: 'pl-0.5', word: 'text-[2.625rem] text-grey-900' },
  light: { caption: 'text-white', groupName: '', word: 'text-[2.5rem] text-white' },
};

/** 프레임 위쪽의 그룹 이름, 키워드, 날짜입니다. 프레임 높이가 정해져 있어 길어도 한 줄을 넘지 않습니다. */
export function FrameHeader({ groupName, word, dateText, tone }: FrameHeaderProps) {
  const styles = TONES[tone];

  return (
    <div className="relative flex flex-col gap-1 pt-5.5">
      <p
        className={`overflow-hidden text-caption-m-semibold whitespace-nowrap ${styles.caption} ${styles.groupName}`}
      >
        {groupName}
      </p>
      <h2
        className={`overflow-hidden pl-0.5 leading-12 font-extrabold tracking-[0.04em] whitespace-nowrap ${styles.word}`}
      >
        {word}
      </h2>
      <p className={`pl-0.5 text-caption-m-semibold ${styles.caption}`}>{dateText}</p>
    </div>
  );
}
