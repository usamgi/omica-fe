import { Toast } from '@/shared/ui/toast';

export function App() {
  return (
    <main className="flex min-h-dvh items-center justify-center">
      <h1 className="text-heading-h2">오늘의 미션 카메라</h1>
      <Toast />
    </main>
  );
}
