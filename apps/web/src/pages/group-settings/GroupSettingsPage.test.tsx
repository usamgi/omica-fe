import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { GroupEmojiEditPage } from '@/pages/group-create/GroupEmojiEditPage';
import { GroupNameEditPage } from '@/pages/group-create/GroupNameEditPage';
import { GroupNicknameEditPage } from '@/pages/group-create/GroupNicknameEditPage';
import { createInviteQrImage } from '@/pages/group-create/invite-qr';
import { shareInviteToKakao } from '@/pages/group-create/kakao-share';
import {
  servFetchRoomDetail,
  servFetchRoomInvite,
  servFetchRoomMembers,
  servLeaveRoom,
  servUpdateMyRoomNickname,
  servUpdateRoom,
} from '@/services/rooms/rooms-services';
import type { RoomDetailResponse, RoomMemberResponse } from '@/services/rooms/rooms-types';
import { ApiError } from '@/shared/api/api-fetch';
import { createMutationCache } from '@/shared/api/mutation-cache';
import { Toast } from '@/shared/ui/toast';
import { useToastStore } from '@/shared/ui/toast/toast-store';

import { GroupMembersPage } from './GroupMembersPage';
import { GroupSettingsPage } from './GroupSettingsPage';

vi.mock('@/pages/group-create/invite-qr', () => ({
  createInviteQrImage: vi.fn(() => Promise.resolve('data:image/png;base64,qr')),
}));
vi.mock('@/pages/group-create/kakao-share', () => ({
  preloadKakaoSdk: vi.fn(),
  shareInviteToKakao: vi.fn(() => Promise.resolve()),
}));
vi.mock('@/services/rooms/rooms-services', () => ({
  servFetchRoomDetail: vi.fn(),
  servFetchRoomMembers: vi.fn(),
  servFetchRoomInvite: vi.fn(),
  servUpdateRoom: vi.fn(),
  servUpdateMyRoomNickname: vi.fn(),
  servLeaveRoom: vi.fn(),
}));

const ROOM: RoomDetailResponse = {
  roomId: 'r-1',
  name: '우3기',
  emoji: '🐣',
  myNickname: '셀린',
  memberCount: 3,
  maxMembers: 8,
  isFavorite: false,
  joinedAt: '2026-11-24T03:00:00Z',
  createdAt: '2026-11-24T03:00:00Z',
};

function member(memberId: string, nickname: string, overrides: Partial<RoomMemberResponse> = {}) {
  return {
    memberId,
    nickname,
    profileImageUrl: null,
    uploadedToday: false,
    uploadedAt: null,
    joinedAt: '2026-11-24T03:00:00Z',
    isMe: false,
    ...overrides,
  };
}

const INVITE_LINK = `${window.location.origin}/invite/WN38ZO19`;

function renderGroupSettings() {
  const queryClient = new QueryClient({
    mutationCache: createMutationCache(),
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/groups/r-1', '/groups/r-1/settings']} initialIndex={1}>
        <Routes>
          <Route path="/groups" element={<p>그룹 리스트 화면</p>} />
          <Route path="/groups/:groupId" element={<p>그룹 상세 화면</p>} />
          <Route path="/groups/:groupId/settings" element={<GroupSettingsPage />} />
          <Route path="/groups/:groupId/settings/members" element={<GroupMembersPage />} />
          <Route path="/groups/:groupId/settings/nickname" element={<GroupNicknameEditPage />} />
          <Route path="/groups/:groupId/settings/name" element={<GroupNameEditPage />} />
          <Route path="/groups/:groupId/settings/emoji" element={<GroupEmojiEditPage />} />
        </Routes>
        <Toast />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

/** 설정 화면이 그룹을 읽을 때까지 기다립니다. */
async function renderLoadedSettings() {
  renderGroupSettings();
  await screen.findByRole('heading', { name: '우3기' });
}

describe('GroupSettingsPage', () => {
  beforeEach(() => {
    useToastStore.setState({ showCount: 0, message: '', hasCheck: true, isOpen: false });
    vi.mocked(servFetchRoomDetail).mockResolvedValue(ROOM);
    vi.mocked(servFetchRoomInvite).mockResolvedValue({
      inviteCode: 'WN38ZO19',
      inviteUrl: 'http://server.example.com/i/WN38ZO19',
    });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('주소의 그룹을 읽어 이름, 개설일, 내 닉네임, 이모지를 보여 준다', async () => {
    await renderLoadedSettings();

    expect(servFetchRoomDetail).toHaveBeenCalledWith('r-1', expect.anything());
    expect(screen.getByText('개설일 2026.11.24')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /내 닉네임 변경/ })).toHaveTextContent('셀린');
    expect(screen.getByRole('button', { name: /그룹 대표 이모지 변경/ })).toHaveTextContent('🐣');
  });

  it('그룹을 읽지 못하면 알리고, 다시 시도하면 설정을 보여 준다', async () => {
    const user = userEvent.setup();
    vi.mocked(servFetchRoomDetail).mockRejectedValueOnce(new ApiError(500, ''));
    renderGroupSettings();

    await user.click(await screen.findByRole('button', { name: '다시 시도' }));

    expect(await screen.findByRole('heading', { name: '우3기' })).toBeInTheDocument();
  });

  it('뒤로 가기를 누르면 들어오기 전 화면으로 돌아간다', async () => {
    await renderLoadedSettings();

    await userEvent.click(screen.getByRole('button', { name: '뒤로 가기' }));

    expect(screen.getByText('그룹 상세 화면')).toBeInTheDocument();
  });

  it('그룹 멤버를 누르면 나를 맨 앞에 둔 멤버 목록을 보여 주고, 뒤로 가기로 설정에 돌아온다', async () => {
    vi.mocked(servFetchRoomMembers).mockResolvedValue([
      member('m-2', '경현', { profileImageUrl: 'https://cdn.example.com/k.jpg' }),
      member('m-1', '셀린', { isMe: true }),
      member('m-3', '민지'),
    ]);
    await renderLoadedSettings();

    await userEvent.click(screen.getByRole('button', { name: '그룹 멤버' }));

    expect(await screen.findByRole('heading', { name: '전체 멤버 3명' })).toBeInTheDocument();
    expect(servFetchRoomMembers).toHaveBeenCalledWith('r-1', expect.anything());
    const rows = screen.getAllByRole('listitem');
    expect(rows[0]).toHaveTextContent('셀린');
    expect(rows[0]).toHaveTextContent('나');
    expect(rows[1]).toHaveTextContent('경현');

    await userEvent.click(screen.getByRole('button', { name: '뒤로 가기' }));
    expect(screen.getByRole('heading', { name: '설정' })).toBeInTheDocument();
  });

  it('친구 초대하기를 누르면 설정 화면 위에 초대 시트가 열리고, Esc로 닫힌다', async () => {
    await renderLoadedSettings();
    expect(screen.queryByRole('dialog', { name: '친구를 초대해주세요' })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: '친구 초대하기' }));
    const sheet = screen.getByRole('dialog', { name: '친구를 초대해주세요' });
    expect(within(sheet).getByText('8명까지 참여할 수 있어요')).toBeInTheDocument();
    expect(await within(sheet).findByText(INVITE_LINK)).toBeInTheDocument();

    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: '친구를 초대해주세요' })).not.toBeInTheDocument();
  });

  it('초대 시트에서 복사하면 내 닉네임, 그룹 이름, 웹 초대 링크가 든 문구를 복사한다', async () => {
    const user = userEvent.setup();
    await renderLoadedSettings();

    await user.click(screen.getByRole('button', { name: '친구 초대하기' }));
    await screen.findByText(INVITE_LINK);
    await user.click(screen.getByRole('button', { name: '초대 링크 복사' }));

    const copied = await navigator.clipboard.readText();
    expect(copied).toContain("셀린님이 '우3기' 그룹에 초대했어요.");
    expect(copied).toContain(INVITE_LINK);
    expect(screen.getByRole('status')).toHaveTextContent('링크 복사 완료');
  });

  it('초대 시트에서 카카오톡 공유를 누르면 초대 문구와 웹 초대 링크를 공유한다', async () => {
    await renderLoadedSettings();

    await userEvent.click(screen.getByRole('button', { name: '친구 초대하기' }));
    await screen.findByText(INVITE_LINK);
    await userEvent.click(screen.getByRole('button', { name: '카카오톡으로 공유하기' }));

    expect(shareInviteToKakao).toHaveBeenCalledWith({
      text: expect.stringContaining('초대 코드: WN38ZO19'),
      link: INVITE_LINK,
    });
  });

  it('초대 코드를 읽지 못하면 공유 대신 읽지 못했다고 알린다', async () => {
    vi.mocked(servFetchRoomInvite).mockRejectedValue(new ApiError(500, ''));
    await renderLoadedSettings();

    await userEvent.click(screen.getByRole('button', { name: '친구 초대하기' }));

    const sheet = screen.getByRole('dialog', { name: '친구를 초대해주세요' });
    expect(await within(sheet).findByText('초대 링크를 불러오지 못했어요')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: '카카오톡으로 공유하기' }));

    expect(screen.getByRole('status')).toHaveTextContent('초대 링크를 불러오지 못했어요');
    expect(shareInviteToKakao).not.toHaveBeenCalled();
  });

  it('초대 시트에서 QR 코드로 초대하기를 누르면 웹 초대 링크의 QR 팝업이 열린다', async () => {
    await renderLoadedSettings();

    await userEvent.click(screen.getByRole('button', { name: '친구 초대하기' }));
    await screen.findByText(INVITE_LINK);
    await userEvent.click(screen.getByRole('button', { name: 'QR 코드로 초대하기' }));

    const qr = screen.getByRole('dialog', { name: 'QR 코드로 초대하기' });
    expect(within(qr).getByText('우3기')).toBeInTheDocument();
    expect(await within(qr).findByRole('img', { name: '초대 QR코드' })).toBeInTheDocument();
    expect(createInviteQrImage).toHaveBeenCalledWith(INVITE_LINK);
  });

  it('QR 팝업이 열린 채 Esc를 누르면 QR만 닫히고 초대 시트는 남는다', async () => {
    await renderLoadedSettings();

    await userEvent.click(screen.getByRole('button', { name: '친구 초대하기' }));
    await screen.findByText(INVITE_LINK);
    await userEvent.click(screen.getByRole('button', { name: 'QR 코드로 초대하기' }));
    await userEvent.keyboard('{Escape}');

    expect(screen.queryByRole('dialog', { name: 'QR 코드로 초대하기' })).not.toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: '친구를 초대해주세요' })).toBeInTheDocument();
  });

  it('그룹 나가기 팝업에서 취소하면 팝업만 닫히고 나가지 않는다', async () => {
    await renderLoadedSettings();

    await userEvent.click(screen.getByRole('button', { name: '그룹 나가기' }));
    expect(screen.getByRole('alertdialog', { name: '그룹을 나갈까요?' })).toBeVisible();
    await userEvent.click(screen.getByRole('button', { name: '취소' }));

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(servLeaveRoom).not.toHaveBeenCalled();
  });

  it('그룹 나가기를 확인하면 서버에서 나간 뒤 그룹 리스트로 가고 나왔다는 토스트를 띄운다', async () => {
    vi.mocked(servLeaveRoom).mockResolvedValue(undefined);
    await renderLoadedSettings();

    await userEvent.click(screen.getByRole('button', { name: '그룹 나가기' }));
    const dialog = screen.getByRole('alertdialog', { name: '그룹을 나갈까요?' });
    await userEvent.click(within(dialog).getByRole('button', { name: '그룹 나가기' }));

    expect(await screen.findByText('그룹 리스트 화면')).toBeInTheDocument();
    expect(servLeaveRoom).toHaveBeenCalledWith('r-1');
    expect(screen.getByRole('status')).toHaveTextContent('그룹에서 나왔어요');
  });

  it('그룹에서 나가지 못하면 설정에 남아 실패를 알린다', async () => {
    vi.mocked(servLeaveRoom).mockRejectedValue(new ApiError(500, ''));
    await renderLoadedSettings();

    await userEvent.click(screen.getByRole('button', { name: '그룹 나가기' }));
    const dialog = screen.getByRole('alertdialog', { name: '그룹을 나갈까요?' });
    await userEvent.click(within(dialog).getByRole('button', { name: '그룹 나가기' }));

    expect(await screen.findByRole('status')).toHaveTextContent('그룹에서 나가지 못했어요');
    expect(screen.getByRole('heading', { name: '설정' })).toBeInTheDocument();
  });

  it('내 닉네임 변경은 지금 닉네임을 채운 채 열리고, 완료하면 서버에서 바꾸고 설정에 보인다', async () => {
    vi.mocked(servUpdateMyRoomNickname).mockResolvedValue({ ...ROOM, myNickname: '사진왕' });
    await renderLoadedSettings();

    await userEvent.click(screen.getByRole('button', { name: /내 닉네임 변경/ }));
    const input = screen.getByRole('textbox', { name: '닉네임' });
    expect(input).toHaveValue('셀린');

    await userEvent.clear(input);
    await userEvent.type(input, '사진왕');
    await userEvent.click(screen.getByRole('button', { name: '완료' }));

    expect(await screen.findByRole('button', { name: /내 닉네임 변경/ })).toHaveTextContent(
      '사진왕',
    );
    expect(servUpdateMyRoomNickname).toHaveBeenCalledWith('r-1', { nickname: '사진왕' });
    expect(screen.getByRole('status')).toHaveTextContent('닉네임을 바꿨어요');
  });

  it('닉네임을 바꾸지 못하면 수정 화면에 남아 실패를 알린다', async () => {
    vi.mocked(servUpdateMyRoomNickname).mockRejectedValue(new ApiError(500, ''));
    await renderLoadedSettings();

    await userEvent.click(screen.getByRole('button', { name: /내 닉네임 변경/ }));
    await userEvent.type(screen.getByRole('textbox', { name: '닉네임' }), '팀');
    await userEvent.click(screen.getByRole('button', { name: '완료' }));

    expect(await screen.findByRole('status')).toHaveTextContent('닉네임을 바꾸지 못했어요');
    expect(screen.getByRole('textbox', { name: '닉네임' })).toHaveValue('셀린팀');
  });

  it('닉네임을 모두 지우면 완료를 누를 수 없다', async () => {
    await renderLoadedSettings();

    await userEvent.click(screen.getByRole('button', { name: /내 닉네임 변경/ }));
    await userEvent.clear(screen.getByRole('textbox', { name: '닉네임' }));

    expect(screen.getByRole('button', { name: '완료' })).toBeDisabled();
  });

  it('닉네임을 고치다 뒤로 가기로 나가면 바꾸지 않는다', async () => {
    await renderLoadedSettings();

    await userEvent.click(screen.getByRole('button', { name: /내 닉네임 변경/ }));
    await userEvent.type(screen.getByRole('textbox', { name: '닉네임' }), '팀');
    await userEvent.click(screen.getByRole('button', { name: '뒤로 가기' }));

    expect(screen.getByRole('button', { name: /내 닉네임 변경/ })).toHaveTextContent('셀린');
    expect(servUpdateMyRoomNickname).not.toHaveBeenCalled();
  });

  it('그룹 이름 변경은 지금 이름을 채운 채 열리고, 완료하면 서버에서 바꾸고 설정에 보인다', async () => {
    vi.mocked(servUpdateRoom).mockResolvedValue({ roomId: 'r-1', name: '독서 모임', emoji: '🐣' });
    await renderLoadedSettings();

    await userEvent.click(screen.getByRole('button', { name: /그룹 이름 변경/ }));
    const input = screen.getByRole('textbox', { name: '그룹 이름' });
    expect(input).toHaveValue('우3기');

    await userEvent.clear(input);
    await userEvent.type(input, '독서 모임');
    await userEvent.click(screen.getByRole('button', { name: '완료' }));

    expect(await screen.findByRole('heading', { name: '독서 모임' })).toBeInTheDocument();
    expect(servUpdateRoom).toHaveBeenCalledWith('r-1', { name: '독서 모임' });
    expect(screen.getByRole('status')).toHaveTextContent('그룹 이름을 바꿨어요');
  });

  it('그룹 이름을 모두 지우면 완료를 누를 수 없다', async () => {
    await renderLoadedSettings();

    await userEvent.click(screen.getByRole('button', { name: /그룹 이름 변경/ }));
    await userEvent.clear(screen.getByRole('textbox', { name: '그룹 이름' }));

    expect(screen.getByRole('button', { name: '완료' })).toBeDisabled();
  });

  it('그룹 이름을 고치다 뒤로 가기로 나가면 바꾸지 않는다', async () => {
    await renderLoadedSettings();

    await userEvent.click(screen.getByRole('button', { name: /그룹 이름 변경/ }));
    await userEvent.type(screen.getByRole('textbox', { name: '그룹 이름' }), '팀');
    await userEvent.click(screen.getByRole('button', { name: '뒤로 가기' }));

    expect(screen.getByRole('heading', { name: '우3기' })).toBeInTheDocument();
    expect(servUpdateRoom).not.toHaveBeenCalled();
  });

  it('대표 이모지 변경은 지금 이모지가 골라진 채 열리고, 완료하면 서버에서 바꾸고 설정에 보인다', async () => {
    vi.mocked(servUpdateRoom).mockResolvedValue({ roomId: 'r-1', name: '우3기', emoji: '🔥' });
    await renderLoadedSettings();

    await userEvent.click(screen.getByRole('button', { name: /그룹 대표 이모지 변경/ }));
    expect(screen.getByRole('button', { name: '🐣' })).toHaveAttribute('aria-pressed', 'true');

    await userEvent.click(screen.getByRole('button', { name: '🔥' }));
    await userEvent.click(screen.getByRole('button', { name: '완료' }));

    expect(await screen.findByRole('button', { name: /그룹 대표 이모지 변경/ })).toHaveTextContent(
      '🔥',
    );
    expect(servUpdateRoom).toHaveBeenCalledWith('r-1', { emoji: '🔥' });
    expect(screen.getByRole('status')).toHaveTextContent('대표 이모지를 바꿨어요');
  });
});
