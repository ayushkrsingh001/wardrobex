import { useState, useEffect, useCallback } from 'react';
import {
  getInstallSnapshot,
  subscribeInstallState,
  triggerInstallPrompt,
  dismissHomeBanner,
} from '../utils/installPrompt';

export function useInstallPrompt() {
  const [state, setState] = useState(() => getInstallSnapshot());
  const [guideOpen, setGuideOpen] = useState(false);

  useEffect(() => {
    setState(getInstallSnapshot());
    return subscribeInstallState((next) => setState(next));
  }, []);

  const install = useCallback(async () => {
    if (state.isInstalled) return 'installed';
    if (state.isInApp || state.isIOS || !state.canPrompt) {
      setGuideOpen(true);
      return 'guide';
    }
    const result = await triggerInstallPrompt();
    return result;
  }, [state.isInstalled, state.isInApp, state.isIOS, state.canPrompt]);

  const openGuide = useCallback(() => setGuideOpen(true), []);
  const closeGuide = useCallback(() => setGuideOpen(false), []);
  const dismissBanner = useCallback(() => dismissHomeBanner(), []);

  return {
    ...state,
    guideOpen,
    install,
    openGuide,
    closeGuide,
    dismissBanner,
  };
}
