// Test fake: a HabitRepository that keeps everything in variables
import { HabitRepository, HabitsSnapshot } from './habitRepository';

export class InMemoryHabitRepository implements HabitRepository {
  synced: HabitsSnapshot | null = null;
  online = true;

  constructor(public local: HabitsSnapshot = { habits: [], categories: [] }) {}

  async load() {
    return this.local;
  }

  async save(snapshot: HabitsSnapshot) {
    this.local = { ...snapshot, categories: snapshot.categories.filter((c) => c.id !== 'all') };
    await this.sync();
  }

  async sync() {
    if (this.online) this.synced = this.local;
  }
}
