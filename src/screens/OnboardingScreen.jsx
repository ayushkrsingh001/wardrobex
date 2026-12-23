/**
 * Onboarding Screen
 * 3-slide editorial showcase adapted from Stitch Onboarding.html.
 */
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Shirt, Sparkles, ShieldCheck, ArrowRight } from 'lucide-react';
import BrandMonogram from '../components/common/BrandMonogram';
import hero1 from '../assets/login-hero.webp';
import hero2 from '../assets/signup-hero.webp';
import hero3 from '../assets/editorial-lehenga.webp';
import './LoginScreen.css';
import './OnboardingScreen.css';

const slides = [
  {
    id: 0,
    photo: hero1,
    badge: '01 · Campus Closets',
    heroTitleLead: 'Wear More.',
    heroTitleItalic: 'Spend Less.',
    heroCopy: 'Rent ethnic, fest, and formal outfits shared by fellow Parul University students.',
    highlight: 'Peer-to-Peer Campus Rentals',
    step: 'Step 01 of 03',
    panelTitle: 'Browse outfits right on campus',
    panelCopy: 'Find lehengas, kurtas, blazers, and party wear in your size with pickup at campus food courts.',
    pillarTitle: 'Campus Pickup Points',
    pillarSub: 'Main Food Court, Grenzy, Capitol Crust, Utopia, PPT & Krishna',
    Icon: Shirt,
  },
  {
    id: 1,
    photo: hero2,
    badge: '02 · Share Your Closet',
    heroTitleLead: 'Earn From',
    heroTitleItalic: 'Your Wardrobe.',
    heroCopy: 'List outfits from your hostel closet, set your daily rate and refundable deposit, and accept requests.',
    highlight: '₹0 Listing Fee',
    step: 'Step 02 of 03',
    panelTitle: 'Turn unused outfits into pocket money',
    panelCopy: 'Approve student requests, coordinate handover in chat, and keep full control over pickup timing.',
    pillarTitle: 'Hostel Delivery Option',
    pillarSub: 'Free food court pickup or optional hostel drop (+₹50)',
    Icon: Sparkles,
  },
  {
    id: 2,
    photo: hero3,
    badge: '03 · Trust & Handover',
    heroTitleLead: 'Verified',
    heroTitleItalic: 'Student Handovers.',
    heroCopy: 'ID verification, 4-digit pickup & return PINs, condition photos, and two-way reviews keep rentals transparent.',
    highlight: 'PU Student ID Verification',
    step: 'Step 03 of 03',
    panelTitle: 'Safety built into every booking',
    panelCopy: 'Snap before/after condition photos, verify handover with a 4-digit PIN, and rate each rental after completion.',
    pillarTitle: 'PIN & Photo Handover',
    pillarSub: 'Clear two-way tracking for pickup and return',
    Icon: ShieldCheck,
  },
];

export default function OnboardingScreen() {
  const navigate = useNavigate();
  const [current, setCurrent] = useState(0);
  const slide = slides[current];
  const HighlightIcon = slide.Icon;
  const isLast = current === slides.length - 1;

  const completeOnboarding = (dest = '/login') => {
    localStorage.setItem('wardrobex-onboarded', 'true');
    navigate(dest, { replace: true });
  };

  const handleNext = () => {
    if (isLast) {
      completeOnboarding('/signup');
    } else {
      setCurrent(current + 1);
    }
  };

  return (
    <main className="wx-login-page">
      {/* Left Editorial Frame */}
      <section className="wx-login-hero-col">
        <div className="wx-login-hero-frame">
          <AnimatePresence mode="wait">
            <motion.img
              key={slide.id}
              src={slide.photo}
              alt={slide.panelTitle}
              className="wx-login-hero-img"
              initial={{ opacity: 0.4, scale: 1.03 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0.4 }}
              transition={{ duration: 0.45 }}
            />
          </AnimatePresence>
          <div className="wx-login-hero-scrim" aria-hidden="true" />

          <div className="wx-login-hero-content">
            <span className="wx-login-badge">{slide.badge}</span>

            <motion.div
              key={`copy-${slide.id}`}
              className="wx-login-hero-bottom"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
            >
              <div className="wx-login-hero-copy">
                <h1 className="wx-login-hero-title">
                  {slide.heroTitleLead} <em>{slide.heroTitleItalic}</em>
                </h1>
                <p className="wx-login-hero-subtitle">{slide.heroCopy}</p>
              </div>

              <div className="wx-login-hero-meta">
                <div className="wx-onboard-hl-pill">
                  <HighlightIcon size={16} color="#C9A96E" strokeWidth={1.75} aria-hidden="true" />
                  <span>{slide.highlight}</span>
                </div>

                <div className="wx-login-dots" role="tablist" aria-label="Onboarding slides">
                  {slides.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setCurrent(idx)}
                      aria-label={`Slide ${idx + 1}`}
                      className={`wx-onboard-dot-btn ${idx === current ? 'wx-login-dot--active' : ''}`}
                      style={{
                        width: idx === current ? 24 : 6,
                        background: idx === current ? '#C9A96E' : 'rgba(250, 247, 242, 0.45)',
                      }}
                    />
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Right Stepper Panel */}
      <section className="wx-onboard-right">
        <div className="wx-login-glow" aria-hidden="true" />

        <header className="wx-onboard-topbar">
          <BrandMonogram size={32} />
          <button type="button" className="wx-onboard-skip" onClick={() => completeOnboarding('/login')}>
            Skip
          </button>
        </header>

        <div className="wx-onboard-center">
          <div>
            <span className="wx-onboard-step">{slide.step}</span>
            <h2 className="wx-onboard-heading">{slide.panelTitle}</h2>
            <p className="wx-onboard-copy">{slide.panelCopy}</p>
          </div>

          <div className="wx-onboard-pillars">
            {slides.map((s, idx) => {
              const Icon = s.Icon;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setCurrent(idx)}
                  className={`wx-onboard-pillar ${idx === current ? 'is-active' : ''}`}
                >
                  <span className="wx-onboard-pillar-icon" aria-hidden="true">
                    <Icon size={18} strokeWidth={1.75} />
                  </span>
                  <span className="wx-onboard-pillar-text">
                    <span className="wx-onboard-pillar-title">{s.pillarTitle}</span>
                    <span className="wx-onboard-pillar-sub">{s.pillarSub}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <button type="button" className="wx-login-btn-primary" onClick={handleNext}>
            <span>{isLast ? 'Create Your Account' : 'Continue'}</span>
            <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>

        <footer className="wx-onboard-footer">
          <p className="wx-login-footer-text">
            Already a member?
            <Link to="/login" className="wx-login-signup-link" onClick={() => localStorage.setItem('wardrobex-onboarded', 'true')}>
              Sign in
            </Link>
          </p>
        </footer>
      </section>
    </main>
  );
}
