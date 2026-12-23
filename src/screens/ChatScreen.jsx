/**
 * Chat Screen
 * Real-time PU Campus handover conversation view adapted from Stitch PUChatConversation.html.
 */
import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronLeft, Send, Image as ImageIcon, CheckCheck, QrCode, Flag } from 'lucide-react';
import { LUXURY_EASE } from '../utils/motion';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import { useAuth } from '../context/AuthContext';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { subscribeToChatMessages, sendMessage, getUserById, markMessagesSeen } from '../services/chat';
import { getBookingById } from '../services/bookings';
import { uploadImage } from '../services/cloudinary';
import { getRelativeTime, formatDate, formatPrice } from '../utils/formatters';
import { extractPickupPoint } from '../utils/trust';
import {
  TrustBadge,
  SafetyRulesCard,
  ReportUserModal,
  HandoverFlowModal,
  ReportNoticeBanner,
} from '../components/common/TrustComponents';
import './ChatScreen.css';

export default function ChatScreen() {
  const { chatId } = useParams();
  const { user, userData } = useAuth();
  const isOnline = useOnlineStatus();
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [otherUser, setOtherUser] = useState(null);
  const [chatData, setChatData] = useState(null);
  const [bookingData, setBookingData] = useState(null);
  const [quickReplies, setQuickReplies] = useState([]);
  const [showPassModal, setShowPassModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [isBlocked, setIsBlocked] = useState(false);

  const messagesContainerRef = useRef(null);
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

        const otherId = data.participants.find((p) => p !== user.uid);
        if (otherId) {
          const oUser = await getUserById(otherId);
          setOtherUser(oUser);
        }

        if (data.bookingId) {
          const booking = await getBookingById(data.bookingId);
          setBookingData(booking);
          const isOwner = booking?.ownerId === user.uid;
          const spot = extractPickupPoint(booking?.note);
          setQuickReplies(
            isOwner
              ? [`Confirm pickup at ${spot}`, 'Outfit is ready for pickup', `Reached ${spot}`]
              : [`On my way to ${spot}`, 'Confirmed pickup time', `Reached ${spot}`]
          );
        }
      }
    };
    fetchChatInfo();

    return () => unsubscribe();
  }, [chatId, user]);

  useEffect(() => {
    const el = messagesContainerRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (otherUser?.uid) {
      setIsBlocked((userData?.blockedUsers || []).includes(otherUser.uid));
    }
  }, [otherUser?.uid, userData?.blockedUsers]);

  const handleQuickReply = (reply) => {
    setNewMessage(reply);
    setQuickReplies(quickReplies.filter((r) => r !== reply));
  };

  const handleSend = async (e) => {
    e?.preventDefault();
    if (!isOnline || !newMessage.trim() || sending) return;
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
    if (!isOnline) {
      e.target.value = '';
      return;
    }
    const file = e.target.files[0];
    if (!file) return;
    try {
      const url = await uploadImage(file);
      await sendMessage(chatId, user.uid, '', url);
    } catch (error) {
      console.error('Error sending image:', error);
    }
  };

  const pickupPoint = extractPickupPoint(bookingData?.note);
  const userRole = bookingData?.ownerId === user?.uid ? 'owner' : 'renter';

  return (
    <div className="wx-chat-page">
      <div className="wx-chat-shell">
        <div className="wx-chat-topbar">
          <button type="button" className="wx-pdp-back" onClick={() => navigate('/chat')}>
            <ChevronLeft size={18} />
            <span>Back to Messages</span>
          </button>
        </div>

        <div className={`wx-chat-grid ${bookingData ? 'has-booking' : ''}`}>
          <section className="wx-chat-box">
            {/* Header */}
            <div className="wx-chat-head">
              <div
                className="wx-chat-head-left"
                onClick={() => otherUser?.uid && navigate(`/profile/${otherUser.uid}`)}
                style={{ cursor: otherUser?.uid ? 'pointer' : 'default' }}
                title={otherUser?.uid ? 'View student profile' : undefined}
              >
                <div className="wx-chat-avatar-wrap">
                  <div className="wx-thread-avatar" style={{ width: 44, height: 44 }}>
                    {otherUser?.photo ? <img src={otherUser.photo} alt="" /> : <span>{(otherUser?.name || '?')[0].toUpperCase()}</span>}
                  </div>
                  <span className="wx-chat-online-dot" aria-hidden="true" />
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 15, fontWeight: 500, color: 'var(--text-primary)' }}>
                      {otherUser?.name || 'PU Student'}
                    </span>
                    {otherUser && <TrustBadge userData={otherUser} compact />}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                    {otherUser?.institute || otherUser?.location || chatData?.listingTitle || 'Parul University · Campus Member'}
                    {otherUser?.rating ? ` · ${otherUser.rating} ★` : ''}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                {otherUser && (
                  <button
                    type="button"
                    className="wx-report-trigger"
                    onClick={() => setShowReportModal(true)}
                  >
                    <Flag size={12} />
                    <span>Report</span>
                  </button>
                )}
                {chatData?.listingId && (
                  <button
                    type="button"
                    className="wx-filter-chip"
                    onClick={() => navigate(`/listing/${chatData.listingId}`)}
                  >
                    View Outfit
                  </button>
                )}
              </div>
            </div>

            {/* Pinned Booking Banner */}
            {bookingData && (
              <div className="wx-chat-banner">
                <div className="wx-chat-banner-info">
                  <strong>{bookingData.listingTitle}</strong>
                  <span className="wx-chat-banner-meta">
                    {formatDate(bookingData.startDate)} → {formatDate(bookingData.endDate)} · {pickupPoint}
                  </span>
                </div>
                <div className="wx-chat-banner-actions">
                  <button
                    type="button"
                    className="wx-chat-banner-pass-btn"
                    onClick={() => setShowPassModal(true)}
                  >
                    <QrCode size={13} />
                    <span>Pass</span>
                  </button>
                  <span className="wx-thread-tag" style={{ textTransform: 'uppercase' }}>{bookingData.status}</span>
                </div>
              </div>
            )}

            {/* Messages */}
            <div className="wx-chat-messages" ref={messagesContainerRef}>
              {messages.map((msg) => {
                if (msg.senderType === 'system') {
                  return (
                    <div key={msg.id} className="wx-msg-system">
                      {msg.text.split('\n').map((line, idx) => (
                        <span key={idx}>{line}<br /></span>
                      ))}
                    </div>
                  );
                }

                const isOwn = msg.senderId === user?.uid;
                return (
                  <motion.div
                    key={msg.id}
                    className={`wx-msg-row ${isOwn ? 'is-own' : 'is-other'}`}
                    initial={{ opacity: 0, y: 12, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.24, ease: LUXURY_EASE }}
                  >
                    {msg.imageUrl && <img src={msg.imageUrl} alt="Shared" className="wx-msg-img" />}
                    {msg.text && <div className="wx-msg-bubble">{msg.text}</div>}
                    <span className="wx-msg-time">
                      {msg.timestamp ? getRelativeTime(msg.timestamp.toDate ? msg.timestamp.toDate() : new Date(msg.timestamp)) : ''}
                      {isOwn && msg.seen && <CheckCheck size={13} color="#856834" />}
                    </span>
                  </motion.div>
                );
              })}
            </div>

            {isBlocked && (
              <div style={{ padding: '10px 16px', background: 'var(--surface-card)', borderTop: '1px solid var(--border-light)' }}>
                <ReportNoticeBanner targetName={otherUser?.name} />
              </div>
            )}

            {/* Quick Replies */}
            {!isBlocked && quickReplies.length > 0 && (
              <div className="wx-quick-replies">
                {quickReplies.map((reply) => (
                  <button key={reply} type="button" className="wx-quick-chip" onClick={() => handleQuickReply(reply)}>
                    {reply}
                  </button>
                ))}
              </div>
            )}

            {!isOnline && (
              <div style={{ padding: '8px 16px', borderTop: '1px solid var(--border-light)' }}>
                <div className="wx-offline-inline-note" role="status">
                  You&apos;re offline. Sending messages &amp; images is paused.
                </div>
              </div>
            )}

            {/* Composer */}
            <form className="wx-chat-composer" onSubmit={handleSend}>
              <button
                type="button"
                className="wx-pdp-icon-btn"
                style={{ width: 40, height: 40, border: 'none' }}
                onClick={() => fileInputRef.current?.click()}
                aria-label="Attach image"
                disabled={isBlocked || !isOnline}
              >
                <ImageIcon size={18} />
              </button>
              <input type="file" ref={fileInputRef} accept="image/*" onChange={handleImageSend} hidden disabled={isBlocked || !isOnline} />
              <input
                type="text"
                placeholder={
                  isBlocked
                    ? 'Messaging disabled for blocked user'
                    : !isOnline
                    ? 'Offline — reconnect to message'
                    : `Message ${otherUser?.name ? otherUser.name.split(' ')[0] : 'member'} about campus handover...`
                }
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                className="wx-chat-input"
                disabled={isBlocked || !isOnline}
              />
              <button type="submit" className="wx-chat-send" disabled={isBlocked || !isOnline || !newMessage.trim() || sending}>
                <span>Send</span>
                <Send size={14} />
              </button>
            </form>
          </section>

          {bookingData && (
            <aside className="wx-chat-side">
              <span className="wx-chat-pass-eyebrow">Campus Handover Pass</span>
              <h2 className="wx-chat-pass-title">{bookingData.listingTitle}</h2>

              <div className="wx-summary-rows wx-chat-pass-rows">
                <div className="wx-summary-row">
                  <span>Pickup Point</span>
                  <strong>{pickupPoint}</strong>
                </div>
                <div className="wx-summary-row">
                  <span>Dates</span>
                  <strong>{formatDate(bookingData.startDate)} – {formatDate(bookingData.endDate)}</strong>
                </div>
                <div className="wx-summary-row">
                  <span>Rental</span>
                  <strong>{formatPrice(bookingData.amount || 0)}</strong>
                </div>
                <div className="wx-summary-row">
                  <span>Security Deposit</span>
                  <strong className="wx-chat-gold-value">
                    {formatPrice(bookingData.deposit || 0)}
                  </strong>
                </div>
                <div className="wx-summary-total">
                  <span>Total</span>
                  <span>{formatPrice(bookingData.totalAmount || bookingData.amount || 0)}</span>
                </div>
              </div>

              <button
                type="button"
                className="wx-chat-pass-btn"
                onClick={() => setShowPassModal(true)}
              >
                <QrCode size={17} />
                <span>Handover Pass, PIN &amp; Photos</span>
              </button>

              <SafetyRulesCard compact />
            </aside>
          )}
        </div>
      </div>

      {showPassModal && bookingData && (
        <HandoverFlowModal
          booking={bookingData}
          role={userRole}
          onClose={() => setShowPassModal(false)}
          onUpdated={(updated) => setBookingData(updated)}
        />
      )}

      {otherUser && user && (
        <ReportUserModal
          open={showReportModal}
          onClose={() => setShowReportModal(false)}
          reporterId={user.uid}
          reporterName={userData?.name || user.displayName || ''}
          targetUserId={otherUser.uid}
          targetName={otherUser.name || 'Student'}
          bookingId={bookingData?.id}
          chatId={chatId}
          listingId={chatData?.listingId}
          isBlocked={isBlocked}
          onBlockChanged={(next) => setIsBlocked(next)}
        />
      )}
    </div>
  );
}
