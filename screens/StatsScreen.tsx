import React from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { useStatsViewModel } from "../viewmodels/useStatsViewModel";

export default function StatsScreen() {
  const stats = useStatsViewModel();

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>Statistics</Text>
      
      {/* كروت الأرقام */}
      <View style={styles.statsGrid}>
        <View style={styles.card}>
          <Text style={styles.cardLabel}>Total Done</Text>
          <Text style={styles.cardNumber}>{stats.totalCompleted}</Text>
        </View>

        <View style={[styles.card, { backgroundColor: '#FFF5F5' }]}>
          <Text style={[styles.cardLabel, { color: '#E53E3E' }]}>Best Streak 🔥</Text>
          <Text style={[styles.cardNumber, { color: '#E53E3E' }]}>{stats.bestStreak}</Text>
          <Text style={styles.unitText}>Days</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Last 7 Days</Text>
        <View style={styles.progressBg}>
          <View style={[styles.progressFill, { width: `${Math.min(stats.completionRate, 100)}%` }]} />
        </View>
        <Text style={styles.subText}>{stats.completionRate}% completion rate in the last 7 days</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Activity Map</Text>
        <View style={styles.chart}>
          {stats.week.map((day) => (
            <View key={day.date} style={styles.barColumn}>
              <Text style={styles.subText}>{day.count}</Text>
              <View style={[styles.bar, { height: day.share * 120 }]} />
              <Text style={styles.subText}>{day.label}</Text>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA', padding: 20 },
  header: { fontSize: 28, fontWeight: 'bold', marginBottom: 20, marginTop: 40 },
  statsGrid: { flexDirection: 'row', gap: 15, marginBottom: 20 },
  card: { flex: 1, backgroundColor: '#FFF', padding: 20, borderRadius: 20, alignItems: 'center', elevation: 3 },
  cardLabel: { fontSize: 13, color: '#666', fontWeight: '600' },
  cardNumber: { fontSize: 26, fontWeight: 'bold' },
  unitText: { fontSize: 12, color: '#E53E3E', fontWeight: 'bold' },
  section: { backgroundColor: '#FFF', padding: 20, borderRadius: 25, marginBottom: 20, elevation: 2 },
  sectionTitle: { fontSize: 17, fontWeight: 'bold', marginBottom: 15 },
  progressBg: { height: 10, backgroundColor: '#EEE', borderRadius: 5, marginBottom: 10 },
  progressFill: { height: '100%', backgroundColor: '#4CAF50', borderRadius: 5 },
  subText: { fontSize: 13, color: '#888' },
  chart: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  barColumn: { alignItems: 'center', gap: 4 },
  bar: { width: 18, borderRadius: 6, backgroundColor: '#4CAF50' }
});