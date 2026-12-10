import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';

import { Toast } from '@/shared/ui/toast';

import { PhotoDetailPage } from './PhotoDetailPage';

function renderDetail(date: string) {
  render(
    <MemoryRouter initialEntries={['/profile', `/profile/photos/${date}`]} initialIndex={1}>
      <Routes>
        <Route path="/profile" element={<p>프로필 화면</p>} />
        <Route path="/profile/photos/:date" element={<PhotoDetailPage />} />
      </Routes>
      <Toast />
    </MemoryRouter>,
  );
}

/** 사진 카드 위에서 손가락을 `from`에서 `to`까지 가로로 밀었다 뗍니다. */
async function swipe(from: number, to: number) {
  const carousel = screen.getByRole('region', { name: '사진' });
  await userEvent.pointer([
    { keys: '[TouchA>]', target: carousel, coords: { clientX: from } },
    { pointerName: 'TouchA', target: carousel, coords: { clientX: to } },
    { keys: '[/TouchA]', target: carousel, coords: { clientX: to } },
  ]);
}

describe('PhotoDetailPage', () => {
  it('그날의 단어와 첫 사진의 날짜·시간을 보여 준다', () => {
    renderDetail('2026-11-10');

    expect(screen.getByRole('heading', { name: '하늘' })).toBeInTheDocument();
    expect(screen.getByText('11월 10일 · 오후 3:12')).toBeInTheDocument();
    expect(screen.getByText('구름이 손에 잡힐 것 같았던 날')).toBeInTheDocument();
  });

  it('왼쪽으로 60px 이상 밀면 다음 사진의 시간으로 바뀌고, 오른쪽으로 밀면 돌아온다', async () => {
    renderDetail('2026-11-10');

    await swipe(300, 200);
    expect(screen.getByText('11월 10일 · 오후 5:30')).toBeInTheDocument();

    await swipe(200, 300);
    expect(screen.getByText('11월 10일 · 오후 3:12')).toBeInTheDocument();
  });

  it('60px 미만으로 밀면 넘어가지 않는다', async () => {
    renderDetail('2026-11-10');

    await swipe(300, 250);

    expect(screen.getByText('11월 10일 · 오후 3:12')).toBeInTheDocument();
  });

  it('키보드 좌우 화살표로 넘기고, 마지막 사진에서는 더 넘어가지 않는다', async () => {
    renderDetail('2026-11-10');
    screen.getByRole('region', { name: '사진' }).focus();

    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByText('11월 10일 · 오후 5:30')).toBeInTheDocument();

    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByText('11월 10일 · 오후 5:30')).toBeInTheDocument();

    await userEvent.keyboard('{ArrowLeft}');
    expect(screen.getByText('11월 10일 · 오후 3:12')).toBeInTheDocument();
  });

  it('지금 사진의 더보기만 누를 수 있고, 누르면 준비 중 안내가 뜬다', async () => {
    renderDetail('2026-11-10');

    const moreButtons = screen.getAllByRole('button', { name: '사진 메뉴' });
    expect(moreButtons).toHaveLength(1);

    await userEvent.click(moreButtons[0]);

    expect(await screen.findByRole('status')).toHaveTextContent('아직 준비 중이에요');
  });

  it('뒤로 가기를 누르면 프로필로 돌아간다', async () => {
    renderDetail('2026-11-10');

    await userEvent.click(screen.getByRole('button', { name: '뒤로 가기' }));

    expect(screen.getByText('프로필 화면')).toBeInTheDocument();
  });

  it('사진이 없는 날짜로 들어오면 프로필로 돌려보낸다', () => {
    renderDetail('2026-11-06');

    expect(screen.getByText('프로필 화면')).toBeInTheDocument();
  });
});
