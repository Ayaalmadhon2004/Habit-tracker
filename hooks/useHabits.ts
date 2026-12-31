import { createContext, createElement, ReactNode, useCallback, useContext, useEffect, useMemo, useState, useRef } from "react";
import { AppState } from "react-native";
import { Category, Habit } from "../types/habit";
import { calculateStreak, toDateKey } from "@/utils/habitUtils";
import { storage } from "@/utils/storage"; 
import * as Haptics from 'expo-haptics';

function useHabitsState() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [categories, setCategories] = useState<Category[]>([
    { id: 'all', name: 'All', color: '#007AFF' },
  ]);
  const [isLoading, setIsLoading] = useState(true);
  const isInitialMount = useRef(true);
  const [today, setToday] = useState(() => toDateKey(new Date()));

  // Refresh "today" when the app returns to the foreground
  useEffect(() => {
    const sub = AppState.addEventListener("change", () => setToday(toDateKey(new Date())));
    return () => sub.remove();
  }, []);

  // 1. تحميل البيانات عند التشغيل
  useEffect(() => {
    const init = async () => {
      try {
        const [h, c] = await Promise.all([storage.loadHabits(), storage.loadCategories()]);
        
        // Older saved habits may not have completedDates
        const migratedHabits = h.map((habit) => ({
          ...habit,
          completedDates: habit.completedDates ?? [],
        }));

        setHabits(migratedHabits);
        if (c && c.length > 0) {
          setCategories(prev => [...prev, ...c.filter(cat => cat.id !== 'all')]);
        }
        setIsLoading(false);
      } catch (error) {
        // Stay in loading state so the stored data is not overwritten
        console.error("Failed to load data:", error);
      }
    };
    init();
  }, []);

  // 2. حفظ البيانات تلقائياً عند أي تغيير
  useEffect(() => {
    if (!isLoading) {
      if (isInitialMount.current) {
        isInitialMount.current = false;
        return;
      }
      storage.saveHabits(habits);
      storage.saveCategories(categories);
    }
  }, [habits, categories, isLoading]);

  // 3. إضافة عادة جديدة مرتبطة بصنف
  const addHabit = useCallback((title: string, categoryId: string) => {
    const newHabit: Habit = {
      id: Date.now().toString(),
      title,
      categoryId,
      completedToday: false,
      streak: 0,
      completedDates: []
    };
    setHabits(prev => [...prev, newHabit]);
  }, []);

  // 4. Toggle today's completion. Streak is derived, not stored.
  const toggleHabit = useCallback((id: string) => {
    const day = toDateKey(new Date());
    setToday(day);
    setHabits(prev => prev.map(h => {
      if (h.id !== id) return h;
      const completedDates = h.completedDates.includes(day)
        ? h.completedDates.filter(d => d !== day)
        : [...h.completedDates, day];
      return { ...h, completedDates };
    }));
  }, []);

  const addCategory = useCallback((newCat: Category) => {
    setCategories(prev => [...prev, newCat]);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, []);

  const deleteHabit = useCallback((id: string) => {
    setHabits(prev => prev.filter(h => h.id !== id));
  }, []);

  const updateHabit = useCallback((id: string, t: string) => {
    setHabits(prev => prev.map(h => h.id === id ? {...h, title: t} : h));
  }, []);

  const habitsForToday = useMemo(() => habits.map(h => ({
    ...h,
    completedToday: h.completedDates.includes(today),
    streak: calculateStreak(h.completedDates, today),
  })), [habits, today]);

  return { 
    habits: habitsForToday, 
    categories, 
    isLoading, 
    addHabit, 
    toggleHabit, 
    addCategory, 
    deleteHabit, 
    updateHabit 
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
