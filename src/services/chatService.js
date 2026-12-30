import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  increment,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db } from './firebaseConfig';

export const CHATS_COLLECTION = 'chats';
export const MESSAGES_SUBCOLLECTION = 'messages';
export const MAX_MESSAGE_LENGTH = 1000;

/**
 * Generates a deterministic chat document ID from two participant UIDs
 * so duplicate conversations between the same pair of users are impossible.
 */
export function getChatId(uidA, uidB) {
  return [String(uidA), String(uidB)].sort().join('_');
}

function toMs(value) {
  if (!value) return 0;
  if (typeof value?.toMillis === 'function') return value.toMillis();
  if (typeof value === 'number') return value;
  if (typeof value === 'string') {
    const parsed = Date.parse(value);
    return Number.isNaN(parsed) ? 0 : parsed;
  }
  return 0;
}

export function formatChatTime(ms) {
  if (!ms) return '';
  const date = new Date(ms);
  const now = new Date();
  const isToday = date.toDateString() === now.toDateString();

  if (isToday) {
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });
  }

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (date.toDateString() === yesterday.toDateString()) {
    return 'Yesterday';
  }

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function formatMessageDateLabel(ms) {
  if (!ms) return 'Today';
  const date = new Date(ms);
  const now = new Date();
  if (date.toDateString() === now.toDateString()) return 'Today';

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
  });
}

function normalizeChat(id, data = {}) {
  const participants = Array.isArray(data.participants) ? data.participants : [];
  return {
    id,
    participants,
    participantNames: data.participantNames || {},
    participantPhotos: data.participantPhotos || {},
    participantBloodGroups: data.participantBloodGroups || {},
    lastMessage: data.lastMessage || '',
    lastMessageSenderId: data.lastMessageSenderId || '',
    unreadCounts: data.unreadCounts || {},
    createdAtMs: toMs(data.createdAt),
    updatedAtMs: toMs(data.updatedAt) || toMs(data.createdAt),
  };
}

function normalizeMessage(id, data = {}) {
  return {
    id,
    senderId: data.senderId || '',
    text: data.text || '',
    createdAtMs: toMs(data.createdAt),
    read: Boolean(data.read),
  };
}

/**
 * Returns the other participant's display metadata from a chat record.
 */
export function getOtherParticipant(chat, currentUserId) {
  const otherId =
    chat.participants.find((uid) => uid !== currentUserId) || '';
  return {
    uid: otherId,
    name: chat.participantNames?.[otherId] || 'Donor User',
    photoUrl: chat.participantPhotos?.[otherId] || '',
    bloodGroup: chat.participantBloodGroups?.[otherId] || '',
  };
}

/**
 * Finds an existing conversation between currentUser and otherUser,
 * or creates one using a deterministic sorted chatId.
 */
export async function createOrGetChat({ currentUser, otherUser }) {
  if (!currentUser?.uid || !otherUser?.uid) {
    throw new Error('Both users must be authenticated to start a chat.');
  }
  if (currentUser.uid === otherUser.uid) {
    const err = new Error('You cannot start a chat with yourself.');
    err.code = 'chat/self-chat';
    throw err;
  }

  const chatId = getChatId(currentUser.uid, otherUser.uid);
  const chatRef = doc(db, CHATS_COLLECTION, chatId);
  const snap = await getDoc(chatRef);

  if (snap.exists()) {
    const existing = normalizeChat(snap.id, snap.data());
    // Best-effort refresh of latest names/photos without touching participants
    try {
      const updates = {};
      if (currentUser.fullName && existing.participantNames[currentUser.uid] !== currentUser.fullName) {
        updates[`participantNames.${currentUser.uid}`] = currentUser.fullName;
      }
      if (currentUser.photoUrl && existing.participantPhotos[currentUser.uid] !== currentUser.photoUrl) {
        updates[`participantPhotos.${currentUser.uid}`] = currentUser.photoUrl;
      }
      if (otherUser.fullName && existing.participantNames[otherUser.uid] !== otherUser.fullName) {
        updates[`participantNames.${otherUser.uid}`] = otherUser.fullName;
      }
      if (otherUser.photoUrl && existing.participantPhotos[otherUser.uid] !== otherUser.photoUrl) {
        updates[`participantPhotos.${otherUser.uid}`] = otherUser.photoUrl;
      }
      if (otherUser.bloodGroup && existing.participantBloodGroups[otherUser.uid] !== otherUser.bloodGroup) {
        updates[`participantBloodGroups.${otherUser.uid}`] = otherUser.bloodGroup;
      }
      if (Object.keys(updates).length > 0) {
        await updateDoc(chatRef, updates);
      }
    } catch {
      // Safe to continue with existing conversation record
    }
    return existing;
  }

  const participants = [currentUser.uid, otherUser.uid].sort();
  const payload = {
    participants,
    participantNames: {
      [currentUser.uid]: currentUser.fullName || 'User',
      [otherUser.uid]: otherUser.fullName || 'Donor',
    },
    participantPhotos: {
      [currentUser.uid]: currentUser.photoUrl || '',
      [otherUser.uid]: otherUser.photoUrl || '',
    },
    participantBloodGroups: {
      ...(otherUser.bloodGroup ? { [otherUser.uid]: otherUser.bloodGroup } : {}),
    },
    unreadCounts: {
      [currentUser.uid]: 0,
      [otherUser.uid]: 0,
    },
    lastMessage: '',
    lastMessageSenderId: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  await setDoc(chatRef, payload);

  return normalizeChat(chatId, {
    ...payload,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  });
}

/**
 * Sends a text message to `chats/{chatId}/messages` and updates parent chat metadata.
 * Ready for future Firebase Cloud Messaging (FCM) triggers via Cloud Functions.
 */
export async function sendMessage({ chatId, senderId, recipientId, text }) {
  const cleanText = String(text || '').trim();
  if (!cleanText) {
    const err = new Error('Message cannot be empty.');
    err.code = 'chat/empty-message';
    throw err;
  }
  if (cleanText.length > MAX_MESSAGE_LENGTH) {
    const err = new Error(`Message cannot exceed ${MAX_MESSAGE_LENGTH} characters.`);
    err.code = 'chat/message-too-long';
    throw err;
  }

  const messagesRef = collection(db, CHATS_COLLECTION, chatId, MESSAGES_SUBCOLLECTION);
  await addDoc(messagesRef, {
    senderId,
    text: cleanText,
    createdAt: serverTimestamp(),
    read: false,
  });

  const chatUpdates = {
    lastMessage: cleanText,
    lastMessageSenderId: senderId,
    updatedAt: serverTimestamp(),
  };

  if (recipientId && recipientId !== senderId) {
    chatUpdates[`unreadCounts.${recipientId}`] = increment(1);
  }

  await updateDoc(doc(db, CHATS_COLLECTION, chatId), chatUpdates);
}

/**
 * One-time fetch of all chats belonging to the given user.
 */
export async function getUserChats(uid) {
  if (!uid) return [];
  const q = query(
    collection(db, CHATS_COLLECTION),
    where('participants', 'array-contains', uid)
  );
  const snap = await getDocs(q);
  return snap.docs
    .map((d) => normalizeChat(d.id, d.data()))
    .sort((a, b) => b.updatedAtMs - a.updatedAtMs);
}

/**
 * Real-time subscription to the user's conversation list.
 * Sorted client-side by updatedAt to avoid requiring a composite index.
 */
export function subscribeToChatList(uid, onData, onError) {
  if (!uid) {
    onData([]);
    return () => {};
  }
  const q = query(
    collection(db, CHATS_COLLECTION),
    where('participants', 'array-contains', uid)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((d) => normalizeChat(d.id, d.data()))
        .sort((a, b) => b.updatedAtMs - a.updatedAtMs);
      onData(items);
    },
    (error) => {
      if (onError) onError(error);
    }
  );
}

/**
 * Real-time subscription to messages inside a specific conversation.
 */
export function subscribeToMessages(chatId, onData, onError) {
  if (!chatId) {
    onData([]);
    return () => {};
  }
  const q = query(
    collection(db, CHATS_COLLECTION, chatId, MESSAGES_SUBCOLLECTION),
    orderBy('createdAt', 'asc')
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => normalizeMessage(d.id, d.data()));
      onData(items);
    },
    (error) => {
      if (onError) onError(error);
    }
  );
}

/**
 * Marks all unread messages from the other user as read and resets the current user's unread count.
 */
export async function markMessagesAsRead(chatId, currentUserId) {
  if (!chatId || !currentUserId) return;

  const messagesRef = collection(db, CHATS_COLLECTION, chatId, MESSAGES_SUBCOLLECTION);
  const unreadQuery = query(messagesRef, where('read', '==', false));
  const snap = await getDocs(unreadQuery);

  const batch = writeBatch(db);
  let hasMessageUpdates = false;

  snap.docs.forEach((docSnap) => {
    const data = docSnap.data();
    if (data.senderId !== currentUserId) {
      batch.update(docSnap.ref, { read: true });
      hasMessageUpdates = true;
    }
  });

  const chatRef = doc(db, CHATS_COLLECTION, chatId);
  batch.update(chatRef, { [`unreadCounts.${currentUserId}`]: 0 });

  if (hasMessageUpdates) {
    await batch.commit();
  } else {
    await updateDoc(chatRef, { [`unreadCounts.${currentUserId}`]: 0 });
  }
}
