import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';

import { WithdrawDonePage } from './WithdrawDonePage';
import { WithdrawPage } from './WithdrawPage';

function renderWithdraw() {
  return render(
    <MemoryRouter initialEntries={['/settings', '/settings/withdraw']} initialIndex={1}>
      <Routes>
        <Route path="/settings" element={<p>설정 화면</p>} />
        <Route path="/settings/withdraw" element={<WithdrawPage />} />
        <Route path="/withdrawn" element={<WithdrawDonePage />} />
        <Route path="/login" element={<p>로그인 화면</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('WithdrawPage', () => {
  it('확인 체크 전에는 탈퇴하기를 누를 수 없다', () => {
    renderWithdraw();

    expect(screen.getByRole('button', { name: '탈퇴하기' })).toBeDisabled();
  });

  it('확인을 체크하면 탈퇴하기가 눌리고, 다시 누르면 막힌다', async () => {
    renderWithdraw();
    const confirm = screen.getByRole('checkbox', { name: '위 내용을 모두 확인했어요' });

    await userEvent.click(confirm);
    expect(screen.getByRole('button', { name: '탈퇴하기' })).toBeEnabled();

    await userEvent.click(confirm);
    expect(screen.getByRole('button', { name: '탈퇴하기' })).toBeDisabled();
  });

  it('더 써 볼게요를 누르면 설정으로 돌아간다', async () => {
    renderWithdraw();

    await userEvent.click(screen.getByRole('button', { name: '더 써 볼게요' }));

    expect(screen.getByText('설정 화면')).toBeInTheDocument();
  });

  it('탈퇴하면 완료 화면으로 가고, 시작 화면으로를 누르면 로그인 화면으로 간다', async () => {
    renderWithdraw();

    await userEvent.click(screen.getByRole('checkbox', { name: '위 내용을 모두 확인했어요' }));
    await userEvent.click(screen.getByRole('button', { name: '탈퇴하기' }));

    expect(screen.getByRole('heading', { name: '탈퇴 완료' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '뒤로 가기' })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: '시작 화면으로' }));

    expect(screen.getByText('로그인 화면')).toBeInTheDocument();
  });
});
