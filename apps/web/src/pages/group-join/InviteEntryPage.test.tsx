import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { resolveStartPath } from '@/pages/splash/start-path';

import { isFromInviteLink } from './invite-code';
import { InviteEntryPage } from './InviteEntryPage';
import { pendingInvite } from './pending-invite';

vi.mock('@/pages/splash/start-path', () => ({ resolveStartPath: vi.fn() }));

function ConfirmProbe() {
  const { search, state } = useLocation();
  return (
    <p>
      그룹 참여 확인: {search}
      {isFromInviteLink(state) ? ' (초대 링크)' : ''}
    </p>
  );
}

function renderInviteLink(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/invite/:code" element={<InviteEntryPage />} />
        <Route path="/groups/join/confirm" element={<ConfirmProbe />} />
        <Route path="/login" element={<p>로그인 화면</p>} />
        <Route path="/terms" element={<p>약관 동의 화면</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('InviteEntryPage', () => {
  afterEach(() => {
    vi.mocked(resolveStartPath).mockReset();
    sessionStorage.clear();
  });

  it('가입을 마친 사람이 초대 링크를 열면 그 코드로 그룹 참여 확인에 간다', async () => {
    vi.mocked(resolveStartPath).mockResolvedValue('/home');

    renderInviteLink('/invite/AB12CD34');

    expect(
      await screen.findByText('그룹 참여 확인: ?code=AB12CD34 (초대 링크)'),
    ).toBeInTheDocument();
    expect(pendingInvite.takeConfirmPath()).toBeNull();
  });

  it('로그인 전이면 코드를 맡겨 두고 로그인으로 보낸다', async () => {
    vi.mocked(resolveStartPath).mockResolvedValue('/login');

    renderInviteLink('/invite/AB12CD34');

    expect(await screen.findByText('로그인 화면')).toBeInTheDocument();
    expect(pendingInvite.takeConfirmPath()).toBe('/groups/join/confirm?code=AB12CD34');
  });

  it('가입 전이면 코드를 맡겨 두고 약관 동의로 보낸다', async () => {
    vi.mocked(resolveStartPath).mockResolvedValue('/terms');

    renderInviteLink('/invite/AB12CD34');

    expect(await screen.findByText('약관 동의 화면')).toBeInTheDocument();
    expect(pendingInvite.takeConfirmPath()).toBe('/groups/join/confirm?code=AB12CD34');
  });
});
