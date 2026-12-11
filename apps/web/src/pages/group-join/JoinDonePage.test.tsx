import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { servFetchInvite } from '@/services/invites/invite-services';

import { OPEN_INVITE, renderJoinStep } from './join-test-utils';
import { JoinDonePage } from './JoinDonePage';

vi.mock('@/services/invites/invite-services', () => ({ servFetchInvite: vi.fn() }));

describe('JoinDonePage', () => {
  afterEach(() => {
    vi.mocked(servFetchInvite).mockReset();
  });

  it('들어온 그룹을 환영하고, 나를 뺀 함께하는 친구 수를 보여 준다', async () => {
    vi.mocked(servFetchInvite).mockResolvedValue({
      ...OPEN_INVITE,
      memberCount: 6,
      isJoined: true,
    });
    renderJoinStep('/groups/join/done?code=AB12CD34', <JoinDonePage />);

    expect(
      await screen.findByRole('heading', { name: '[우3기]에 오신 걸 환영해요' }),
    ).toBeInTheDocument();
    expect(screen.getByText('5명의 친구들이 함께 하고 있어요')).toBeInTheDocument();
  });

  it('오늘의 미션 확인하기를 누르면 홈으로 간다', async () => {
    vi.mocked(servFetchInvite).mockResolvedValue(OPEN_INVITE);
    renderJoinStep('/groups/join/done?code=AB12CD34', <JoinDonePage />);

    await userEvent.click(await screen.findByRole('button', { name: '오늘의 미션 확인하기' }));

    expect(screen.getByText('홈 화면')).toBeInTheDocument();
  });

  it('주소에 코드가 없으면 홈으로 보낸다', () => {
    renderJoinStep('/groups/join/done', <JoinDonePage />);

    expect(screen.getByText('홈 화면')).toBeInTheDocument();
  });
});
