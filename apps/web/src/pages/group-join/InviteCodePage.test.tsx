import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';

import { InviteCodePage } from './InviteCodePage';

function renderInviteCodePage() {
  render(
    <MemoryRouter initialEntries={['/groups/join']}>
      <Routes>
        <Route path="/groups/join" element={<InviteCodePage />} />
        <Route path="/groups/join/confirm" element={<p>그룹 참여 확인 화면</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('InviteCodePage', () => {
  it('링크나 코드를 입력하기 전에는 다음 버튼을 누를 수 없다', () => {
    renderInviteCodePage();

    expect(screen.getByRole('button', { name: '다음' })).toBeDisabled();
  });

  it('빈칸만 입력하면 다음 버튼을 누를 수 없다', async () => {
    renderInviteCodePage();

    await userEvent.type(screen.getByRole('textbox', { name: '초대 링크 또는 코드' }), '   ');

    expect(screen.getByRole('button', { name: '다음' })).toBeDisabled();
  });

  it('코드를 입력하고 다음을 누르면 그룹 참여 확인으로 간다', async () => {
    renderInviteCodePage();

    await userEvent.type(screen.getByRole('textbox', { name: '초대 링크 또는 코드' }), 'WN38ZO19');
    await userEvent.click(screen.getByRole('button', { name: '다음' }));

    expect(screen.getByText('그룹 참여 확인 화면')).toBeInTheDocument();
  });
});
