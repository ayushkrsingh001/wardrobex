/**
 * Wishlist Service
 * Save/unsave favorite listings.
 * New for WardrobeX.
 */
import {
  collection, addDoc, getDocs, doc,
  query, where, serverTimestamp, deleteDoc
} from 'firebase/firestore';
import { db } from './firebase';

/**
 * Add a listing to the user's wishlist.
 */
export async function addToWishlist(userId, listingId) {
  try {
    // Check if already in wishlist
    const existing = await isInWishlist(userId, listingId);
    if (existing) return;

    await addDoc(collection(db, 'wishlist'), {
      userId,
      listingId,
      createdAt: serverTimestamp()
    });
  } catch (error) {
    console.error('Error adding to wishlist:', error);
    throw error;
  }
}

/**
 * Remove a listing from the user's wishlist.
 */
export async function removeFromWishlist(userId, listingId) {
  try {
    const q = query(
      collection(db, 'wishlist'),
      where('userId', '==', userId),
      where('listingId', '==', listingId)
    );
    const snapshot = await getDocs(q);
    const promises = [];
    snapshot.forEach((d) => {
      promises.push(deleteDoc(d.ref));
    });
    await Promise.all(promises);
  } catch (error) {
    console.error('Error removing from wishlist:', error);
    throw error;
  }
}

/**
 * Check if a listing is in the user's wishlist.
 */
export async function isInWishlist(userId, listingId) {
  try {
    const q = query(
      collection(db, 'wishlist'),
      where('userId', '==', userId),
      where('listingId', '==', listingId)
    );
    const snapshot = await getDocs(q);
    return !snapshot.empty;
  } catch (error) {
    console.error('Error checking wishlist:', error);
    return false;
  }
}

/**
 * Get all wishlist items for a user.
 */
export async function getUserWishlist(userId) {
  try {
    const q = query(
      collection(db, 'wishlist'),
      where('userId', '==', userId)
    );
    const snapshot = await getDocs(q);
    const items = [];
    snapshot.forEach((doc) => {
      items.push({ id: doc.id, ...doc.data() });
    });
    items.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
    return items;
  } catch (error) {
    console.error('Error getting wishlist:', error);
    throw error;
  }
}
