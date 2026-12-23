import { useEffect, useRef } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { AnimatePresence, motion } from 'framer-motion';
import { RefreshCw } from 'lucide-react';
import { LUXURY_EASE } from '../../utils/motion';
import './PwaStatus.css';

const UPDATE_CHECK_INTERVAL_MS = 60 * 60 * 1000; // 1 hour

export default function UpdateToast() {
  const lastCheckRef = useRef(0);
  const registrationRef = useRef(null);

  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_swUrl, registration) {
      registrationRef.current = registration || null;
      lastCheckRef.current = Date.now();
    },
    onRegisterError(error) {
      console.warn('Service worker registration skipped:', error);
    },
  });

  useEffect(() => {
    const checkOnVisible = () => {
      if (document.visibilityState !== 'visible') return;
      const reg = registrationRef.current;
      if (!reg) return;
      const now = Date.now();
      if (now - lastCheckRef.current < UPDATE_CHECK_INTERVAL_MS) return;
      lastCheckRef.current = now;
      reg.update().catch(() => {});
    };

    document.addEventListener('visibilitychange', checkOnVisible);
    return () => document.removeEventListener('visibilitychange', checkOnVisible);
  }, []);

  return (
    <AnimatePresence>
      {needRefresh && (
        <motion.div
          className="wx-update-toast"
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.98 }}
          transition={{ duration: 0.25, ease: LUXURY_EASE }}
        >
          <div className="wx-update-toast-info">
            <RefreshCw size={16} className="wx-update-toast-icon" aria-hidden="true" />
            <span>New version available</span>
          </div>
          <div className="wx-update-toast-actions">
            <button
              type="button"
              className="wx-update-btn-later"
              onClick={() => setNeedRefresh(false)}
            >
              Later
            </button>
            <button
              type="button"
              className="wx-update-btn-primary"
              onClick={() => updateServiceWorker(true)}
            >
              Update
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
