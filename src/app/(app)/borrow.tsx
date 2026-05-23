import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { Colors } from '../../constants/colors';
import { auth } from '../../firebase/config';
import { createBorrowRequest, hasActiveBorrow } from '../../services/borrowService';

const isValidFutureDate = (value: string): boolean => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  if (isNaN(date.getTime())) return false;
  return date > new Date();
};

function showMsg(setter: (msg: string) => void, title: string, message: string) {
  if (Platform.OS === 'web') { setter(message); }
  else { Alert.alert(title, message); }
}

export default function BorrowScreen() {
  const router = useRouter();
  const { id, name } = useLocalSearchParams<{ id: string; name: string }>();
  const [returnDate, setReturnDate] = useState('');
  const [purpose, setPurpose] = useState('');
  const [loading, setLoading] = useState(false);
  const [dateError, setDateError] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleDateChange = (value: string) => {
    setReturnDate(value);
    if (value.length === 10) {
      setDateError(isValidFutureDate(value) ? '' : 'Enter a valid future date (YYYY-MM-DD)');
    } else { setDateError(''); }
  };

  const handleSubmit = async () => {
    setErrorMsg('');
    if (!returnDate || !purpose) { showMsg(setErrorMsg, 'Error', 'Please fill in all fields.'); return; }
    if (!isValidFutureDate(returnDate)) { showMsg(setErrorMsg, 'Invalid Date', 'Return date must be a valid future date.'); return; }
    const user = auth.currentUser;
    if (!user) { showMsg(setErrorMsg, 'Error', 'You must be logged in.'); return; }
    setLoading(true);
    try {
      const alreadyBorrowed = await hasActiveBorrow(user.uid, id as string);
      if (alreadyBorrowed) { showMsg(setErrorMsg, 'Already Requested', 'You already have an active request for this item.'); return; }
      await createBorrowRequest({ equipmentId: id, equipmentName: name, userId: user.uid, userEmail: user.email, returnDate, purpose });
      if (Platform.OS === 'web') {
        router.replace('/(app)/home');
      } else {
        Alert.alert('Success', 'Borrow request submitted!', [{ text: 'OK', onPress: () => router.replace('/(app)/home') }]);
      }
    } catch (error: any) {
      showMsg(setErrorMsg, 'Error', error.message);
    } finally { setLoading(false); }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      {/* Item banner */}
      <View style={styles.itemBanner}>
        <Text style={styles.bannerLabel}>Requesting to borrow</Text>
        <Text style={styles.bannerName}>{name}</Text>
      </View>

      {errorMsg ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorIcon}>⚠️</Text>
          <Text style={styles.errorText}>{errorMsg}</Text>
        </View>
      ) : null}

      {/* Form card */}
      <View style={styles.formCard}>
        <Text style={styles.sectionTitle}>📅  Return Date</Text>
        <Text style={styles.hint}>Format: YYYY-MM-DD (must be a future date)</Text>
        <TextInput
          style={[styles.input, dateError ? styles.inputError : null]}
          placeholder="e.g. 2025-12-31"
          placeholderTextColor={Colors.textMuted}
          value={returnDate}
          onChangeText={handleDateChange}
          keyboardType="numeric"
          maxLength={10}
        />
        {dateError ? <Text style={styles.fieldError}>{dateError}</Text> : null}

        <Text style={[styles.sectionTitle, { marginTop: 20 }]}>📌  Purpose</Text>
        <Text style={styles.hint}>Briefly describe why you need this item</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="e.g. For the science fair presentation on Friday..."
          placeholderTextColor={Colors.textMuted}
          value={purpose}
          onChangeText={setPurpose}
          multiline
          numberOfLines={4}
        />
      </View>

      <TouchableOpacity style={[styles.submitBtn, loading && styles.submitBtnDisabled]} onPress={handleSubmit} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitBtnText}>Submit Request →</Text>}
      </TouchableOpacity>

      <TouchableOpacity style={styles.cancelBtn} onPress={() => router.back()}>
        <Text style={styles.cancelBtnText}>Cancel</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  content: { padding: 16, paddingBottom: 40 },

  itemBanner: {
    backgroundColor: Colors.primary, borderRadius: 14, padding: 20, marginBottom: 16,
    shadowColor: Colors.primary, shadowOpacity: 0.3, shadowRadius: 10, elevation: 4,
  },
  bannerLabel: { fontSize: 12, color: 'rgba(255,255,255,0.7)', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 },
  bannerName: { fontSize: 20, fontWeight: '800', color: '#fff' },

  errorBox: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: Colors.dangerLight, borderRadius: 10, padding: 12, marginBottom: 16, borderLeftWidth: 3, borderLeftColor: Colors.danger },
  errorIcon: { fontSize: 14 },
  errorText: { color: '#991b1b', fontSize: 13, flex: 1 },

  formCard: { backgroundColor: Colors.card, borderRadius: 14, padding: 20, marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, elevation: 2 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: Colors.text, marginBottom: 4 },
  hint: { fontSize: 12, color: Colors.textMuted, marginBottom: 10 },
  input: { borderWidth: 1.5, borderColor: Colors.border, borderRadius: 10, padding: 14, fontSize: 15, color: Colors.text, backgroundColor: '#f8fafc', marginBottom: 4 },
  inputError: { borderColor: Colors.danger },
  fieldError: { fontSize: 12, color: Colors.danger, marginBottom: 8 },
  textArea: { height: 110, textAlignVertical: 'top' },

  submitBtn: { backgroundColor: Colors.primary, padding: 18, borderRadius: 14, alignItems: 'center', marginBottom: 12, shadowColor: Colors.primary, shadowOpacity: 0.35, shadowRadius: 10, elevation: 5 },
  submitBtnDisabled: { opacity: 0.6 },
  submitBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  cancelBtn: { padding: 14, borderRadius: 14, alignItems: 'center', borderWidth: 1.5, borderColor: Colors.border },
  cancelBtnText: { color: Colors.textSecondary, fontSize: 15, fontWeight: '600' },
});
