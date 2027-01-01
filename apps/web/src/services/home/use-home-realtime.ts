import { type QueryClient, useQueryClient } from '@tanstack/react-query';
import { useEffect, useEffectEvent, useRef } from 'react';

import { servFetchHomeBoard } from './home-services';
import { latestUploadedAt, mergeNewFriendPhotos } from './merge-new-photos';
import { homeQueries } from './queries';
import { usePhotoStream } from './use-photo-stream';

const BOARD_KEY = homeQueries.board().queryKey;

/** 진행 중인 전체 다시 읽기가 있으면 끝나기를 기다립니다. 먼저 합쳐 두면 늦게 끝난 그 결과가 합친 사진을 덮습니다. */
async function settleBoardRefetch(queryClient: QueryClient) {
  const inFlight = queryClient.getQueryCache().find({ queryKey: BOARD_KEY, exact: true })?.promise;
  if (!inFlight) return;

  await inFlight.catch(() => undefined);
}

/** 보드에 친구 사진이 없으면 기준 시각이 없어 전체를 받고, 있으면 그 뒤에 올라온 것만 받아 합칩니다. 새로 들어온 사진의 친구를 돌려줍니다. */
async function fetchArrivals(queryClient: QueryClient, signal: AbortSignal) {
  await settleBoardRefetch(queryClient);

  const current = queryClient.getQueryData(BOARD_KEY);
  const since = current ? latestUploadedAt(current) : null;
  if (!since) {
    const full = await servFetchHomeBoard(signal);
    queryClient.setQueryData(BOARD_KEY, full);

    return full.friendPhotos[0];
  }

  const newer = await servFetchHomeBoard(signal, since);
  queryClient.setQueryData(BOARD_KEY, (latest) =>
    latest ? mergeNewFriendPhotos(latest, newer) : newer,
  );

  return newer.friendPhotos[0];
}

async function fetchNewPhotosOnce(
  queryClient: QueryClient,
  signal: AbortSignal,
  onArrival: (authorName: string) => void,
) {
  const newest = await fetchArrivals(queryClient, signal);
  if (newest) onArrival(newest.authorName);
}

/**
 * @description 새 친구 사진을 받아 캐시에 합치는 함수를 만듭니다.
 *
 * @remarks
 * 받는 중에 신호가 또 오면 끝난 뒤 한 번만 더 받아, 같은 사진이 두 방에 올라 신호가 두 번 와도 요청이 묶입니다. 연결이 열려 있으면 60초 확인이 돌지 않아, 받기에 실패하면 알리지 않고 보드 전체를 다시 읽습니다. 받아 둔 보드가 없을 때 다시 읽으면 홈의 실패 안내가 빈 화면으로 바뀌므로 읽지 않습니다.
 */
function createNewPhotoFetcher(
  queryClient: QueryClient,
  signal: AbortSignal,
  onArrival: (authorName: string) => void,
) {
  let isFetching = false;
  let hasPending = false;

  return async function fetchNewPhotos() {
    if (isFetching) {
      hasPending = true;
      return;
    }

    isFetching = true;
    try {
      do {
        hasPending = false;
        await fetchNewPhotosOnce(queryClient, signal, onArrival);
      } while (hasPending && !signal.aborted);
    } catch {
      const hasBoard = queryClient.getQueryData(BOARD_KEY) !== undefined;
      if (hasBoard && !signal.aborted) {
        void queryClient.invalidateQueries({ queryKey: BOARD_KEY });
      }
    } finally {
      isFetching = false;
    }
  };
}

/**
 * @description 홈에 있는 동안 실시간 연결을 열어, 친구가 올린 사진을 홈 보드 캐시에 바로 합칩니다.
 *
 * @remarks
 * 새 사진이 오면 가장 최근 사진을 올린 친구 이름으로 `onArrival`을 부르고, 친구가 사진을 지우면 보드 전체를 다시 읽어 그 칸을 뺍니다. 화면이 안 보이면 연결을 닫고, 끊긴 동안은 60초마다 새 사진을 확인하며, 연결이 처음 열리거나 다시 열리면 신호를 받지 못한 사이의 새 사진과 삭제가 모두 반영되도록 보드 전체를 다시 읽습니다. 새 사진 받기에 실패하면 알리지 않고, 받아 둔 보드가 있을 때만 전체를 다시 읽습니다.
 * @param onArrival 새 친구 사진이 들어오면 그 친구 이름으로 불립니다.
 * @public
 */
export function useHomeRealtime(onArrival: (authorName: string) => void) {
  const queryClient = useQueryClient();
  const handleArrival = useEffectEvent(onArrival);
  const fetchNewPhotosRef = useRef<(() => Promise<void>) | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetchNewPhotosRef.current = createNewPhotoFetcher(
      queryClient,
      controller.signal,
      handleArrival,
    );

    return () => {
      controller.abort();
      fetchNewPhotosRef.current = null;
    };
  }, [queryClient]);

  const fetchNewPhotos = () => void fetchNewPhotosRef.current?.();
  const refetchBoard = () => void queryClient.invalidateQueries({ queryKey: BOARD_KEY });

  usePhotoStream({
    onNewPhoto: fetchNewPhotos,
    onPhotoRemoved: refetchBoard,
    onFirstOpen: refetchBoard,
    onReconnect: refetchBoard,
    onOfflinePoll: fetchNewPhotos,
  });
}
