import '../global.css';

import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  // 화면 대부분이 밝아서 어두운 글자로 시작한다. 어두운 화면은 웹이 알려 준다(`index.tsx`)
  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }} />
    </>
  );
}
