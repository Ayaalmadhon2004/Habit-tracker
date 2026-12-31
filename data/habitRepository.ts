// What the app needs from the data layer. The app does not know where data lives.
import { Category, Habit } from '../types/habit';

export interface HabitsSnapshot {
  habits: Habit[];
  categories: Category[]; // without the built-in "All" category
}

export interface HabitRepository {
  load(): Promise<HabitsSnapshot>;
  // Resolves once the data is stored on the device; syncing happens in the background
  save(snapshot: HabitsSnapshot): Promise<void>;
  // Sends pending changes to the remote. Never rejects: a failure is retried later
  sync(): Promise<void>;
}
