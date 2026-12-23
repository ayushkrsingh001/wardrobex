/**
 * Trust & Safety Service
 * Handles student reports, block/unblock lists, and two-way booking reviews.
 */
import {
  collection,
  addDoc,
  doc,
  getDocs,
  setDoc,
  updateDoc,
  arrayUnion,
  arrayRemove,
  serverTimestamp,
  orderBy,
  query,
} from 'firebase/firestore';
import { db } from './firebase';
import { addReview } from './reviews';

/**
 * Submit a safety/conduct report about a student, chat, listing, or booking.
 */
export async function submitReport({
  reporterId,
  reporterName = '',
  targetUserId,
  targetName = '',
  bookingId = '',
  chatId = '',
  listingId = '',
  reason,
  details = '',
}) {
  if (!reporterId || !targetUserId || !reason) {
    throw new Error('Missing required report information.');
  }

  const ref = await addDoc(collection(db, 'reports'), {
    reporterId,
    reporterName,
    targetUserId,
    targetName,
    bookingId: bookingId || null,
    chatId: chatId || null,
    listingId: listingId || null,
    reason,
    details: details.trim(),
    status: 'open',
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

/**
 * Block a user (stored in current user's blockedUsers array).
 */
export async function blockUser(currentUserId, targetUserId) {
  if (!currentUserId || !targetUserId || currentUserId === targetUserId) return;
  await updateDoc(doc(db, 'users', currentUserId), {
    blockedUsers: arrayUnion(targetUserId),
  });
}

/**
 * Unblock a previously blocked user.
 */
export async function unblockUser(currentUserId, targetUserId) {
  if (!currentUserId || !targetUserId) return;
  await updateDoc(doc(db, 'users', currentUserId), {
    blockedUsers: arrayRemove(targetUserId),
  });
}

/**
 * Submit a two-way review for a completed booking.
 * - Saves per-booking review so neither party can double-review.
 * - Saves user trust review under users/{targetUserId}/trustReviews & recalculates rating.
 * - When a renter reviews a lender, also saves the outfit review under listings/{listingId}/reviews.
 */
export async function submitTwoWayReview({
  bookingId,
  listingId,
  listingTitle = '',
  reviewerId,
  reviewerName = '',
  targetUserId,
  role, // 'renter' | 'owner'
  overallRating,
  metrics = {},
  comment = '',
}) {
  if (!bookingId || !reviewerId || !targetUserId || !overallRating) {
    throw new Error('Please provide a star rating before submitting.');
  }

  const cleanComment = comment.trim();
  const payload = {
    bookingId,
    listingId: listingId || null,
    listingTitle,
    reviewerId,
    reviewerName: reviewerName || 'PU Student',
    targetUserId,
    reviewerRole: role,
    rating: Number(overallRating),
    metrics,
    comment: cleanComment,
    createdAt: serverTimestamp(),
  };

  // One review per reviewer per booking
  await setDoc(doc(db, 'bookings', bookingId, 'reviews', reviewerId), payload);
  await addDoc(collection(db, 'users', targetUserId, 'trustReviews'), payload);

  // Recalculate target user's average rating across trust reviews
  const trustSnap = await getDocs(collection(db, 'users', targetUserId, 'trustReviews'));
  let total = 0;
  let count = 0;
  trustSnap.forEach((d) => {
    const r = Number(d.data()?.rating || 0);
    if (r > 0) {
      total += r;
      count += 1;
    }
  });
  await updateDoc(doc(db, 'users', targetUserId), {
    rating: count > 0 ? Math.round((total / count) * 10) / 10 : 0,
    ratingCount: count,
  });

  // Also record listing review when renter rates a completed rental
  if (role === 'renter' && listingId) {
    await addReview(listingId, {
      userId: reviewerId,
      renterName: reviewerName || 'PU Student',
      rating: Number(overallRating),
      comment: cleanComment || 'Verified campus rental.',
      bookingId,
      metrics,
    });
  }
}

/**
 * Get all reviews submitted on a specific booking.
 */
export async function getBookingReviews(bookingId) {
  if (!bookingId) return [];
  const snap = await getDocs(collection(db, 'bookings', bookingId, 'reviews'));
  const list = [];
  snap.forEach((d) => list.push({ id: d.id, ...d.data() }));
  return list;
}

/**
 * Get trust reviews received by a user (newest first).
 */
export async function getUserTrustReviews(userId) {
  if (!userId) return [];
  try {
    const q = query(
      collection(db, 'users', userId, 'trustReviews'),
      orderBy('createdAt', 'desc')
    );
    const snap = await getDocs(q);
    const list = [];
    snap.forEach((d) => list.push({ id: d.id, ...d.data() }));
    return list;
  } catch (error) {
    console.error('Error loading trust reviews:', error);
    return [];
  }
}
