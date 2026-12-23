/**
 * Authentication Service
 * Handles user sign-up, login, Google auth, logout, and password reset.
 * Adapted from CampusOLX auth.js — removed university email restriction.
 */
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  sendPasswordResetEmail
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from './firebase';

/**
 * Sign up a new user with email and password.
 * Creates a Firestore user document with extended WardrobeX fields.
 */
export async function signUp(email, password, fullName) {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    await updateProfile(user, { displayName: fullName });

    // Create enriched user document for WardrobeX
    await setDoc(doc(db, 'users', user.uid), {
      uid: user.uid,
      name: fullName,
      email: user.email,
      phone: '',
      photo: user.photoURL || '',
      bio: '',
      location: '',
      rating: 0,
      ratingCount: 0,
      verified: false,
      followers: 0,
      following: 0,
      responseTime: 'Usually within an hour',
      totalListings: 0,
      completedRentals: 0,
      createdAt: serverTimestamp()
    });

    return user;
  } catch (error) {
    console.error('Error signing up:', error);
    throw error;
  }
}

/**
 * Login with email and password.
 */
export async function login(email, password) {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return userCredential.user;
  } catch (error) {
    console.error('Error logging in:', error);
    throw error;
  }
}

async function ensureGoogleUserDoc(user) {
  const userRef = doc(db, 'users', user.uid);
  const userDoc = await getDoc(userRef);
  if (!userDoc.exists()) {
    const profile = {
      uid: user.uid,
      name: user.displayName || '',
      email: user.email,
      phone: '',
      photo: user.photoURL || '',
      bio: '',
      location: '',
      rating: 0,
      ratingCount: 0,
      verified: false,
      followers: 0,
      following: 0,
      responseTime: 'Usually within an hour',
      totalListings: 0,
      completedRentals: 0,
      createdAt: serverTimestamp(),
    };
    await setDoc(userRef, profile);
    return profile;
  }
  return { uid: userDoc.id, ...userDoc.data() };
}

const REDIRECT_PENDING_KEY = 'wx-google-redirect-pending';

/**
 * Login with Google OAuth popup, falling back to redirect if popups are blocked.
 * Creates Firestore user document if first-time login.
 */
export async function loginWithGoogle() {
  const provider = new GoogleAuthProvider();
  try {
    const result = await signInWithPopup(auth, provider);
    const user = result.user;
    await ensureGoogleUserDoc(user);
    return user;
  } catch (error) {
    if (error?.code === 'auth/popup-blocked') {
      try {
        window.sessionStorage.setItem(REDIRECT_PENDING_KEY, '1');
      } catch {
        // ignore storage errors
      }
      await signInWithRedirect(auth, provider);
      return null;
    }
    console.error('Error with Google Login:', error);
    throw error;
  }
}

/**
 * Complete a pending Google OAuth redirect sign-in on page load.
 * Skips the network/iframe check unless a redirect was actually initiated.
 */
export async function completeGoogleRedirectLogin() {
  let pending = false;
  try {
    pending = window.sessionStorage.getItem(REDIRECT_PENDING_KEY) === '1';
    if (pending) {
      window.sessionStorage.removeItem(REDIRECT_PENDING_KEY);
    }
  } catch {
    pending = false;
  }
  if (!pending) return null;

  try {
    const result = await getRedirectResult(auth);
    if (!result?.user) return null;
    const userData = await ensureGoogleUserDoc(result.user);
    return { user: result.user, userData };
  } catch (error) {
    console.error('Error completing Google redirect login:', error);
    return null;
  }
}

/**
 * Sign out the current user.
 */
export async function logout() {
  try {
    await signOut(auth);
  } catch (error) {
    console.error('Error signing out:', error);
    throw error;
  }
}

/**
 * Send a password reset email.
 */
export async function sendPasswordReset(email) {
  try {
    await sendPasswordResetEmail(auth, email);
  } catch (error) {
    console.error('Error sending password reset:', error);
    throw error;
  }
}

/**
 * Subscribe to auth state changes.
 */
export function onUserStatusChanged(callback) {
  return onAuthStateChanged(auth, callback);
}

/**
 * Placeholder for updating a password after an OTP verification.
 * Firebase Client SDK strictly prohibits updating a user's password without them being logged in.
 * In a production app, this would call a Cloud Function to use the Firebase Admin SDK.
 * For this UI demo, we simulate success if they reached this point via the OTP flow.
 */
export async function updatePasswordWithOTP(email, newPassword) {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 1500));
  
  // Throw a descriptive error if the developer expects it to actually work on Firebase,
  // but for the UI demo, we'll pretend it succeeded.
  console.log(`Simulated password update for ${email}`);
  
  return true;
}
