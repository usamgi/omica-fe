import type { ReactNode } from 'react';

import { ChevronRightIcon } from '@/shared/icons';

interface ListCardProps {
  /** 카드 위쪽의 회색 제목. 없으면 줄만 있습니다. */
  title?: string;
  children: ReactNode;
}

/** 줄 목록을 묶는 흰 카드입니다. 설정, 알림처럼 여러 줄을 한 덩어리로 보여 줄 때 씁니다. */
export function ListCard({ title, children }: ListCardProps) {
  return (
    <section className="overflow-hidden rounded-3xl border border-grey-100 bg-white">
      {title ? <h2 className="px-4 pt-4 text-body-l-semibold text-grey-500">{title}</h2> : null}
      <ul>{children}</ul>
    </section>
  );
}

interface SettingsLinkRowProps {
  label: string;
  onClick: () => void;
  /** 꺾쇠 왼쪽에 보이는 값(예: '3명') */
  value?: string;
  /** 다른 화면으로 넘어가는 줄이면 `true`. 오른쪽에 꺾쇠가 붙습니다. */
  hasChevron?: boolean;
  /** 탈퇴처럼 되돌리기 어려운 동작이면 `true`. 글자가 연어색이 됩니다. */
  isDanger?: boolean;
}

/** 누르면 다른 화면이나 팝업으로 넘어가는 줄입니다. */
export function SettingsLinkRow({
  label,
  onClick,
  value,
  hasChevron = false,
  isDanger = false,
}: SettingsLinkRowProps) {
  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        className={`flex w-full items-center gap-3 p-4 text-left text-body-l-semibold ${isDanger ? 'text-salmon-600' : 'text-grey-900'}`}
      >
        <span className="flex-1">{label}</span>
        {value ? <span className="text-body-s-medium text-grey-500">{value}</span> : null}
        {hasChevron ? <ChevronRightIcon className="size-6 text-grey-300" /> : null}
      </button>
    </li>
  );
}
