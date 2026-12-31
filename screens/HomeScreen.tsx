import React, { useEffect } from "react";
import { View, Text, TextInput, Pressable, FlatList, StyleSheet, KeyboardAvoidingView, Platform, Modal } from "react-native";
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { interpolateColor, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useHomeViewModel } from "../viewmodels/useHomeViewModel";
import { HabitItem } from "../components/HabitItem";
import { ProgressHeader } from "../components/ProgressHeader";
import { AddCategoryModal } from "../components/AddCategoryModal";
import { COLORS } from "../constants/theme";

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const vm = useHomeViewModel();
  const { percentage, total, completed } = vm.progress;

  const progress = useSharedValue(0);
  useEffect(() => { progress.value = withSpring(percentage); }, [percentage]);

  const animatedStyle = useAnimatedStyle(() => ({
    width: `${progress.value}%`,
    backgroundColor: interpolateColor(progress.value, [0, 50, 100], [COLORS.error, COLORS.warning, COLORS.success]),
  }));

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={[styles.mainWrapper, { paddingTop: insets.top }]}>
      <View style={styles.container}>
        <ProgressHeader total={total} completed={completed} animatedStyle={animatedStyle} />

        <View style={styles.categoryBar}>
          <FlatList
            horizontal showsHorizontalScrollIndicator={false}
            data={vm.categoryChips}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <Pressable 
                onPress={() => vm.selectCategory(item.id)}
                style={[styles.categoryChip, item.isSelected && { backgroundColor: item.color, borderColor: item.color }]}
              >
                <Text style={[styles.categoryText, item.isSelected && { color: '#fff' }]}>{item.name}</Text>
              </Pressable>
            )}
          />
          <Pressable style={styles.addCatBtn} onPress={vm.openCategoryModal}><Text style={{fontSize: 20}}>+</Text></Pressable>
        </View>

        <View style={styles.inputBox}>
          <TextInput style={styles.input} value={vm.draftTitle} onChangeText={vm.setDraftTitle} placeholder="Add a habit..." onSubmitEditing={vm.submitHabit} />
          <Pressable style={styles.addBtn} onPress={vm.submitHabit}><Text style={{color: '#fff', fontWeight: 'bold'}}>Add</Text></Pressable>
        </View>

        <FlatList
          data={vm.visibleHabits}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <HabitItem habit={item} onToggle={vm.toggleHabit} onDelete={vm.deleteHabit} onUpdate={vm.renameHabit} />
          )}
        />
      </View>

      <Modal visible={vm.isCategoryModalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <AddCategoryModal onAdd={vm.submitCategory} onClose={vm.closeCategoryModal} />
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  mainWrapper: { flex: 1, backgroundColor: COLORS.background },
  container: { flex: 1, paddingHorizontal: 20 },
  categoryBar: { flexDirection: 'row', alignItems: 'center', marginVertical: 15 },
  categoryChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: '#fff', marginRight: 8, borderWidth: 1, borderColor: '#eee' },
  categoryText: { fontWeight: 'bold', color: '#888' },
  addCatBtn: { width: 35, height: 35, borderRadius: 18, backgroundColor: '#eee', justifyContent: 'center', alignItems: 'center' },
  inputBox: { flexDirection: 'row', marginBottom: 20, gap: 10 },
  input: { flex: 1, backgroundColor: '#fff', padding: 12, borderRadius: 12 },
  addBtn: { backgroundColor: COLORS.primary, paddingHorizontal: 20, borderRadius: 12, justifyContent: 'center' },
  modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)' }
});