import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import { ReactNode } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { FakeRemoteDataSource } from '../data/fakeRemoteDataSource';
import { HabitRepository } from '../data/habitRepository';
import { HabitRepositoryProvider } from '../data/HabitRepositoryContext';
import { InMemoryHabitRepository } from '../data/inMemoryHabitRepository';
import { OfflineFirstHabitRepository } from '../data/offlineFirstHabitRepository';
import { HabitsProvider } from '../hooks/useHabits';
import { useHomeViewModel } from './useHomeViewModel';
import { useStatsViewModel } from './useStatsViewModel';

jest.mock('expo-haptics');
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

const habit = { id: '1', title: 'Read', categoryId: 'all', completedToday: false, completedDates: [] };

// Both view models on top of the same shared state, with the given repository
function renderViewModels(repository: HabitRepository) {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <HabitRepositoryProvider repository={repository}>
      <HabitsProvider>{children}</HabitsProvider>
    </HabitRepositoryProvider>
  );
  return renderHook(() => ({ home: useHomeViewModel(), stats: useStatsViewModel() }), { wrapper });
}

test('actions update what both screens show and are saved', async () => {
  const repository = new InMemoryHabitRepository({ habits: [habit], categories: [] });
  const { result } = renderViewModels(repository);
  await waitFor(() => expect(result.current.home.visibleHabits).toHaveLength(1));

  act(() => result.current.home.toggleHabit('1'));

  expect(result.current.home.progress.percentage).toBe(100);
  expect(result.current.stats.totalCompleted).toBe(1);
  expect(repository.local.habits[0].completedDates).toHaveLength(1);
});

test('a habit added offline is shown, stored, and synced when the app returns', async () => {
  const listeners: ((state: AppStateStatus) => void)[] = [];
  jest.spyOn(AppState, 'addEventListener').mockImplementation((_type, listener) => {
    listeners.push(listener);
    return { remove: () => {} };
  });
  jest.spyOn(console, 'warn').mockImplementation(() => {});
  await AsyncStorage.setItem('@habits_data', JSON.stringify([habit]));
  const remote = new FakeRemoteDataSource();
  remote.status = 'offline';
  const repository = new OfflineFirstHabitRepository(remote);
  const { result } = renderViewModels(repository);
  await waitFor(() => expect(result.current.home.visibleHabits).toHaveLength(1));

  act(() => result.current.home.setDraftTitle('Run'));
  act(() => result.current.home.submitHabit());
  await act(() => repository.sync());

  expect(result.current.home.visibleHabits).toHaveLength(2);
  expect(await AsyncStorage.getItem('@habits_data')).toContain('Run');
  expect(remote.snapshot).toBeNull();

  remote.status = 'online';
  act(() => listeners.forEach((listener) => listener('active')));
  await waitFor(() => expect(remote.snapshot?.habits).toHaveLength(2));
});
