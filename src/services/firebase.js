/**
 * Firebase Configuration & Initialization
 * Reuses existing ParulOLX Firebase project credentials
 */
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const isLocalhost =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

const firebaseConfig = {
  apiKey: "AIzaSyBdEKHYMblxuxfYPBvACAMEHnSR-m2fF-U",
  authDomain: isLocalhost ? "parulolx.firebaseapp.com" : window.location.host,
  projectId: "parulolx",
  storageBucket: "parulolx.firebasestorage.app",
  messagingSenderId: "392039663484",
  appId: "1:392039663484:web:15700a2a18cf42e3f986f9",
  measurementId: "G-SKKWCX5X9J"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export default app;
