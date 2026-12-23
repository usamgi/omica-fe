import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Link, MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { servCreateRoom } from '@/services/rooms/rooms-services';

import { useGroupCreateStore } from './group-create-store';
import { GroupEmojiPage } from './GroupEmojiPage';
import { GroupInvitePage } from './GroupInvitePage';
import { GroupNamePage } from './GroupNamePage';
import { GroupNicknamePage } from './GroupNicknamePage';

vi.mock('@/services/rooms/rooms-services', () => ({ servCreateRoom: vi.fn() }));
vi.mock('./kakao-share', () => ({ preloadKakaoSdk: vi.fn(), shareInviteToKakao: vi.fn() }));

function renderFlow() {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={['/groups/new']}>
        <Routes>
          <Route path="/home" element={<Link to="/groups/new">그룹 만들기</Link>} />
          <Route path="/groups/new" element={<GroupNamePage />} />
          <Route path="/groups/new/emoji" element={<GroupEmojiPage />} />
          <Route path="/groups/new/nickname" element={<GroupNicknamePage />} />
          <Route path="/groups/new/invite" element={<GroupInvitePage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

const next = () => userEvent.click(screen.getByRole('button', { name: '다음' }));

describe('그룹 만들기 흐름', () => {
  afterEach(() => {
    vi.mocked(servCreateRoom).mockReset();
    useGroupCreateStore.setState(useGroupCreateStore.getInitialState());
  });

  it('그룹을 만든 뒤 다시 만들면 이름, 이모지, 닉네임이 빈 채로 시작한다', async () => {
    vi.mocked(servCreateRoom).mockResolvedValue({
      roomId: 'room-1',
      name: '우3기',
      emoji: '🐣',
      myNickname: '셀린',
      memberCount: 1,
      maxMembers: 10,
      inviteCode: 'AB12CD34',
      inviteUrl: 'https://omica.app/i/AB12CD34',
      createdAt: '2026-12-11T03:00:00Z',
    });
    renderFlow();

    await userEvent.type(screen.getByRole('textbox'), '우3기');
    await next();
    await userEvent.click(screen.getByRole('button', { name: '🐣' }));
    await next();
    await userEvent.type(screen.getByRole('textbox', { name: '닉네임' }), '셀린');
    await next();

    expect(
      await screen.findByRole('heading', { name: "'우3기' 그룹을 만들었어요" }),
    ).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: '완료' }));
    await userEvent.click(screen.getByRole('link', { name: '그룹 만들기' }));

    expect(screen.getByRole('textbox')).toHaveValue('');
    await userEvent.type(screen.getByRole('textbox'), '새 그룹');
    await next();
    expect(screen.queryByRole('button', { pressed: true })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: '🐣' }));
    await next();
    expect(screen.getByRole('textbox', { name: '닉네임' })).toHaveValue('');
  });

  it('만드는 도중 이모지 화면에서 뒤로 가면 입력한 이름이 남아 있다', async () => {
    renderFlow();

    await userEvent.type(screen.getByRole('textbox'), '우3기');
    await next();
    await userEvent.click(screen.getByRole('button', { name: '뒤로 가기' }));

    expect(screen.getByRole('textbox')).toHaveValue('우3기');
  });
});
