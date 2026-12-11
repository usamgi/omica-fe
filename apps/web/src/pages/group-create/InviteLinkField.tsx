import { CopyIcon } from '@/shared/icons';

interface InviteLinkFieldProps {
  /** 칸 위 라벨. 그룹 만들기는 `초대 링크 및 코드`, 그룹 내 초대 시트는 `초대 링크`입니다. */
  label: string;
  link: string;
  onCopy: () => void;
}

/** 초대 링크를 보여 주고, 오른쪽 복사 버튼으로 초대 문구를 복사합니다. */
export function InviteLinkField({ label, link, onCopy }: InviteLinkFieldProps) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-caption-m-medium text-grey-500">{label}</p>
      <div className="flex h-14 items-center gap-2 rounded-full bg-white pr-2 pl-5">
        <p className="min-w-0 flex-1 truncate text-body-s-medium text-grey-500">{link}</p>
        <button
          type="button"
          aria-label="초대 링크 복사"
          onClick={onCopy}
          className="flex size-10 shrink-0 items-center justify-center rounded-full bg-salmon-200 text-salmon-600"
        >
          <CopyIcon className="size-5" />
        </button>
      </div>
    </div>
  );
}
