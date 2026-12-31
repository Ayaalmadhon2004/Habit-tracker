import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { FakeRemoteDataSource } from '@/data/fakeRemoteDataSource';
import { HabitRepositoryProvider } from '@/data/HabitRepositoryContext';
import { OfflineFirstHabitRepository } from '@/data/offlineFirstHabitRepository';
import { HabitsProvider } from '@/hooks/useHabits';

export const unstable_settings = {
  anchor: '(tabs)',
};

// The only place that chooses the concrete data layer
const habitRepository = new OfflineFirstHabitRepository(new FakeRemoteDataSource());

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <HabitRepositoryProvider repository={habitRepository}>
        <HabitsProvider>
          <Stack>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          </Stack>
        </HabitsProvider>
      </HabitRepositoryProvider>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
