import { Habit } from '../types/habit';
import { buildStats, deriveHabits, filterByCategory, todayProgress } from './habits';
import { habitsReducer, initialState } from './habitsReducer';

const habit = (id: string, categoryId: string, completedDates: string[]): Habit =>
  ({ id, title: id, categoryId, completedToday: false, completedDates });

const habits = deriveHabits(
  [habit('a', 'gym', ['2026-12-30', '2026-12-31']), habit('b', 'all', ['2026-12-01'])],
  '2026-12-31',
);

test('filterByCategory keeps everything for "all"', () => {
  expect(filterByCategory(habits, 'all')).toHaveLength(2);
  expect(filterByCategory(habits, 'gym').map((h) => h.id)).toEqual(['a']);
});

test('todayProgress counts habits done today', () => {
  expect(todayProgress(habits)).toEqual({ total: 2, completed: 1, percentage: 50 });
});

test('buildStats only uses the last 7 days for the weekly rate', () => {
  const stats = buildStats(habits, '2026-12-31');
  expect(stats.totalCompleted).toBe(3);
  expect(stats.bestStreak).toBe(2);
  expect(stats.completionRate).toBe(14); // 2 of 14 possible
  expect(stats.week[6]).toMatchObject({ date: '2026-12-31', count: 1, share: 0.5 });
});

test('toggling the same day twice restores the habit', () => {
  const start = { ...initialState, habits: [habit('a', 'all', [])] };
  const toggle = { type: 'habitToggled', id: 'a', day: '2026-12-31' } as const;
  const once = habitsReducer(start, toggle);
  expect(once.habits[0].completedDates).toEqual(['2026-12-31']);
  expect(habitsReducer(once, toggle).habits[0].completedDates).toEqual([]);
});
