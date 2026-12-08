import { ChevronRightIcon } from '@/shared/icons';

/** 카드 하나에 묶이는 메뉴들입니다. 시안대로 두 카드로 나눕니다. */
const MENU_GROUPS = [
  ['설정', '이용약관', '개인정보처리방침'],
  ['공지사항', '피드백 보내기'],
] as const;

export type ProfileMenuItem = (typeof MENU_GROUPS)[number][number];

interface ProfileMenuProps {
  onSelect: (item: ProfileMenuItem) => void;
}

/** 프로필 화면 아래쪽의 메뉴 목록입니다. */
export function ProfileMenu({ onSelect }: ProfileMenuProps) {
  return (
    <nav aria-label="프로필 메뉴" className="flex flex-col gap-4">
      {MENU_GROUPS.map((items) => (
        <ul key={items[0]} className="overflow-hidden rounded-3xl border border-grey-100 bg-white">
          {items.map((item) => (
            <li key={item}>
              <button
                type="button"
                onClick={() => onSelect(item)}
                className="flex w-full items-center gap-3 p-4 text-left text-body-l-semibold text-grey-900"
              >
                <span className="flex-1">{item}</span>
                <ChevronRightIcon className="size-6 text-grey-300" />
              </button>
            </li>
          ))}
        </ul>
      ))}
    </nav>
  );
}
