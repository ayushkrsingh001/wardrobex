/**
 * Chat List Screen
 * Editorial messages inbox adapted from Stitch MessagesInbox.html.
 */
import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageCircle, Search, ShieldCheck, CheckCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getUserChats, getUserById } from '../services/chat';
import { getRelativeTime } from '../utils/formatters';
import './ChatScreen.css';

export default function ChatListScreen() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [chats, setChats] = useState([]);
  const [chatUsers, setChatUsers] = useState({});
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) loadChats();
  }, [user]);

  const loadChats = async () => {
    try {
      const data = await getUserChats(user.uid);
      setChats(data);
      const userMap = {};
      for (const chat of data) {
        const otherId = chat.participants.find((p) => p !== user.uid);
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

  const filteredChats = useMemo(() => {
    if (!search.trim()) return chats;
    const q = search.toLowerCase();
    return chats.filter((chat) => {
      const otherId = chat.participants.find((p) => p !== user?.uid);
      const otherUser = chatUsers[otherId];
      return (
        (otherUser?.name || '').toLowerCase().includes(q) ||
        (chat.listingTitle || '').toLowerCase().includes(q) ||
        (chat.lastMessage || '').toLowerCase().includes(q)
      );
    });
  }, [chats, chatUsers, search, user?.uid]);

  return (
    <main className="wx-inbox">
      <section className="wx-inbox-header">
        <div>
          <p className="wx-home-eyebrow">Campus Inbox</p>
          <h1 className="wx-home-title">Messages</h1>
          <p className="wx-home-subtitle">
            Direct conversations with campus students.
          </p>
        </div>

        <span className="wx-inbox-pill">
          <span className="wx-inbox-dot" aria-hidden="true" />
          <span>{chats.length} {chats.length === 1 ? 'Conversation' : 'Conversations'}</span>
        </span>
      </section>

      <div className="wx-explore-search" style={{ maxWidth: 440 }}>
        <Search size={16} color="var(--text-muted)" />
        <input
          type="search"
          placeholder="Search by collector, piece, or message..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="wx-inbox-card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
          {[...Array(4)].map((_, i) => (
            <div key={i} className="skeleton" style={{ height: 58, borderRadius: 12 }} />
          ))}
        </div>
      ) : filteredChats.length > 0 ? (
        <section className="wx-inbox-card">
          {filteredChats.map((chat) => {
            const otherId = chat.participants.find((p) => p !== user.uid);
            const otherUser = chatUsers[otherId];
            return (
              <div
                key={chat.id}
                className="wx-thread-row"
                onClick={() => navigate(`/chat/${chat.id}`)}
              >
                <div className="wx-thread-left">
                  <div className="wx-thread-avatar">
                    {otherUser?.photo ? (
                      <img src={otherUser.photo} alt={otherUser.name} />
                    ) : (
                      <span>{(otherUser?.name || '?')[0].toUpperCase()}</span>
                    )}
                  </div>
                  <div className="wx-thread-content">
                    <div className="wx-thread-top">
                      <span className="wx-thread-name">{otherUser?.name || 'Member'}</span>
                      {otherUser?.verified && <ShieldCheck size={14} color="#856834" />}
                      {chat.listingTitle && <span className="wx-thread-tag">{chat.listingTitle}</span>}
                    </div>
                    <p className="wx-thread-preview">
                      {chat.lastMessage || 'Start a conversation'}
                    </p>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
                  <span className="wx-thread-time">
                    {chat.lastMessageTime
                      ? getRelativeTime(chat.lastMessageTime.toDate ? chat.lastMessageTime.toDate() : new Date(chat.lastMessageTime))
                      : ''}
                  </span>
                  <CheckCheck size={15} color="var(--text-muted)" />
                </div>
              </div>
            );
          })}
        </section>
      ) : (
        <div className="wx-explore-empty">
          <MessageCircle size={36} strokeWidth={1.25} color="var(--accent-gold-dark)" />
          <h3>No messages yet</h3>
          <p>Start a conversation with any listing owner to arrange fittings or pickup.</p>
        </div>
      )}

      <div style={{ height: 'calc(var(--bottom-nav-height) + 16px)' }} />
    </main>
  );
}
