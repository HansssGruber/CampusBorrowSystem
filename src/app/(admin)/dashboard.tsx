import { useRouter } from 'expo-router';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Colors } from '../../constants/colors';
import { auth } from '../../firebase/config';
import { logoutUser } from '../../services/authService';

const MENU = [
  { label: 'Manage Equipment', desc: 'Add, edit or remove items', path: '/(admin)/manage-items', icon: '🗂️', color: '#6366f1' },
  { label: 'View Transactions', desc: 'Approve, reject & track borrows', path: '/(admin)/transactions', icon: '📋', color: '#059669' },
];

export default function AdminDashboard() {
  const router = useRouter();
  const user = auth.currentUser;
  const initials = user?.email?.slice(0, 2).toUpperCase() ?? 'AD';

  const handleLogout = async () => { await logoutUser(); router.replace('/(auth)/login'); };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <View>
            <Text style={styles.headerGreeting}>Admin Panel</Text>
            <Text style={styles.headerEmail}>{user?.email}</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* Welcome banner */}
      <View style={styles.banner}>
        <Text style={styles.bannerTitle}>Campus Borrow System</Text>
        <Text style={styles.bannerSub}>Manage equipment and student requests</Text>
      </View>

      {/* Menu */}
      <Text style={styles.sectionTitle}>Quick Actions</Text>
      {MENU.map((item) => (
        <TouchableOpacity
          key={item.path}
          style={styles.card}
          onPress={() => router.push(item.path as any)}
          activeOpacity={0.85}
        >
          <View style={[styles.cardIcon, { backgroundColor: item.color + '20' }]}>
            <Text style={styles.cardIconText}>{item.icon}</Text>
          </View>
          <View style={styles.cardBody}>
            <Text style={styles.cardLabel}>{item.label}</Text>
            <Text style={styles.cardDesc}>{item.desc}</Text>
          </View>
          <Text style={[styles.arrow, { color: item.color }]}>›</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },

  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: '#1e1b4b', padding: 20, paddingTop: 24,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: 'rgba(255,255,255,0.4)' },
  avatarText: { fontSize: 15, fontWeight: '800', color: '#fff' },
  headerGreeting: { fontSize: 13, fontWeight: '700', color: '#fff' },
  headerEmail: { fontSize: 11, color: 'rgba(255,255,255,0.6)', marginTop: 1 },
  logoutBtn: { backgroundColor: 'rgba(255,255,255,0.15)', paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)' },
  logoutText: { color: '#fff', fontWeight: '600', fontSize: 12 },

  banner: {
    backgroundColor: Colors.primaryDark, margin: 16, borderRadius: 16, padding: 20,
    shadowColor: Colors.primaryDark, shadowOpacity: 0.3, shadowRadius: 10, elevation: 4,
  },
  bannerTitle: { fontSize: 18, fontWeight: '800', color: '#fff', marginBottom: 4 },
  bannerSub: { fontSize: 13, color: 'rgba(255,255,255,0.7)' },

  sectionTitle: { fontSize: 13, fontWeight: '700', color: Colors.textMuted, paddingHorizontal: 16, marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.5 },

  card: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    backgroundColor: Colors.card, marginHorizontal: 16, marginBottom: 10,
    borderRadius: 14, padding: 16,
    shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
  },
  cardIcon: { width: 48, height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  cardIconText: { fontSize: 22 },
  cardBody: { flex: 1 },
  cardLabel: { fontSize: 15, fontWeight: '700', color: Colors.text, marginBottom: 2 },
  cardDesc: { fontSize: 12, color: Colors.textSecondary },
  arrow: { fontSize: 26, fontWeight: '300' },
});
