import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    DocumentData,
    getDocs,
    updateDoc,
} from 'firebase/firestore';
import { db } from '../firebase/config';

const EQUIPMENT_COLLECTION = 'equipment';

export const getEquipmentList = async (): Promise<DocumentData[]> => {
  const snapshot = await getDocs(collection(db, EQUIPMENT_COLLECTION));
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
};

export const addEquipment = async (data: DocumentData): Promise<void> => {
  await addDoc(collection(db, EQUIPMENT_COLLECTION), data);
};

export const updateEquipment = async (id: string, data: Partial<DocumentData>): Promise<void> => {
  await updateDoc(doc(db, EQUIPMENT_COLLECTION, id), data);
};

export const deleteEquipment = async (id: string): Promise<void> => {
  await deleteDoc(doc(db, EQUIPMENT_COLLECTION, id));
};
