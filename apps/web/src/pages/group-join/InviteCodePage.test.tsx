import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { servFetchInvite } from '@/services/invites/invite-services';
import { ApiError } from '@/shared/api/api-fetch';
import { useToastStore } from '@/shared/ui/toast/toast-store';

import { InviteCodePage } from './InviteCodePage';
import { OPEN_INVITE, renderJoinStep } from './join-test-utils';

vi.mock('@/services/invites/invite-services', () => ({ servFetchInvite: vi.fn() }));

function renderInviteCodePage() {
  renderJoinStep('/groups/join', <InviteCodePage />);
}

async function submitCode(input: string) {
  await userEvent.type(screen.getByRole('textbox', { name: '초대 링크 또는 코드' }), input);
  await userEvent.click(screen.getByRole('button', { name: '다음' }));
}

describe('InviteCodePage', () => {
  beforeEach(() => {
    useToastStore.setState({ showCount: 0, message: '', hasCheck: true, isOpen: false });
  });

  afterEach(() => {
    vi.mocked(servFetchInvite).mockReset();
  });

  it('링크나 코드를 입력하기 전에는 다음 버튼을 누를 수 없다', () => {
    renderInviteCodePage();

    expect(screen.getByRole('button', { name: '다음' })).toBeDisabled();
  });

  it('빈칸만 입력하면 다음 버튼을 누를 수 없다', async () => {
    renderInviteCodePage();

    await userEvent.type(screen.getByRole('textbox', { name: '초대 링크 또는 코드' }), '   ');

    expect(screen.getByRole('button', { name: '다음' })).toBeDisabled();
  });

  it('코드를 넣고 다음을 누르면 초대를 읽고 그룹 참여 확인으로 간다', async () => {
    vi.mocked(servFetchInvite).mockResolvedValue(OPEN_INVITE);
    renderInviteCodePage();

    await submitCode('AB12CD34');

    expect(servFetchInvite).toHaveBeenCalledWith('AB12CD34', expect.anything());
    expect(await screen.findByText('그룹 참여 확인 화면')).toBeInTheDocument();
  });

  it('초대 링크를 넣으면 링크의 코드로 초대를 읽는다', async () => {
    vi.mocked(servFetchInvite).mockResolvedValue(OPEN_INVITE);
    renderInviteCodePage();

    await submitCode('https://omica.app/i/AB12CD34');

    expect(servFetchInvite).toHaveBeenCalledWith('AB12CD34', expect.anything());
  });

  it('이미 참여한 그룹이면 이 화면에 남아 알린다', async () => {
    vi.mocked(servFetchInvite).mockResolvedValue({ ...OPEN_INVITE, isJoined: true });
    renderInviteCodePage();

    await submitCode('AB12CD34');

    expect(await screen.findByRole('status')).toHaveTextContent('이미 참여 중인 그룹이에요');
    expect(screen.queryByText('그룹 참여 확인 화면')).not.toBeInTheDocument();
  });

  it('정원이 찬 그룹이면 참여 확인 화면과 다른 토스트 문구로 알린다', async () => {
    vi.mocked(servFetchInvite).mockResolvedValue({ ...OPEN_INVITE, isFull: true });
    renderInviteCodePage();

    await submitCode('AB12CD34');

    expect(await screen.findByRole('status')).toHaveTextContent('그룹의 정원이 초과되었어요');
    expect(screen.queryByText('그룹 참여 확인 화면')).not.toBeInTheDocument();
  });

  it('잘못된 코드면 유효하지 않은 초대 링크라고 알린다', async () => {
    vi.mocked(servFetchInvite).mockResolvedValue({ ...OPEN_INVITE, isValid: false });
    renderInviteCodePage();

    await submitCode('AB12CD34');

    expect(await screen.findByRole('status')).toHaveTextContent('유효하지 않은 초대 링크예요');
  });

  it('초대를 읽지 못하면 서버가 준 문구로 알린다', async () => {
    vi.mocked(servFetchInvite).mockRejectedValue(
      new ApiError(404, '초대 링크가 만료되었어요', { code: 'INVITE_INVALID' }),
    );
    renderInviteCodePage();

    await submitCode('AB12CD34');

    expect(await screen.findByRole('status')).toHaveTextContent('초대 링크가 만료되었어요');
    expect(screen.queryByText('그룹 참여 확인 화면')).not.toBeInTheDocument();
  });
});
