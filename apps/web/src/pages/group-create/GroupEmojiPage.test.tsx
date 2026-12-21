import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';

import { GroupEmojiPage } from './GroupEmojiPage';
import { useGroupCreateStore } from './group-create-store';

function renderEmojiPage() {
  render(
    <MemoryRouter initialEntries={['/groups/new/emoji']}>
      <Routes>
        <Route path="/groups/new/emoji" element={<GroupEmojiPage />} />
        <Route path="/groups/new/nickname" element={<p>닉네임 설정 화면</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('GroupEmojiPage', () => {
  beforeEach(() => {
    useGroupCreateStore.setState({ emoji: null });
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

  it('다음을 누르면 닉네임 설정 화면으로 간다', async () => {
    renderEmojiPage();

    await userEvent.click(screen.getByRole('button', { name: '🐶' }));
    await userEvent.click(screen.getByRole('button', { name: '다음' }));

    expect(screen.getByText('닉네임 설정 화면')).toBeInTheDocument();
  });
});
