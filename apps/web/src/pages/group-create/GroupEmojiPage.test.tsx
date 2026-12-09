import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';

import { Toast } from '@/shared/ui/toast';
import { useToastStore } from '@/shared/ui/toast/toast-store';

import { GroupEmojiPage } from './GroupEmojiPage';
import { useGroupCreateStore } from './group-create-store';

function renderEmojiPage() {
  render(
    <MemoryRouter>
      <GroupEmojiPage />
      <Toast />
    </MemoryRouter>,
  );
}

describe('GroupEmojiPage', () => {
  beforeEach(() => {
    useGroupCreateStore.setState({ emoji: null });
    useToastStore.setState({ showCount: 0, message: '', hasCheck: true, isOpen: false });
  });

  it('이모지를 고르기 전에는 다음 버튼을 누를 수 없다', () => {
    renderEmojiPage();

    expect(screen.getByRole('button', { name: '다음' })).toBeDisabled();
  });

  it('이모지를 누르면 그 이모지만 선택되고 다음 버튼이 켜진다', async () => {
    renderEmojiPage();

    await userEvent.click(screen.getByRole('button', { name: '🐣' }));
    await userEvent.click(screen.getByRole('button', { name: '🔥' }));

    expect(screen.getByRole('button', { name: '🔥' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: '🐣' })).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('button', { name: '다음' })).toBeEnabled();
  });

  it('다음을 누르면 닉네임 설정이 준비 중이라고 알린다', async () => {
    renderEmojiPage();

    await userEvent.click(screen.getByRole('button', { name: '🐶' }));
    await userEvent.click(screen.getByRole('button', { name: '다음' }));

    expect(screen.getByRole('status')).toHaveTextContent('아직 준비 중이에요');
  });
});
