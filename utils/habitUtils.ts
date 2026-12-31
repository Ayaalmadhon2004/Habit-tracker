export const calculateProgress = (total: number, completed: number): number => {
  if (!total || total <= 0) {
    return 0;
  }
  
  const percentage = (completed / total) * 100;
  return Math.round(percentage); 
};

// Local calendar day as YYYY-MM-DD (toISOString would give the UTC day)
export const toDateKey = (date: Date): string => {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
};

const GRACE_DAYS = 3;

const daysBetween = (from: string, to: string): number =>
  Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);

// Counts completions whose gaps are no longer than the grace period
export const calculateStreak = (completedDates: string[], today: string): number => {
  const days = [...new Set(completedDates)].sort().reverse();
  let streak = 0;
  let previous = today;
  for (const day of days) {
    if (daysBetween(day, previous) > GRACE_DAYS) break;
    streak += 1;
    previous = day;
  }
  return streak;
};

export const lastSevenDays = (now: Date = new Date()): string[] =>
  Array.from({ length: 7 }, (_, i) =>
    toDateKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - (6 - i))));
