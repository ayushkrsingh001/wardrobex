/**
 * Explore Screen
 * Curated marketplace with sidebar filters adapted from Stitch ExploreMarketplace.html.
 */
import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, SlidersHorizontal, X, Grid3X3, List, Shirt } from 'lucide-react';
import { SILK_SPRING, staggerContainer } from '../utils/motion';
import { getListings } from '../services/listings';
import { CATEGORIES, GENDERS, SIZES, CONDITIONS } from '../utils/constants';
import { useDebounce } from '../hooks/useDebounce';
import ListingCard from '../components/listing/ListingCard';
import './ExploreScreen.css';

export default function ExploreScreen() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);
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
      Object.keys(activeFilters).forEach((key) => {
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

  const activeEntries = Object.entries(filters).filter(([, v]) => v);
  const activeFilterCount = activeEntries.length;

  return (
    <main className="wx-explore">
      {/* Header & Controls */}
      <section className="wx-explore-header">
        <div className="wx-explore-title-row">
          <div>
            <h1 className="wx-home-title">Campus Closet Marketplace</h1>
            <p className="wx-home-subtitle">
              {loading
                ? 'Curating verified campus looks...'
                : `${listings.length} verified student ${listings.length === 1 ? 'outfit' : 'outfits'} across PIT, PIET, PIMR & Design — ready for on-campus handover.`}
            </p>
          </div>

          <div className="wx-explore-controls">
            <button
              type="button"
              className={`wx-filter-toggle ${showFiltersMobile ? 'is-active' : ''}`}
              onClick={() => setShowFiltersMobile(!showFiltersMobile)}
            >
              <SlidersHorizontal size={15} />
              <span>Filters</span>
              {activeFilterCount > 0 && <span className="wx-filter-badge">{activeFilterCount}</span>}
            </button>

            <div className="wx-view-switch">
              <button
                type="button"
                aria-label="Grid view"
                className={`wx-view-btn ${viewMode === 'grid' ? 'is-active' : ''}`}
                onClick={() => setViewMode('grid')}
              >
                <Grid3X3 size={16} />
              </button>
              <button
                type="button"
                aria-label="List view"
                className={`wx-view-btn ${viewMode === 'list' ? 'is-active' : ''}`}
                onClick={() => setViewMode('list')}
              >
                <List size={16} />
              </button>
            </div>
          </div>
        </div>

        {/* Search Input */}
        <div className="wx-explore-search">
          <Search size={17} color="var(--text-muted)" aria-hidden="true" />
          <input
            type="search"
            placeholder="Search lehengas, Dhoom outfits, placement blazers, hostel pickup..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex' }}
            >
              <X size={16} />
            </button>
          )}
        </div>

        {/* Quick Category Chips */}
        <div className="wx-pill-row" role="tablist" aria-label="Categories">
          <button
            type="button"
            className={`wx-pill-btn ${!filters.category ? 'is-active' : ''}`}
            onClick={() => setFilters({ ...filters, category: '' })}
            style={{ position: 'relative', overflow: 'hidden' }}
          >
            {!filters.category && (
              <motion.span
                layoutId="explore-cat-pill"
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
            <span style={{ position: 'relative', zIndex: 1 }}>All</span>
          </button>
          {CATEGORIES.slice(0, 9).map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`wx-pill-btn ${filters.category === cat.id ? 'is-active' : ''}`}
              onClick={() => setFilters({ ...filters, category: filters.category === cat.id ? '' : cat.id })}
              style={{ position: 'relative', overflow: 'hidden' }}
            >
              {filters.category === cat.id && (
                <motion.span
                  layoutId="explore-cat-pill"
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
      </section>

      {/* Sidebar + Grid */}
      <div className="wx-explore-layout">
        <aside className={`wx-filter-sidebar ${!showFiltersMobile ? 'is-hidden-mobile' : ''}`}>
          <div className="wx-filter-group">
            <span className="wx-filter-label">Gender</span>
            <div className="wx-filter-options">
              {GENDERS.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  className={`wx-filter-chip ${filters.gender === g.id ? 'is-active' : ''}`}
                  onClick={() => setFilters({ ...filters, gender: filters.gender === g.id ? '' : g.id })}
                >
                  {g.label}
                </button>
              ))}
            </div>
          </div>

          <div className="wx-filter-group">
            <span className="wx-filter-label">Size</span>
            <div className="wx-size-grid">
              {SIZES.map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`wx-size-btn ${filters.size === s ? 'is-active' : ''}`}
                  style={s === 'Free Size' ? { gridColumn: 'span 2' } : undefined}
                  onClick={() => setFilters({ ...filters, size: filters.size === s ? '' : s })}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="wx-filter-group">
            <span className="wx-filter-label">Condition</span>
            <div className="wx-filter-options">
              {CONDITIONS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`wx-filter-chip ${filters.condition === c.id ? 'is-active' : ''}`}
                  onClick={() => setFilters({ ...filters, condition: filters.condition === c.id ? '' : c.id })}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          <div className="wx-filter-group">
            <span className="wx-filter-label">Price Range (₹/day)</span>
            <div className="wx-price-inputs">
              <input
                type="number"
                placeholder="Min ₹"
                value={filters.minPrice}
                onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
              />
              <input
                type="number"
                placeholder="Max ₹"
                value={filters.maxPrice}
                onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
              />
            </div>
          </div>

          <div className="wx-filter-footer">
            <button type="button" className="wx-clear-btn" onClick={clearFilters}>Clear All</button>
            <button type="button" className="wx-apply-btn" onClick={() => setShowFiltersMobile(false)}>Apply Filters</button>
          </div>
        </aside>

        <div>
          {activeEntries.length > 0 && (
            <div className="wx-active-tags">
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Active:</span>
              {activeEntries.map(([key, value]) => (
                <button
                  key={key}
                  type="button"
                  className="wx-active-tag"
                  onClick={() => setFilters({ ...filters, [key]: '' })}
                >
                  <span style={{ textTransform: 'capitalize' }}>{key}: {value}</span>
                  <X size={12} />
                </button>
              ))}
            </div>
          )}

          {loading ? (
            <div className={`wx-explore-grid ${viewMode === 'list' ? 'is-list' : ''}`}>
              {[...Array(6)].map((_, i) => (
                <div key={i} className="wx-skeleton-card">
                  <div className="skeleton" style={{ aspectRatio: '3/4', borderRadius: 16 }} />
                  <div className="skeleton" style={{ height: 14, width: '65%' }} />
                  <div className="skeleton" style={{ height: 12, width: '40%' }} />
                </div>
              ))}
            </div>
          ) : listings.length > 0 ? (
            <motion.div
              key={`${filters.category}-${viewMode}`}
              className={`wx-explore-grid ${viewMode === 'list' ? 'is-list' : ''}`}
              variants={staggerContainer(0.04)}
              initial="hidden"
              animate="visible"
            >
              {listings.map((listing) => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
            </motion.div>
          ) : (
            <div className="wx-explore-empty">
              <Shirt size={36} strokeWidth={1.25} color="var(--accent-gold-dark)" />
              <h3>No pieces match your filters</h3>
              <p>Try adjusting your search term or resetting active filters.</p>
              <button type="button" className="wx-apply-btn" onClick={clearFilters}>Reset Filters</button>
            </div>
          )}
        </div>
      </div>

      <div style={{ height: 'calc(var(--bottom-nav-height) + 16px)' }} />
    </main>
  );
}
