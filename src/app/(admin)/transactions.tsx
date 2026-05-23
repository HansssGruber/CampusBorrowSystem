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
import { getAllBorrows, updateBorrowStatus } from '../../services/borrowService';
import { formatDate } from '../../utils/formatDate';

const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  pending:  { bg: '#fef9c3', text: '#854d0e' },
  approved: { bg: '#d1fae5', text: '#065f46' },
  rejected: { bg: '#fee2e2', text: '#991b1b' },
  returned: { bg: '#e0e7ff', text: '#3730a3' },
};

const FILTERS = ['All', 'Pending', 'Approved', 'Rejected', 'Returned'] as const;
type Filter = typeof FILTERS[number];

export default function TransactionsScreen() {
  const [borrows, setBorrows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeFilter, setActiveFilter] = useState<Filter>('All');
  // Track which borrow ID is currently being actioned to disable its buttons
  const [actioningId, setActioningId] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setBorrows(await getAllBorrows());
    } catch (e: any) {
      Alert.alert('Error', e.message ?? 'Failed to load transactions.');
    }
  }, []);

  useEffect(() => {
    fetchData().finally(() => setLoading(false));
  }, [fetchData]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  }, [fetchData]);

  const handleStatusChange = async (id: string, newStatus: string, equipmentId: string) => {
    setActioningId(id);
    try {
      await updateBorrowStatus(id, newStatus, equipmentId);
      await fetchData();
    } catch (e: any) {
      Alert.alert('Error', e.message ?? 'Failed to update status.');
    } finally {
      setActioningId(null);
    }
  };

  const filtered = activeFilter === 'All'
    ? borrows
    : borrows.filter((b) => b.status === activeFilter.toLowerCase());

  return (
    <View style={styles.container}>
      {/* Filter tabs */}
      <View style={styles.filterRow}>
        {FILTERS.map((f) => (
          <TouchableOpacity
            key={f}
            style={[styles.filterTab, activeFilter === f && styles.filterTabActive]}
            onPress={() => setActiveFilter(f)}
          >
            <Text style={[styles.filterText, activeFilter === f && styles.filterTextActive]}>
              {f}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <ActivityIndicator color="#4f46e5" style={{ marginTop: 20 }} />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#4f46e5']} tintColor="#4f46e5" />
          }
          renderItem={({ item }) => {
            const colors = STATUS_COLORS[item.status] ?? STATUS_COLORS.pending;
            const isActioning = actioningId === item.id;
            return (
              <View style={styles.card}>
                <Text style={styles.cardTitle}>{item.equipmentName}</Text>
                <Text style={styles.cardSub}>User: {item.userEmail}</Text>
                <Text style={styles.cardSub}>Return by: {item.returnDate}</Text>
                <Text style={styles.cardSub}>Requested: {formatDate(item.createdAt)}</Text>

                <View style={[styles.statusBadge, { backgroundColor: colors.bg }]}>
                  <Text style={[styles.statusText, { color: colors.text }]}>{item.status}</Text>
                </View>

                {isActioning && <ActivityIndicator color="#4f46e5" style={{ marginTop: 10 }} />}

                {!isActioning && item.status === 'pending' && (
                  <View style={styles.actions}>
                    <TouchableOpacity
                      style={[styles.actionBtn, styles.approveBtn]}
                      onPress={() => handleStatusChange(item.id, 'approved', item.equipmentId)}
                    >
                      <Text style={styles.approveBtnText}>Approve</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.actionBtn, styles.rejectBtn]}
                      onPress={() => handleStatusChange(item.id, 'rejected', item.equipmentId)}
                    >
                      <Text style={styles.rejectBtnText}>Reject</Text>
                    </TouchableOpacity>
                  </View>
                )}
                {!isActioning && item.status === 'approved' && (
                  <TouchableOpacity
                    style={[styles.actionBtn, styles.returnBtn]}
                    onPress={() => handleStatusChange(item.id, 'returned', item.equipmentId)}
                  >
                    <Text style={styles.returnBtnText}>Mark as Returned</Text>
                  </TouchableOpacity>
                )}
              </View>
            );
          }}
          ListEmptyComponent={
            <Text style={styles.empty}>
              {activeFilter === 'All' ? 'No transactions yet.' : `No ${activeFilter.toLowerCase()} transactions.`}
            </Text>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 6,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  filterTab: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20, backgroundColor: '#f1f1f1' },
  filterTabActive: { backgroundColor: '#4f46e5' },
  filterText: { fontSize: 12, fontWeight: '500', color: '#666' },
  filterTextActive: { color: '#fff' },
  card: { backgroundColor: '#fff', borderRadius: 10, padding: 14, marginBottom: 10, marginHorizontal: 16, elevation: 1 },
  cardTitle: { fontSize: 15, fontWeight: '600', color: '#1a1a2e' },
  cardSub: { fontSize: 13, color: '#666', marginTop: 2 },
  statusBadge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 4, marginTop: 8 },
  statusText: { fontSize: 12, fontWeight: '600' },
  actions: { flexDirection: 'row', gap: 8, marginTop: 10 },
  actionBtn: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 6 },
  approveBtn: { backgroundColor: '#d1fae5' },
  approveBtnText: { color: '#065f46', fontWeight: '600' },
  rejectBtn: { backgroundColor: '#fee2e2' },
  rejectBtnText: { color: '#991b1b', fontWeight: '600' },
  returnBtn: { backgroundColor: '#e0e7ff', marginTop: 10 },
  returnBtnText: { color: '#3730a3', fontWeight: '600' },
  empty: { textAlign: 'center', color: '#999', marginTop: 40 },
});
