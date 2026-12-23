/**
 * PuCampusHero
 * Shared left-panel editorial showcase for Parul University Campus Edition auth screens.
 */
import { motion } from 'framer-motion';
import avatar1 from '../../assets/pu/pu-avatar-1.webp';
import avatar2 from '../../assets/pu/pu-avatar-2.webp';
import avatar3 from '../../assets/pu/pu-avatar-3.webp';

export default function PuCampusHero({
  image,
  alt,
  headlineLead,
  headlineItalic,
  subtitle,
  activeDot = 0,
  totalDots = 4,
  animateEntrance = false,
}) {
  const Wrapper = animateEntrance ? motion.section : 'section';
  const wrapperProps = animateEntrance
    ? {
        className: 'wx-login-hero-col',
        initial: { opacity: 0, x: -24, scale: 0.985 },
        animate: { opacity: 1, x: 0, scale: 1 },
        transition: { duration: 0.75, ease: [0.16, 1, 0.3, 1] },
      }
    : { className: 'wx-login-hero-col' };

  return (
    <Wrapper {...wrapperProps}>
      <div className="wx-login-hero-frame">
        <img src={image} alt={alt} className="wx-login-hero-img" />
        <div className="wx-pu-scrim" aria-hidden="true" />

        <div className="wx-login-hero-content">
          <div aria-hidden="true" />

          {/* Bottom Editorial Story & Trust Strip */}
          <motion.div
            className="wx-pu-bottom"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15, ease: [0.2, 0, 0, 1] }}
          >
            <div className="wx-login-hero-copy">
              <h1 className="wx-login-hero-title">
                {headlineLead} <em>{headlineItalic}</em>
              </h1>
              <p className="wx-login-hero-subtitle">{subtitle}</p>
            </div>

            {/* Social Proof Row */}
            <div className="wx-pu-social-proof">
              <div className="wx-pu-avatars" aria-hidden="true">
                <img src={avatar1} alt="" />
                <img src={avatar2} alt="" />
                <img src={avatar3} alt="" />
              </div>
              <span>Trusted by 1,200+ Parul University students · PIT, PIET, PIMR &amp; more</span>
            </div>

            {/* Glass Trust Strip + Slide Dots */}
            <div className="wx-login-hero-meta">
              <div className="wx-login-trust-strip">
                <span className="wx-login-trust-item">Student-to-Student</span>
                <span className="wx-login-trust-divider" aria-hidden="true" />
                <span className="wx-login-trust-item">Safe Campus Handover</span>
                <span className="wx-login-trust-divider" aria-hidden="true" />
                <span className="wx-login-trust-item">Zero Hidden Fees</span>
              </div>

              <div className="wx-login-dots" aria-hidden="true">
                {[...Array(totalDots)].map((_, idx) => (
                  <span
                    key={idx}
                    className={`wx-login-dot ${idx === activeDot ? 'wx-login-dot--active' : ''}`}
                  />
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </Wrapper>
  );
}
