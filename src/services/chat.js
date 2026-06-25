/**
 * Chat Service
 * Real-time messaging with Firestore onSnapshot.
 * Adapted from CampusOLX db.js — added typing indicator, read receipts, online status.
 */
import {
  collection, addDoc, getDocs, doc, getDoc,
  query, where, orderBy, serverTimestamp,
  updateDoc, onSnapshot, deleteDoc
} from 'firebase/firestore';
import { db } from './firebase';
import { formatDate } from '../utils/formatters';

/**
 * Start or find an existing chat between two users for a listing.
 */
export async function startChat(listingId, ownerId, currentUserId, listingTitle = '') {
  try {
    const q = query(
      collection(db, 'chats'),
      where('listingId', '==', listingId),
      where('participants', 'array-contains', currentUserId)
    );
    const snapshot = await getDocs(q);

    let existingChatId = null;
    snapshot.forEach((doc) => {
      const data = doc.data();
      if (data.participants.includes(ownerId)) {
        existingChatId = doc.id;
      }
    });

    if (existingChatId) {
      return { id: existingChatId, isNew: false };
    }

    const chatData = {
      participants: [currentUserId, ownerId],
      listingId,
      listingTitle,
      lastMessage: '',
      lastMessageTime: serverTimestamp(),
      typing: {},
      createdAt: serverTimestamp()
    };
    const docRef = await addDoc(collection(db, 'chats'), chatData);
    return { id: docRef.id, isNew: true };
  } catch (error) {
    console.error('Error starting chat:', error);
    throw error;
  }
}

/**
 * Send a message in a chat.
 */
export async function sendMessage(chatId, senderId, text, imageUrl = null, senderType = 'user') {
  try {
    const messageData = {
      senderId,
      senderType,
      text: text || '',
      seen: false,
      timestamp: serverTimestamp()
    };
    if (imageUrl) messageData.imageUrl = imageUrl;

    await addDoc(collection(db, 'chats', chatId, 'messages'), messageData);

    let lastMessageText = text;
    if (imageUrl && !text) lastMessageText = '📷 Sent a photo';
    else if (imageUrl && text) lastMessageText = '📷 ' + text;

    await updateDoc(doc(db, 'chats', chatId), {
      lastMessage: lastMessageText,
      lastMessageTime: serverTimestamp()
    });

    // Notify recipient only for user messages
    if (senderType === 'user') {
      const chatSnap = await getDoc(doc(db, 'chats', chatId));
      if (chatSnap.exists()) {
        const data = chatSnap.data();
        const recipientId = data.participants.find(p => p !== senderId);
        if (recipientId) {
          await addDoc(collection(db, 'users', recipientId, 'notifications'), {
            type: 'message',
            message: `New message: ${(text || '📷 Photo').substring(0, 40)}`,
            chatId,
            senderId,
            read: false,
            createdAt: serverTimestamp()
          });
        }
      }
    }
  } catch (error) {
    console.error('Error sending message:', error);
    throw error;
  }
}

/**
 * Auto-create or find chat and insert system messages for an accepted booking.
 */
export async function createAutoBookingChat(booking, listingTitle) {
  try {
    let existingChatId = null;
    const q = query(
      collection(db, 'chats'),
      where('listingId', '==', booking.listingId),
      where('participants', 'array-contains', booking.renterId)
    );
    const snapshot = await getDocs(q);
    snapshot.forEach((doc) => {
      const data = doc.data();
      if (data.participants.includes(booking.ownerId)) {
        existingChatId = doc.id;
      }
    });

    let chatId = existingChatId;
    if (!chatId) {
      const chatData = {
        participants: [booking.renterId, booking.ownerId],
        listingId: booking.listingId,
        bookingId: booking.id,
        listingTitle,
        lastMessage: 'System: Booking Confirmed',
        lastMessageTime: serverTimestamp(),
        typing: {},
        createdAt: serverTimestamp()
      };
      const docRef = await addDoc(collection(db, 'chats'), chatData);
      chatId = docRef.id;
    } else {
      await updateDoc(doc(db, 'chats', chatId), {
        bookingId: booking.id,
        lastMessage: 'System: Booking Confirmed',
        lastMessageTime: serverTimestamp()
      });
    }

    const msgs = [
      { text: `👋 Welcome to your rental conversation!\nThis chat has been created because your booking request has been accepted.` },
      { text: `✅ Booking Confirmed\n\nRental Period:\n${formatDate(booking.startDate)} → ${formatDate(booking.endDate)}\n\nBooking ID:\n#${booking.id.substring(0, 6).toUpperCase()}` },
      { text: `📍 Pickup / Delivery Information\n\nThe seller will share pickup or delivery details here.` },
      { text: `⚠ Rental Guidelines\n\n• Handle the dress carefully.\n• Return it on time.\n• Report any damage immediately.\n• Security deposit will be refunded after successful return.` },
      { text: `💬 You can now chat with each other to discuss:\nPickup location\nDelivery\nTiming\nSpecial requests\nSize confirmation\nAny questions` }
    ];

    for (const msg of msgs) {
      await addDoc(collection(db, 'chats', chatId, 'messages'), {
        senderId: 'system',
        senderType: 'system',
        text: msg.text,
        seen: false,
        timestamp: serverTimestamp()
      });
    }

    return chatId;
  } catch (error) {
    console.error('Error auto-creating chat:', error);
    throw error;
  }
}

/**
 * Subscribe to real-time chat messages.
 */
export function subscribeToChatMessages(chatId, callback) {
  const q = query(collection(db, 'chats', chatId, 'messages'), orderBy('timestamp', 'asc'));
  return onSnapshot(q, (snapshot) => {
    const messages = [];
    snapshot.forEach((doc) => {
      messages.push({ id: doc.id, ...doc.data() });
    });
    callback(messages);
  });
}

/**
 * Get all chats for a user.
 */
export async function getUserChats(userId) {
  try {
    const q = query(collection(db, 'chats'), where('participants', 'array-contains', userId));
    const snapshot = await getDocs(q);
    const chats = [];
    snapshot.forEach((doc) => {
      chats.push({ id: doc.id, ...doc.data() });
    });
    chats.sort((a, b) => (b.lastMessageTime?.seconds || 0) - (a.lastMessageTime?.seconds || 0));
    return chats;
  } catch (error) {
    console.error('Error getting chats:', error);
    throw error;
  }
}

/**
 * Mark all messages from other user as seen.
 */
export async function markMessagesSeen(chatId, currentUserId) {
  try {
    const q = query(
      collection(db, 'chats', chatId, 'messages'),
      where('senderId', '!=', currentUserId),
      where('seen', '==', false)
    );
    const snapshot = await getDocs(q);
    const promises = [];
    snapshot.forEach((d) => {
      promises.push(updateDoc(d.ref, { seen: true }));
    });
    await Promise.all(promises);
  } catch (error) {
    console.error('Error marking messages seen:', error);
  }
}

/**
 * Set typing indicator.
 */
export async function setTypingStatus(chatId, userId, isTyping) {
  try {
    await updateDoc(doc(db, 'chats', chatId), {
      [`typing.${userId}`]: isTyping
    });
  } catch (error) {
    console.error('Error setting typing status:', error);
  }
}

/**
 * Delete a chat.
 */
export async function deleteChat(chatId) {
  try {
    await deleteDoc(doc(db, 'chats', chatId));
  } catch (error) {
    console.error('Error deleting chat:', error);
    throw error;
  }
}

/**
 * Get user by ID (for chat participant info).
 */
export async function getUserById(userId) {
  try {
    const docSnap = await getDoc(doc(db, 'users', userId));
    if (docSnap.exists()) {
      return { uid: docSnap.id, ...docSnap.data() };
    }
    return null;
  } catch (error) {
    console.error('Error getting user:', error);
    return null;
  }
}

/**
 * Update user profile.
 */
export async function updateUserProfile(userId, data) {
  try {
    await updateDoc(doc(db, 'users', userId), data);
  } catch (error) {
    console.error('Error updating profile:', error);
    throw error;
  }
}
