interface SwitchProps {
  isOn: boolean;
  onChange: (isOn: boolean) => void;
  /** 스위치 이름이 되는 글자의 id */
  labelId: string;
  /** 스위치 설명이 되는 글자의 id */
  descriptionId?: string;
}

/** 켜고 끄는 스위치입니다. 켜지면 연어색 바탕에 동그라미가 오른쪽으로 갑니다. */
export function Switch({ isOn, onChange, labelId, descriptionId }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={isOn}
      aria-labelledby={labelId}
      aria-describedby={descriptionId}
      onClick={() => onChange(!isOn)}
      className={`flex h-8 w-12 shrink-0 rounded-full p-1 transition-colors duration-200 ${isOn ? 'bg-salmon-600' : 'bg-grey-200'}`}
    >
      <span
        className={`size-6 rounded-full bg-white transition-transform duration-200 ${isOn ? 'translate-x-4' : 'translate-x-0'}`}
      />
    </button>
  );
}
