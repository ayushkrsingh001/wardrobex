import { AnimatePresence, motion } from 'framer-motion';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import { LUXURY_EASE } from '../../utils/motion';
import './PwaStatus.css';

export default function OfflineBanner() {
  const isOnline = useOnlineStatus();

  return (
    <AnimatePresence>
      {!isOnline && (
        <motion.div
          className="wx-offline-banner"
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.22, ease: LUXURY_EASE }}
        >
          <WifiOff size={14} aria-hidden="true" />
          <span>You&apos;re offline. Browsing cached pages — changes pause until you reconnect.</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
