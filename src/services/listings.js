/**
 * Listings Service
 * CRUD operations for dress rental listings.
 * Adapted from CampusOLX db.js — extended with fashion rental fields.
 */
import {
  collection, addDoc, getDocs, doc, getDoc,
  query, where, orderBy, serverTimestamp,
  updateDoc, deleteDoc, increment, limit, startAfter
} from 'firebase/firestore';
import { db } from './firebase';

/**
 * Create a new dress listing.
 * Extended fields: brand, gender, size, condition, pricePerDay, deposit, etc.
 */
export async function createListing(listingData, user) {
  try {
    const docRef = await addDoc(collection(db, 'listings'), {
      ...listingData,
      ownerId: user.uid,
      ownerName: user.displayName || user.email,
      ownerPhoto: user.photoURL || '',
      status: listingData.status || 'active',
      views: 0,
      averageRating: 0,
      reviewCount: 0,
      createdAt: serverTimestamp()
    });
    return docRef.id;
  } catch (error) {
    console.error('Error creating listing:', error);
    throw error;
  }
}

/**
 * Get listings with multi-field filtering.
 * Supports: category, gender, search text, price range, size, color, brand.
 */
export async function getListings(filters = {}, pageSize = 20, lastDoc = null) {
  try {
    let constraints = [where('status', '==', 'active')];

    if (filters.category) {
      constraints.push(where('category', '==', filters.category));
    }
    if (filters.gender) {
      constraints.push(where('gender', '==', filters.gender));
    }

    let q = query(collection(db, 'listings'), ...constraints, orderBy('createdAt', 'desc'), limit(pageSize));

    if (lastDoc) {
      q = query(collection(db, 'listings'), ...constraints, orderBy('createdAt', 'desc'), startAfter(lastDoc), limit(pageSize));
    }

    const snapshot = await getDocs(q);
    let listings = [];
    snapshot.forEach((doc) => {
      listings.push({ id: doc.id, ...doc.data(), _doc: doc });
    });

    // Client-side filters for fields Firestore can't compound-query easily
    if (filters.search) {
      const term = filters.search.toLowerCase();
      listings = listings.filter(l =>
        (l.title && l.title.toLowerCase().includes(term)) ||
        (l.description && l.description.toLowerCase().includes(term)) ||
        (l.brand && l.brand.toLowerCase().includes(term))
      );
    }
    if (filters.size) {
      listings = listings.filter(l => l.size === filters.size);
    }
    if (filters.color) {
      listings = listings.filter(l => l.color && l.color.toLowerCase() === filters.color.toLowerCase());
    }
    if (filters.brand) {
      listings = listings.filter(l => l.brand && l.brand.toLowerCase().includes(filters.brand.toLowerCase()));
    }
    if (filters.minPrice !== undefined) {
      listings = listings.filter(l => l.pricePerDay >= filters.minPrice);
    }
    if (filters.maxPrice !== undefined) {
      listings = listings.filter(l => l.pricePerDay <= filters.maxPrice);
    }
    if (filters.condition) {
      listings = listings.filter(l => l.condition === filters.condition);
    }

    return listings;
  } catch (error) {
    console.error('Error getting listings:', error);
    throw error;
  }
}

/**
 * Get all listings by a specific user (owner).
 */
export async function getUserListings(userId, statusFilter = null) {
  try {
    let constraints = [where('ownerId', '==', userId)];
    if (statusFilter) {
      constraints.push(where('status', '==', statusFilter));
    }

    const q = query(collection(db, 'listings'), ...constraints);
    const snapshot = await getDocs(q);
    const listings = [];
    snapshot.forEach((doc) => {
      listings.push({ id: doc.id, ...doc.data() });
    });

    listings.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
    return listings;
  } catch (error) {
    console.error('Error getting user listings:', error);
    throw error;
  }
}

/**
 * Get a single listing by ID.
 */
export async function getListingById(id) {
  try {
    const docSnap = await getDoc(doc(db, 'listings', id));
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    }
    return null;
  } catch (error) {
    console.error('Error getting listing:', error);
    throw error;
  }
}

/**
 * Update a listing document.
 */
export async function updateListing(id, data) {
  try {
    await updateDoc(doc(db, 'listings', id), {
      ...data,
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    console.error('Error updating listing:', error);
    throw error;
  }
}

/**
 * Delete a listing.
 */
export async function deleteListing(id) {
  try {
    await deleteDoc(doc(db, 'listings', id));
  } catch (error) {
    console.error('Error deleting listing:', error);
    throw error;
  }
}

/**
 * Increment view count for a listing.
 */
export async function incrementListingViews(id) {
  try {
    await updateDoc(doc(db, 'listings', id), {
      views: increment(1)
    });
  } catch (error) {
    console.error('Error incrementing views:', error);
  }
}
