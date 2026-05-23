import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    RefreshControl,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { Colors } from '../../constants/colors';
import { auth } from '../../firebase/config';
import { logoutUser } from '../../services/authService';
import { getUserBorrows } from '../../services/borrowService';
import { formatDate } from '../../utils/formatDate';

const STATUS_COLORS: Record<string, { bg: string; text: string; icon: string }> = {
  pending:  { bg: Colors.warningLight, text: '#92400e', icon: '⏳' },
  approved: { bg: Colors.successLight, text: '#065f46', icon: '✅' },
  rejected: { bg: Colors.dangerLight,  text: '#991b1b', icon: '❌' },
  returned: { bg: Colors.infoLight,    text: '#1e40af', icon: '↩️' },
};

export default function ProfileScreen() {
  const router = useRouter();
  const user = auth.currentUser;
  const [borrows, setBorrows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => { if (!user) router.replace('/(auth)/login'); }, [user]);

  const fetchBorrows = useCallback(async () => {
    if (!user) return;
    try { setBorrows(await getUserBorrows(user.uid)); }
    catch (e) { console.error(e); }
  }, [user?.uid]);

  useEffect(() => { fetchBorrows().finally(() => setLoading(false)); }, [fetchBorrows]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true); await fetchBorrows(); setRefreshing(false);
  }, [fetchBorrows]);

  const handleLogout = async () => { await logoutUser(); router.replace('/(auth)/login'); };

  // Avatar initials from email
  const initials = user?.email?.slice(0, 2).toUpperCase() ?? '??';

  return (
    <View style={styles.container}>
      {/* Profile header */}
      <View style={styles.profileHeader}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <View style={styles.profileInfo}>
          <Text style={styles.profileEmail}>{user?.email}</Text>
          <Text style={styles.profileRole}>Student</Text>
        </View>
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* Summary chips */}
      <View style={styles.summaryRow}>
        {(['pending','approved','returned'] as const).map((status) => {
          const count = borrows.filter(b => b.status === status).length;
          const s = STATUS_COLORS[status];
          return (
            <View key={status} style={[styles.summaryChip, { backgroundColor: s.bg }]}>
              <Text style={styles.summaryIcon}>{s.icon}</Text>
              <Text style={[styles.summaryCount, { color: s.text }]}>{count}</Text>
              <Text style={[styles.summaryLabel, { color: s.text }]}>{status}</Text>
            </View>
          );
        })}
      </View>

      <Text style={styles.sectionTitle}>Borrow History</Text>

      {loading ? (
        <ActivityIndicator color={Colors.primary} style={{ marginTop: 20 }} />
      ) : (
        <FlatList
          data={borrows}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 32 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[Colors.primary]} tintColor={Colors.primary} />}
          renderItem={({ item }) => {
            const s = STATUS_COLORS[item.status] ?? STATUS_COLORS.pending;
            return (
              <View style={styles.card}>
                <View style={styles.cardLeft}>
                  <Text style={styles.cardTitle}>{item.equipmentName}</Text>
                  <Text style={styles.cardSub}>Return by: {item.returnDate}</Text>
                  <Text style={styles.cardSub}>Requested: {formatDate(item.createdAt)}</Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: s.bg }]}>
                  <Text style={styles.statusIcon}>{s.icon}</Text>
                  <Text style={[styles.statusText, { color: s.text }]}>{item.status}</Text>
                </View>
              </View>
            );
          }}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>📋</Text>
              <Text style={styles.emptyTitle}>No borrows yet</Text>
              <Text style={styles.emptySub}>Your borrow history will appear here</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },

  profileHeader: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: Colors.primary, padding: 20, paddingTop: 24,
  },
  avatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: 'rgba(255,255,255,0.25)', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: 'rgba(255,255,255,0.5)' },
  avatarText: { fontSize: 16, fontWeight: '800', color: '#fff' },
  profileInfo: { flex: 1 },
  profileEmail: { fontSize: 14, fontWeight: '600', color: '#fff' },
  profileRole: { fontSize: 12, color: 'rgba(255,255,255,0.7)', marginTop: 2 },
  logoutBtn: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)' },
  logoutText: { color: '#fff', fontWeight: '600', fontSize: 13 },

  summaryRow: { flexDirection: 'row', gap: 10, padding: 16, paddingBottom: 8 },
  summaryChip: { flex: 1, alignItems: 'center', borderRadius: 12, padding: 12, gap: 2 },
  summaryIcon: { fontSize: 18 },
  summaryCount: { fontSize: 20, fontWeight: '800' },
  summaryLabel: { fontSize: 10, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.3 },

  sectionTitle: { fontSize: 16, fontWeight: '700', color: Colors.text, paddingHorizontal: 16, marginBottom: 8 },

  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.card, borderRadius: 12, padding: 14, marginBottom: 10, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6, elevation: 2 },
  cardLeft: { flex: 1 },
  cardTitle: { fontSize: 14, fontWeight: '700', color: Colors.text, marginBottom: 4 },
  cardSub: { fontSize: 12, color: Colors.textSecondary, marginTop: 1 },
  statusBadge: { alignItems: 'center', paddingHorizontal: 10, paddingVertical: 8, borderRadius: 10, gap: 2, minWidth: 72 },
  statusIcon: { fontSize: 16 },
  statusText: { fontSize: 10, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.3 },

  emptyState: { alignItems: 'center', paddingTop: 48, gap: 8 },
  emptyIcon: { fontSize: 44 },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: Colors.text },
  emptySub: { fontSize: 13, color: Colors.textSecondary, textAlign: 'center' },
});
