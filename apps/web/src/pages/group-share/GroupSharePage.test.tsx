import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { Toast } from '@/shared/ui/toast';
import { useToastStore } from '@/shared/ui/toast/toast-store';

import { GroupSharePage } from './GroupSharePage';
import { shareCardImage } from './share-image';

vi.mock('./share-image', () => ({ shareCardImage: vi.fn() }));

function CurrentPath() {
  return <p>현재 경로: {useLocation().pathname}</p>;
}

function renderShare(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/groups/:groupId/share/:date" element={<GroupSharePage />} />
        <Route path="*" element={<CurrentPath />} />
      </Routes>
      <Toast />
    </MemoryRouter>,
  );
}

afterEach(() => {
  vi.mocked(shareCardImage).mockReset();
  useToastStore.setState({ isOpen: false });
});

describe('GroupSharePage', () => {
  it('공유 카드에 그룹 이름, 단어, 날짜와 그날의 사진 칸을 보여 준다', () => {
    renderShare('/groups/company/share/2026-11-26');

    expect(screen.getByText('회사 동기')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('하늘');
    expect(screen.getByText('11. 26 (목)')).toBeInTheDocument();
    // 나와 사진을 올린 4명, 아직 안 올린 2명
    const cells = within(screen.getByRole('list')).getAllByRole('listitem');
    expect(cells).toHaveLength(7);
    expect(screen.getByRole('figure', { name: '나의 사진' })).toBeInTheDocument();
    expect(screen.getByText('유리')).toBeInTheDocument();
  });

  it('공유하기를 누르면 카드를 이미지로 만들어 공유한다', async () => {
    const user = userEvent.setup();
    renderShare('/groups/company/share/2026-11-26');

    await user.click(screen.getByRole('button', { name: '공유하기' }));

    expect(shareCardImage).toHaveBeenCalledWith(
      expect.any(HTMLElement),
      'omica-company-2026-11-26.png',
    );
  });

  it('공유창을 닫으면 아무것도 알리지 않는다', async () => {
    vi.mocked(shareCardImage).mockRejectedValue(new DOMException('', 'AbortError'));
    const user = userEvent.setup();
    renderShare('/groups/company/share/2026-11-26');

    await user.click(screen.getByRole('button', { name: '공유하기' }));

    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('이미지를 못 만들면 토스트로 알린다', async () => {
    vi.mocked(shareCardImage).mockRejectedValue(new Error('실패'));
    const user = userEvent.setup();
    renderShare('/groups/company/share/2026-11-26');

    await user.click(screen.getByRole('button', { name: '공유하기' }));

    expect(screen.getByRole('status')).toHaveTextContent('이미지를 만들지 못했어요');
  });

  it('주소로 바로 들어왔으면 뒤로 가기가 그룹 상세로 간다', async () => {
    const user = userEvent.setup();
    renderShare('/groups/company/share/2026-11-26');

    await user.click(screen.getByRole('button', { name: '뒤로 가기' }));

    expect(screen.getByText('현재 경로: /groups/company')).toBeInTheDocument();
  });

  it('없는 날짜면 찾을 수 없다고 알린다', () => {
    renderShare('/groups/company/share/2020-01-01');

    expect(screen.getByText('공유할 사진을 찾을 수 없어요')).toBeInTheDocument();
  });
});
