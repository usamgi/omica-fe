import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { GroupEmojiEditPage } from '@/pages/group-create/GroupEmojiEditPage';
import { GroupNameEditPage } from '@/pages/group-create/GroupNameEditPage';
import { GroupNicknameEditPage } from '@/pages/group-create/GroupNicknameEditPage';
import { createInviteQrImage } from '@/pages/group-create/invite-qr';
import { useGroupProfileStore } from '@/shared/stores/group-profile';
import { Toast } from '@/shared/ui/toast';

import { GroupMembersPage } from './GroupMembersPage';
import { GroupSettingsPage } from './GroupSettingsPage';

vi.mock('@/pages/group-create/invite-qr', () => ({
  createInviteQrImage: vi.fn(() => Promise.resolve('data:image/png;base64,qr')),
}));

function renderGroupSettings() {
  return render(
    <MemoryRouter initialEntries={['/groups/woo3', '/groups/woo3/settings']} initialIndex={1}>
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
    </MemoryRouter>,
  );
}

describe('GroupSettingsPage', () => {
  beforeEach(() => {
    useGroupProfileStore.setState({ name: '우3기', emoji: '🐣', myNickname: '셀린' });
  });

  it('뒤로 가기를 누르면 들어오기 전 화면으로 돌아간다', async () => {
    renderGroupSettings();

    await userEvent.click(screen.getByRole('button', { name: '뒤로 가기' }));

    expect(screen.getByText('그룹 상세 화면')).toBeInTheDocument();
  });

  it('그룹 멤버를 누르면 멤버 화면으로 가고, 뒤로 가기로 설정에 돌아온다', async () => {
    renderGroupSettings();

    await userEvent.click(screen.getByRole('button', { name: '그룹 멤버' }));
    expect(screen.getByRole('heading', { name: '그룹 멤버' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '전체 멤버 5명' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: '뒤로 가기' }));
    expect(screen.getByRole('heading', { name: '설정' })).toBeInTheDocument();
  });

  it('친구 초대하기를 누르면 설정 화면 위에 초대 시트가 열리고, Esc로 닫힌다', async () => {
    renderGroupSettings();
    expect(screen.queryByRole('dialog', { name: '친구를 초대해주세요' })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: '친구 초대하기' }));
    const sheet = screen.getByRole('dialog', { name: '친구를 초대해주세요' });
    expect(within(sheet).getByText('초대 링크')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '설정' })).toBeInTheDocument();

    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: '친구를 초대해주세요' })).not.toBeInTheDocument();
  });

  it('초대 시트에서 복사하면 내 닉네임과 그룹 이름이 든 초대 문구를 복사한다', async () => {
    const user = userEvent.setup();
    useGroupProfileStore.setState({ myNickname: '사진왕' });
    renderGroupSettings();

    await user.click(screen.getByRole('button', { name: '친구 초대하기' }));
    await user.click(screen.getByRole('button', { name: '초대 링크 복사' }));

    expect(await navigator.clipboard.readText()).toContain("사진왕님이 '우3기' 그룹에 초대했어요.");
    expect(screen.getByRole('status')).toHaveTextContent('링크 복사 완료');
  });

  it('초대 시트의 카카오톡 공유는 아직 준비 중이라고 알린다', async () => {
    renderGroupSettings();

    await userEvent.click(screen.getByRole('button', { name: '친구 초대하기' }));
    await userEvent.click(screen.getByRole('button', { name: '카카오톡으로 공유하기' }));

    expect(screen.getByRole('status')).toHaveTextContent('아직 준비 중이에요');
  });

  it('초대 시트에서 QR코드로 초대하기를 누르면 그룹 이름이 든 QR 팝업이 열린다', async () => {
    renderGroupSettings();

    await userEvent.click(screen.getByRole('button', { name: '친구 초대하기' }));
    await userEvent.click(screen.getByRole('button', { name: 'QR코드로 초대하기' }));

    const qr = screen.getByRole('dialog', { name: 'QR코드로 초대하기' });
    expect(within(qr).getByText('우3기')).toBeInTheDocument();
    expect(await within(qr).findByRole('img', { name: '초대 QR코드' })).toBeInTheDocument();
    expect(createInviteQrImage).toHaveBeenCalledWith('https://omica.app/i/WN38ZO19');
  });

  it('QR 팝업이 열린 채 Esc를 누르면 QR만 닫히고 초대 시트는 남는다', async () => {
    renderGroupSettings();

    await userEvent.click(screen.getByRole('button', { name: '친구 초대하기' }));
    await userEvent.click(screen.getByRole('button', { name: 'QR코드로 초대하기' }));
    await userEvent.keyboard('{Escape}');

    expect(screen.queryByRole('dialog', { name: 'QR코드로 초대하기' })).not.toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: '친구를 초대해주세요' })).toBeInTheDocument();
  });

  it('그룹 나가기 팝업에서 취소하면 팝업만 닫히고 설정에 남는다', async () => {
    renderGroupSettings();

    await userEvent.click(screen.getByRole('button', { name: '그룹 나가기' }));
    const dialog = screen.getByRole('alertdialog', { name: '그룹을 나갈까요?' });
    expect(dialog).toBeVisible();

    await userEvent.click(screen.getByRole('button', { name: '취소' }));

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '설정' })).toBeInTheDocument();
  });

  it('그룹 나가기를 확인하면 그룹 리스트로 가고 나왔다는 토스트를 띄운다', async () => {
    renderGroupSettings();

    await userEvent.click(screen.getByRole('button', { name: '그룹 나가기' }));
    const dialog = screen.getByRole('alertdialog', { name: '그룹을 나갈까요?' });
    await userEvent.click(within(dialog).getByRole('button', { name: '그룹 나가기' }));

    expect(screen.getByText('그룹 리스트 화면')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('그룹에서 나왔어요');
  });

  it('내 닉네임 변경은 지금 닉네임을 채운 채 열리고, 완료하면 설정에 바뀐 닉네임이 보인다', async () => {
    renderGroupSettings();

    await userEvent.click(screen.getByRole('button', { name: /내 닉네임 변경/ }));
    const input = screen.getByRole('textbox', { name: '닉네임' });
    expect(input).toHaveValue('셀린');

    await userEvent.clear(input);
    await userEvent.type(input, '사진왕');
    await userEvent.click(screen.getByRole('button', { name: '완료' }));

    expect(screen.getByRole('button', { name: /내 닉네임 변경/ })).toHaveTextContent('사진왕');
    expect(screen.getByRole('status')).toHaveTextContent('닉네임을 바꿨어요');
  });

  it('닉네임을 모두 지우면 완료를 누를 수 없다', async () => {
    renderGroupSettings();

    await userEvent.click(screen.getByRole('button', { name: /내 닉네임 변경/ }));
    await userEvent.clear(screen.getByRole('textbox', { name: '닉네임' }));

    expect(screen.getByRole('button', { name: '완료' })).toBeDisabled();
  });

  it('닉네임을 고치다 뒤로 가기로 나가면 닉네임이 바뀌지 않는다', async () => {
    renderGroupSettings();

    await userEvent.click(screen.getByRole('button', { name: /내 닉네임 변경/ }));
    await userEvent.type(screen.getByRole('textbox', { name: '닉네임' }), '팀');
    await userEvent.click(screen.getByRole('button', { name: '뒤로 가기' }));

    expect(screen.getByRole('button', { name: /내 닉네임 변경/ })).toHaveTextContent('셀린');
  });

  it('그룹 이름 변경은 지금 이름을 채운 채 열리고, 완료하면 설정에 바뀐 이름이 보인다', async () => {
    renderGroupSettings();

    await userEvent.click(screen.getByRole('button', { name: /그룹 이름 변경/ }));
    const input = screen.getByRole('textbox', { name: '그룹 이름' });
    expect(input).toHaveValue('우3기');

    await userEvent.clear(input);
    await userEvent.type(input, '독서 모임');
    await userEvent.click(screen.getByRole('button', { name: '완료' }));

    expect(screen.getByRole('heading', { name: '독서 모임' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /그룹 이름 변경/ })).toHaveTextContent('독서 모임');
    expect(screen.getByRole('status')).toHaveTextContent('그룹 이름을 바꿨어요');
  });

  it('그룹 이름을 모두 지우면 완료를 누를 수 없다', async () => {
    renderGroupSettings();

    await userEvent.click(screen.getByRole('button', { name: /그룹 이름 변경/ }));
    await userEvent.clear(screen.getByRole('textbox', { name: '그룹 이름' }));

    expect(screen.getByRole('button', { name: '완료' })).toBeDisabled();
  });

  it('그룹 이름을 고치다 뒤로 가기로 나가면 이름이 바뀌지 않는다', async () => {
    renderGroupSettings();

    await userEvent.click(screen.getByRole('button', { name: /그룹 이름 변경/ }));
    await userEvent.type(screen.getByRole('textbox', { name: '그룹 이름' }), '팀');
    await userEvent.click(screen.getByRole('button', { name: '뒤로 가기' }));

    expect(screen.getByRole('heading', { name: '우3기' })).toBeInTheDocument();
  });

  it('대표 이모지 변경은 지금 이모지가 골라진 채 열리고, 완료하면 설정에 바뀐 이모지가 보인다', async () => {
    renderGroupSettings();

    await userEvent.click(screen.getByRole('button', { name: /그룹 대표 이모지 변경/ }));
    expect(screen.getByRole('button', { name: '🐣' })).toHaveAttribute('aria-pressed', 'true');

    await userEvent.click(screen.getByRole('button', { name: '🔥' }));
    await userEvent.click(screen.getByRole('button', { name: '완료' }));

    expect(screen.getByRole('button', { name: /그룹 대표 이모지 변경/ })).toHaveTextContent('🔥');
    expect(screen.getByRole('status')).toHaveTextContent('대표 이모지를 바꿨어요');
  });
});
