interface BottomSheetActionProps {
  children: string;
  onClick: () => void;
  /**
   * 되돌리기 어려운 동작이면 `true`로 넘겨 빨간 글자로 보입니다.
   * @default false
   */
  isDanger?: boolean;
}

/** `BottomSheet` 안의 목록 한 줄입니다. */
export function BottomSheetAction({ children, onClick, isDanger = false }: BottomSheetActionProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex h-14 w-full items-center border-t border-grey-50 px-5 text-left text-body-m-semibold ${isDanger ? 'text-salmon-600' : 'text-grey-900'}`}
    >
      {children}
    </button>
  );
}
