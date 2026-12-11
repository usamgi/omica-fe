import { ChevronRightIcon } from '@/shared/icons';

/** 카드 하나에 묶이는 메뉴들입니다. 시안대로 두 카드로 나눕니다. */
const MENU_GROUPS = [['설정'], ['공지사항', '피드백 보내기']] as const;

export type ProfileMenuItem = (typeof MENU_GROUPS)[number][number];

interface ProfileMenuProps {
  onSelect: (item: ProfileMenuItem) => void;
  /** 안 읽은 새 공지가 있으면 `true`. "공지사항" 옆에 빨간 점을 붙입니다. */
  hasUnreadNotice?: boolean;
}

/** 프로필 화면 아래쪽의 메뉴 목록입니다. */
export function ProfileMenu({ onSelect, hasUnreadNotice = false }: ProfileMenuProps) {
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
                <span className="flex flex-1 items-start gap-1.5">
                  {item}
                  {item === '공지사항' && hasUnreadNotice ? <UnreadDot /> : null}
                </span>
                <ChevronRightIcon className="size-6 text-grey-300" />
              </button>
            </li>
          ))}
        </ul>
      ))}
    </nav>
  );
}

/** 글자 오른쪽 위에 붙는 안 읽음 점. 흰 테두리는 바깥쪽이라 자리를 차지하지 않아 outline으로 그립니다. */
function UnreadDot() {
  return (
    <>
      <span
        aria-hidden
        className="size-2 shrink-0 rounded-full bg-salmon-600 outline-2 outline-white"
      />
      <span className="sr-only">, 새 공지 있음</span>
    </>
  );
}
