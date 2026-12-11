import { useToastStore } from './toast-store';

/**
 * 토스트를 띄우는 함수를 돌려줍니다.
 *
 * @remarks
 * 완료를 알리면 체크를 붙이고, 안내나 실패처럼 완료가 아니면 `{ hasCheck: false }`로 뺍니다. 잠김이나 막힘을 알릴 때는 `{ hasError: true }`로 빨간 느낌표를 붙입니다. 문구는 2.2초 동안 보입니다. 떠 있는 중에 다시 부르면 문구를 바꾸고 2.2초를 새로 셉니다. `App`에 `<Toast />`가 있어야 보입니다.
 */
export function useToast() {
  return useToastStore((state) => state.show);
}
