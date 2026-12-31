// A pretend server that lives in memory (it forgets everything when the app restarts).
import { HabitsSnapshot } from './habitRepository';

export interface RemoteDataSource {
  // Replaces everything on the server with this snapshot
  push(snapshot: HabitsSnapshot): Promise<void>;
}

export class FakeRemoteDataSource implements RemoteDataSource {
  status: 'online' | 'offline' | 'failing' = 'online';
  snapshot: HabitsSnapshot | null = null;

  async push(snapshot: HabitsSnapshot): Promise<void> {
    if (this.status === 'offline') throw new Error('No network connection');
    if (this.status === 'failing') throw new Error('Server error');
    this.snapshot = JSON.parse(JSON.stringify(snapshot));
  }
}
