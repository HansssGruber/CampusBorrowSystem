import { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    RefreshControl,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import {
    addEquipment,
    deleteEquipment,
    getEquipmentList,
    updateEquipment,
} from '../../services/equipmentService';

interface EditState {
  id: string;
  name: string;
  category: string;
}

export default function ManageItemsScreen() {
  const [equipment, setEquipment] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Add form state
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState('');

  // Inline edit state — null means no item is being edited
  const [editing, setEditing] = useState<EditState | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setEquipment(await getEquipmentList());
    } catch (e: any) {
      Alert.alert('Error', e.message ?? 'Failed to load equipment.');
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

  // ── Add ──────────────────────────────────────────────────────────────────────
  const handleAdd = async () => {
    if (!newName.trim() || !newCategory.trim()) {
      Alert.alert('Error', 'Please enter a name and category.');
      return;
    }
    try {
      await addEquipment({ name: newName.trim(), category: newCategory.trim(), available: true });
      setNewName('');
      setNewCategory('');
      fetchData();
    } catch (error: any) {
      Alert.alert('Error', error.message);
    }
  };

  // ── Edit ─────────────────────────────────────────────────────────────────────
  const handleEditSave = async () => {
    if (!editing) return;
    if (!editing.name.trim() || !editing.category.trim()) {
      Alert.alert('Error', 'Name and category cannot be empty.');
      return;
    }
    try {
      await updateEquipment(editing.id, {
        name: editing.name.trim(),
        category: editing.category.trim(),
      });
      setEditing(null);
      fetchData();
    } catch (error: any) {
      Alert.alert('Error', error.message);
    }
  };

  // ── Toggle availability ───────────────────────────────────────────────────────
  const handleToggleAvailability = async (id: string, current: boolean) => {
    try {
      await updateEquipment(id, { available: !current });
      fetchData();
    } catch (error: any) {
      Alert.alert('Error', error.message);
    }
  };

  // ── Delete ───────────────────────────────────────────────────────────────────
  const handleDelete = (id: string, name: string) => {
    Alert.alert('Delete Equipment', `Remove "${name}"? This cannot be undone.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteEquipment(id);
          fetchData();
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      {/* ── Add new item form ── */}
      <View style={styles.addSection}>
        <Text style={styles.sectionLabel}>Add New Equipment</Text>
        <TextInput
          style={styles.input}
          placeholder="Item name"
          value={newName}
          onChangeText={setNewName}
        />
        <TextInput
          style={styles.input}
          placeholder="Category"
          value={newCategory}
          onChangeText={setNewCategory}
        />
        <TouchableOpacity style={styles.addButton} onPress={handleAdd}>
          <Text style={styles.addButtonText}>+ Add Item</Text>
        </TouchableOpacity>
      </View>

      {/* ── Equipment list ── */}
      {loading ? (
        <ActivityIndicator color="#4f46e5" style={{ marginTop: 20 }} />
      ) : (
        <FlatList
          data={equipment}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16 }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#4f46e5']}
              tintColor="#4f46e5"
            />
          }
          renderItem={({ item }) => {
            const isEditing = editing?.id === item.id;

            return (
              <View style={styles.card}>
                {isEditing ? (
                  // ── Inline edit mode ──
                  <>
                    <TextInput
                      style={styles.editInput}
                      value={editing.name}
                      onChangeText={(v) => setEditing({ ...editing, name: v })}
                      placeholder="Name"
                    />
                    <TextInput
                      style={styles.editInput}
                      value={editing.category}
                      onChangeText={(v) => setEditing({ ...editing, category: v })}
                      placeholder="Category"
                    />
                    <View style={styles.editActions}>
                      <TouchableOpacity style={styles.saveBtn} onPress={handleEditSave}>
                        <Text style={styles.saveBtnText}>Save</Text>
                      </TouchableOpacity>
                      <TouchableOpacity style={styles.cancelBtn} onPress={() => setEditing(null)}>
                        <Text style={styles.cancelBtnText}>Cancel</Text>
                      </TouchableOpacity>
                    </View>
                  </>
                ) : (
                  // ── Normal view mode ──
                  <>
                    <View style={styles.cardTop}>
                      <View style={styles.cardInfo}>
                        <Text style={styles.cardTitle}>{item.name}</Text>
                        <Text style={styles.cardSub}>{item.category}</Text>
                      </View>
                      {/* Availability toggle */}
                      <TouchableOpacity
                        style={[styles.availBadge, item.available ? styles.availOn : styles.availOff]}
                        onPress={() => handleToggleAvailability(item.id, item.available)}
                      >
                        <Text style={[styles.availText, item.available ? styles.availOnText : styles.availOffText]}>
                          {item.available ? 'Available' : 'Unavailable'}
                        </Text>
                      </TouchableOpacity>
                    </View>

                    <View style={styles.cardActions}>
                      <TouchableOpacity
                        style={styles.editBtn}
                        onPress={() => setEditing({ id: item.id, name: item.name, category: item.category })}
                      >
                        <Text style={styles.editBtnText}>Edit</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.deleteBtn}
                        onPress={() => handleDelete(item.id, item.name)}
                      >
                        <Text style={styles.deleteBtnText}>Delete</Text>
                      </TouchableOpacity>
                    </View>
                  </>
                )}
              </View>
            );
          }}
          ListEmptyComponent={<Text style={styles.empty}>No equipment yet.</Text>}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },

  // Add section
  addSection: {
    backgroundColor: '#fff',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  sectionLabel: { fontSize: 13, fontWeight: '600', color: '#666', marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.5 },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 10, marginBottom: 10, fontSize: 15 },
  addButton: { backgroundColor: '#4f46e5', padding: 12, borderRadius: 8, alignItems: 'center' },
  addButtonText: { color: '#fff', fontWeight: '600' },

  // Cards
  card: { backgroundColor: '#fff', borderRadius: 10, padding: 14, marginBottom: 10, elevation: 1 },
  cardTop: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  cardInfo: { flex: 1 },
  cardTitle: { fontSize: 15, fontWeight: '600', color: '#1a1a2e' },
  cardSub: { fontSize: 13, color: '#666', marginTop: 2 },

  // Availability badge (tappable toggle)
  availBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  availOn: { backgroundColor: '#d1fae5' },
  availOff: { backgroundColor: '#fee2e2' },
  availText: { fontSize: 12, fontWeight: '600' },
  availOnText: { color: '#065f46' },
  availOffText: { color: '#991b1b' },

  // Card action buttons
  cardActions: { flexDirection: 'row', gap: 8 },
  editBtn: { backgroundColor: '#e0e7ff', paddingHorizontal: 14, paddingVertical: 6, borderRadius: 6 },
  editBtnText: { color: '#3730a3', fontWeight: '600', fontSize: 13 },
  deleteBtn: { backgroundColor: '#fee2e2', paddingHorizontal: 14, paddingVertical: 6, borderRadius: 6 },
  deleteBtnText: { color: '#991b1b', fontWeight: '600', fontSize: 13 },

  // Inline edit inputs
  editInput: { borderWidth: 1, borderColor: '#c7d2fe', borderRadius: 8, padding: 10, marginBottom: 8, fontSize: 15, backgroundColor: '#f5f3ff' },
  editActions: { flexDirection: 'row', gap: 8, marginTop: 4 },
  saveBtn: { backgroundColor: '#4f46e5', paddingHorizontal: 16, paddingVertical: 7, borderRadius: 6 },
  saveBtnText: { color: '#fff', fontWeight: '600' },
  cancelBtn: { backgroundColor: '#f1f1f1', paddingHorizontal: 16, paddingVertical: 7, borderRadius: 6 },
  cancelBtnText: { color: '#666', fontWeight: '600' },

  empty: { textAlign: 'center', color: '#999', marginTop: 40 },
});
