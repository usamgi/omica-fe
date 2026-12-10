import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';

import { Toast } from '@/shared/ui/toast';
import { useToastStore } from '@/shared/ui/toast/toast-store';

import { JoinGroupPage } from './JoinGroupPage';

function renderJoinGroupPage() {
  render(
    <MemoryRouter>
      <JoinGroupPage />
      <Toast />
    </MemoryRouter>,
  );
}

describe('JoinGroupPage', () => {
  beforeEach(() => {
    useToastStore.setState({ showCount: 0, message: '', hasCheck: true, isOpen: false });
  });

  it('참여할 그룹과 기다리는 친구 수를 보여 준다', () => {
    renderJoinGroupPage();

    expect(screen.getByRole('heading', { name: '[우3기] 그룹에 참여할까요?' })).toBeInTheDocument();
    expect(screen.getByText('개설일: 2026.11.24')).toBeInTheDocument();
    expect(screen.getByText('5명의 친구들이 기다리고 있어요')).toBeInTheDocument();
  });

  it('그룹 참여하기를 누르면 준비 중이라고 알린다', async () => {
    renderJoinGroupPage();

    await userEvent.click(screen.getByRole('button', { name: '그룹 참여하기' }));

    expect(await screen.findByRole('status')).toHaveTextContent('아직 준비 중이에요');
  });
});
