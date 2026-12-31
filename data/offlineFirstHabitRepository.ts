// Offline-first: AsyncStorage on the device is the source of truth.
//
// Sync is deliberately simple because there is only one device: we push the whole
// latest local snapshot and never pull. So a deleted habit cannot come back.
// With several devices this would need merging and delete markers.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { RemoteDataSource } from './fakeRemoteDataSource';
import { HabitRepository, HabitsSnapshot } from './habitRepository';

// The first two keys are the same as in older versions, so existing data still loads
const HABITS_KEY = '@habits_data';
const CATEGORIES_KEY = '@categories_data';
const PENDING_KEY = '@sync_pending';

// Missing key = no data yet. Anything that is not a list is an error, not "empty"
function parseList(json: string | null) {
  if (json === null) return [];
  const value = JSON.parse(json);
  if (!Array.isArray(value)) throw new Error('Stored data is not a list');
  return value;
}

export class OfflineFirstHabitRepository implements HabitRepository {
  private hasLoaded = false;
  private version = 0; // counts local saves, to notice changes made during a push
  private runningSync: Promise<void> | null = null;

  constructor(private remote: RemoteDataSource) {}

  async load(): Promise<HabitsSnapshot> {
    const { habits, categories } = await this.read();
    this.hasLoaded = true;
    return { habits, categories };
  }

  async save({ habits, categories }: HabitsSnapshot): Promise<void> {
    // Saving before a successful load could overwrite data we failed to read
    if (!this.hasLoaded) throw new Error('Cannot save before the data has loaded');
    this.version += 1;
    await AsyncStorage.multiSet([
      [PENDING_KEY, 'true'],
      [HABITS_KEY, JSON.stringify(habits)],
      [CATEGORIES_KEY, JSON.stringify(categories.filter((c) => c.id !== 'all'))],
    ]);
    // A running sync may be about to finish, so check once more after it
    void this.sync().then(() => this.sync());
  }

  sync(): Promise<void> {
    // Only one push at a time, so an older snapshot can never arrive after a newer one
    this.runningSync ??= this.pushPending().finally(() => {
      this.runningSync = null;
    });
    return this.runningSync;
  }

  private async pushPending(): Promise<void> {
    try {
      for (;;) {
        const version = this.version;
        const { habits, categories, isPending } = await this.read();
        if (!isPending) return;
        await this.remote.push({ habits, categories });
        // If something was saved while pushing, go round again with the newer data
        if (version === this.version) {
          await AsyncStorage.setItem(PENDING_KEY, 'false');
          return;
        }
      }
    } catch (error) {
      console.warn('Sync failed, will retry later:', error);
    }
  }

  private async read() {
    const [[, habitsJson], [, categoriesJson], [, pending]] = await AsyncStorage.multiGet([
      HABITS_KEY,
      CATEGORIES_KEY,
      PENDING_KEY,
    ]);
    const habits: HabitsSnapshot['habits'] = parseList(habitsJson).map((h) => ({
      ...h,
      completedDates: h.completedDates ?? [], // older saved habits may not have it
    }));
    const categories: HabitsSnapshot['categories'] = parseList(categoriesJson).filter((c) => c.id !== 'all');
    // No flag yet but there is data (from an older version): it was never synced.
    // A fresh install has neither, so it does not push an empty list.
    const isPending = pending === 'true' || (pending === null && (habitsJson !== null || categoriesJson !== null));
    return { habits, categories, isPending };
  }
}
