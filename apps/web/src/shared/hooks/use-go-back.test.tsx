import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useNavigate } from 'react-router';
import { describe, expect, it } from 'vitest';

import { useGoBack } from './use-go-back';

function DetailPage() {
  const goBack = useGoBack('/list');

  return (
    <button type="button" onClick={goBack}>
      뒤로
    </button>
  );
}

function HomePage() {
  const navigate = useNavigate();

  return (
    <button type="button" onClick={() => void navigate('/detail')}>
      상세 열기
    </button>
  );
}

function renderApp(initialEntries: string[]) {
  render(
    <MemoryRouter initialEntries={initialEntries}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/list" element={<p>목록</p>} />
        <Route path="/detail" element={<DetailPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('useGoBack', () => {
  it('앞 화면에서 들어왔으면 그 화면으로 돌아간다', async () => {
    renderApp(['/']);

    await userEvent.click(screen.getByRole('button', { name: '상세 열기' }));
    await userEvent.click(screen.getByRole('button', { name: '뒤로' }));

    expect(screen.getByRole('button', { name: '상세 열기' })).toBeInTheDocument();
  });

  it('주소로 바로 들어와 돌아갈 화면이 없으면 대신 갈 주소로 간다', async () => {
    renderApp(['/detail']);

    await userEvent.click(screen.getByRole('button', { name: '뒤로' }));

    expect(screen.getByText('목록')).toBeInTheDocument();
  });
});
