import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyA34kkjUSioO1LcV3H7E5QtWPKXR0_z5gE",
  authDomain: "campusborrowsystem.firebaseapp.com",
  projectId: "campusborrowsystem",
  storageBucket: "campusborrowsystem.firebasestorage.app",
  messagingSenderId: "701236185499",
  appId: "1:701236185499:web:ec438cb0a816f2c751793e"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);