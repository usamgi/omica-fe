import { useEffect, useState } from 'react';

import type { BoardPhoto, HomeBoard } from './home-types';

/** 지운 사진이 작아지며 사라지는 시간. `--animate-card-leave`의 길이와 같아야 합니다. */
export const CARD_LEAVE_MS = 260;

const signatureOf = ({ missionDate, friendPhotos }: HomeBoard) =>
  JSON.stringify([
    missionDate,
    friendPhotos.map(({ id, photoUrl, isOpen }) => [id, photoUrl, isOpen]),
  ]);

/** 있던 사진이 빠지기만 했는지. 새 사진이 함께 왔으면 삭제로 보지 않습니다. */
function isOnlyRemoved(before: BoardPhoto[], after: BoardPhoto[]) {
  const ids = new Set(before.map(({ id }) => id));

  return after.length < before.length && after.every(({ id }) => ids.has(id));
}

/**
 * @description 친구가 지운 사진을 사라지는 모션이 끝날 때까지 남겨 둔 보드를 돌려줍니다.
 *
 * @remarks
 * 남겨 두는 동안 나머지 사진의 자리와 고리 수도 그대로라, 다 사라진 뒤에 한 칸씩 당겨집니다. 날짜가 바뀌었거나 새 사진이 함께 왔으면 기다리지 않고 바로 바꿉니다.
 * @returns 그릴 보드 `board`와 사라지는 중인 사진 id `departingIds`
 * @internal
 */
export function useDepartingPhotos(board: HomeBoard) {
  const signature = signatureOf(board);
  const [state, setState] = useState({
    signature,
    latest: board,
    held: null as BoardPhoto[] | null,
  });

  if (signature !== state.signature) {
    const before = state.held ?? state.latest.friendPhotos;
    const isDeleted =
      board.missionDate === state.latest.missionDate && isOnlyRemoved(before, board.friendPhotos);
    setState({ signature, latest: board, held: isDeleted ? before : null });
  }

  const { held } = state;
  const photoCount = board.friendPhotos.length;
  useEffect(() => {
    if (!held) return;

    const timer = setTimeout(
      () => setState((current) => ({ ...current, held: null })),
      CARD_LEAVE_MS,
    );
    return () => clearTimeout(timer);
  }, [held, photoCount]);

  if (!held) return { board, departingIds: new Set<string>() };

  const latestById = new Map(board.friendPhotos.map((photo) => [photo.id, photo]));

  return {
    board: { ...board, friendPhotos: held.map((photo) => latestById.get(photo.id) ?? photo) },
    departingIds: new Set(held.filter(({ id }) => !latestById.has(id)).map(({ id }) => id)),
  };
}
