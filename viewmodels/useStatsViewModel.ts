import { useMemo } from 'react';
import { useHabits } from '../hooks/useHabits';
import { buildStats } from '../models/habits';

export function useStatsViewModel() {
  const { habits, today } = useHabits();
  return useMemo(() => buildStats(habits, today), [habits, today]);
}
