import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';

import { useTodayShotStore } from '@/shared/stores/today-shot';

import { useNotificationReadStore } from './notification-read-store';
import { NotificationsPage } from './NotificationsPage';

function CurrentPath() {
  return <p>현재 경로: {useLocation().pathname}</p>;
}

function renderNotifications(path = '/notifications') {
  return render(
    <MemoryRouter initialEntries={['/home', path]} initialIndex={1}>
      <Routes>
        <Route path="/home" element={<p>홈 화면</p>} />
        <Route path="/notifications" element={<NotificationsPage />} />
        <Route path="*" element={<CurrentPath />} />
      </Routes>
    </MemoryRouter>,
  );
}

/** 문구가 들어 있는 알림 한 줄 */
function rowOf(message: string) {
  const row = screen
    .getAllByRole('listitem')
    .find((item) => within(item).queryByText(message) !== null);
  if (!row) throw new Error(`"${message}" 알림이 없다`);
  return row;
}

function markTodayShot() {
  useTodayShotStore.setState({ sent: { photoUrl: 'blob:shot', caption: '', groupIds: [] } });
}

afterEach(() => {
  // 화면이 떠 있는 채로 스토어를 되돌리면 화면이 바뀐 목록을 다시 읽음 처리한다
  cleanup();
  useTodayShotStore.setState({ sent: null });
  useNotificationReadStore.setState({ readIds: new Set() });
});

describe('NotificationsPage', () => {
  it('뒤로 가기를 누르면 홈으로 돌아간다', async () => {
    renderNotifications();

    await userEvent.click(screen.getByRole('button', { name: '뒤로 가기' }));

    expect(screen.getByText('홈 화면')).toBeInTheDocument();
  });

  it('오늘 아직 안 찍었으면 오늘 친구 사진을 가린다', () => {
    renderNotifications();

    const row = rowOf("지수님이 '하늘'을 올렸어요");
    expect(within(row).getByRole('img', { name: '가려진 사진' })).toBeInTheDocument();
    expect(within(row).queryByRole('img', { name: '사진' })).not.toBeInTheDocument();
  });

  it('오늘 찍었으면 오늘 친구 사진을 그대로 보여 준다', () => {
    markTodayShot();
    renderNotifications();

    const row = rowOf("지수님이 '하늘'을 올렸어요");
    expect(within(row).getByRole('img', { name: '사진' })).toBeInTheDocument();
    expect(within(row).queryByRole('img', { name: '가려진 사진' })).not.toBeInTheDocument();
  });

  it('오늘 찍었어도 사진을 안 올린 지난날의 친구 사진은 계속 가린다', () => {
    markTodayShot();
    renderNotifications();

    const yesterday = rowOf("하람님이 '구름'을 올렸어요");
    expect(within(yesterday).getByRole('img', { name: '가려진 사진' })).toBeInTheDocument();

    const uploadedDay = rowOf("하람님이 '바람'을 올렸어요");
    expect(within(uploadedDay).getByRole('img', { name: '사진' })).toBeInTheDocument();
  });

  it('찍은 뒤에는 내 사진 반응과 댓글 알림이 보인다', () => {
    markTodayShot();
    renderNotifications();

    expect(screen.getByText('민지님 외 3명이 내 사진에 반응했어요')).toBeInTheDocument();
    expect(
      screen.getByText('지수님이 “같은 하늘인데 완전 달라” 댓글을 남겼어요'),
    ).toBeInTheDocument();
  });

  it('안 읽은 알림의 점은 다시 들어오면 사라진다', () => {
    const { unmount } = renderNotifications();
    expect(screen.getAllByText('새 알림').length).toBeGreaterThan(0);

    unmount();
    renderNotifications();

    expect(screen.queryByText('새 알림')).not.toBeInTheDocument();
  });

  it('알림이 없으면 빈 상태 안내를 보여 준다', () => {
    renderNotifications('/notifications?mock=empty');

    expect(screen.getByText('아직 알림이 없어요')).toBeInTheDocument();
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
  });

  it('친구 업로드 알림을 누르면 그 사진의 그룹 사진 상세로 간다', async () => {
    renderNotifications();

    await userEvent.click(within(rowOf("지수님이 '하늘'을 올렸어요")).getByRole('button'));

    expect(
      screen.getByText('현재 경로: /groups/college/photos/2026-11-26/chaewon'),
    ).toBeInTheDocument();
  });

  it('내 사진 반응 알림을 누르면 내 사진의 그룹 사진 상세로 간다', async () => {
    markTodayShot();
    renderNotifications();

    await userEvent.click(
      within(rowOf('민지님 외 3명이 내 사진에 반응했어요')).getByRole('button'),
    );

    expect(screen.getByText('현재 경로: /groups/college/photos/2026-11-24/me')).toBeInTheDocument();
  });

  it('새 멤버 알림을 누르면 그 그룹 상세로 간다', async () => {
    renderNotifications();

    await userEvent.click(
      within(rowOf("하람님이 '대학 친구들' 방에 들어왔어요")).getByRole('button'),
    );

    expect(screen.getByText('현재 경로: /groups/college')).toBeInTheDocument();
  });
});
