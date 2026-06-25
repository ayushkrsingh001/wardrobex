/**
 * Home Screen
 * The main landing page — hero search, categories, featured, trending, recent.
 */
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, MapPin, ChevronRight, Sparkles, TrendingUp, Clock, Crown } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getListings } from '../services/listings';
import { CATEGORIES } from '../utils/constants';
import ListingCard from '../components/listing/ListingCard';
import './HomeScreen.css';

const stagger = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
};

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

const HERO_IMAGES = [
  "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?q=80&w=2070",
  "https://images.unsplash.com/photo-1524041255072-7da0525d6b34?q=80&w=2070",
  "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?q=80&w=2070",
  "https://images.unsplash.com/photo-1469334031218-e382a71b716b?q=80&w=2070",
  "https://images.unsplash.com/photo-1445205170230-053b83016050?q=80&w=2070",
  "https://images.unsplash.com/photo-1496747611176-843222e1e57c?q=80&w=2070",
  "https://images.unsplash.com/photo-1492707892479-7bc8d5a4ee93?q=80&w=2070",
  "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=2070",
  "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=2070",
  "https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=2070"
];

export default function HomeScreen() {
  const { userData } = useAuth();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [featured, setFeatured] = useState([]);
  const [trending, setTrending] = useState([]);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    loadHomeData();
    
    // Rotating hero image interval
    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % HERO_IMAGES.length);
    }, 4500);
    
    return () => clearInterval(interval);
  }, []);

  const loadHomeData = async () => {
    try {
      const allListings = await getListings({}, 40);

      // Featured: highest rated
      const sortedByRating = [...allListings].sort((a, b) => (b.averageRating || 0) - (a.averageRating || 0));
      setFeatured(sortedByRating.slice(0, 8));

      // Trending: most viewed
      const sortedByViews = [...allListings].sort((a, b) => (b.views || 0) - (a.views || 0));
      setTrending(sortedByViews.slice(0, 8));

      // Recent: newest
      setRecent(allListings.slice(0, 8));
    } catch (error) {
      console.error('Error loading home data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/explore?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  const greetingName = userData?.name?.split(' ')[0] || 'there';

  return (
    <div className="home-screen">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-bg" />
        <div className="hero-content page-container">
          <div className="hero-grid">
            <div className="hero-text-content">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                <p className="hero-greeting">Hello, {greetingName} ✨</p>
                <h1 className="hero-title">
                  Find Your Perfect <br />
                  <span className="hero-title-accent">Outfit</span>
                </h1>
                <p className="hero-subtitle">
                  Rent designer dresses, luxury accessories, and exclusive fashion pieces for a fraction of the retail price.
                </p>
              </motion.div>

              <motion.form
                className="hero-search"
                onSubmit={handleSearch}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.15 }}
              >
                <div className="hero-search-bar">
                  <Search size={20} className="hero-search-icon" />
                  <input
                    type="text"
                    placeholder="Search dresses, brands, occasions..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="hero-search-input"
                  />
                  <button type="button" className="hero-location-btn">
                    <MapPin size={18} />
                  </button>
                </div>
              </motion.form>

              <motion.div 
                className="hero-features"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
              >
                <p className="hero-feature-text">
                  Step into a world of endless fashion possibilities. Discover authentic luxury pieces and elevate your wardrobe instantly.
                </p>
                <div className="feature-badges">
                  <span className="feature-badge"><Sparkles size={14} /> Curated Styles</span>
                  <span className="feature-badge"><Crown size={14} /> 100% Authentic</span>
                </div>
              </motion.div>
            </div>

            <motion.div
              className="hero-image-wrapper"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              <AnimatePresence mode="popLayout">
                <motion.img 
                  key={currentImageIndex}
                  src={HERO_IMAGES[currentImageIndex]} 
                  alt="Luxury Fashion" 
                  className="hero-image"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 1.2, ease: "easeInOut" }}
                />
              </AnimatePresence>
              <div className="hero-image-backdrop" />
              <div className="hero-floating-badge">
                <Crown size={16} className="badge-icon" />
                <span>Designer Collection</span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="home-section page-container">
        <div className="section-header">
          <h2>Browse Categories</h2>
          <button onClick={() => navigate('/explore')} className="see-all-btn">
            See All <ChevronRight size={16} />
          </button>
        </div>
        <motion.div
          className="categories-scroll horizontal-scroll"
          variants={stagger}
          initial="hidden"
          animate="show"
        >
          {CATEGORIES.map((cat) => (
            <motion.button
              key={cat.id}
              className="category-chip"
              variants={fadeUp}
              whileHover={{ y: -4 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate(`/explore?category=${cat.id}`)}
            >
              <span className="category-emoji">{cat.icon}</span>
              <span className="category-label">{cat.label}</span>
            </motion.button>
          ))}
        </motion.div>
      </section>

      {/* Featured Dresses */}
      <section className="home-section page-container">
        <div className="section-header">
          <h2><Sparkles size={20} className="section-icon" /> Featured</h2>
          <button onClick={() => navigate('/explore')} className="see-all-btn">
            See All <ChevronRight size={16} />
          </button>
        </div>
        {loading ? (
          <div className="listing-grid grid-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="skeleton-card">
                <div className="skeleton" style={{ aspectRatio: '3/4', borderRadius: 'var(--radius-lg)' }} />
                <div className="skeleton" style={{ height: 16, width: '70%', marginTop: 12 }} />
                <div className="skeleton" style={{ height: 12, width: '50%', marginTop: 8 }} />
              </div>
            ))}
          </div>
        ) : featured.length > 0 ? (
          <motion.div className="listing-grid grid-4" variants={stagger} initial="hidden" animate="show">
            {featured.map((listing) => (
              <motion.div key={listing.id} variants={fadeUp}>
                <ListingCard listing={listing} />
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <div className="empty-section">
            <p>No featured listings yet. Be the first to list!</p>
          </div>
        )}
      </section>

      {/* Trending */}
      <section className="home-section page-container">
        <div className="section-header">
          <h2><TrendingUp size={20} className="section-icon" /> Trending</h2>
          <button onClick={() => navigate('/explore')} className="see-all-btn">
            See All <ChevronRight size={16} />
          </button>
        </div>
        {!loading && trending.length > 0 && (
          <div className="horizontal-scroll">
            {trending.map((listing) => (
              <div key={listing.id} className="trending-card-wrapper">
                <ListingCard listing={listing} />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Recently Added */}
      <section className="home-section page-container">
        <div className="section-header">
          <h2><Clock size={20} className="section-icon" /> Recently Added</h2>
          <button onClick={() => navigate('/explore')} className="see-all-btn">
            See All <ChevronRight size={16} />
          </button>
        </div>
        {!loading && recent.length > 0 && (
          <motion.div className="listing-grid grid-4" variants={stagger} initial="hidden" animate="show">
            {recent.map((listing) => (
              <motion.div key={listing.id} variants={fadeUp}>
                <ListingCard listing={listing} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </section>

      {/* CTA Banner */}
      <section className="home-section page-container">
        <motion.div
          className="cta-banner"
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <div className="cta-content">
            <Crown size={28} className="cta-icon" />
            <h2 className="cta-title">Earn from Your Wardrobe</h2>
            <p className="cta-subtitle">
              List your premium outfits and start earning today. It's free to get started.
            </p>
            <motion.button
              className="cta-button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate('/listing/new')}
            >
              Start Listing
            </motion.button>
          </div>
        </motion.div>
      </section>

      {/* Bottom spacer for nav */}
      <div style={{ height: 'calc(var(--bottom-nav-height) + var(--space-xl))' }} />
    </div>
  );
}
