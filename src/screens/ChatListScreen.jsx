/**
 * Chat List Screen
 * Shows all conversations with last message preview.
 */
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MessageCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getUserChats, getUserById } from '../services/chat';
import { getRelativeTime } from '../utils/formatters';
import './ChatScreen.css';

export default function ChatListScreen() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [chats, setChats] = useState([]);
  const [chatUsers, setChatUsers] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) loadChats();
  }, [user]);

  const loadChats = async () => {
    try {
      const data = await getUserChats(user.uid);
      setChats(data);
      // Load participant info
      const userMap = {};
      for (const chat of data) {
        const otherId = chat.participants.find(p => p !== user.uid);
        if (otherId && !userMap[otherId]) {
          userMap[otherId] = await getUserById(otherId);
        }
      }
      setChatUsers(userMap);
    } catch (error) {
      console.error('Error loading chats:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="chat-list-screen">
      <div className="chat-list-header page-container">
        <h1>Messages</h1>
      </div>

      <div className="chat-list-body page-container">
        {loading ? (
          [...Array(5)].map((_, i) => (
            <div key={i} className="chat-item-skeleton">
              <div className="skeleton" style={{ width: 48, height: 48, borderRadius: '50%' }} />
              <div style={{ flex: 1 }}>
                <div className="skeleton" style={{ height: 14, width: '60%', marginBottom: 8 }} />
                <div className="skeleton" style={{ height: 12, width: '80%' }} />
              </div>
            </div>
          ))
        ) : chats.length > 0 ? (
          chats.map((chat, i) => {
            const otherId = chat.participants.find(p => p !== user.uid);
            const otherUser = chatUsers[otherId];
            return (
              <motion.div
                key={chat.id}
                className="chat-item"
                onClick={() => navigate(`/chat/${chat.id}`)}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <div className="chat-avatar">
                  {otherUser?.photo ? (
                    <img src={otherUser.photo} alt={otherUser.name} />
                  ) : (
                    <span>{(otherUser?.name || '?')[0]}</span>
                  )}
                </div>
                <div className="chat-item-content">
                  <div className="chat-item-header">
                    <span className="chat-item-name">{otherUser?.name || 'User'}</span>
                    <span className="chat-item-time">
                      {chat.lastMessageTime ? getRelativeTime(chat.lastMessageTime.toDate ? chat.lastMessageTime.toDate() : new Date(chat.lastMessageTime)) : ''}
                    </span>
                  </div>
                  <p className="chat-item-preview">
                    {chat.listingTitle && <span className="chat-listing-tag">{chat.listingTitle} · </span>}
                    {chat.lastMessage || 'Start a conversation'}
                  </p>
                </div>
              </motion.div>
            );
          })
        ) : (
          <div className="empty-section">
            <MessageCircle size={48} strokeWidth={1} style={{ color: 'var(--text-light)', marginBottom: 16 }} />
            <h3>No messages yet</h3>
            <p>Start chatting with listing owners</p>
          </div>
        )}
      </div>

      <div style={{ height: 'calc(var(--bottom-nav-height) + var(--space-xl))' }} />
    </div>
  );
}
