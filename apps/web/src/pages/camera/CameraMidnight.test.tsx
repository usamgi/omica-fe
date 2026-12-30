import { focusManager, QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';

import type { MissionResponse } from '@/services/missions/mission-types';
import type { PhotoCreateRequest } from '@/services/photos/photo-types';
import { ApiError } from '@/shared/api/api-fetch';
import { createQueryClient } from '@/shared/api/query-client';
import { Toast } from '@/shared/ui/toast';
import { useToastStore } from '@/shared/ui/toast/toast-store';

import { CameraPage } from './CameraPage';

const api = vi.hoisted(() => ({
  fetchMission: vi.fn<() => Promise<MissionResponse>>(),
  createPhoto: vi.fn<(body: PhotoCreateRequest) => Promise<{ photoId: string }>>(),
}));

vi.mock('@/services/missions/mission-services', () => ({
  servFetchTodayMission: api.fetchMission,
}));
vi.mock('@/services/rooms/rooms-services', () => ({
  servFetchMyRooms: () =>
    Promise.resolve([
      { roomId: 'r-1', name: '우리집', emoji: '🐣', isFavorite: false, uploadedToday: false },
    ]),
}));
vi.mock('@/services/photos/photo-services', () => ({
  servCreateUploadUrl: () =>
    Promise.resolve({
      original: { uploadUrl: 'https://storage.test/o', objectKey: 'o.jpg' },
      thumbnail: { uploadUrl: 'https://storage.test/t', objectKey: 't.jpg' },
    }),
  servCreatePhoto: api.createPhoto,
}));
vi.mock('@/services/photos/photo-storage', () => ({ uploadToStorage: () => Promise.resolve() }));
vi.mock('./share-step/make-thumbnail', () => ({
  makeThumbnail: () => Promise.resolve(new Blob(['thumb'])),
  fitsUploadLimit: () => true,
}));
vi.mock('./camera-view', () => ({
  CameraView: ({ onCapture }: { onCapture: (photo: Blob) => void }) => (
    <button type="button" onClick={() => onCapture(new Blob(['photo']))}>
      찍기
    </button>
  ),
}));

const TWO_MINUTES_BEFORE_MIDNIGHT = Date.parse('2026-12-15T14:58:00Z');
const ONE_MINUTE_AFTER_MIDNIGHT = Date.parse('2026-12-15T15:01:00Z');
/** 저장해 둔 미션의 신선 시간(10분)이 지나, 화면에 돌아오면 미션을 다시 읽는 때입니다. */
const NINE_MINUTES_AFTER_MIDNIGHT = Date.parse('2026-12-15T15:09:00Z');

const YESTERDAY = { dailyMissionId: 1, word: '하늘', missionDate: '2026-12-15', seen: true };
const TODAY = { dailyMissionId: 2, word: '나무', missionDate: '2026-12-16', seen: false };

/** 기기 시계가 서버보다 빠른 만큼입니다. */
let deviceClockLeadMs = 0;

const serverMission = () =>
  Date.now() - deviceClockLeadMs < Date.parse('2026-12-15T15:00:00Z') ? YESTERDAY : TODAY;

beforeEach(() => {
  deviceClockLeadMs = 0;
  vi.useFakeTimers({ now: TWO_MINUTES_BEFORE_MIDNIGHT, shouldAdvanceTime: true });
  URL.createObjectURL = () => 'blob:photo';
  URL.revokeObjectURL = () => undefined;
  api.fetchMission.mockReset().mockImplementation(() => Promise.resolve(serverMission()));
  api.createPhoto
    .mockReset()
    .mockImplementation(({ dailyMissionId }) =>
      dailyMissionId === serverMission().dailyMissionId
        ? Promise.resolve({ photoId: 'p-1' })
        : Promise.reject(new ApiError(400, '', { code: 'MISSION_NOT_TODAY' })),
    );
});

afterEach(() => {
  focusManager.setFocused(undefined);
  useToastStore.setState(useToastStore.getInitialState());
  vi.useRealTimers();
});

function renderCamera(queryClient = createQueryClient()) {
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/camera']}>
        <Routes>
          <Route path="/camera" element={<CameraPage />} />
          <Route path="/home" element={<p>홈</p>} />
        </Routes>
      </MemoryRouter>
      <Toast />
    </QueryClientProvider>,
  );
}

const user = userEvent.setup({ advanceTimers: (ms) => vi.advanceTimersByTime(ms) });
const press = (name: string) => user.click(screen.getByRole('button', { name }));
const findTitle = (word: string) => screen.findByRole('heading', { name: new RegExp(word) });
const sentMissionIds = () => api.createPhoto.mock.calls.map(([body]) => body.dailyMissionId);
const waitUntilSendable = () =>
  waitFor(() => expect(screen.getByRole('button', { name: '다음' })).toBeEnabled());

async function shootAndGoToShare() {
  await press('찍기');
  await press('한마디 완료');
  await waitUntilSendable();
}

async function pressSendAndGetRejected(attempt: number) {
  await press('다음');
  await waitFor(() => expect(sentMissionIds()).toHaveLength(attempt));
  await waitUntilSendable();
  expect(await screen.findAllByText(/오늘의 키워드로 다시 찍어 주세요/)).not.toHaveLength(0);
}

it('자정 전에 찍은 사진은 자정 뒤에 몇 번을 눌러도 보내지지 않는다', async () => {
  renderCamera();
  await findTitle('하늘');
  await shootAndGoToShare();

  vi.setSystemTime(ONE_MINUTE_AFTER_MIDNIGHT);
  await pressSendAndGetRejected(1);
  await waitFor(() => expect(api.fetchMission).toHaveBeenCalledTimes(2));
  await pressSendAndGetRejected(2);

  expect(sentMissionIds()).toEqual([1, 1]);
  expect(screen.queryByText('홈')).not.toBeInTheDocument();
});

it('자정 전에 찍고 앱을 나갔다 자정 뒤에 돌아와도 보내지지 않는다', async () => {
  renderCamera();
  await findTitle('하늘');
  await shootAndGoToShare();

  vi.setSystemTime(NINE_MINUTES_AFTER_MIDNIGHT);
  act(() => {
    focusManager.setFocused(false);
    focusManager.setFocused(true);
  });
  await waitFor(() => expect(api.fetchMission).toHaveBeenCalledTimes(2));
  await pressSendAndGetRejected(1);

  expect(sentMissionIds()).toEqual([1]);
});

it('거절된 뒤 다시 찍으면 오늘 키워드가 보이고 오늘 사진으로 보내진다', async () => {
  renderCamera();
  await findTitle('하늘');
  await shootAndGoToShare();
  vi.setSystemTime(ONE_MINUTE_AFTER_MIDNIGHT);
  await pressSendAndGetRejected(1);

  await press('다시 찍기');
  await findTitle('나무');
  await shootAndGoToShare();
  await press('다음');

  expect(await screen.findByText('홈')).toBeInTheDocument();
  expect(sentMissionIds()).toEqual([1, 2]);
});

it('키워드를 받기 전에 찍었으면 처음 받은 키워드로 보낸다', async () => {
  let resolveMission: (mission: MissionResponse) => void = () => undefined;
  api.fetchMission.mockReturnValueOnce(
    new Promise((resolve) => {
      resolveMission = resolve;
    }),
  );
  renderCamera();
  await press('찍기');
  await press('한마디 완료');
  expect(screen.getByRole('button', { name: '다음' })).toBeDisabled();

  act(() => resolveMission(YESTERDAY));
  await waitUntilSendable();
  await press('다음');

  expect(await screen.findByText('홈')).toBeInTheDocument();
  expect(sentMissionIds()).toEqual([1]);
});

it('촬영 화면을 켜 둔 채 자정이 지나면 오늘 키워드로 바뀐다', async () => {
  renderCamera();
  await findTitle('하늘');

  await act(() => vi.advanceTimersByTimeAsync(3 * 60_000));

  expect(await findTitle('나무')).toBeInTheDocument();
});

it('기기 시계가 서버보다 빨라 자정에 어제 키워드를 다시 받아도 곧 오늘 키워드로 바뀐다', async () => {
  deviceClockLeadMs = 3_000;
  renderCamera();
  await findTitle('하늘');

  await act(() => vi.advanceTimersByTimeAsync(3 * 60_000));

  expect(await findTitle('나무')).toBeInTheDocument();
});

it('기기 시계가 크게 빨라도 미션을 끝없이 다시 받지 않는다', async () => {
  deviceClockLeadMs = 60 * 60_000;
  renderCamera();
  await findTitle('하늘');

  await act(() => vi.advanceTimersByTimeAsync(3 * 60_000));
  const callCount = api.fetchMission.mock.calls.length;
  await act(() => vi.advanceTimersByTimeAsync(3 * 60_000));

  expect(callCount).toBeGreaterThan(2);
  expect(api.fetchMission).toHaveBeenCalledTimes(callCount);
});

it('자정 뒤 다시 들어오면 저장해 둔 어제 키워드를 오늘 것으로 바꾼다', async () => {
  const queryClient = createQueryClient();
  const { unmount } = renderCamera(queryClient);
  await findTitle('하늘');
  unmount();

  vi.setSystemTime(ONE_MINUTE_AFTER_MIDNIGHT);
  renderCamera(queryClient);

  expect(await findTitle('나무')).toBeInTheDocument();
});
