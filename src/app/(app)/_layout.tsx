import { Stack, useRouter } from 'expo-router';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';

export default function AppLayout() {
  const router = useRouter();

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: '#4f46e5' },
        headerTintColor: '#fff',
        headerTitleStyle: { fontWeight: '700' },
        headerShadowVisible: false,
      }}
    >
      <Stack.Screen
        name="home"
        options={{
          title: 'Equipment',
          headerRight: () => (
            <TouchableOpacity
              onPress={() => router.push('/(app)/profile')}
              style={styles.headerBtn}
              accessibilityLabel="Go to profile"
            >
              <Text style={styles.headerBtnText}>👤  Profile</Text>
            </TouchableOpacity>
          ),
        }}
      />
      <Stack.Screen name="equipment-details" options={{ title: 'Details' }} />
      <Stack.Screen name="borrow" options={{ title: 'Borrow Request' }} />
      <Stack.Screen name="profile" options={{ title: 'My Profile' }} />
    </Stack>
  );
}

const styles = StyleSheet.create({
  headerBtn: { paddingHorizontal: 10, paddingVertical: 6, backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 20 },
  headerBtnText: { color: '#fff', fontSize: 13, fontWeight: '600' },
});
