/**
 * Bookings Service
 * Handles rental booking creation, status management, and queries.
 * Entirely new for WardrobeX (no CampusOLX equivalent).
 */
import {
  collection, addDoc, getDocs, doc, getDoc,
  query, where, serverTimestamp, updateDoc, arrayUnion, increment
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
 * Update booking handover details (PINs, before/after photos, timestamps, status).
 */
export async function updateBookingHandover(bookingId, updates) {
  try {
    await updateDoc(doc(db, 'bookings', bookingId), {
      ...updates,
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    console.error('Error updating booking handover:', error);
    throw error;
  }
}

/**
 * Append uploaded condition photo URLs to pickupPhotos or returnPhotos array.
 */
export async function addBookingConditionPhotos(bookingId, phase, urls) {
  if (!urls || urls.length === 0) return;
  const field = phase === 'return' ? 'returnPhotos' : 'pickupPhotos';
  await updateDoc(doc(db, 'bookings', bookingId), {
    [field]: arrayUnion(...urls),
    updatedAt: serverTimestamp()
  });
}

/**
 * Increment completedRentals counters for both renter and owner upon verified return.
 */
export async function markRentalCompletedStats(renterId, ownerId) {
  const ops = [];
  if (renterId) {
    ops.push(updateDoc(doc(db, 'users', renterId), { completedRentals: increment(1) }));
  }
  if (ownerId && ownerId !== renterId) {
    ops.push(updateDoc(doc(db, 'users', ownerId), { completedRentals: increment(1) }));
  }
  await Promise.allSettled(ops);
}

/**
 * Get accepted & active bookings for a specific listing (to check availability).
 */
export async function getListingBookings(listingId) {
  try {
    const q = query(
      collection(db, 'bookings'),
      where('listingId', '==', listingId),
      where('status', 'in', ['accepted', 'active'])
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
