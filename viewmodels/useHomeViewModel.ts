import * as Haptics from 'expo-haptics';
import { useMemo, useState } from 'react';
import { useHabits } from '../hooks/useHabits';
import { filterByCategory, todayProgress } from '../models/habits';
import { Category } from '../types/habit';

export function useHomeViewModel() {
  const { habits, categories, addHabit, toggleHabit, updateHabit, deleteHabit, addCategory } = useHabits();

  const [draftTitle, setDraftTitle] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState('all');
  const [isCategoryModalVisible, setIsCategoryModalVisible] = useState(false);

  const visibleHabits = useMemo(() => filterByCategory(habits, selectedCategoryId), [habits, selectedCategoryId]);
  const progress = useMemo(() => todayProgress(habits), [habits]);
  const categoryChips = useMemo(
    () => categories.map((c) => ({ ...c, isSelected: c.id === selectedCategoryId })),
    [categories, selectedCategoryId],
  );

  const submitHabit = () => {
    const title = draftTitle.trim();
    if (!title) return;
    addHabit(title, selectedCategoryId);
    setDraftTitle('');
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const selectCategory = (id: string) => {
    setSelectedCategoryId(id);
    Haptics.selectionAsync();
  };

  const submitCategory = (category: Category) => {
    addCategory(category);
    setIsCategoryModalVisible(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  return {
    // state
    categoryChips,
    visibleHabits,
    progress,
    draftTitle,
    isCategoryModalVisible,
    // actions
    setDraftTitle,
    submitHabit,
    selectCategory,
    submitCategory,
    openCategoryModal: () => setIsCategoryModalVisible(true),
    closeCategoryModal: () => setIsCategoryModalVisible(false),
    toggleHabit,
    renameHabit: updateHabit,
    deleteHabit,
  };
}
