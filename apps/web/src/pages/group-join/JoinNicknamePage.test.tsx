import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { servJoinInvite } from '@/services/invites/invite-services';
import { ApiError } from '@/shared/api/api-fetch';
import { useToastStore } from '@/shared/ui/toast/toast-store';

import { renderJoinStep } from './join-test-utils';
import { JoinNicknamePage } from './JoinNicknamePage';

vi.mock('@/services/invites/invite-services', () => ({ servJoinInvite: vi.fn() }));

const JOINED = {
  roomId: 'room-1',
  roomName: '우3기',
  emoji: '🐣',
  myNickname: '셀린',
  memberCount: 6,
  joinedAt: '2026-12-12T03:00:00Z',
};

async function submitNickname(nickname: string) {
  await userEvent.type(screen.getByRole('textbox', { name: '닉네임' }), nickname);
  await userEvent.click(screen.getByRole('button', { name: '참여하기' }));
}

describe('JoinNicknamePage', () => {
  beforeEach(() => {
    useToastStore.setState({ showCount: 0, message: '', hasCheck: true, isOpen: false });
  });

  afterEach(() => {
    vi.mocked(servJoinInvite).mockReset();
  });

  it('닉네임을 입력하기 전에는 참여하기 버튼을 누를 수 없다', () => {
    renderJoinStep('/groups/join/nickname?code=AB12CD34', <JoinNicknamePage />);

    expect(screen.getByRole('button', { name: '참여하기' })).toBeDisabled();
  });

  it('참여하기를 누르면 주소의 코드와 닉네임으로 그룹에 들어가고 참여 완료로 간다', async () => {
    vi.mocked(servJoinInvite).mockResolvedValue(JOINED);
    renderJoinStep('/groups/join/nickname?code=AB12CD34', <JoinNicknamePage />);

    await submitNickname('셀린');

    expect(servJoinInvite).toHaveBeenCalledWith('AB12CD34', { nickname: '셀린' });
    expect(await screen.findByText('참여 완료 화면')).toBeInTheDocument();
  });

  it('들어가지 못하면 닉네임 화면에 남아 서버가 준 문구로 알린다', async () => {
    vi.mocked(servJoinInvite).mockRejectedValue(
      new ApiError(409, '인원이 가득 찼어요', { code: 'ROOM_FULL' }),
    );
    renderJoinStep('/groups/join/nickname?code=AB12CD34', <JoinNicknamePage />);

    await submitNickname('셀린');

    expect(await screen.findByRole('status')).toHaveTextContent('인원이 가득 찼어요');
    expect(screen.queryByText('참여 완료 화면')).not.toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: '닉네임' })).toHaveValue('셀린');
  });

  it('주소에 코드가 없으면 코드 입력으로 돌려보낸다', () => {
    renderJoinStep('/groups/join/nickname', <JoinNicknamePage />);

    expect(screen.getByText('코드 입력 화면')).toBeInTheDocument();
  });
});
