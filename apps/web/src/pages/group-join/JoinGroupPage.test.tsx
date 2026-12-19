import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { servFetchInvite } from '@/services/invites/invite-services';
import { ApiError } from '@/shared/api/api-fetch';
import { useToastStore } from '@/shared/ui/toast/toast-store';

import { FROM_INVITE_LINK_STATE } from './invite-code';
import { JoinGroupPage } from './JoinGroupPage';
import { OPEN_INVITE, renderJoinStep } from './join-test-utils';

vi.mock('@/services/invites/invite-services', () => ({ servFetchInvite: vi.fn() }));

describe('JoinGroupPage', () => {
  beforeEach(() => {
    useToastStore.setState({ showCount: 0, message: '', hasCheck: true, isOpen: false });
  });

  afterEach(() => {
    vi.mocked(servFetchInvite).mockReset();
  });

  it('주소의 코드로 읽은 그룹과 기다리는 친구 수를 보여 준다', async () => {
    vi.mocked(servFetchInvite).mockResolvedValue(OPEN_INVITE);
    renderJoinStep('/groups/join/confirm?code=AB12CD34', <JoinGroupPage />);

    expect(
      await screen.findByRole('heading', { name: '[우3기] 그룹에 참여할까요?' }),
    ).toBeInTheDocument();
    expect(servFetchInvite).toHaveBeenCalledWith('AB12CD34', expect.anything());
    expect(screen.getByText('개설일: 2026.11.24')).toBeInTheDocument();
    expect(screen.getByText('멤버 5명이 함께하고 있어요')).toBeInTheDocument();
  });

  it('그룹 참여하기를 누르면 닉네임 설정으로 간다', async () => {
    vi.mocked(servFetchInvite).mockResolvedValue(OPEN_INVITE);
    renderJoinStep('/groups/join/confirm?code=AB12CD34', <JoinGroupPage />);

    await userEvent.click(await screen.findByRole('button', { name: '그룹 참여하기' }));

    expect(screen.getByText('닉네임 설정 화면')).toBeInTheDocument();
  });

  it('코드를 입력해 들어왔으면 뒤로 가기로 코드 입력에 돌아간다', async () => {
    vi.mocked(servFetchInvite).mockResolvedValue(OPEN_INVITE);
    renderJoinStep('/groups/join/confirm?code=AB12CD34', <JoinGroupPage />);

    await userEvent.click(await screen.findByRole('button', { name: '뒤로 가기' }));

    expect(screen.getByText('코드 입력 화면')).toBeInTheDocument();
  });

  it('초대 링크로 바로 들어왔으면 뒤로 가기 버튼이 없다', async () => {
    vi.mocked(servFetchInvite).mockResolvedValue(OPEN_INVITE);
    renderJoinStep('/groups/join/confirm?code=AB12CD34', <JoinGroupPage />, FROM_INVITE_LINK_STATE);

    expect(await screen.findByRole('button', { name: '그룹 참여하기' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '뒤로 가기' })).not.toBeInTheDocument();
  });

  it('유효하지 않은 초대 링크로 들어오면 그룹을 숨기고, 다시 입력하기로 코드 입력에 간다', async () => {
    vi.mocked(servFetchInvite).mockResolvedValue({
      ...OPEN_INVITE,
      isValid: false,
      roomName: null as unknown as string,
      members: [],
    });
    renderJoinStep('/groups/join/confirm?code=WRONG', <JoinGroupPage />, FROM_INVITE_LINK_STATE);

    expect(
      await screen.findByRole('heading', { name: '초대 링크나 코드를 다시 확인해 주세요' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '그룹 참여하기' })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: '다시 입력하기' }));
    expect(screen.getByText('코드 입력 화면')).toBeInTheDocument();
  });

  it('이미 참여 중인 그룹이면 그룹으로 이동하기로 그 그룹에 간다', async () => {
    vi.mocked(servFetchInvite).mockResolvedValue({ ...OPEN_INVITE, isJoined: true });
    renderJoinStep('/groups/join/confirm?code=AB12CD34', <JoinGroupPage />, FROM_INVITE_LINK_STATE);

    expect(
      await screen.findByRole('heading', { name: '이미 참여 중인 그룹이에요' }),
    ).toBeInTheDocument();
    expect(screen.queryByText('우3기')).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: '그룹으로 이동하기' }));
    expect(screen.getByText('우3기 그룹 상세 화면')).toBeInTheDocument();
  });

  it('정원이 찼으면 멤버를 숨기고, 다른 그룹 참여하기로 코드 입력에 간다', async () => {
    vi.mocked(servFetchInvite).mockResolvedValue({ ...OPEN_INVITE, isFull: true });
    renderJoinStep('/groups/join/confirm?code=AB12CD34', <JoinGroupPage />, FROM_INVITE_LINK_STATE);

    expect(
      await screen.findByRole('heading', { name: '그룹의 인원이 다 찼어요' }),
    ).toBeInTheDocument();
    expect(screen.queryByText('멤버 5명이 함께하고 있어요')).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: '다른 그룹 참여하기' }));
    expect(screen.getByText('코드 입력 화면')).toBeInTheDocument();
  });

  it('들어갈 수 없는 초대여도 링크로 바로 들어왔으면 뒤로 가기 버튼이 없다', async () => {
    vi.mocked(servFetchInvite).mockResolvedValue({ ...OPEN_INVITE, isFull: true });
    renderJoinStep('/groups/join/confirm?code=AB12CD34', <JoinGroupPage />, FROM_INVITE_LINK_STATE);

    expect(await screen.findByRole('button', { name: '다른 그룹 참여하기' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '뒤로 가기' })).not.toBeInTheDocument();
  });

  it('주소에 코드가 없으면 코드 입력으로 돌려보낸다', () => {
    renderJoinStep('/groups/join/confirm', <JoinGroupPage />);

    expect(screen.getByText('코드 입력 화면')).toBeInTheDocument();
    expect(servFetchInvite).not.toHaveBeenCalled();
  });

  it('초대를 읽지 못하면 코드 입력으로 돌려보낸다', async () => {
    vi.mocked(servFetchInvite).mockRejectedValue(new ApiError(404, '', { code: 'INVITE_INVALID' }));
    renderJoinStep('/groups/join/confirm?code=AB12CD34', <JoinGroupPage />);

    expect(await screen.findByText('코드 입력 화면')).toBeInTheDocument();
  });
});
