import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it, vi } from 'vitest';

import { useGroupCreateStore } from '@/pages/group-create/group-create-store';

import { HomeScreen } from './HomeScreen';

vi.mock('./board', () => ({
  boardRange: () => ({ radius: 1, isInviteOnly: true, lastSide: 'right' }),
  BoardViewport: ({ children }: { children: ReactNode }) => children,
  Board: ({ onInvite }: { onInvite: () => void }) => (
    <button type="button" onClick={onInvite}>
      친구 초대
    </button>
  ),
}));
vi.mock('./today-word', () => ({ TodayWord: () => null }));

describe('HomeScreen', () => {
  it('그룹 만들기를 누르면 만들다 만 그룹의 입력을 비우고 그룹 만들기로 간다', async () => {
    useGroupCreateStore.setState({ name: '우3기', emoji: '🐣', nickname: '셀린' });
    render(
      <MemoryRouter initialEntries={['/home']}>
        <Routes>
          <Route
            path="/home"
            element={
              <HomeScreen
                board={{ myPhoto: null, friendPhotos: [], friendCount: 0 }}
                mission={null}
                hasNewNotification={false}
              />
            }
          />
          <Route path="/groups/new" element={<p>그룹 이름 화면</p>} />
        </Routes>
      </MemoryRouter>,
    );

    await userEvent.click(screen.getByRole('button', { name: '친구 초대' }));
    await userEvent.click(screen.getByRole('button', { name: '그룹 만들기' }));

    expect(await screen.findByText('그룹 이름 화면')).toBeInTheDocument();
    expect(useGroupCreateStore.getState()).toMatchObject({ name: '', emoji: null, nickname: '' });
  });
});
