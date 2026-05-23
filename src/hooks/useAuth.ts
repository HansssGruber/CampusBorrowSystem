import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { auth, db } from '../firebase/config';

interface AuthState {
  user: User | null;
  isAdmin: boolean;
  loading: boolean;
}

/**
 * useAuth
 * Subscribes to Firebase auth state and resolves the user's role from Firestore.
 * Used in _layout.tsx to redirect to the correct route group.
 */
export function useAuth(): AuthState {
  const [state, setState] = useState<AuthState>({
    user: null,
    isAdmin: false,
    loading: true,
  });

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        let isAdmin = false;
        try {
          const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
          isAdmin = userDoc.data()?.role === 'admin';
        } catch {
          isAdmin = false;
        }
        setState({ user: firebaseUser, isAdmin, loading: false });
      } else {
        setState({ user: null, isAdmin: false, loading: false });
      }
    });

    return unsubscribe;
  }, []);

  return state;
}
