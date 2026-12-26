import { useToast } from '@/shared/ui/toast';

/** 가짜 데이터처럼 들어갈 사진 상세가 없을 때 이동하는 대신 띄우는 안내입니다. 이동하면 "찾을 수 없어요" 화면이 됩니다. */
const NOT_READY_MESSAGE = '아직 준비 중이에요';

/** 아직 갈 곳이 없을 때 준비 중이라고 알리는 함수를 돌려줍니다. */
export function useNotReadyToast() {
  const showToast = useToast();

  return () => showToast(NOT_READY_MESSAGE, { hasCheck: false });
}
