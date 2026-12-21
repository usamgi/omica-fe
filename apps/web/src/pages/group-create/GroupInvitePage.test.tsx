import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { Toast } from '@/shared/ui/toast';
import { useToastStore } from '@/shared/ui/toast/toast-store';

import { useGroupCreateStore } from './group-create-store';
import { createInviteQrImage } from './invite-qr';
import { shareInviteToKakao } from './kakao-share';
import { GroupInvitePage } from './GroupInvitePage';

vi.mock('./invite-qr', () => ({ createInviteQrImage: vi.fn() }));
vi.mock('./kakao-share', () => ({ preloadKakaoSdk: vi.fn(), shareInviteToKakao: vi.fn() }));

/** 서버의 inviteUrl이 아니라 지금 띄운 웹 주소로 만든 초대 링크 */
const INVITE_LINK = `${window.location.origin}/invite/AB12CD34`;

const QR_IMAGE = 'data:image/png;base64,qr';

const CREATED_ROOM = {
  roomId: 'room-1',
  name: '우3기',
  emoji: '🐣',
  myNickname: '서현',
  memberCount: 1,
  maxMembers: 8,
  inviteCode: 'AB12CD34',
  inviteUrl: 'http://server.example.com/i/AB12CD34',
  createdAt: '2026-12-11T03:00:00Z',
};

function renderInvitePage() {
  render(
    <MemoryRouter initialEntries={['/groups/new/invite']}>
      <Routes>
        <Route path="/groups/new" element={<p>그룹 이름 화면</p>} />
        <Route path="/groups/new/invite" element={<GroupInvitePage />} />
        <Route path="/home" element={<p>홈 화면</p>} />
      </Routes>
      <Toast />
    </MemoryRouter>,
  );
}

describe('GroupInvitePage', () => {
  beforeEach(() => {
    useGroupCreateStore.setState({ createdRoom: CREATED_ROOM });
    vi.mocked(createInviteQrImage).mockResolvedValue(QR_IMAGE);
    useToastStore.setState({ showCount: 0, message: '', hasCheck: true, isOpen: false });
  });

  afterEach(() => {
    vi.mocked(createInviteQrImage).mockReset();
    vi.mocked(shareInviteToKakao).mockReset();
  });

  it('만든 그룹 이름으로 완료를 안내하고, 서버가 준 최대 인원, 초대 링크, 개설일을 보여 준다', () => {
    renderInvitePage();

    expect(screen.getByRole('heading', { name: "'우3기' 그룹을 만들었어요" })).toBeInTheDocument();
    expect(screen.getByText(/최대 8명까지 참여할 수 있어요/)).toBeInTheDocument();
    expect(screen.getByText(INVITE_LINK)).toBeInTheDocument();
    expect(screen.getByText('개설일: 2026.12.11')).toBeInTheDocument();
  });

  it('그룹 만들기가 끝난 화면이라 뒤로 가기 버튼이 없다', () => {
    renderInvitePage();

    expect(screen.queryByRole('button', { name: '뒤로 가기' })).not.toBeInTheDocument();
  });

  it('만든 그룹이 없으면(새로고침 등) 그룹 만들기 처음으로 돌려보낸다', () => {
    useGroupCreateStore.setState({ createdRoom: null });

    renderInvitePage();

    expect(screen.getByText('그룹 이름 화면')).toBeInTheDocument();
  });

  it('복사 버튼을 누르면 초대 문구를 클립보드에 넣고 복사 완료를 알린다', async () => {
    const user = userEvent.setup();
    renderInvitePage();

    await user.click(screen.getByRole('button', { name: '초대 링크 복사' }));

    const copied = await navigator.clipboard.readText();
    expect(copied).toContain("서현님이 '우3기' 그룹에 초대했어요.");
    expect(copied).toContain('초대 코드: AB12CD34');
    expect(copied).toContain(INVITE_LINK);
    expect(screen.getByRole('status')).toHaveTextContent('링크 복사 완료');
  });

  it('클립보드에 넣지 못하면 복사하지 못했다고 알린다', async () => {
    const user = userEvent.setup();
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValueOnce(new Error('denied'));
    renderInvitePage();

    await user.click(screen.getByRole('button', { name: '초대 링크 복사' }));

    expect(await screen.findByRole('status')).toHaveTextContent('링크를 복사하지 못했어요');
  });

  it('카카오톡으로 공유하기를 누르면 링크를 뺀 초대 문구와 초대 링크를 카카오톡으로 보낸다', async () => {
    vi.mocked(shareInviteToKakao).mockResolvedValue();
    renderInvitePage();

    await userEvent.click(screen.getByRole('button', { name: '카카오톡으로 공유하기' }));

    expect(shareInviteToKakao).toHaveBeenCalledWith({
      text: "서현님이 '우3기' 그룹에 초대했어요.\n오미카에서 함께 오늘의 미션을 찍어봐요!📸\n초대 코드: AB12CD34",
      link: INVITE_LINK,
    });
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('카카오톡으로 공유하지 못하면 알린다', async () => {
    vi.mocked(shareInviteToKakao).mockRejectedValue(new Error('no key'));
    renderInvitePage();

    await userEvent.click(screen.getByRole('button', { name: '카카오톡으로 공유하기' }));

    expect(await screen.findByRole('status')).toHaveTextContent('카카오톡으로 공유하지 못했어요');
  });

  it('QR 코드로 초대하기를 누르면 초대 링크로 그린 QR 팝업이 열리고, 그 이미지로 저장할 수 있다', async () => {
    renderInvitePage();

    await userEvent.click(screen.getByRole('button', { name: 'QR 코드로 초대하기' }));

    const dialog = screen.getByRole('dialog', { name: 'QR 코드로 초대하기' });
    expect(createInviteQrImage).toHaveBeenCalledWith(INVITE_LINK);
    expect(await within(dialog).findByRole('img', { name: '초대 QR코드' })).toHaveAttribute(
      'src',
      QR_IMAGE,
    );
    const save = within(dialog).getByRole('link', { name: '이미지로 저장하기' });
    expect(save).toHaveAttribute('href', QR_IMAGE);
    expect(save).toHaveAttribute('download', 'omica-invite-qr.png');
  });

  it('QR을 그리지 못하면 안내하고 저장 버튼을 보이지 않는다', async () => {
    vi.mocked(createInviteQrImage).mockRejectedValueOnce(new Error('canvas'));
    renderInvitePage();

    await userEvent.click(screen.getByRole('button', { name: 'QR 코드로 초대하기' }));

    expect(await screen.findByRole('status')).toHaveTextContent('QR코드를 만들지 못했어요');
    expect(screen.queryByRole('img', { name: '초대 QR코드' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: '이미지로 저장하기' })).not.toBeInTheDocument();
  });

  it('QR 팝업은 닫기 버튼과 Esc로 닫힌다', async () => {
    renderInvitePage();

    await userEvent.click(screen.getByRole('button', { name: 'QR 코드로 초대하기' }));
    await userEvent.click(screen.getByRole('button', { name: '닫기' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'QR 코드로 초대하기' }));
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('QR 팝업이 열려 있으면 Tab이 팝업 안에서만 돌고, 닫으면 QR 코드로 초대하기로 돌아온다', async () => {
    renderInvitePage();
    await userEvent.click(screen.getByRole('button', { name: 'QR 코드로 초대하기' }));
    await screen.findByRole('img', { name: '초대 QR코드' });

    expect(screen.getByRole('button', { name: '닫기' })).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole('link', { name: '이미지로 저장하기' })).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: '닫기' })).toHaveFocus();

    await userEvent.keyboard('{Escape}');
    expect(screen.getByRole('button', { name: 'QR 코드로 초대하기' })).toHaveFocus();
  });

  it('완료를 누르면 홈으로 간다', async () => {
    renderInvitePage();

    await userEvent.click(screen.getByRole('button', { name: '완료' }));

    expect(screen.getByText('홈 화면')).toBeInTheDocument();
  });
});
