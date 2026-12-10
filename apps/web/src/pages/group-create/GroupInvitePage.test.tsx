import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { Toast } from '@/shared/ui/toast';
import { useToastStore } from '@/shared/ui/toast/toast-store';

import { useGroupCreateStore } from './group-create-store';
import { GroupInvitePage } from './GroupInvitePage';

function renderInvitePage() {
  render(
    <MemoryRouter>
      <GroupInvitePage />
      <Toast />
    </MemoryRouter>,
  );
}

describe('GroupInvitePage', () => {
  beforeEach(() => {
    useGroupCreateStore.setState({ name: '우3기', emoji: '🐣', nickname: '서현' });
    useToastStore.setState({ showCount: 0, message: '', hasCheck: true, isOpen: false });
  });

  it('만든 그룹 이름으로 완료를 안내한다', () => {
    renderInvitePage();

    expect(
      screen.getByRole('heading', { name: "'우3기' 그룹이 만들어졌어요" }),
    ).toBeInTheDocument();
  });

  it('복사 버튼을 누르면 초대 문구를 클립보드에 넣고 복사 완료를 알린다', async () => {
    const user = userEvent.setup();
    renderInvitePage();

    await user.click(screen.getByRole('button', { name: '초대 링크 복사' }));

    const copied = await navigator.clipboard.readText();
    expect(copied).toContain("서현님이 '우3기' 그룹에 초대했어요.");
    expect(copied).toContain('초대 코드: WN38ZO19');
    expect(screen.getByRole('status')).toHaveTextContent('링크 복사 완료');
  });

  it('클립보드에 넣지 못하면 복사하지 못했다고 알린다', async () => {
    const user = userEvent.setup();
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValueOnce(new Error('denied'));
    renderInvitePage();

    await user.click(screen.getByRole('button', { name: '초대 링크 복사' }));

    expect(await screen.findByRole('status')).toHaveTextContent('링크를 복사하지 못했어요');
  });

  it('카카오톡 공유는 아직 준비 중이라고 알린다', async () => {
    renderInvitePage();

    await userEvent.click(screen.getByRole('button', { name: '카카오톡으로 공유하기' }));

    expect(screen.getByRole('status')).toHaveTextContent('아직 준비 중이에요');
  });

  it('QR코드로 초대하기를 누르면 QR 팝업이 열리고, 이미지로 저장할 수 있다', async () => {
    renderInvitePage();

    await userEvent.click(screen.getByRole('button', { name: 'QR코드로 초대하기' }));

    const dialog = screen.getByRole('dialog', { name: 'QR코드로 초대하기' });
    expect(within(dialog).getByRole('img', { name: '초대 QR코드' })).toBeInTheDocument();
    expect(within(dialog).getByRole('link', { name: '이미지로 저장하기' })).toHaveAttribute(
      'download',
      'omica-invite-qr.png',
    );
  });

  it('QR 팝업은 닫기 버튼과 Esc로 닫힌다', async () => {
    renderInvitePage();

    await userEvent.click(screen.getByRole('button', { name: 'QR코드로 초대하기' }));
    await userEvent.click(screen.getByRole('button', { name: '닫기' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'QR코드로 초대하기' }));
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('QR 팝업이 열려 있으면 Tab이 팝업 안에서만 돌고, 닫으면 QR코드로 초대하기로 돌아온다', async () => {
    renderInvitePage();
    await userEvent.click(screen.getByRole('button', { name: 'QR코드로 초대하기' }));

    expect(screen.getByRole('button', { name: '닫기' })).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole('link', { name: '이미지로 저장하기' })).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: '닫기' })).toHaveFocus();

    await userEvent.keyboard('{Escape}');
    expect(screen.getByRole('button', { name: 'QR코드로 초대하기' })).toHaveFocus();
  });

  it('완료를 누르면 그룹 홈이 준비 중이라고 알린다', async () => {
    renderInvitePage();

    await userEvent.click(screen.getByRole('button', { name: '완료' }));

    expect(screen.getByRole('status')).toHaveTextContent('아직 준비 중이에요');
  });
});
