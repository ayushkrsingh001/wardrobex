/**
 * Explore Screen
 * Full search with filters, grid/list view, infinite scroll.
 */
import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, SlidersHorizontal, X, Grid3X3, List } from 'lucide-react';
import { getListings } from '../services/listings';
import { CATEGORIES, GENDERS, SIZES, CONDITIONS } from '../utils/constants';
import { useDebounce } from '../hooks/useDebounce';
import ListingCard from '../components/listing/ListingCard';
import Button from '../components/common/Button';
import './ExploreScreen.css';

export default function ExploreScreen() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState('grid');

  const [filters, setFilters] = useState({
    category: searchParams.get('category') || '',
    gender: '',
    size: '',
    condition: '',
    minPrice: '',
    maxPrice: '',
  });

  const debouncedSearch = useDebounce(searchQuery, 400);

  const loadListings = useCallback(async () => {
    setLoading(true);
    try {
      const activeFilters = { ...filters };
      if (debouncedSearch) activeFilters.search = debouncedSearch;
      // Remove empty filter values
      Object.keys(activeFilters).forEach(key => {
        if (!activeFilters[key]) delete activeFilters[key];
      });
      if (activeFilters.minPrice) activeFilters.minPrice = Number(activeFilters.minPrice);
      if (activeFilters.maxPrice) activeFilters.maxPrice = Number(activeFilters.maxPrice);

      const results = await getListings(activeFilters, 40);
      setListings(results);
    } catch (error) {
      console.error('Error loading listings:', error);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, filters]);

  useEffect(() => {
    loadListings();
  }, [loadListings]);

  const clearFilters = () => {
    setFilters({ category: '', gender: '', size: '', condition: '', minPrice: '', maxPrice: '' });
    setSearchQuery('');
    setSearchParams({});
  };

  const activeFilterCount = Object.values(filters).filter(v => v).length;

  return (
    <div className="explore-screen">
      <div className="explore-header page-container">
        <div className="explore-search-row">
          <div className="explore-search-bar">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search dresses, brands..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} className="search-clear">
                <X size={16} />
              </button>
            )}
          </div>
          <button
            className={`filter-toggle-btn ${showFilters ? 'active' : ''}`}
            onClick={() => setShowFilters(!showFilters)}
          >
            <SlidersHorizontal size={18} />
            {activeFilterCount > 0 && <span className="filter-badge">{activeFilterCount}</span>}
          </button>
        </div>

        {/* Quick category chips */}
        <div className="explore-chips horizontal-scroll">
          {CATEGORIES.slice(0, 8).map((cat) => (
            <button
              key={cat.id}
              className={`explore-chip ${filters.category === cat.id ? 'active' : ''}`}
              onClick={() => setFilters({ ...filters, category: filters.category === cat.id ? '' : cat.id })}
            >
              {cat.icon} {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Filter Panel */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            className="filter-panel page-container"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="filter-grid">
              <div className="filter-group">
                <label>Gender</label>
                <div className="filter-options">
                  {GENDERS.map(g => (
                    <button
                      key={g.id}
                      className={`filter-option ${filters.gender === g.id ? 'active' : ''}`}
                      onClick={() => setFilters({ ...filters, gender: filters.gender === g.id ? '' : g.id })}
                    >
                      {g.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="filter-group">
                <label>Size</label>
                <div className="filter-options">
                  {SIZES.map(s => (
                    <button
                      key={s}
                      className={`filter-option ${filters.size === s ? 'active' : ''}`}
                      onClick={() => setFilters({ ...filters, size: filters.size === s ? '' : s })}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div className="filter-group">
                <label>Condition</label>
                <div className="filter-options">
                  {CONDITIONS.map(c => (
                    <button
                      key={c.id}
                      className={`filter-option ${filters.condition === c.id ? 'active' : ''}`}
                      onClick={() => setFilters({ ...filters, condition: filters.condition === c.id ? '' : c.id })}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="filter-group">
                <label>Price Range (₹/day)</label>
                <div className="filter-price-row">
                  <input
                    type="number" placeholder="Min"
                    value={filters.minPrice}
                    onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
                  />
                  <span>—</span>
                  <input
                    type="number" placeholder="Max"
                    value={filters.maxPrice}
                    onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
                  />
                </div>
              </div>
            </div>

            <div className="filter-actions">
              <Button variant="ghost" size="sm" onClick={clearFilters}>Clear All</Button>
              <Button variant="primary" size="sm" onClick={() => setShowFilters(false)}>Apply</Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Results */}
      <div className="explore-results page-container">
        <div className="results-header">
          <p className="results-count">
            {loading ? 'Searching...' : `${listings.length} items found`}
          </p>
          <div className="view-toggle">
            <button className={viewMode === 'grid' ? 'active' : ''} onClick={() => setViewMode('grid')}>
              <Grid3X3 size={18} />
            </button>
            <button className={viewMode === 'list' ? 'active' : ''} onClick={() => setViewMode('list')}>
              <List size={18} />
            </button>
          </div>
        </div>

        {loading ? (
          <div className={`listing-grid ${viewMode === 'grid' ? 'grid-4' : 'grid-2'}`}>
            {[...Array(8)].map((_, i) => (
              <div key={i} className="skeleton-card">
                <div className="skeleton" style={{ aspectRatio: '3/4', borderRadius: 'var(--radius-lg)' }} />
                <div className="skeleton" style={{ height: 16, width: '70%', marginTop: 12 }} />
                <div className="skeleton" style={{ height: 12, width: '50%', marginTop: 8 }} />
              </div>
            ))}
          </div>
        ) : listings.length > 0 ? (
          <motion.div
            className={`listing-grid ${viewMode === 'grid' ? 'grid-4' : 'grid-2'}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {listings.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </motion.div>
        ) : (
          <div className="empty-section">
            <p style={{ fontSize: '3rem', marginBottom: 'var(--space-md)' }}>👗</p>
            <h3>No listings found</h3>
            <p>Try adjusting your filters or search term</p>
          </div>
        )}
      </div>

      <div style={{ height: 'calc(var(--bottom-nav-height) + var(--space-xl))' }} />
    </div>
  );
}
