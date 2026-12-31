// Shared app state for all screens. State flows down to the view models,
// and changes go back only as actions to the reducer.
import { createContext, createElement, ReactNode, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { AppState } from "react-native";
import { Category, Habit } from "../types/habit";
import { deriveHabits } from "../models/habits";
import { habitsReducer, initialState } from "../models/habitsReducer";
import { toDateKey } from "../utils/habitUtils";
import { useHabitRepository } from "../data/HabitRepositoryContext";

function useHabitsState() {
  const repository = useHabitRepository();
  const [{ habits, categories, isLoading }, dispatch] = useReducer(habitsReducer, initialState);
  const isInitialMount = useRef(true);
  const [today, setToday] = useState(() => toDateKey(new Date()));

  // When the app returns to the foreground: refresh "today" and retry syncing
  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => {
      setToday(toDateKey(new Date()));
      if (state === "active") void repository.sync();
    });
    return () => sub.remove();
  }, [repository]);

  // تحميل البيانات عند التشغيل
  useEffect(() => {
    const init = async () => {
      try {
        const data = await repository.load();
        dispatch({ type: "loaded", ...data });
        void repository.sync(); // send anything left over from last time
      } catch (error) {
        // Stay in loading state so the stored data is not overwritten
        console.error("Failed to load data:", error);
      }
    };
    init();
  }, [repository]);

  // حفظ البيانات تلقائياً عند أي تغيير
  useEffect(() => {
    if (!isLoading) {
      if (isInitialMount.current) {
        isInitialMount.current = false;
        return;
      }
      repository
        .save({ habits, categories })
        .catch((error) => console.error("Failed to save data:", error));
    }
  }, [habits, categories, isLoading, repository]);

  const addHabit = useCallback((title: string, categoryId: string) => {
    const habit: Habit = {
      id: Date.now().toString(),
      title,
      categoryId,
      completedToday: false,
      streak: 0,
      completedDates: [],
    };
    dispatch({ type: "habitAdded", habit });
  }, []);

  const toggleHabit = useCallback((id: string) => {
    const day = toDateKey(new Date());
    setToday(day);
    dispatch({ type: "habitToggled", id, day });
  }, []);

  const updateHabit = useCallback((id: string, title: string) => dispatch({ type: "habitRenamed", id, title }), []);
  const deleteHabit = useCallback((id: string) => dispatch({ type: "habitDeleted", id }), []);
  const addCategory = useCallback((category: Category) => dispatch({ type: "categoryAdded", category }), []);

  const habitsForToday = useMemo(() => deriveHabits(habits, today), [habits, today]);

  return {
    habits: habitsForToday,
    categories,
    today,
    isLoading,
    addHabit,
    toggleHabit,
    updateHabit,
    deleteHabit,
    addCategory,
  };
}

// One shared instance for all screens
const HabitsContext = createContext<ReturnType<typeof useHabitsState> | null>(null);

export function HabitsProvider({ children }: { children: ReactNode }) {
  return createElement(HabitsContext.Provider, { value: useHabitsState() }, children);
}

export function useHabits() {
  const value = useContext(HabitsContext);
  if (!value) throw new Error("useHabits must be used inside HabitsProvider");
  return value;
}
