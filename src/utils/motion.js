/**
 * WardrobeX Centralized Motion System
 * GPU-composited luxury easing curves, springs, and reusable Framer Motion variants.
 * Only animates transform, opacity, clip-path, and filter for smooth 60fps performance.
 */
import { createElement } from 'react';
import { motion } from 'framer-motion';

export const LUXURY_EASE = [0.22, 1, 0.36, 1];

export const SILK_SPRING = {
  type: 'spring',
  stiffness: 320,
  damping: 28,
  mass: 0.8,
};

export const POP_SPRING = {
  type: 'spring',
  stiffness: 450,
  damping: 22,
};

export const pageVariants = {
  initial: { opacity: 0, y: 12 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.36, ease: LUXURY_EASE },
  },
  exit: {
    opacity: 0,
    y: -8,
    transition: { duration: 0.2, ease: LUXURY_EASE },
  },
};

export const tabPanelVariants = {
  initial: { opacity: 0, y: 10 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.28, ease: LUXURY_EASE },
  },
  exit: {
    opacity: 0,
    y: -6,
    transition: { duration: 0.16, ease: LUXURY_EASE },
  },
};

export const staggerContainer = (stagger = 0.045, delayChildren = 0.03) => ({
  hidden: { opacity: 1 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: stagger,
      delayChildren,
    },
  },
});

export const fadeUpItem = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.42, ease: LUXURY_EASE },
  },
};

export const modalBackdrop = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.22, ease: 'easeOut' } },
  exit: { opacity: 0, transition: { duration: 0.18, ease: 'easeIn' } },
};

export const modalPanel = {
  initial: { opacity: 0, scale: 0.94, y: 12 },
  animate: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: SILK_SPRING,
  },
  exit: {
    opacity: 0,
    scale: 0.96,
    y: 8,
    transition: { duration: 0.16, ease: 'easeIn' },
  },
};

export const toastVariants = {
  initial: { opacity: 0, y: 20, scale: 0.94 },
  animate: { opacity: 1, y: 0, scale: 1, transition: SILK_SPRING },
  exit: { opacity: 0, y: 12, scale: 0.96, transition: { duration: 0.18 } },
};

export const VIEWPORT_ONCE = { once: true, amount: 0.15 };

/**
 * Reusable smooth route transition wrapper.
 */
export function PageTransition({ children, className = '' }) {
  return createElement(
    motion.div,
    {
      className,
      variants: pageVariants,
      initial: 'initial',
      animate: 'animate',
      exit: 'exit',
    },
    children
  );
}
