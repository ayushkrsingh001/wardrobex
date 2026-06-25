/**
 * Chat Screen
 * Real-time messaging with a specific user.
 */
import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronLeft, Send, Image as ImageIcon } from 'lucide-react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import { useAuth } from '../context/AuthContext';
import { subscribeToChatMessages, sendMessage, getUserById, markMessagesSeen } from '../services/chat';
import { getBookingById } from '../services/bookings';
import { uploadImage } from '../services/cloudinary';
import { getRelativeTime, formatDate } from '../utils/formatters';
import './ChatScreen.css';

export default function ChatScreen() {
  const { chatId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [otherUser, setOtherUser] = useState(null);
  
  const [chatData, setChatData] = useState(null);
  const [bookingData, setBookingData] = useState(null);
  const [quickReplies, setQuickReplies] = useState([]);

  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!chatId || !user) return;
    const unsubscribe = subscribeToChatMessages(chatId, (msgs) => {
      setMessages(msgs);
      markMessagesSeen(chatId, user.uid);
    });

    const fetchChatInfo = async () => {
      const snap = await getDoc(doc(db, 'chats', chatId));
      if (snap.exists()) {
        const data = snap.data();
        setChatData(data);
        
        const otherId = data.participants.find(p => p !== user.uid);
        if (otherId) {
          const oUser = await getUserById(otherId);
          setOtherUser(oUser);
        }

        if (data.bookingId) {
          const booking = await getBookingById(data.bookingId);
          setBookingData(booking);
          const isOwner = booking.ownerId === user.uid;
          setQuickReplies(isOwner 
            ? ['📍 Share Pickup Location', '📞 Share Phone Number', '✅ Confirm Address']
            : ['🚗 I need delivery', '🕒 What time should we meet?', '🙏 Thank you']
          );
        }
      }
    };
    fetchChatInfo();

    return () => unsubscribe();
  }, [chatId, user]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleQuickReply = (reply) => {
    setNewMessage(reply);
    setQuickReplies(quickReplies.filter(r => r !== reply));
  };

  const handleSend = async () => {
    if (!newMessage.trim() || sending) return;
    setSending(true);
    try {
      await sendMessage(chatId, user.uid, newMessage);
      setNewMessage('');
    } catch (error) {
      console.error('Error sending message:', error);
    } finally {
      setSending(false);
    }
  };

  const handleImageSend = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const url = await uploadImage(file);
      await sendMessage(chatId, user.uid, '', url);
    } catch (error) {
      console.error('Error sending image:', error);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="chat-screen">
      <div className="chat-header">
        <button className="chat-back-btn" onClick={() => navigate('/chat')}>
          <ChevronLeft size={24} />
        </button>
        <div className="chat-header-info">
          <div className="chat-header-avatar">
            {otherUser?.photo ? <img src={otherUser.photo} alt="" /> : <span>?</span>}
          </div>
          <div>
            <p className="chat-header-name">{otherUser?.name || 'Chat'}</p>
            <p className="chat-header-status">Online</p>
          </div>
        </div>
      </div>

      {bookingData && (
        <div className="chat-booking-banner">
          <div className="banner-info">
            <p className="banner-title">Booking {bookingData.status}</p>
            <p className="banner-dates">{formatDate(bookingData.startDate)} → {formatDate(bookingData.endDate)}</p>
          </div>
          <div className={`banner-status-badge status-${bookingData.status}`}>
            {bookingData.status.toUpperCase()}
          </div>
        </div>
      )}

      <div className="chat-messages">
        {messages.map((msg, i) => {
          if (msg.senderType === 'system') {
            return (
              <motion.div key={msg.id} className="chat-bubble-system" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <div className="system-bubble-content">
                  {msg.text.split('\n').map((line, idx) => (
                    <span key={idx}>{line}<br/></span>
                  ))}
                </div>
              </motion.div>
            );
          }

          const isOwn = msg.senderId === user?.uid;
          return (
            <motion.div
              key={msg.id}
              className={`chat-bubble ${isOwn ? 'own' : 'other'}`}
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.2 }}
            >
              {msg.imageUrl && (
                <img src={msg.imageUrl} alt="Shared" className="chat-image" />
              )}
              {msg.text && <p className="chat-text">{msg.text}</p>}
              <span className="chat-time">
                {msg.timestamp ? getRelativeTime(msg.timestamp.toDate ? msg.timestamp.toDate() : new Date(msg.timestamp)) : ''}
                {isOwn && msg.seen && ' ✓✓'}
              </span>
            </motion.div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      <div className="chat-input-wrapper">
        {quickReplies.length > 0 && (
          <div className="quick-replies-bar">
            {quickReplies.map(reply => (
              <button key={reply} className="quick-reply-chip" onClick={() => handleQuickReply(reply)}>
                {reply}
              </button>
            ))}
          </div>
        )}
        <div className="chat-input-bar">
          <button className="chat-attach-btn" onClick={() => fileInputRef.current?.click()}>
            <ImageIcon size={20} />
          </button>
          <input type="file" ref={fileInputRef} accept="image/*" onChange={handleImageSend} hidden />
          <input
          type="text"
          placeholder="Type a message..."
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          onKeyPress={handleKeyPress}
          className="chat-input"
        />
          <button className="chat-send-btn" onClick={handleSend} disabled={!newMessage.trim() || sending}>
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}
