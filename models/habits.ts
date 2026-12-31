// Model: pure functions only (no React, no storage), so they are easy to test.
import { Habit } from '../types/habit';
import { calculateProgress, calculateStreak, lastSevenDays } from '../utils/habitUtils';

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// completedToday and streak are derived from completedDates, never trusted from storage
export const deriveHabits = (habits: Habit[], today: string): Habit[] =>
  habits.map((h) => ({
    ...h,
    completedToday: h.completedDates.includes(today),
    streak: calculateStreak(h.completedDates, today),
  }));

export const filterByCategory = (habits: Habit[], categoryId: string): Habit[] =>
  categoryId === 'all' ? habits : habits.filter((h) => h.categoryId === categoryId);

export const todayProgress = (habits: Habit[]) => {
  const total = habits.length;
  const completed = habits.filter((h) => h.completedToday).length;
  return { total, completed, percentage: calculateProgress(total, completed) };
};

// Expects habits that already went through deriveHabits
export const buildStats = (habits: Habit[], today: string) => {
  const week = lastSevenDays(new Date(`${today}T00:00:00`)).map((date) => {
    const count = habits.filter((h) => h.completedDates.includes(date)).length;
    return {
      date,
      label: DAY_NAMES[new Date(`${date}T00:00:00`).getDay()],
      count,
      share: habits.length > 0 ? count / habits.length : 0,
    };
  });
  const doneThisWeek = week.reduce((sum, day) => sum + day.count, 0);

  return {
    week,
    totalCompleted: habits.reduce((sum, h) => sum + h.completedDates.length, 0),
    bestStreak: Math.max(0, ...habits.map((h) => h.streak ?? 0)),
    completionRate: habits.length > 0 ? Math.round((doneThisWeek / (habits.length * 7)) * 100) : 0,
  };
};
