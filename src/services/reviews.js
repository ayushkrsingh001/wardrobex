/**
 * Reviews Service
 * Star ratings, written reviews, photo reviews, and owner responses.
 * Adapted from CampusOLX db.js — enhanced with photo reviews.
 */
import {
  collection, addDoc, getDocs, doc,
  query, orderBy, serverTimestamp, updateDoc, getDoc
} from 'firebase/firestore';
import { db } from './firebase';

/**
 * Add a review for a listing (only after completed rental).
 */
export async function addReview(listingId, reviewData) {
  try {
    await addDoc(collection(db, 'listings', listingId, 'reviews'), {
      ...reviewData,
      createdAt: serverTimestamp()
    });

    // Recalculate average rating for the listing
    const reviews = await getReviews(listingId);
    const totalRating = reviews.reduce((acc, r) => acc + (r.rating || 0), 0);
    const averageRating = reviews.length > 0 ? totalRating / reviews.length : 0;

    await updateDoc(doc(db, 'listings', listingId), {
      averageRating: Math.round(averageRating * 10) / 10,
      reviewCount: reviews.length
    });
  } catch (error) {
    console.error('Error adding review:', error);
    throw error;
  }
}

/**
 * Get all reviews for a listing.
 */
export async function getReviews(listingId) {
  try {
    const q = query(collection(db, 'listings', listingId, 'reviews'), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    const reviews = [];
    snapshot.forEach((doc) => {
      reviews.push({ id: doc.id, ...doc.data() });
    });
    return reviews;
  } catch (error) {
    console.error('Error getting reviews:', error);
    throw error;
  }
}

/**
 * Add owner response to a review.
 */
export async function addOwnerResponse(listingId, reviewId, response) {
  try {
    await updateDoc(doc(db, 'listings', listingId, 'reviews', reviewId), {
      ownerResponse: response,
      respondedAt: serverTimestamp()
    });
  } catch (error) {
    console.error('Error adding owner response:', error);
    throw error;
  }
}

/**
 * Get average rating for a user across all their listings.
 */
export async function getUserAverageRating(userId) {
  try {
    const { getUserListings } = await import('./listings');
    const listings = await getUserListings(userId);
    let totalRating = 0;
    let totalCount = 0;
    listings.forEach(l => {
      if (l.averageRating && l.reviewCount) {
        totalRating += l.averageRating * l.reviewCount;
        totalCount += l.reviewCount;
      }
    });
    return totalCount > 0 ? Math.round((totalRating / totalCount) * 10) / 10 : 0;
  } catch (error) {
    console.error('Error calculating user rating:', error);
    return 0;
  }
}
