/**
 * Onboarding Screen
 * 3-step carousel introducing WardrobeX features.
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Button from '../components/common/Button';
import './OnboardingScreen.css';

const slides = [
  {
    id: 1,
    emoji: '👗',
    title: 'Discover Fashion',
    subtitle: 'Browse thousands of premium dresses from verified owners near you.',
    gradient: 'linear-gradient(135deg, #F5E6E8 0%, #F0E0D6 100%)',
  },
  {
    id: 2,
    emoji: '📅',
    title: 'Rent Anything',
    subtitle: 'Choose your dates, book instantly, and get it delivered to your door.',
    gradient: 'linear-gradient(135deg, #E8ECF5 0%, #E0E8F0 100%)',
  },
  {
    id: 3,
    emoji: '💰',
    title: 'Earn from Your Wardrobe',
    subtitle: 'List your clothes and earn money while they sit in your closet.',
    gradient: 'linear-gradient(135deg, #E8F0E6 0%, #F0EDE0 100%)',
  },
];

const slideVariants = {
  enter: (direction) => ({ x: direction > 0 ? 300 : -300, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (direction) => ({ x: direction < 0 ? 300 : -300, opacity: 0 }),
};

export default function OnboardingScreen() {
  const navigate = useNavigate();
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState(0);

  const handleNext = () => {
    if (current < slides.length - 1) {
      setDirection(1);
      setCurrent(current + 1);
    } else {
      handleGetStarted();
    }
  };

  const handleSkip = () => {
    handleGetStarted();
  };

  const handleGetStarted = () => {
    localStorage.setItem('wardrobex-onboarded', 'true');
    navigate('/login', { replace: true });
  };

  const slide = slides[current];

  return (
    <div className="onboarding-screen">
      <div className="onboarding-header">
        <span className="onboarding-counter">{current + 1}/{slides.length}</span>
        <button className="onboarding-skip" onClick={handleSkip}>Skip</button>
      </div>

      <div className="onboarding-content">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={slide.id}
            className="onboarding-slide"
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          >
            <div className="onboarding-illustration" style={{ background: slide.gradient }}>
              <span className="onboarding-emoji">{slide.emoji}</span>
            </div>
            <h1 className="onboarding-title">{slide.title}</h1>
            <p className="onboarding-subtitle">{slide.subtitle}</p>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="onboarding-footer">
        <div className="onboarding-dots">
          {slides.map((_, index) => (
            <motion.div
              key={index}
              className={`onboarding-dot ${index === current ? 'active' : ''}`}
              animate={{
                width: index === current ? 24 : 8,
                background: index === current ? '#B76E79' : '#D4D0CB',
              }}
              transition={{ duration: 0.3 }}
            />
          ))}
        </div>

        <Button variant="primary" size="lg" fullWidth onClick={handleNext}>
          {current === slides.length - 1 ? 'Get Started' : 'Next'}
        </Button>
      </div>
    </div>
  );
}
