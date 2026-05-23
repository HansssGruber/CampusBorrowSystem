import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    UserCredential,
} from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase/config';

export const loginUser = (email: string, password: string): Promise<UserCredential> => {
  return signInWithEmailAndPassword(auth, email, password);
};

/**
 * Registers a new user and creates their Firestore profile document.
 * The document ID matches the Firebase Auth UID so it's easy to look up.
 * Default role is 'user' — change to 'admin' manually in Firestore console.
 */
export const registerUser = async (
  email: string,
  password: string
): Promise<UserCredential> => {
  const credential = await createUserWithEmailAndPassword(auth, email, password);
  await setDoc(doc(db, 'users', credential.user.uid), {
    email,
    role: 'user',
    createdAt: new Date().toISOString(),
  });
  return credential;
};

export const logoutUser = (): Promise<void> => {
  return signOut(auth);
};
