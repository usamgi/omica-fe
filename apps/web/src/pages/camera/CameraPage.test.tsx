import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ComponentProps } from 'react';
import { MemoryRouter, Route, Routes, useLocation, useNavigate } from 'react-router';
import { beforeEach, expect, it, vi } from 'vitest';

import { createQueryClient } from '@/shared/api/query-client';

import { CameraPage } from './CameraPage';

vi.mock('@/services/missions/use-today-mission', () => ({
  useTodayMission: () => ({ data: { dailyMissionId: 1, word: '하늘' } }),
}));
const fetchRooms = vi.hoisted(() => vi.fn<() => Promise<unknown[]>>());

vi.mock('@/services/rooms/rooms-services', () => ({ servFetchMyRooms: fetchRooms }));
vi.mock('./camera-view', () => ({
  CameraView: ({ onCapture }: { onCapture: (photo: Blob) => void }) => (
    <button type="button" onClick={() => onCapture(new Blob(['photo']))}>
      찍기
    </button>
  ),
}));
vi.mock('./photo-preview', () => ({
  PhotoPreview: ({ onDone }: { onDone: (caption: string) => void }) => (
    <button type="button" onClick={() => onDone('')}>
      한마디 완료
    </button>
  ),
}));
vi.mock('./share-step', () => ({
  toGroupSections: (rooms: unknown) => rooms,
  ShareStep: ({ onSent }: { onSent: (groupIds: string[], sentAt: number) => void }) => (
    <button type="button" onClick={() => onSent(['r-1'], 0)}>
      보내기
    </button>
  ),
}));

function Phone() {
  const navigate = useNavigate();

  return (
    <>
      <button type="button" onClick={() => void navigate(-1)}>
        휴대폰 뒤로
      </button>
      <p>주소 {useLocation().pathname}</p>
    </>
  );
}

function renderCamera(
  entries: ComponentProps<typeof MemoryRouter>['initialEntries'],
  queryClient = createQueryClient(),
) {
  URL.createObjectURL = () => 'blob:photo';
  URL.revokeObjectURL = () => undefined;
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={entries}>
        <Routes>
          <Route path="/camera" element={<CameraPage />} />
          <Route path="*" element={null} />
        </Routes>
        <Phone />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  fetchRooms.mockReset().mockResolvedValue([]);
});

const press = (name: string) => userEvent.click(screen.getByRole('button', { name }));
const expectPath = (path: string) =>
  waitFor(() => expect(screen.getByText(`주소 ${path}`)).toBeInTheDocument());

it('뒤로 버튼은 들어오기 전 화면으로 돌아가고, 기록에 촬영을 남기지 않는다', async () => {
  renderCamera(['/notifications', '/home', '/camera']);

  await press('뒤로 가기');
  await expectPath('/home');

  await press('휴대폰 뒤로');
  await expectPath('/notifications');
});

it('주소로 바로 들어와 돌아갈 화면이 없으면 홈으로 간다', async () => {
  renderCamera(['/camera']);

  await press('뒤로 가기');

  await expectPath('/home');
});

it('보낸 뒤 뒤로 가도 촬영이 다시 나오지 않는다', async () => {
  renderCamera(['/groups/r-1', '/camera']);

  await press('찍기');
  await press('한마디 완료');
  await press('보내기');
  await expectPath('/home');

  await press('휴대폰 뒤로');
  await expectPath('/groups/r-1');
});

it('첫 화면이던 사진 상세를 바꿔 끼우고 들어왔으면 돌아갈 화면이 없어 홈으로 간다', async () => {
  renderCamera([{ pathname: '/camera', key: 'replaced', state: { isFirstScreen: true } }]);

  await press('뒤로 가기');

  await expectPath('/home');
});

it('보낸 뒤처럼 저장된 그룹 목록이 오래됐으면, 찍는 동안 새로 읽어 둔다', async () => {
  const queryClient = createQueryClient();
  queryClient.setQueryData(['rooms', 'list'], []);
  await queryClient.invalidateQueries({ queryKey: ['rooms'] });

  renderCamera(['/home', '/camera'], queryClient);

  await waitFor(() => expect(fetchRooms).toHaveBeenCalledOnce());
});
