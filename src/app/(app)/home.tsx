import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Colors } from '../../constants/colors';
import { getEquipmentList } from '../../services/equipmentService';

// Assign a color to each category for visual variety
const CATEGORY_COLORS: Record<string, string> = {
  Electronics: '#6366f1',
  Tools:       '#f59e0b',
  Sports:      '#10b981',
  Audio:       '#ec4899',
  Furniture:   '#8b5cf6',
  Other:       '#64748b',
};

function getCategoryColor(category: string) {
  return CATEGORY_COLORS[category] ?? CATEGORY_COLORS.Other;
}

function getCategoryInitial(category: string) {
  return category?.charAt(0).toUpperCase() ?? '?';
}

export default function HomeScreen() {
  const router = useRouter();
  const [equipment, setEquipment] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchEquipment = useCallback(async () => {
    try {
      setEquipment(await getEquipmentList());
    } catch (e: any) {
      Alert.alert('Error', e.message ?? 'Failed to load equipment.');
    }
  }, []);

  useEffect(() => { fetchEquipment().finally(() => setLoading(false)); }, [fetchEquipment]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchEquipment();
    setRefreshing(false);
  }, [fetchEquipment]);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Loading equipment...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Stats bar */}
      <View style={styles.statsBar}>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{equipment.length}</Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={[styles.statNumber, { color: Colors.success }]}>
            {equipment.filter(e => e.available).length}
          </Text>
          <Text style={styles.statLabel}>Available</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={[styles.statNumber, { color: Colors.danger }]}>
            {equipment.filter(e => !e.available).length}
          </Text>
          <Text style={styles.statLabel}>Borrowed</Text>
        </View>
      </View>

      <FlatList
        data={equipment}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[Colors.primary]} tintColor={Colors.primary} />
        }
        renderItem={({ item }) => {
          const catColor = getCategoryColor(item.category);
          return (
            <TouchableOpacity
              style={styles.card}
              onPress={() => router.push({
                pathname: '/(app)/equipment-details',
                params: { id: item.id, name: item.name, category: item.category, description: item.description ?? '', available: String(item.available) },
              })}
              activeOpacity={0.85}
            >
              {/* Left color strip + initial */}
              <View style={[styles.cardAccent, { backgroundColor: catColor }]}>
                <Text style={styles.cardAccentText}>{getCategoryInitial(item.category)}</Text>
              </View>

              <View style={styles.cardBody}>
                <Text style={styles.cardTitle}>{item.name}</Text>
                <View style={styles.cardMeta}>
                  <View style={[styles.categoryChip, { backgroundColor: catColor + '20' }]}>
                    <Text style={[styles.categoryChipText, { color: catColor }]}>{item.category}</Text>
                  </View>
                </View>
              </View>

              <View style={styles.cardRight}>
                <View style={[styles.availBadge, item.available ? styles.availOn : styles.availOff]}>
                  <View style={[styles.availDot, { backgroundColor: item.available ? Colors.success : Colors.danger }]} />
                  <Text style={[styles.availText, { color: item.available ? Colors.success : Colors.danger }]}>
                    {item.available ? 'Available' : 'Borrowed'}
                  </Text>
                </View>
                <Text style={styles.chevron}>›</Text>
              </View>
            </TouchableOpacity>
          );
        }}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>📦</Text>
            <Text style={styles.emptyTitle}>No equipment yet</Text>
            <Text style={styles.emptySub}>Equipment added by admin will appear here</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
  loadingText: { color: Colors.textSecondary, fontSize: 14 },

  statsBar: {
    flexDirection: 'row', backgroundColor: Colors.card,
    marginHorizontal: 16, marginTop: 16, marginBottom: 8,
    borderRadius: 14, padding: 16,
    shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
  },
  statItem: { flex: 1, alignItems: 'center' },
  statNumber: { fontSize: 22, fontWeight: '800', color: Colors.text },
  statLabel: { fontSize: 11, color: Colors.textMuted, marginTop: 2, textTransform: 'uppercase', letterSpacing: 0.5 },
  statDivider: { width: 1, backgroundColor: Colors.border, marginHorizontal: 8 },

  list: { padding: 16, paddingTop: 8 },

  card: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.card, borderRadius: 14,
    marginBottom: 10, overflow: 'hidden',
    shadowColor: '#000', shadowOpacity: 0.07, shadowRadius: 8, elevation: 3,
  },
  cardAccent: { width: 52, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' },
  cardAccentText: { fontSize: 20, fontWeight: '700', color: '#fff' },
  cardBody: { flex: 1, padding: 14 },
  cardTitle: { fontSize: 15, fontWeight: '700', color: Colors.text, marginBottom: 6 },
  cardMeta: { flexDirection: 'row', gap: 6 },
  categoryChip: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20 },
  categoryChipText: { fontSize: 11, fontWeight: '600' },
  cardRight: { paddingRight: 12, alignItems: 'flex-end', gap: 6 },
  availBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 20 },
  availOn: { backgroundColor: Colors.successLight },
  availOff: { backgroundColor: Colors.dangerLight },
  availDot: { width: 6, height: 6, borderRadius: 3 },
  availText: { fontSize: 11, fontWeight: '600' },
  chevron: { fontSize: 20, color: Colors.textMuted },

  emptyState: { alignItems: 'center', paddingTop: 60, gap: 8 },
  emptyIcon: { fontSize: 48 },
  emptyTitle: { fontSize: 17, fontWeight: '700', color: Colors.text },
  emptySub: { fontSize: 13, color: Colors.textSecondary, textAlign: 'center' },
});
