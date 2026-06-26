import { initializeApp } from "firebase/app";
import { getFirestore, collection, doc, getDocs, getDoc, setDoc, addDoc, updateDoc, deleteDoc, query, orderBy } from "firebase/firestore";
import { getAuth } from "firebase/auth";

// Your web app's Firebase configuration (provided by user)
const firebaseConfig = {
  apiKey: "AIzaSyAoxQ-dn5TC2YJKbzoonQ8uOiOgzuNVLwM",
  authDomain: "kimo-eecdd.firebaseapp.com",
  projectId: "kimo-eecdd",
  storageBucket: "kimo-eecdd.firebasestorage.app",
  messagingSenderId: "343206267331",
  appId: "1:343206267331:web:873c2e30216e5303269576"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);

// Operational types for Firestore error logging
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
  }
}

// Global Firestore Error Handler
export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid || "anonymous_user",
      email: auth.currentUser?.email || null,
      emailVerified: auth.currentUser?.emailVerified || false,
      isAnonymous: auth.currentUser?.isAnonymous || true,
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// TypeScript structures for internal models
export interface Pet {
  id?: string;
  name: string;
  status: "認養中" | "已認養";
  deadline: string; // YYYY-MM-DD
  breed?: string;
  age?: string;
  description?: string;
  imageUrl?: string;
  createdAt?: string;
}

export interface Task {
  id?: string;
  title: string;
  status: "待辦" | "已完成";
  dueDate: string; // YYYY-MM-DD
  category: string; // 工作、任務
  createdAt?: string;
}

export interface UserProfile {
  id: string;
  displayName: string;
  email: string;
  phone: string;
  bio: string;
  avatarUrl: string;
  updatedAt?: string;
}

// Database Operations for Pets
export async function fetchPets(): Promise<Pet[]> {
  const path = "pets";
  try {
    const q = query(collection(db, path), orderBy("createdAt", "desc"));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as Pet[];
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    return [];
  }
}

export async function createPet(pet: Omit<Pet, "id">): Promise<string> {
  const path = "pets";
  try {
    const petWithTime = {
      ...pet,
      createdAt: new Date().toISOString()
    };
    const docRef = await addDoc(collection(db, path), petWithTime);
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
    throw error;
  }
}

export async function updatePet(id: string, pet: Partial<Pet>): Promise<void> {
  const path = `pets/${id}`;
  try {
    const docRef = doc(db, "pets", id);
    await updateDoc(docRef, pet);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
    throw error;
  }
}

export async function deletePet(id: string): Promise<void> {
  const path = `pets/${id}`;
  try {
    const docRef = doc(db, "pets", id);
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
    throw error;
  }
}

// Database Operations for Tasks
export async function fetchTasks(): Promise<Task[]> {
  const path = "tasks";
  try {
    const q = query(collection(db, path), orderBy("createdAt", "desc"));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as Task[];
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    return [];
  }
}

export async function createTask(task: Omit<Task, "id">): Promise<string> {
  const path = "tasks";
  try {
    const taskWithTime = {
      ...task,
      createdAt: new Date().toISOString()
    };
    const docRef = await addDoc(collection(db, path), taskWithTime);
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
    throw error;
  }
}

export async function updateTask(id: string, task: Partial<Task>): Promise<void> {
  const path = `tasks/${id}`;
  try {
    const docRef = doc(db, "tasks", id);
    await updateDoc(docRef, task);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
    throw error;
  }
}

export async function deleteTask(id: string): Promise<void> {
  const path = `tasks/${id}`;
  try {
    const docRef = doc(db, "tasks", id);
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
    throw error;
  }
}

// Database Operations for User Profiles
export async function fetchProfile(userId: string): Promise<UserProfile | null> {
  const path = `profiles/${userId}`;
  try {
    const docRef = doc(db, "profiles", userId);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { id: userId, ...docSnap.data() } as UserProfile;
    }
    return null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
    return null;
  }
}

export async function saveProfile(userId: string, profile: Omit<UserProfile, "id">): Promise<void> {
  const path = `profiles/${userId}`;
  try {
    const docRef = doc(db, "profiles", userId);
    await setDoc(docRef, {
      ...profile,
      updatedAt: new Date().toISOString()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
    throw error;
  }
}
