import { CheckIcon } from '@/shared/icons';

interface AgreementRowProps {
  label: string;
  checked: boolean;
  onChange: () => void;
}

/**
 * @description 동그라미 체크가 있는 알약 모양 줄. 시안의 Agreement Row(Type=All)입니다.
 *
 * @remarks 줄 전체가 체크박스 하나라 어디를 눌러도 체크가 바뀝니다.
 * @name AgreementRow
 */
export function AgreementRow({ label, checked, onChange }: AgreementRowProps) {
  return (
    <label className="flex h-14 items-center gap-3 rounded-full border border-grey-100 bg-white pr-4 pl-4.5">
      <input type="checkbox" checked={checked} onChange={onChange} className="peer sr-only" />
      <span
        className={`flex size-6 shrink-0 items-center justify-center rounded-full peer-focus-visible:outline-2 peer-focus-visible:outline-salmon-600 ${checked ? 'bg-salmon-600 text-white' : 'border-[1.5px] border-grey-400 bg-white text-grey-400'}`}
      >
        <CheckIcon className="size-4" />
      </span>
      <span className="flex-1 text-body-m-semibold text-grey-900">{label}</span>
    </label>
  );
}
