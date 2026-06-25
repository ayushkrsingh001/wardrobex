/**
 * Bookings Service
 * Handles rental booking creation, status management, and queries.
 * Entirely new for WardrobeX (no CampusOLX equivalent).
 */
import {
  collection, addDoc, getDocs, doc, getDoc,
  query, where, orderBy, serverTimestamp, updateDoc
} from 'firebase/firestore';
import { db } from './firebase';

/**
 * Create a new rental booking.
 */
export async function createBooking(bookingData) {
  try {
    const docRef = await addDoc(collection(db, 'bookings'), {
      ...bookingData,
      status: 'pending',
      paymentStatus: 'pending',
      createdAt: serverTimestamp()
    });
    return docRef.id;
  } catch (error) {
    console.error('Error creating booking:', error);
    throw error;
  }
}

/**
 * Get bookings for a user — either as renter or owner.
 * @param {string} userId
 * @param {'renter'|'owner'} role
 */
export async function getUserBookings(userId, role = 'renter') {
  try {
    const field = role === 'owner' ? 'ownerId' : 'renterId';
    const q = query(
      collection(db, 'bookings'),
      where(field, '==', userId)
    );
    const snapshot = await getDocs(q);
    const bookings = [];
    snapshot.forEach((doc) => {
      bookings.push({ id: doc.id, ...doc.data() });
    });
    // Sort in memory to avoid requiring a composite index in Firestore
    bookings.sort((a, b) => {
      const timeA = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
      const timeB = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
      return timeB - timeA;
    });
    return bookings;
  } catch (error) {
    console.error('Error getting bookings:', error);
    throw error;
  }
}

/**
 * Get a single booking by ID.
 */
export async function getBookingById(id) {
  try {
    const docSnap = await getDoc(doc(db, 'bookings', id));
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    }
    return null;
  } catch (error) {
    console.error('Error getting booking:', error);
    throw error;
  }
}

/**
 * Update booking status.
 * Flow: pending → confirmed → active → completed → returned
 */
export async function updateBookingStatus(bookingId, status) {
  try {
    await updateDoc(doc(db, 'bookings', bookingId), {
      status,
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    console.error('Error updating booking status:', error);
    throw error;
  }
}

/**
 * Update payment status for a booking.
 */
export async function updatePaymentStatus(bookingId, paymentStatus) {
  try {
    await updateDoc(doc(db, 'bookings', bookingId), {
      paymentStatus,
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    console.error('Error updating payment status:', error);
    throw error;
  }
}

/**
 * Get accepted bookings for a specific listing (to check availability).
 */
export async function getListingBookings(listingId) {
  try {
    const q = query(
      collection(db, 'bookings'),
      where('listingId', '==', listingId),
      where('status', '==', 'accepted')
    );
    const snapshot = await getDocs(q);
    const bookings = [];
    snapshot.forEach((doc) => {
      bookings.push({ id: doc.id, ...doc.data() });
    });
    return bookings;
  } catch (error) {
    console.error('Error getting listing bookings:', error);
    throw error;
  }
}

/**
 * Check if a user has a pending booking request for a specific listing.
 */
export async function getUserPendingBookingForListing(userId, listingId) {
  try {
    const q = query(
      collection(db, 'bookings'),
      where('renterId', '==', userId),
      where('listingId', '==', listingId),
      where('status', '==', 'pending')
    );
    const snapshot = await getDocs(q);
    return !snapshot.empty;
  } catch (error) {
    console.error('Error checking user pending booking:', error);
    return false;
  }
}
