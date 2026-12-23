/**
 * Theme Context Provider
 * Manages dark/light mode with localStorage persistence and a silky
 * circular ripple reveal via the native View Transitions API.
 */
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { flushSync } from 'react-dom';

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('wardrobex-theme');
    return saved || 'light';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('wardrobex-theme', theme);
  }, [theme]);

  const toggleTheme = useCallback((event) => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (
      typeof document === 'undefined' ||
      !document.startViewTransition ||
      prefersReduced
    ) {
      setTheme(nextTheme);
      return;
    }

    // Determine ripple origin from click event (or fallback to top-right toggle position)
    const rect = event?.currentTarget?.getBoundingClientRect?.();
    const x =
      typeof event?.clientX === 'number' && event.clientX > 0
        ? event.clientX
        : rect
        ? rect.left + rect.width / 2
        : window.innerWidth - 96;
    const y =
      typeof event?.clientY === 'number' && event.clientY > 0
        ? event.clientY
        : rect
        ? rect.top + rect.height / 2
        : 36;

    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    const root = document.documentElement;
    root.style.setProperty('--theme-ripple-x', `${x}px`);
    root.style.setProperty('--theme-ripple-y', `${y}px`);
    root.style.setProperty('--theme-ripple-r', `${endRadius}px`);
    root.classList.add('wx-theme-animating');

    const transition = document.startViewTransition(() => {
      flushSync(() => {
        setTheme(nextTheme);
        root.setAttribute('data-theme', nextTheme);
        localStorage.setItem('wardrobex-theme', nextTheme);
      });
    });

    transition.ready
      .then(() => {
        root.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${endRadius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 540,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            pseudoElement: '::view-transition-new(root)',
          }
        );
      })
      .catch(() => {});

    transition.finished.finally(() => {
      root.classList.remove('wx-theme-animating');
    });
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

export default ThemeContext;
