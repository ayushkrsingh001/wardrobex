import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, Share, PlusSquare, Check, Copy, ExternalLink, X, Smartphone } from 'lucide-react';
import { LUXURY_EASE } from '../../utils/motion';
import './InstallUI.css';

/**
 * Portal-rendered bottom sheet explaining manual installation for:
 *  - In-app browsers (Instagram, WhatsApp, Facebook, etc.)
 *  - iOS / iPadOS Safari (Share → Add to Home Screen → Add)
 *  - Desktop/Android browsers where `beforeinstallprompt` is not currently available
 */
export function InstallGuideSheet({ open, onClose, isIOS, isInApp, inAppName }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  const handleCopyLink = async () => {
    const url = window.location.origin + '/home';
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      const input = document.createElement('input');
      input.value = url;
      document.body.appendChild(input);
      input.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        setTimeout(() => setCopied(false), 2200);
      } catch {
        // ignore
      }
      document.body.removeChild(input);
    }
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="wx-install-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="wx-install-sheet-title"
        >
          <motion.div
            className="wx-install-sheet"
            initial={{ y: '100%', opacity: 0.9 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0.9 }}
            transition={{ duration: 0.32, ease: LUXURY_EASE }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="wx-install-handle" aria-hidden="true" />
            <div className="wx-install-sheet-header">
              <div className="wx-install-app-badge">
                <img src="/pwa-192x192.png" alt="WardrobeX" width="40" height="40" />
                <div>
                  <h3 id="wx-install-sheet-title">Install WardrobeX</h3>
                  <p>Fast, full-screen campus app</p>
                </div>
              </div>
              <button
                type="button"
                className="wx-install-close"
                onClick={onClose}
                aria-label="Close install guide"
              >
                <X size={18} />
              </button>
            </div>

            {isInApp ? (
              <div className="wx-install-steps">
                <p className="wx-install-note">
                  You&apos;re viewing WardrobeX inside <strong>{inAppName || 'an in-app browser'}</strong>, which
                  doesn&apos;t support installing apps directly.
                </p>
                <div className="wx-install-step">
                  <span className="wx-install-step-num"><ExternalLink size={15} /></span>
                  <span>Tap the menu icon and choose <strong>Open in {isIOS ? 'Safari' : 'Chrome'}</strong>, or copy the link below.</span>
                </div>
                <button type="button" className="wx-install-primary-btn" onClick={handleCopyLink}>
                  {copied ? <Check size={16} /> : <Copy size={16} />}
                  <span>{copied ? 'Link Copied!' : 'Copy App Link'}</span>
                </button>
              </div>
            ) : isIOS ? (
              <div className="wx-install-steps">
                <p className="wx-install-note">
                  Add WardrobeX to your iPhone or iPad Home Screen in 3 quick taps:
                </p>
                <div className="wx-install-step">
                  <span className="wx-install-step-num"><Share size={15} /></span>
                  <span>Tap the <strong>Share</strong> button in Safari&apos;s toolbar.</span>
                </div>
                <div className="wx-install-step">
                  <span className="wx-install-step-num"><PlusSquare size={15} /></span>
                  <span>Scroll down and select <strong>Add to Home Screen</strong>.</span>
                </div>
                <div className="wx-install-step">
                  <span className="wx-install-step-num"><Check size={15} /></span>
                  <span>Tap <strong>Add</strong> in the top-right corner to finish.</span>
                </div>
                <button type="button" className="wx-install-primary-btn" onClick={onClose}>
                  Got it
                </button>
              </div>
            ) : (
              <div className="wx-install-steps">
                <p className="wx-install-note">
                  To install WardrobeX on this device, open your browser menu and look for the install option:
                </p>
                <div className="wx-install-step">
                  <span className="wx-install-step-num"><Smartphone size={15} /></span>
                  <span>In Chrome or Edge, tap the <strong>⋮ menu</strong> (or install icon in the address bar).</span>
                </div>
                <div className="wx-install-step">
                  <span className="wx-install-step-num"><Download size={15} /></span>
                  <span>Select <strong>Install app</strong> or <strong>Add to Home screen</strong>.</span>
                </div>
                <button type="button" className="wx-install-primary-btn" onClick={onClose}>
                  Got it
                </button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}

/**
 * Dismissible floating card for HomeScreen (positioned above BottomNav).
 * Appears after a short delay when the app is not installed and not dismissed within 7 days.
 */
export function HomeInstallCard({ visible, onInstall, onDismiss }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!visible) {
      setReady(false);
      return undefined;
    }
    const timer = window.setTimeout(() => setReady(true), 2200);
    return () => window.clearTimeout(timer);
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && ready && (
        <motion.aside
          className="wx-home-install-card"
          initial={{ opacity: 0, y: 18, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 14, scale: 0.98 }}
          transition={{ duration: 0.28, ease: LUXURY_EASE }}
          aria-label="Install WardrobeX app"
        >
          <img src="/pwa-192x192.png" alt="" width="38" height="38" className="wx-home-install-icon" />
          <div className="wx-home-install-copy">
            <strong>Install WardrobeX</strong>
            <span>Quick access right from your home screen</span>
          </div>
          <button type="button" className="wx-home-install-btn" onClick={onInstall}>
            <Download size={14} />
            <span>Install</span>
          </button>
          <button
            type="button"
            className="wx-home-install-dismiss"
            onClick={onDismiss}
            aria-label="Dismiss install suggestion"
          >
            <X size={16} />
          </button>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
