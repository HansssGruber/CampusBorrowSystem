import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
    ActivityIndicator,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { Colors } from '../../constants/colors';
import { loginUser } from '../../services/authService';

function showError(setter: (msg: string) => void, message: string) {
  if (Platform.OS === 'web') {
    setter(message);
  } else {
    const { Alert } = require('react-native');
    Alert.alert('Error', message);
  }
}

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleLogin = async () => {
    setErrorMsg('');
    if (!email || !password) { showError(setErrorMsg, 'Please fill in all fields.'); return; }
    setLoading(true);
    try {
      await loginUser(email, password);
    } catch (error: any) {
      const code = error?.code ?? '';
      if (['auth/invalid-credential','auth/wrong-password','auth/user-not-found'].includes(code)) {
        showError(setErrorMsg, 'Incorrect email or password.');
      } else if (code === 'auth/too-many-requests') {
        showError(setErrorMsg, 'Too many attempts. Please try again later.');
      } else if (code === 'auth/network-request-failed') {
        showError(setErrorMsg, 'Network error. Check your internet connection.');
      } else {
        showError(setErrorMsg, error?.message ?? 'Login failed.');
      }
    } finally { setLoading(false); }
  };

  return (
    <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
      {/* Hero banner */}
      <View style={styles.hero}>
        <View style={styles.logoCircle}>
          <Text style={styles.logoText}>CBS</Text>
        </View>
        <Text style={styles.heroTitle}>Campus Borrow System</Text>
        <Text style={styles.heroSub}>Borrow equipment, hassle-free</Text>
      </View>

      {/* Card */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Welcome back</Text>
        <Text style={styles.cardSub}>Sign in to your account</Text>

        {errorMsg ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorIcon}>⚠️</Text>
            <Text style={styles.errorText}>{errorMsg}</Text>
          </View>
        ) : null}

        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          placeholder="you@example.com"
          placeholderTextColor={Colors.textMuted}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <Text style={styles.label}>Password</Text>
        <TextInput
          style={styles.input}
          placeholder="••••••••"
          placeholderTextColor={Colors.textMuted}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <TouchableOpacity
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={handleLogin}
          disabled={loading}
        >
          {loading
            ? <ActivityIndicator color="#fff" />
            : <Text style={styles.buttonText}>Sign In →</Text>}
        </TouchableOpacity>

        <View style={styles.divider}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>or</Text>
          <View style={styles.dividerLine} />
        </View>

        <TouchableOpacity style={styles.secondaryBtn} onPress={() => router.push('/(auth)/register')}>
          <Text style={styles.secondaryBtnText}>Create an account</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1, backgroundColor: Colors.primary, alignItems: 'center' },

  hero: { width: '100%', alignItems: 'center', paddingTop: 64, paddingBottom: 40, paddingHorizontal: 24 },
  logoCircle: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center', marginBottom: 16,
    borderWidth: 2, borderColor: 'rgba(255,255,255,0.4)',
  },
  logoText: { fontSize: 22, fontWeight: '800', color: '#fff' },
  heroTitle: { fontSize: 26, fontWeight: '800', color: '#fff', textAlign: 'center', marginBottom: 6 },
  heroSub: { fontSize: 14, color: 'rgba(255,255,255,0.75)', textAlign: 'center' },

  card: {
    width: '100%', maxWidth: 480,
    backgroundColor: Colors.card,
    borderTopLeftRadius: 28, borderTopRightRadius: 28,
    padding: 28, paddingBottom: 48,
    shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 20, elevation: 10,
  },
  cardTitle: { fontSize: 22, fontWeight: '700', color: Colors.text, marginBottom: 4 },
  cardSub: { fontSize: 14, color: Colors.textSecondary, marginBottom: 24 },

  errorBox: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: Colors.dangerLight, borderRadius: 10,
    padding: 12, marginBottom: 16,
    borderLeftWidth: 3, borderLeftColor: Colors.danger,
  },
  errorIcon: { fontSize: 14 },
  errorText: { color: '#991b1b', fontSize: 13, flex: 1 },

  label: { fontSize: 13, fontWeight: '600', color: Colors.textSecondary, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.5 },
  input: {
    borderWidth: 1.5, borderColor: Colors.border, borderRadius: 12,
    padding: 14, fontSize: 15, color: Colors.text,
    backgroundColor: '#f8fafc', marginBottom: 16,
  },

  button: {
    backgroundColor: Colors.primary, padding: 16,
    borderRadius: 12, alignItems: 'center', marginTop: 4,
    shadowColor: Colors.primary, shadowOpacity: 0.4, shadowRadius: 8, elevation: 4,
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '700' },

  divider: { flexDirection: 'row', alignItems: 'center', marginVertical: 20, gap: 12 },
  dividerLine: { flex: 1, height: 1, backgroundColor: Colors.border },
  dividerText: { fontSize: 13, color: Colors.textMuted },

  secondaryBtn: {
    borderWidth: 1.5, borderColor: Colors.primary,
    padding: 14, borderRadius: 12, alignItems: 'center',
  },
  secondaryBtnText: { color: Colors.primary, fontSize: 15, fontWeight: '600' },
});
