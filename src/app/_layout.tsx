import { Stack } from 'expo-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StatusBar } from 'expo-status-bar';
import { LaunchIntro } from '../shared/components/LaunchIntro';

const client = new QueryClient({ defaultOptions: { queries: { staleTime: 60000, retry: 1 } } });

export default function RootLayout() {
  return (
    <QueryClientProvider client={client}>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#FAF9FC' } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="product/[id]" options={{ presentation: 'card' }} />
      </Stack>
      <LaunchIntro />
    </QueryClientProvider>
  );
}
