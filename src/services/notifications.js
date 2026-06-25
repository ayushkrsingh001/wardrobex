/**
 * Notifications Service
 * Real-time notification subscription and management.
 * Adapted from CampusOLX db.js notification functions.
 */
import {
  collection, addDoc, getDocs, doc,
  query, where, orderBy, serverTimestamp,
  updateDoc, deleteDoc, onSnapshot
} from 'firebase/firestore';
import { db } from './firebase';

/**
 * Subscribe to real-time notifications for a user.
 */
export function subscribeToNotifications(userId, callback) {
  const q = query(
    collection(db, 'users', userId, 'notifications'),
    orderBy('createdAt', 'desc')
  );
  return onSnapshot(q, (snapshot) => {
    const notifications = [];
    snapshot.forEach((doc) => {
      notifications.push({ id: doc.id, ...doc.data() });
    });
    callback(notifications);
  });
}

/**
 * Create a notification for a user.
 */
export async function createNotification(userId, notificationData) {
  try {
    await addDoc(collection(db, 'users', userId, 'notifications'), {
      ...notificationData,
      read: false,
      createdAt: serverTimestamp()
    });
  } catch (error) {
    console.error('Error creating notification:', error);
  }
}

/**
 * Create a welcome notification.
 */
export async function addWelcomeNotification(userId) {
  return createNotification(userId, {
    title: 'Welcome to WardrobeX! 🎉',
    message: 'Your account has been successfully verified.',
    type: 'system',
    link: '/profile'
  });
}

/**
 * Mark a single notification as read.
 */
export async function markNotificationRead(userId, notificationId) {
  try {
    await updateDoc(doc(db, 'users', userId, 'notifications', notificationId), {
      read: true
    });
  } catch (error) {
    console.error('Error marking notification read:', error);
  }
}

/**
 * Mark all notifications as read.
 */
export async function markAllNotificationsRead(userId) {
  try {
    const q = query(
      collection(db, 'users', userId, 'notifications'),
      where('read', '==', false)
    );
    const snapshot = await getDocs(q);
    const promises = [];
    snapshot.forEach((d) => {
      promises.push(updateDoc(d.ref, { read: true }));
    });
    await Promise.all(promises);
  } catch (error) {
    console.error('Error marking all read:', error);
  }
}

/**
 * Delete a notification.
 */
export async function deleteNotification(userId, notificationId) {
  try {
    await deleteDoc(doc(db, 'users', userId, 'notifications', notificationId));
  } catch (error) {
    console.error('Error deleting notification:', error);
    throw error;
  }
}

/**
 * Delete all notifications for a user.
 */
export async function deleteAllNotifications(userId) {
  try {
    const q = query(collection(db, 'users', userId, 'notifications'));
    const snapshot = await getDocs(q);
    const promises = [];
    snapshot.forEach((d) => {
      promises.push(deleteDoc(d.ref));
    });
    await Promise.all(promises);
  } catch (error) {
    console.error('Error deleting all notifications:', error);
    throw error;
  }
}
