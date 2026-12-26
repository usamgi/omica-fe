import { useGroupCreateStore } from '@/pages/group-create/group-create-store';
import type { HomeOverlayControl } from '@/pages/home/use-home-overlay';

import { AddRoomSheet } from './AddRoomSheet';
import type { useAddRoomSheet } from './use-add-room-sheet';

/** 그룹 만들기로 들어가는 함수를 돌려줍니다. 만들다 만 입력이 남지 않게 비우고 갑니다. */
function useStartCreateRoom(leave: HomeOverlayControl['leave']) {
  const clearInputs = useGroupCreateStore((state) => state.clearInputs);

  return () => {
    clearInputs();
    leave('/groups/new');
  };
}

interface HomeAddRoomSheetProps {
  /** `useAddRoomSheet`가 돌려준 값 */
  addRoom: ReturnType<typeof useAddRoomSheet>;
}

/** 그룹 추가 시트의 두 버튼을 그룹 만들기와 참여 화면으로 잇습니다. */
export function HomeAddRoomSheet({ addRoom }: HomeAddRoomSheetProps) {
  const startCreateRoom = useStartCreateRoom(addRoom.leave);

  return (
    <AddRoomSheet
      isOpen={addRoom.isOpen}
      onClose={addRoom.close}
      onCreateRoom={startCreateRoom}
      onJoinWithLink={() => addRoom.leave('/groups/join')}
    />
  );
}
