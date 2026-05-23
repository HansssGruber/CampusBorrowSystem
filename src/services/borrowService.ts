import {
    addDoc,
    collection,
    doc,
    DocumentData,
    getDocs,
    query,
    updateDoc,
    where,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { updateEquipment } from './equipmentService';

const BORROW_COLLECTION = 'borrows';

// ─── Create ───────────────────────────────────────────────────────────────────

export const createBorrowRequest = async (data: DocumentData): Promise<void> => {
  await addDoc(collection(db, BORROW_COLLECTION), {
    ...data,
    status: 'pending',
    createdAt: new Date().toISOString(),
  });
};

// ─── Read ─────────────────────────────────────────────────────────────────────

export const getUserBorrows = async (userId: string): Promise<DocumentData[]> => {
  const q = query(collection(db, BORROW_COLLECTION), where('userId', '==', userId));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
};

export const getAllBorrows = async (): Promise<DocumentData[]> => {
  const snapshot = await getDocs(collection(db, BORROW_COLLECTION));
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
};

/**
 * Check if the user already has an active (pending or approved) borrow
 * request for a given equipment item. Used to prevent double borrowing.
 */
export const hasActiveBorrow = async (
  userId: string,
  equipmentId: string
): Promise<boolean> => {
  const q = query(
    collection(db, BORROW_COLLECTION),
    where('userId', '==', userId),
    where('equipmentId', '==', equipmentId),
    where('status', 'in', ['pending', 'approved'])
  );
  const snapshot = await getDocs(q);
  return !snapshot.empty;
};

// ─── Update ───────────────────────────────────────────────────────────────────

/**
 * Update borrow status and keep equipment availability in sync:
 *   approved  → equipment becomes unavailable
 *   rejected  → equipment stays/becomes available
 *   returned  → equipment becomes available again
 */
export const updateBorrowStatus = async (
  id: string,
  status: string,
  equipmentId?: string
): Promise<void> => {
  await updateDoc(doc(db, BORROW_COLLECTION, id), { status });

  if (equipmentId) {
    if (status === 'approved') {
      await updateEquipment(equipmentId, { available: false });
    } else if (status === 'returned' || status === 'rejected') {
      await updateEquipment(equipmentId, { available: true });
    }
  }
};
