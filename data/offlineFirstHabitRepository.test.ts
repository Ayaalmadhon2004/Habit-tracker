import AsyncStorage from '@react-native-async-storage/async-storage';
import { FakeRemoteDataSource } from './fakeRemoteDataSource';
import { OfflineFirstHabitRepository } from './offlineFirstHabitRepository';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

const habit = { id: '1', title: 'Read', categoryId: 'all', completedToday: false, completedDates: [] };
const oneHabit = { habits: [habit], categories: [] };
const noHabits = { habits: [], categories: [] };

function setup() {
  const remote = new FakeRemoteDataSource();
  const repository = new OfflineFirstHabitRepository(remote);
  return { remote, repository };
}

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.spyOn(console, 'warn').mockImplementation(() => {});
});

test.each(['offline', 'failing'] as const)('keeps changes locally while %s and syncs them later', async (status) => {
  const { remote, repository } = setup();
  await repository.load();
  remote.status = status;
  await repository.save(oneHabit);
  await repository.sync();
  expect((await repository.load()).habits).toHaveLength(1);
  expect(remote.snapshot).toBeNull();

  // a new repository is like restarting the app
  const restarted = new OfflineFirstHabitRepository(remote);
  remote.status = 'online';
  await restarted.sync();
  expect(remote.snapshot?.habits).toHaveLength(1);
});

test('a habit deleted while offline does not come back', async () => {
  const { remote, repository } = setup();
  await repository.load();
  await repository.save(oneHabit);
  await repository.sync();
  remote.status = 'offline';
  await repository.save(noHabits);
  await repository.sync();
  remote.status = 'online';
  await repository.sync();
  expect(remote.snapshot?.habits).toEqual([]);
  expect((await repository.load()).habits).toEqual([]);
});

test('a change made during a push is also sent', async () => {
  const { remote, repository } = setup();
  await repository.load();
  const push = remote.push.bind(remote);
  jest.spyOn(remote, 'push').mockImplementationOnce(async (snapshot) => {
    await repository.save(noHabits);
    await push(snapshot);
  });
  await repository.save(oneHabit);
  await repository.sync();
  expect(remote.snapshot?.habits).toEqual([]);
});

test('loads and syncs data saved by the old version', async () => {
  await AsyncStorage.setItem('@habits_data', JSON.stringify([{ id: '1', title: 'Old', categoryId: 'all' }]));
  await AsyncStorage.setItem('@categories_data', JSON.stringify([{ id: '2', name: 'Gym', color: '#000' }]));
  const { remote, repository } = setup();
  const data = await repository.load();
  expect(data.habits[0]).toMatchObject({ title: 'Old', completedDates: [] });
  expect(data.categories).toHaveLength(1);
  await repository.sync();
  expect(remote.snapshot?.habits).toHaveLength(1);
});

test('a fresh install does not push an empty list', async () => {
  const { remote, repository } = setup();
  await repository.load();
  await repository.sync();
  expect(remote.snapshot).toBeNull();
});

test.each(['not json', '{}', 'null'])('never overwrites stored data it cannot load (%s)', async (stored) => {
  await AsyncStorage.setItem('@habits_data', stored);
  const { remote, repository } = setup();
  await expect(repository.load()).rejects.toThrow();
  await expect(repository.save(oneHabit)).rejects.toThrow();
  await repository.sync();
  expect(await AsyncStorage.getItem('@habits_data')).toBe(stored);
  expect(remote.snapshot).toBeNull();
});

test('a change saved just as a sync finishes is still sent', async () => {
  const { remote, repository } = setup();
  await repository.load();
  const setItem = AsyncStorage.setItem as jest.Mock;
  const write = setItem.getMockImplementation()!;
  let lateSave: Promise<void> | undefined;
  setItem.mockImplementationOnce((key: string, value: string) => {
    const done = write(key, value); // the "synced" flag is written first
    lateSave = repository.save(noHabits); // then a new change arrives
    return done;
  });

  await repository.save(oneHabit);
  await new Promise((resolve) => setTimeout(resolve, 0));
  await lateSave;

  expect(remote.snapshot?.habits).toEqual([]);
});
