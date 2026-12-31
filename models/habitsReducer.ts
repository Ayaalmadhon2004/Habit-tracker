// The only place where the app state changes: (state, action) => new state.
import { Category, Habit } from '../types/habit';

export interface HabitsState {
  habits: Habit[];
  categories: Category[];
  isLoading: boolean;
}

export type HabitsAction =
  | { type: 'loaded'; habits: Habit[]; categories: Category[] }
  | { type: 'habitAdded'; habit: Habit }
  | { type: 'habitToggled'; id: string; day: string }
  | { type: 'habitRenamed'; id: string; title: string }
  | { type: 'habitDeleted'; id: string }
  | { type: 'categoryAdded'; category: Category };

export const initialState: HabitsState = {
  habits: [],
  categories: [{ id: 'all', name: 'All', color: '#007AFF' }],
  isLoading: true,
};

const toggleDay = (habit: Habit, day: string): Habit => ({
  ...habit,
  completedDates: habit.completedDates.includes(day)
    ? habit.completedDates.filter((d) => d !== day)
    : [...habit.completedDates, day],
});

export function habitsReducer(state: HabitsState, action: HabitsAction): HabitsState {
  switch (action.type) {
    case 'loaded':
      return {
        habits: action.habits,
        categories: [...state.categories, ...action.categories.filter((c) => c.id !== 'all')],
        isLoading: false,
      };
    case 'habitAdded':
      return { ...state, habits: [...state.habits, action.habit] };
    case 'habitToggled':
      return { ...state, habits: state.habits.map((h) => (h.id === action.id ? toggleDay(h, action.day) : h)) };
    case 'habitRenamed':
      return { ...state, habits: state.habits.map((h) => (h.id === action.id ? { ...h, title: action.title } : h)) };
    case 'habitDeleted':
      return { ...state, habits: state.habits.filter((h) => h.id !== action.id) };
    case 'categoryAdded':
      return { ...state, categories: [...state.categories, action.category] };
  }
}
