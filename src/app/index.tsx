import { Redirect } from 'expo-router';

// The root index redirects to login.
// _layout.tsx will immediately redirect to the correct group based on auth state.
export default function Index() {
  return <Redirect href="/(auth)/login" />;
}
