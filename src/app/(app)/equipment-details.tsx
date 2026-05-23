import { useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Colors } from '../../constants/colors';

const CATEGORY_COLORS: Record<string, string> = {
  Electronics: '#6366f1', Tools: '#f59e0b', Sports: '#10b981',
  Audio: '#ec4899', Furniture: '#8b5cf6', Other: '#64748b',
};

export default function EquipmentDetailsScreen() {
  const router = useRouter();
  const { id, name, category, description, available } = useLocalSearchParams<{
    id: string; name: string; category: string; description: string; available: string;
  }>();

  const isAvailable = available === 'true';
  const catColor = CATEGORY_COLORS[category as string] ?? CATEGORY_COLORS.Other;

  return (
    <View style={styles.container}>
      {/* Hero banner */}
      <View style={[styles.hero, { backgroundColor: catColor }]}>
        <View style={styles.heroIcon}>
          <Text style={styles.heroIconText}>{(category as string)?.charAt(0) ?? '?'}</Text>
        </View>
        <Text style={styles.heroName}>{name}</Text>
        <View style={[styles.heroBadge, isAvailable ? styles.badgeOn : styles.badgeOff]}>
          <View style={[styles.badgeDot, { backgroundColor: isAvailable ? Colors.success : Colors.danger }]} />
          <Text style={[styles.badgeText, { color: isAvailable ? Colors.success : Colors.danger }]}>
            {isAvailable ? 'Available to borrow' : 'Currently unavailable'}
          </Text>
        </View>
      </View>

      {/* Details card */}
      <View style={styles.detailsCard}>
        <View style={styles.detailRow}>
          <Text style={styles.detailIcon}>🏷️</Text>
          <View>
            <Text style={styles.detailLabel}>Category</Text>
            <Text style={styles.detailValue}>{category}</Text>
          </View>
        </View>

        <View style={styles.separator} />

        <View style={styles.detailRow}>
          <Text style={styles.detailIcon}>📝</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.detailLabel}>Description</Text>
            <Text style={styles.detailValue}>{description || 'No description provided.'}</Text>
          </View>
        </View>
      </View>

      {/* Action */}
      {isAvailable ? (
        <TouchableOpacity
          style={styles.borrowBtn}
          onPress={() => router.push({ pathname: '/(app)/borrow', params: { id, name } })}
          activeOpacity={0.85}
        >
          <Text style={styles.borrowBtnText}>📋  Submit Borrow Request</Text>
        </TouchableOpacity>
      ) : (
        <View style={styles.unavailableBox}>
          <Text style={styles.unavailableText}>
            This item is currently borrowed. Check back later or contact admin.
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },

  hero: { padding: 32, alignItems: 'center', paddingBottom: 40 },
  heroIcon: { width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(255,255,255,0.25)', alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  heroIconText: { fontSize: 36, fontWeight: '800', color: '#fff' },
  heroName: { fontSize: 24, fontWeight: '800', color: '#fff', textAlign: 'center', marginBottom: 12 },
  heroBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20 },
  badgeOn: { backgroundColor: 'rgba(255,255,255,0.9)' },
  badgeOff: { backgroundColor: 'rgba(255,255,255,0.9)' },
  badgeDot: { width: 8, height: 8, borderRadius: 4 },
  badgeText: { fontSize: 13, fontWeight: '600' },

  detailsCard: {
    backgroundColor: Colors.card, marginHorizontal: 16, marginTop: -20,
    borderRadius: 16, padding: 20,
    shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 12, elevation: 4,
  },
  detailRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 14, paddingVertical: 4 },
  detailIcon: { fontSize: 20, marginTop: 2 },
  detailLabel: { fontSize: 11, fontWeight: '600', color: Colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 2 },
  detailValue: { fontSize: 15, color: Colors.text, fontWeight: '500' },
  separator: { height: 1, backgroundColor: Colors.border, marginVertical: 14 },

  borrowBtn: {
    margin: 16, backgroundColor: Colors.primary, padding: 18,
    borderRadius: 14, alignItems: 'center',
    shadowColor: Colors.primary, shadowOpacity: 0.35, shadowRadius: 10, elevation: 5,
  },
  borrowBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },

  unavailableBox: {
    margin: 16, backgroundColor: Colors.dangerLight,
    borderRadius: 14, padding: 16,
    borderLeftWidth: 4, borderLeftColor: Colors.danger,
  },
  unavailableText: { color: '#991b1b', fontSize: 14, lineHeight: 20 },
});
