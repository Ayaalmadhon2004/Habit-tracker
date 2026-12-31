// The one repository the app uses
import { FakeRemoteDataSource } from './fakeRemoteDataSource';
import { OfflineFirstHabitRepository } from './offlineFirstHabitRepository';

export const habitRepository = new OfflineFirstHabitRepository(new FakeRemoteDataSource());
