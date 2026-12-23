/**
 * Home Screen
 * Curated luxury dashboard adapted from Stitch HomeDashboard.html.
 */
import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, ArrowRight, ChevronRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getListings } from '../services/listings';
import { getUserBookings } from '../services/bookings';
import { getUserWishlist } from '../services/wishlist';
import { CATEGORIES } from '../utils/constants';
import { formatDate, formatPrice } from '../utils/formatters';
import { LUXURY_EASE, SILK_SPRING, staggerContainer, VIEWPORT_ONCE } from '../utils/motion';
import { useInstallPrompt } from '../hooks/useInstallPrompt';
import { HomeInstallCard, InstallGuideSheet } from '../components/pwa/InstallUI';
import ListingCard from '../components/listing/ListingCard';
import heroSpotlight from '../assets/pu/pu-splash-hero.png';
import './HomeScreen.css';

export default function HomeScreen() {
  const { user, userData } = useAuth();
  const navigate = useNavigate();
  const {
    isInstalled,
    dismissed,
    isIOS,
    isInApp,
    inAppName,
    guideOpen,
    install,
    closeGuide,
    dismissBanner,
  } = useInstallPrompt();
  const [searchQuery, setSearchQuery] = useState('');
  const [allListings, setAllListings] = useState([]);
  const [activeCategory, setActiveCategory] = useState('all');
  const [bookings, setBookings] = useState([]);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHomeData();
  }, [user?.uid]);

  const loadHomeData = async () => {
    setLoading(true);
    try {
      const listingsPromise = getListings({}, 40);
      const bookingsPromise = user ? getUserBookings(user.uid, 'renter').catch(() => []) : Promise.resolve([]);
      const wishlistPromise = user ? getUserWishlist(user.uid).catch(() => []) : Promise.resolve([]);

      const [listingsData, bookingsData, wishlistData] = await Promise.all([
        listingsPromise,
        bookingsPromise,
        wishlistPromise,
      ]);
      setAllListings(listingsData);
      setBookings(bookingsData);
      setWishlistCount(wishlistData.length);
    } catch (error) {
      console.error('Error loading home data:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredPieces = useMemo(() => {
    const base =
      activeCategory === 'all'
        ? allListings
        : allListings.filter((item) => item.category === activeCategory);
    return base.slice(0, 8);
  }, [allListings, activeCategory]);

  const activeBookings = useMemo(
    () => bookings.filter((b) => ['pending', 'accepted', 'confirmed', 'active'].includes(b.status)),
    [bookings]
  );

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/explore?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/explore');
    }
  };

  const firstName = userData?.name?.split(' ')[0] || user?.displayName?.split(' ')[0] || 'there';
  const hour = new Date().getHours();
  const timeGreeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <main className="wx-home">
      {/* Welcome Header & Member Snapshot */}
      <section className="wx-home-welcome">
        <div>
          <p className="wx-home-eyebrow">
            {userData?.location || 'Parul University'}
          </p>
          <h1 className="wx-home-title">
            {timeGreeting}, {firstName}
          </h1>
          <p className="wx-home-subtitle">
            Browse verified student closets for Ethnic Day, Dhoom, Freshers &amp; Placements with safe on-campus handover.
          </p>
        </div>

        <div className="wx-home-snapshot">
          <div className="wx-snapshot-item">
            <span className="wx-snapshot-label">Active Rentals</span>
            <span className="wx-snapshot-value">
              {activeBookings.length} {activeBookings.length === 1 ? 'Piece' : 'Pieces'}
            </span>
          </div>
          <div className="wx-snapshot-item">
            <span className="wx-snapshot-label">Saved Wishlist</span>
            <span className="wx-snapshot-value">
              {wishlistCount} {wishlistCount === 1 ? 'Piece' : 'Pieces'}
            </span>
          </div>
          <div className="wx-snapshot-item">
            <span className="wx-snapshot-label">Curated Pieces</span>
            <span className="wx-snapshot-value">{allListings.length}</span>
          </div>
        </div>
      </section>

      {/* Featured Editorial Spotlight */}
      <motion.section
        className="wx-home-hero"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.2, 0, 0, 1] }}
      >
        <img
          src={heroSpotlight}
          alt="Parul University campus fest and runway showcase stage"
          className="wx-home-hero-img"
        />
        <div className="wx-home-hero-scrim" aria-hidden="true" />

        <div className="wx-home-hero-inner">
          <div className="wx-home-hero-copy">
            <motion.h2
              className="wx-home-hero-title"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.08, ease: LUXURY_EASE }}
            >
              The Campus <em>Fest</em> Collection
            </motion.h2>
            <motion.p
              className="wx-home-hero-desc"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.16, ease: LUXURY_EASE }}
            >
              Lehengas, sherwanis, and placement blazers shared by verified PU students—with Main Food Court, Capitol Crust &amp; Utopia pickup.
            </motion.p>

            <motion.form
              className="wx-home-hero-search"
              onSubmit={handleSearch}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.24, ease: LUXURY_EASE }}
            >
              <Search size={16} color="#6B6661" aria-hidden="true" />
              <input
                type="text"
                placeholder="Search lehengas, Dhoom outfits, blazers..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button type="submit" className="wx-home-hero-search-btn">Search</button>
            </motion.form>
          </div>

          <motion.button
            type="button"
            className="wx-home-hero-cta"
            onClick={() => navigate('/explore')}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.96 }}
            transition={{ duration: 0.4, delay: 0.3, ease: LUXURY_EASE }}
          >
            <span>Browse Fest Looks</span>
            <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
          </motion.button>
        </div>
      </motion.section>

      {/* Curated Discovery Grid */}
      <section className="wx-home-section">
        <div className="wx-home-sec-header">
          <div>
            <h2 className="wx-home-sec-title">Trending on Campus</h2>
            <p className="wx-home-sec-sub">Verified student closets across PIT, PIET, PIMR &amp; Design</p>
          </div>

          <div className="wx-pill-row" role="tablist" aria-label="Filter by category">
            <button
              type="button"
              className={`wx-pill-btn ${activeCategory === 'all' ? 'is-active' : ''}`}
              onClick={() => setActiveCategory('all')}
              style={{ position: 'relative', overflow: 'hidden' }}
            >
              {activeCategory === 'all' && (
                <motion.span
                  layoutId="home-cat-pill"
                  transition={SILK_SPRING}
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'var(--text-primary)',
                    borderRadius: '8px',
                    zIndex: 0,
                  }}
                />
              )}
              <span style={{ position: 'relative', zIndex: 1 }}>All Pieces</span>
            </button>
            {CATEGORIES.slice(0, 6).map((cat) => (
              <button
                key={cat.id}
                type="button"
                className={`wx-pill-btn ${activeCategory === cat.id ? 'is-active' : ''}`}
                onClick={() => setActiveCategory(cat.id)}
                style={{ position: 'relative', overflow: 'hidden' }}
              >
                {activeCategory === cat.id && (
                  <motion.span
                    layoutId="home-cat-pill"
                    transition={SILK_SPRING}
                    style={{
                      position: 'absolute',
                      inset: 0,
                      background: 'var(--text-primary)',
                      borderRadius: '8px',
                      zIndex: 0,
                    }}
                  />
                )}
                <span style={{ position: 'relative', zIndex: 1 }}>{cat.label}</span>
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="wx-home-grid">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="wx-skeleton-card">
                <div className="skeleton" style={{ aspectRatio: '3/4', borderRadius: 16 }} />
                <div className="skeleton" style={{ height: 14, width: '65%' }} />
                <div className="skeleton" style={{ height: 12, width: '40%' }} />
              </div>
            ))}
          </div>
        ) : filteredPieces.length > 0 ? (
          <motion.div
            key={activeCategory}
            className="wx-home-grid"
            variants={staggerContainer(0.045)}
            initial="hidden"
            animate="visible"
          >
            {filteredPieces.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </motion.div>
        ) : (
          <div className="wx-empty-panel">
            <p>No pieces in this category yet. Explore all listings or be the first to list one.</p>
          </div>
        )}
      </section>

      {/* Bottom Row: Active Rentals Table & Lend CTA */}
      <motion.section
        className="wx-home-bottom"
        initial={{ opacity: 0, y: 22 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={VIEWPORT_ONCE}
        transition={{ duration: 0.5, ease: LUXURY_EASE }}
      >
        <div className="wx-rentals-panel">
          <div className="wx-home-sec-header">
            <div>
              <h2 className="wx-home-sec-title" style={{ fontSize: 24 }}>Your Campus Rentals</h2>
              <p className="wx-home-sec-sub">Safe on-campus handover at Main Food Court, Grenzy, Capitol Crust, Utopia, PPT &amp; Krishna Food Court</p>
            </div>
            <button type="button" className="wx-home-see-all" onClick={() => navigate('/profile')}>
              <span>View all rentals</span>
              <ChevronRight size={15} />
            </button>
          </div>

          {activeBookings.length > 0 ? (
            <div className="wx-rentals-table-wrap">
              <table className="wx-rentals-table">
                <thead>
                  <tr>
                    <th>Piece</th>
                    <th>Rental Window</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {activeBookings.slice(0, 4).map((b) => (
                    <tr key={b.id} onClick={() => navigate('/profile')} style={{ cursor: 'pointer' }}>
                      <td>
                        <div style={{ fontWeight: 500 }}>{b.listingTitle || `Booking #${b.id.slice(0, 6)}`}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                          {b.ownerName ? `Owner: ${b.ownerName}` : 'Campus Rental'}
                        </div>
                      </td>
                      <td style={{ color: 'var(--text-muted)', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>
                        {b.startDate && b.endDate ? `${formatDate(b.startDate)} – ${formatDate(b.endDate)}` : '—'}
                      </td>
                      <td>
                        <span className="wx-rental-status-pill">{b.status}</span>
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: 600, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>
                        {formatPrice(b.totalAmount || b.amount || 0)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="wx-empty-panel">
              You don&apos;t have any active rentals yet. Discover curated outfits in Explore.
            </div>
          )}
        </div>

        <aside className="wx-lend-card">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <p className="wx-home-eyebrow" style={{ margin: 0 }}>Lend From Your Hostel Closet</p>
            <h2 className="wx-home-sec-title" style={{ fontSize: 26 }}>Earn Between Semesters</h2>
            <p>
              Turn your Ethnic Day, Dhoom, and placement outfits into weekly pocket money with verified PU student IDs and refundable deposits.
            </p>
          </div>
          <button type="button" className="wx-lend-cta" onClick={() => navigate('/listing/new')}>
            <span>List an Outfit</span>
            <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
          </button>
        </aside>
      </motion.section>

      <HomeInstallCard
        visible={!isInstalled && !dismissed && !loading}
        onInstall={install}
        onDismiss={dismissBanner}
      />

      <InstallGuideSheet
        open={guideOpen}
        onClose={closeGuide}
        isIOS={isIOS}
        isInApp={isInApp}
        inAppName={inAppName}
      />

      <div style={{ height: 'calc(var(--bottom-nav-height) + 16px)' }} />
    </main>
  );
}
