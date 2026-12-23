/**
 * Standalone-safe back navigation helper.
 * When a user opens a deep link or PWA shortcut directly, `location.key === 'default'`
 * and `navigate(-1)` would exit the app. Navigate to a sensible parent route instead.
 */
export function safeBack(navigate, location, fallback = '/home') {
  if (location?.key && location.key !== 'default' && window.history.length > 1) {
    navigate(-1);
  } else {
    navigate(fallback, { replace: true });
  }
}
