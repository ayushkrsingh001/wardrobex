/**
 * WardrobeX PU Admin Console (/admin & /admin/verifications)
 * Adapted directly from Stitch screens/pu-admin/PUAdminConsole.html
 * Warm Alabaster + Soft Ivory + Deep Obsidian + Champagne Gold luxury editorial theme,
 * standalone from student Navbar & BottomNav, connected 100% to live Firestore.
 */
import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { modalBackdrop, modalPanel, toastVariants, SILK_SPRING } from '../utils/motion';
import {
  LayoutDashboard, ShieldCheck, Flag, Users, ShoppingBag,
  LogOut, ExternalLink, RefreshCw, Search, CheckCircle2,
  XCircle, Trash2, Menu, X, AlertTriangle, ZoomIn
} from 'lucide-react';
import {
  collection, getDocs, doc, updateDoc, deleteDoc, serverTimestamp
} from 'firebase/firestore';
import { db } from '../services/firebase';
import { useAuth } from '../context/AuthContext';
import { logout } from '../services/auth';
import { createNotification } from '../services/notifications';
import { formatPrice } from '../utils/formatters';
import { getTrustTier, PU_INSTITUTE_GROUPS, PU_HANDOVER_SPOTS } from '../utils/trust';
import BrandMonogram from '../components/common/BrandMonogram';
import './AdminVerificationsScreen.css';

const ADMIN_EMAILS = (import.meta.env.VITE_ADMIN_EMAILS || '')
  .split(',')
  .map((s) => s.trim().toLowerCase())
  .filter(Boolean);

export default function AdminVerificationsScreen({ initialSection = 'verifications' }) {
  const { user, userData } = useAuth();
  const navigate = useNavigate();

  const [section, setSection] = useState(initialSection);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [requests, setRequests] = useState([]);
  const [reports, setReports] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [listings, setListings] = useState([]);

  const [verifyFilter, setVerifyFilter] = useState('pending');
  const [reportFilter, setReportFilter] = useState('open');
  const [tierFilter, setTierFilter] = useState('all');
  const [instituteFilter, setInstituteFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [rejectReasons, setRejectReasons] = useState({});
  const [resolutionNotes, setResolutionNotes] = useState({});

  const [proofModal, setProofModal] = useState(null); // { url, caption }
  const [toast, setToast] = useState('');

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [processingId, setProcessingId] = useState(null);
  const [error, setError] = useState('');

  const isAdmin =
    Boolean(userData?.isAdmin) ||
    Boolean(user?.email && ADMIN_EMAILS.includes(user.email.toLowerCase()));

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? '' : curr));
    }, 3200);
  };

  const loadAll = async (isManual = false) => {
    if (!isAdmin) {
      setLoading(false);
      return;
    }
    if (isManual) setRefreshing(true);
    else setLoading(true);
    setError('');

    try {
      const [reqRes, repRes, userRes, listRes] = await Promise.allSettled([
        getDocs(collection(db, 'verificationRequests')),
        getDocs(collection(db, 'reports')),
        getDocs(collection(db, 'users')),
        getDocs(collection(db, 'listings')),
      ]);

      const warnings = [];

      if (reqRes.status === 'fulfilled') {
        const list = [];
        reqRes.value.forEach((d) => list.push({ id: d.id, ...d.data() }));
        list.sort((a, b) => (b.submittedAt?.toMillis?.() || 0) - (a.submittedAt?.toMillis?.() || 0));
        setRequests(list);
      } else {
        warnings.push('verificationRequests');
      }

      if (repRes.status === 'fulfilled') {
        const list = [];
        repRes.value.forEach((d) => list.push({ id: d.id, ...d.data() }));
        list.sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
        setReports(list);
      } else {
        warnings.push('reports');
      }

      if (userRes.status === 'fulfilled') {
        const list = [];
        userRes.value.forEach((d) => list.push({ id: d.id, ...d.data() }));
        setUsersList(list);
      } else {
        warnings.push('users');
      }

      if (listRes.status === 'fulfilled') {
        const list = [];
        listRes.value.forEach((d) => list.push({ id: d.id, ...d.data() }));
        list.sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
        setListings(list);
      } else {
        warnings.push('listings');
      }

      if (warnings.length > 0) {
        setError(`Some collections require admin Firestore permissions (${warnings.join(', ')}). Publish firestore.rules and set isAdmin: true on your user document.`);
      } else if (isManual) {
        showToast('Live Firestore data synced');
      }
    } catch (err) {
      setError(err.message || 'Failed to load admin data.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadAll(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin]);

  const handleDecision = async (req, status) => {
    setProcessingId(req.id);
    setError('');
    try {
      const reason =
        status === 'rejected'
          ? (rejectReasons[req.id] || 'ID card photo was unclear. Please re-upload clearly.').trim()
          : '';

      await updateDoc(doc(db, 'verificationRequests', req.id), {
        status,
        rejectionReason: reason,
        reviewedAt: serverTimestamp(),
        reviewedBy: user.uid,
      });

      await updateDoc(doc(db, 'users', req.id), {
        verified: status === 'approved',
        verificationStatus: status,
        verificationNote: reason,
      });

      await createNotification(req.id, {
        type: `verification_${status}`,
        title: status === 'approved' ? 'Gold Shield Approved 🎉' : 'ID Verification Update',
        message:
          status === 'approved'
            ? 'Your Parul University Student ID is verified! You can now rent outfits and lend on campus.'
            : `Your verification was rejected: ${reason}`,
      });

      setRequests((prev) =>
        prev.map((item) =>
          item.id === req.id ? { ...item, status, rejectionReason: reason } : item
        )
      );
      setUsersList((prev) =>
        prev.map((u) =>
          u.id === req.id ? { ...u, verified: status === 'approved', verificationStatus: status } : u
        )
      );
      showToast(status === 'approved' ? `Gold Shield approved for ${req.name}` : `Verification rejected for ${req.name}`);
    } catch (err) {
      setError(err.message || 'Failed to update verification status.');
    } finally {
      setProcessingId(null);
    }
  };

  const handleToggleVerifyUser = async (targetUser) => {
    setProcessingId(targetUser.id);
    setError('');
    try {
      const next = !targetUser.verified;
      await updateDoc(doc(db, 'users', targetUser.id), {
        verified: next,
        verificationStatus: next ? 'approved' : 'none',
      });
      setUsersList((prev) =>
        prev.map((u) => (u.id === targetUser.id ? { ...u, verified: next } : u))
      );
      showToast(next ? `Granted Gold Shield to ${targetUser.name}` : `Revoked Gold Shield from ${targetUser.name}`);
    } catch (err) {
      setError(err.message || 'Could not update user verification flag.');
    } finally {
      setProcessingId(null);
    }
  };

  const handleResolveReport = async (report, nextStatus) => {
    setProcessingId(report.id);
    setError('');
    try {
      const note = (resolutionNotes[report.id] || '').trim();
      await updateDoc(doc(db, 'reports', report.id), {
        status: nextStatus,
        resolutionNote: note,
        reviewedBy: user.uid,
        reviewedAt: serverTimestamp(),
      });
      setReports((prev) =>
        prev.map((r) => (r.id === report.id ? { ...r, status: nextStatus, resolutionNote: note } : r))
      );
      showToast(`Case #${report.id.slice(0, 8).toUpperCase()} marked resolved`);
    } catch (err) {
      setError(err.message || 'Could not update report status.');
    } finally {
      setProcessingId(null);
    }
  };

  const handleDeleteListing = async (listing) => {
    if (!window.confirm(`Remove listing "${listing.title}" from WardrobeX?`)) return;
    setProcessingId(listing.id);
    setError('');
    try {
      await deleteDoc(doc(db, 'listings', listing.id));
      setListings((prev) => prev.filter((l) => l.id !== listing.id));
      showToast(`Removed listing "${listing.title}"`);
    } catch (err) {
      setError(err.message || 'Could not delete listing.');
    } finally {
      setProcessingId(null);
    }
  };

  const handleAdminLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const pendingCount = useMemo(
    () => requests.filter((r) => (r.status || 'pending') === 'pending').length,
    [requests]
  );
  const openReportsCount = useMemo(
    () => reports.filter((r) => (r.status || 'open') === 'open').length,
    [reports]
  );
  const verifiedUsersCount = useMemo(
    () => usersList.filter((u) => Boolean(u.verified)).length,
    [usersList]
  );

  // Live Top Handover Spots breakdown from real Firestore listings
  const handoverSpotStats = useMemo(() => {
    const counts = {};
    PU_HANDOVER_SPOTS.forEach((spot) => { counts[spot] = 0; });
    listings.forEach((l) => {
      const spot = l.location && counts[l.location] !== undefined ? l.location : 'Main Food Court';
      counts[spot] = (counts[spot] || 0) + 1;
    });
    const total = listings.length || 1;
    return PU_HANDOVER_SPOTS.map((spot) => ({
      spot,
      count: counts[spot],
      pct: listings.length > 0 ? Math.round((counts[spot] / total) * 100) : 0,
    })).sort((a, b) => b.count - a.count);
  }, [listings]);

  // Live Institute Distribution from real Firestore users & listings
  const instituteStats = useMemo(() => {
    const map = {};
    usersList.forEach((u) => {
      if (!u.institute) return;
      if (!map[u.institute]) map[u.institute] = { institute: u.institute, verified: 0, total: 0, listings: 0 };
      map[u.institute].total += 1;
      if (u.verified) map[u.institute].verified += 1;
    });
    listings.forEach((l) => {
      if (!l.institute) return;
      if (!map[l.institute]) map[l.institute] = { institute: l.institute, verified: 0, total: 0, listings: 0 };
      map[l.institute].listings += 1;
    });
    return Object.values(map)
      .sort((a, b) => (b.listings + b.verified) - (a.listings + a.verified))
      .slice(0, 6);
  }, [usersList, listings]);

  const q = searchQuery.trim().toLowerCase();

  const filteredRequests = useMemo(() => {
    return requests.filter((r) => {
      if ((r.status || 'pending') !== verifyFilter) return false;
      if (instituteFilter !== 'all' && r.institute !== instituteFilter) return false;
      if (!q) return true;
      return (
        (r.name || '').toLowerCase().includes(q) ||
        (r.email || '').toLowerCase().includes(q) ||
        (r.enrollmentNo || '').toLowerCase().includes(q) ||
        (r.institute || '').toLowerCase().includes(q) ||
        (r.hostel || '').toLowerCase().includes(q)
      );
    });
  }, [requests, verifyFilter, instituteFilter, q]);

  const filteredReports = useMemo(() => {
    return reports.filter((r) => {
      const st = (r.status || 'open').toLowerCase();
      if (reportFilter !== 'all' && st !== reportFilter) return false;
      if (!q) return true;
      return (
        (r.reason || '').toLowerCase().includes(q) ||
        (r.reporterName || '').toLowerCase().includes(q) ||
        (r.targetName || '').toLowerCase().includes(q) ||
        (r.details || '').toLowerCase().includes(q) ||
        (r.id || '').toLowerCase().includes(q)
      );
    });
  }, [reports, reportFilter, q]);

  const userTierCounts = useMemo(() => {
    const counts = { all: usersList.length, 'Top Lender': 0, 'ID Verified': 0, Basic: 0 };
    usersList.forEach((u) => {
      const t = getTrustTier(u).shortLabel;
      counts[t] = (counts[t] || 0) + 1;
    });
    return counts;
  }, [usersList]);

  const filteredUsers = useMemo(() => {
    return usersList.filter((u) => {
      const tierLabel = getTrustTier(u).shortLabel;
      if (tierFilter !== 'all' && tierLabel !== tierFilter) return false;
      if (instituteFilter !== 'all' && u.institute !== instituteFilter) return false;
      if (!q) return true;
      return (
        (u.name || '').toLowerCase().includes(q) ||
        (u.email || '').toLowerCase().includes(q) ||
        (u.enrollmentNo || '').toLowerCase().includes(q) ||
        (u.hostel || '').toLowerCase().includes(q) ||
        (u.institute || '').toLowerCase().includes(q)
      );
    });
  }, [usersList, tierFilter, instituteFilter, q]);

  const filteredListings = useMemo(() => {
    if (!q) return listings;
    return listings.filter(
      (l) =>
        (l.title || '').toLowerCase().includes(q) ||
        (l.ownerName || '').toLowerCase().includes(q) ||
        (l.location || '').toLowerCase().includes(q)
    );
  }, [listings, q]);

  if (!isAdmin) {
    return (
      <div className="wx-admin-restricted">
        <div className="wx-admin-restricted-card">
          <BrandMonogram size={56} showWordmark={false} />
          <h1>Restricted Admin Console</h1>
          <p>
            Signed in as <strong>{user?.email || 'Guest'}</strong>. This private moderation desk is reserved for authorized WardrobeX Parul University administrators.
          </p>
          <p>
            Set <code>isAdmin: true</code> on your document in Firestore <code>users/{user?.uid || 'uid'}</code> to enable access.
          </p>
          <div style={{ display: 'flex', gap: 10, marginTop: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
            <button type="button" className="wx-admin-btn" onClick={() => navigate('/home')}>
              Back to Marketplace
            </button>
            <button type="button" className="wx-admin-btn wx-admin-btn--crimson" onClick={handleAdminLogout}>
              <LogOut size={14} /> Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'verifications', label: 'ID Verifications', icon: ShieldCheck, badge: pendingCount },
    { id: 'reports', label: 'Safety Reports', icon: Flag, badge: openReportsCount, danger: true },
    { id: 'users', label: 'Users Directory', icon: Users },
    { id: 'listings', label: 'Listings Monitor', icon: ShoppingBag },
  ];

  const sectionTitles = {
    overview: 'Command Overview',
    verifications: 'Student ID Verifications',
    reports: 'Safety & Moderation Reports',
    users: 'Users Directory',
    listings: 'Listings Monitor',
  };

  const selectSection = (id) => {
    setSection(id);
    setSearchQuery('');
    setMobileMenuOpen(false);
  };

  return (
    <div className="wx-admin-root">
      <div
        className={`wx-admin-drawer-backdrop ${mobileMenuOpen ? 'is-open' : ''}`}
        onClick={() => setMobileMenuOpen(false)}
      />

      {/* Left Fixed Editorial Sidebar */}
      <aside className={`wx-admin-sidebar ${mobileMenuOpen ? 'is-open' : ''}`} aria-label="Admin Console Navigation">
        <div className="wx-admin-sidebar-top">
          <div className="wx-admin-brand">
            <BrandMonogram size={40} showWordmark={false} />
            <div>
              <div className="wx-admin-brand-sub">Admin Console · PU</div>
              <div className="wx-admin-brand-title">WardrobeX</div>
            </div>
          </div>

          <nav className="wx-admin-nav" aria-label="Moderation sections">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`wx-admin-nav-btn ${isActive ? 'is-active' : ''}`}
                  onClick={() => selectSection(item.id)}
                  style={{ position: 'relative', overflow: 'hidden' }}
                >
                  {isActive && (
                    <motion.span
                      layoutId="admin-sidebar-pill"
                      transition={SILK_SPRING}
                      style={{
                        position: 'absolute',
                        inset: 0,
                        background: 'var(--adm-obsidian)',
                        borderRadius: '10px',
                        borderLeft: '3px solid var(--adm-gold)',
                        zIndex: 0,
                      }}
                    />
                  )}
                  <span className="wx-admin-nav-left" style={{ position: 'relative', zIndex: 1 }}>
                    <Icon size={16} />
                    <span>{item.label}</span>
                  </span>
                  {item.badge > 0 && (
                    <span className={`wx-admin-nav-badge ${item.danger ? 'is-danger' : ''}`} style={{ position: 'relative', zIndex: 1 }}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="wx-admin-sidebar-footer">
          <div className="wx-admin-user-pill">
            <div className="wx-admin-user-row">
              <strong>{userData?.name || 'Administrator'}</strong>
              <span className="wx-admin-status wx-admin-status--pending">Admin</span>
            </div>
            <span className="wx-admin-user-sub">{user?.email || 'PU Campus Administrator'}</span>
          </div>

          <button type="button" className="wx-admin-btn" onClick={() => navigate('/home')}>
            <span>Open Student App</span>
            <ExternalLink size={13} />
          </button>
          <button type="button" className="wx-admin-btn wx-admin-btn--crimson" onClick={handleAdminLogout}>
            <LogOut size={13} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Right Workspace */}
      <div className="wx-admin-main">
        <header className="wx-admin-topbar">
          <div className="wx-admin-topbar-title">
            <button
              type="button"
              className="wx-admin-btn wx-admin-icon-btn wx-admin-mobile-toggle"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle admin drawer"
            >
              {mobileMenuOpen ? <X size={16} /> : <Menu size={16} />}
            </button>
            <div>
              <div className="wx-admin-topbar-eyebrow">Admin Console</div>
              <h1>{sectionTitles[section]}</h1>
            </div>
          </div>

          <div className="wx-admin-topbar-right">
            <span className="wx-admin-live-dot">
              <span>•</span> Live Firestore
            </span>

            <label className="wx-admin-search">
              <Search size={14} color="#6B6661" />
              <input
                type="search"
                placeholder="Search name, enrollment, hostel..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </label>

            <button
              type="button"
              className="wx-admin-btn wx-admin-icon-btn"
              onClick={() => loadAll(true)}
              disabled={refreshing}
              aria-label="Refresh moderation queue"
            >
              <RefreshCw size={15} />
            </button>
          </div>
        </header>

        <main className="wx-admin-content">
          {error && <div className="wx-admin-error">{error}</div>}

          {/* 1. Executive KPI Strip */}
          <section className="wx-admin-kpis" aria-label="Moderation KPIs">
            <div className="wx-admin-kpi">
              <div className="wx-admin-kpi-head">
                <span>Pending IDs</span>
                <span className="wx-admin-kpi-icon">
                  <ShieldCheck size={16} />
                </span>
              </div>
              <div>
                <div className="wx-admin-kpi-val">{pendingCount}</div>
                <div className="wx-admin-kpi-foot">Awaiting Gold Shield review</div>
              </div>
            </div>

            <div className="wx-admin-kpi">
              <div className="wx-admin-kpi-head">
                <span>Verified Students</span>
                <span className="wx-admin-kpi-icon is-sage">
                  <CheckCircle2 size={16} />
                </span>
              </div>
              <div>
                <div className="wx-admin-kpi-val">{verifiedUsersCount}</div>
                <div className="wx-admin-kpi-foot">Out of {usersList.length} registered</div>
              </div>
            </div>

            <div className="wx-admin-kpi">
              <div className="wx-admin-kpi-head">
                <span>Active Listings</span>
                <span className="wx-admin-kpi-icon">
                  <ShoppingBag size={16} />
                </span>
              </div>
              <div>
                <div className="wx-admin-kpi-val">{listings.length}</div>
                <div className="wx-admin-kpi-foot">Across PU campus</div>
              </div>
            </div>

            <div className="wx-admin-kpi">
              <div className="wx-admin-kpi-head">
                <span>Open Reports</span>
                <span className={`wx-admin-kpi-icon ${openReportsCount > 0 ? 'is-crimson' : ''}`}>
                  <AlertTriangle size={16} />
                </span>
              </div>
              <div>
                <div className="wx-admin-kpi-val">{openReportsCount}</div>
                <div className="wx-admin-kpi-foot">{reports.length} total safety logs</div>
              </div>
            </div>
          </section>

          {loading ? (
            <div className="wx-admin-empty">
              <RefreshCw size={24} color="#856834" />
              <h3>Syncing Live Firestore Data...</h3>
            </div>
          ) : section === 'overview' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
              <div className="wx-admin-ov-grid">
                {/* Top Handover Spots (Live Firestore) */}
                <section className="wx-admin-card wx-admin-col-5" style={{ justifyContent: 'space-between' }}>
                  <div>
                    <span className="wx-admin-topbar-eyebrow">Campus Logistics</span>
                    <h2 className="wx-admin-card-title" style={{ marginTop: 4 }}>Top Handover Spots</h2>
                  </div>

                  <div className="wx-admin-spot-list">
                    {handoverSpotStats.map((item, idx) => (
                      <div key={item.spot} className="wx-admin-spot-row">
                        <div className="wx-admin-spot-head">
                          <span>{item.spot}</span>
                          <span style={{ fontVariantNumeric: 'tabular-nums', color: '#6B6661', fontSize: 12 }}>
                            {item.pct}% ({item.count})
                          </span>
                        </div>
                        <div className="wx-admin-spot-track">
                          <div
                            className={`wx-admin-spot-fill ${idx % 2 === 1 ? 'is-gold' : ''}`}
                            style={{ width: `${item.pct}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="wx-admin-report-box" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: '12px 14px' }}>
                    <span style={{ fontSize: 12, color: '#6B6661' }}>Public campus handover zones</span>
                    <span className="wx-admin-status wx-admin-status--approved">Active</span>
                  </div>
                </section>

                {/* Needs Attention Today (Live Action Queue) */}
                <section className="wx-admin-card wx-admin-col-7" style={{ justifyContent: 'space-between' }}>
                  <div>
                    <span className="wx-admin-topbar-eyebrow">Moderation Queue</span>
                    <h2 className="wx-admin-card-title" style={{ marginTop: 4 }}>Needs Attention Today</h2>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    <div className="wx-admin-queue-item">
                      <div className="wx-admin-queue-left">
                        <span className="wx-admin-kpi-icon">
                          <ShieldCheck size={16} />
                        </span>
                        <div>
                          <div className="wx-admin-queue-title">{pendingCount} Student ID Verifications</div>
                          <div className="wx-admin-queue-sub">
                            {pendingCount > 0 ? 'Awaiting Gold Shield review' : 'All verification requests reviewed'}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        className="wx-admin-btn wx-admin-btn--obsidian"
                        onClick={() => selectSection('verifications')}
                      >
                        Review
                      </button>
                    </div>

                    <div className="wx-admin-queue-item">
                      <div className="wx-admin-queue-left">
                        <span className="wx-admin-kpi-icon is-crimson">
                          <Flag size={16} />
                        </span>
                        <div>
                          <div className="wx-admin-queue-title">{openReportsCount} Open Safety Disputes</div>
                          <div className="wx-admin-queue-sub">
                            {reports.length} total safety report(s) logged
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        className="wx-admin-btn"
                        onClick={() => selectSection('reports')}
                      >
                        Triage
                      </button>
                    </div>

                    <div className="wx-admin-queue-item">
                      <div className="wx-admin-queue-left">
                        <span className="wx-admin-kpi-icon is-sage">
                          <ShoppingBag size={16} />
                        </span>
                        <div>
                          <div className="wx-admin-queue-title">{listings.length} Campus Closet Listings</div>
                          <div className="wx-admin-queue-sub">
                            Monitor active outfits &amp; pickup spots
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        className="wx-admin-btn"
                        onClick={() => selectSection('listings')}
                      >
                        Inspect
                      </button>
                    </div>
                  </div>

                  <div className="wx-admin-report-foot" style={{ paddingTop: 12 }}>
                    <span>Live moderation status</span>
                    <span className="wx-admin-status wx-admin-status--approved">Healthy</span>
                  </div>
                </section>
              </div>

              {/* Institute Activity Table (Live Firestore) */}
              <section className="wx-admin-table-wrap">
                <div className="wx-admin-table-head">
                  <div>
                    <span className="wx-admin-topbar-eyebrow">Institute Distribution</span>
                    <h2 className="wx-admin-card-title" style={{ marginTop: 4 }}>Top Contributing Institutes</h2>
                  </div>
                  <button type="button" className="wx-admin-btn" onClick={() => selectSection('users')}>
                    Open Users Directory
                  </button>
                </div>
                <div className="wx-admin-table-scroll">
                  <table className="wx-admin-table">
                    <thead>
                      <tr>
                        <th>Institute</th>
                        <th>Registered</th>
                        <th>Verified</th>
                        <th style={{ textAlign: 'right' }}>Listings</th>
                      </tr>
                    </thead>
                    <tbody>
                      {instituteStats.length === 0 ? (
                        <tr>
                          <td colSpan={4} style={{ textAlign: 'center', color: '#6B6661', padding: 28 }}>
                            No institute tags saved yet — values populate automatically as students set their profile &amp; list outfits.
                          </td>
                        </tr>
                      ) : (
                        instituteStats.map((row) => (
                          <tr key={row.institute}>
                            <td><strong>{row.institute}</strong></td>
                            <td style={{ fontVariantNumeric: 'tabular-nums' }}>{row.total}</td>
                            <td style={{ fontVariantNumeric: 'tabular-nums' }}>{row.verified}</td>
                            <td style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums', fontWeight: 600 }}>{row.listings}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          ) : section === 'verifications' ? (
            <>
              <div className="wx-admin-toolbar">
                <div className="wx-admin-tabs">
                  {['pending', 'approved', 'rejected'].map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      className={`wx-admin-tab ${verifyFilter === tab ? 'is-active' : ''}`}
                      onClick={() => setVerifyFilter(tab)}
                    >
                      {tab.charAt(0).toUpperCase() + tab.slice(1)} ({requests.filter((r) => (r.status || 'pending') === tab).length})
                    </button>
                  ))}
                </div>

                <select
                  className="wx-admin-select"
                  value={instituteFilter}
                  onChange={(e) => setInstituteFilter(e.target.value)}
                  aria-label="Filter by Parul University institute"
                >
                  <option value="all">All Institutes</option>
                  {PU_INSTITUTE_GROUPS.map((group) => (
                    <optgroup key={group.label} label={group.label}>
                      {group.options.map((inst) => (
                        <option key={inst} value={inst}>{inst}</option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </div>

              {filteredRequests.length === 0 ? (
                <div className="wx-admin-empty">
                  <ShieldCheck size={34} color="#856834" />
                  <h3>No {verifyFilter} verification requests</h3>
                  <p style={{ margin: 0, fontSize: 13 }}>New Parul University student ID submissions will appear here.</p>
                </div>
              ) : (
                filteredRequests.map((req) => (
                  <article key={req.id} className="wx-admin-card">
                    <div className="wx-admin-card-head">
                      <div className="wx-admin-card-identity">
                        <span className="wx-admin-student-avatar">
                          {(req.name || '?')[0].toUpperCase()}
                        </span>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                            <h2 className="wx-admin-card-title">{req.name}</h2>
                            <span className={`wx-admin-status wx-admin-status--${req.status || 'pending'}`}>
                              {req.status === 'pending' || !req.status ? 'Pending Review' : req.status}
                            </span>
                          </div>
                          <div className="wx-admin-meta">
                            {req.email} {req.phone ? `· ${req.phone}` : ''}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="wx-admin-chip-row">
                      <span className="wx-admin-chip is-mono">ENR: {req.enrollmentNo}</span>
                      {req.institute && <span className="wx-admin-chip">{req.institute}</span>}
                      {req.semester && <span className="wx-admin-chip">{req.semester}</span>}
                      {req.hostel && <span className="wx-admin-chip is-gold">{req.hostel}</span>}
                    </div>

                    <div className="wx-admin-proof-grid">
                      <div className="wx-admin-proof-frame">
                        <div className="wx-admin-proof-media">
                          <img src={req.idCardUrl} alt={`PU ID Card for ${req.name}`} />
                          <button
                            type="button"
                            className="wx-admin-enlarge-btn"
                            onClick={() => setProofModal({ url: req.idCardUrl, caption: `${req.name} — PU Student ID Card (Front)` })}
                          >
                            <ZoomIn size={13} /> Click to enlarge
                          </button>
                        </div>
                        <div className="wx-admin-proof-caption">
                          <span>PU Student ID Card (Front)</span>
                          <span style={{ color: '#6B6661' }}>Verify Enrollment</span>
                        </div>
                      </div>

                      <div className="wx-admin-proof-frame">
                        <div className="wx-admin-proof-media">
                          <img src={req.selfieUrl} alt={`Live selfie holding ID for ${req.name}`} style={{ objectPosition: 'top' }} />
                          <button
                            type="button"
                            className="wx-admin-enlarge-btn"
                            onClick={() => setProofModal({ url: req.selfieUrl, caption: `${req.name} — Live Selfie Holding ID` })}
                          >
                            <ZoomIn size={13} /> Click to enlarge
                          </button>
                        </div>
                        <div className="wx-admin-proof-caption">
                          <span>Live Selfie Holding ID</span>
                          <span style={{ color: '#6B6661' }}>Face Match</span>
                        </div>
                      </div>
                    </div>

                    {req.status === 'rejected' && req.rejectionReason && (
                      <div className="wx-admin-error">Rejection reason: {req.rejectionReason}</div>
                    )}

                    {(req.status || 'pending') === 'pending' && (
                      <div className="wx-admin-action-row">
                        <input
                          type="text"
                          className="wx-admin-input"
                          placeholder="Optional rejection reason, e.g., blurry ID card..."
                          value={rejectReasons[req.id] || ''}
                          onChange={(e) => setRejectReasons({ ...rejectReasons, [req.id]: e.target.value })}
                        />
                        <button
                          type="button"
                          className="wx-admin-btn wx-admin-btn--crimson"
                          disabled={processingId === req.id}
                          onClick={() => handleDecision(req, 'rejected')}
                        >
                          <XCircle size={15} />
                          <span>Reject</span>
                        </button>
                        <button
                          type="button"
                          className="wx-admin-btn wx-admin-btn--obsidian"
                          disabled={processingId === req.id}
                          onClick={() => handleDecision(req, 'approved')}
                        >
                          <ShieldCheck size={15} />
                          <span>Approve Gold Shield</span>
                        </button>
                      </div>
                    )}
                  </article>
                ))
              )}
            </>
          ) : section === 'reports' ? (
            <>
              <div className="wx-admin-toolbar">
                <div className="wx-admin-tabs">
                  {[
                    { id: 'open', label: `Open (${openReportsCount})` },
                    { id: 'resolved', label: `Resolved (${reports.length - openReportsCount})` },
                    { id: 'all', label: `All (${reports.length})` },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      className={`wx-admin-tab ${reportFilter === tab.id ? 'is-active' : ''}`}
                      onClick={() => setReportFilter(tab.id)}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {filteredReports.length === 0 ? (
                <div className="wx-admin-empty">
                  <Flag size={34} color="#2D6A4F" />
                  <h3>No {reportFilter === 'all' ? '' : `${reportFilter} `}safety reports</h3>
                  <p style={{ margin: 0, fontSize: 13 }}>No campus disputes or student reports match this view.</p>
                </div>
              ) : (
                filteredReports.map((rep) => (
                  <article key={rep.id} className="wx-admin-card">
                    <div className="wx-admin-card-head">
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 6 }}>
                          <span style={{ fontFamily: 'ui-monospace, monospace', fontSize: 12, color: '#6B6661' }}>
                            CASE #{rep.id.slice(0, 8).toUpperCase()}
                          </span>
                          <span className={`wx-admin-status wx-admin-status--${rep.status || 'open'}`}>
                            {rep.status === 'open' || !rep.status ? 'Open Dispute' : rep.status}
                          </span>
                        </div>
                        <h2 className="wx-admin-card-title">{rep.reason}</h2>
                      </div>
                    </div>

                    <div className="wx-admin-parties-grid">
                      <div className="wx-admin-party-box">
                        <span className="wx-admin-party-label">Reporter</span>
                        <span className="wx-admin-party-name">{rep.reporterName || 'PU Student'}</span>
                        <span className="wx-admin-party-sub">UID: {(rep.reporterId || '').slice(0, 8)}</span>
                      </div>
                      <div className="wx-admin-party-box">
                        <span className="wx-admin-party-label">Respondent</span>
                        <span className="wx-admin-party-name">{rep.targetName || 'PU Student'}</span>
                        <span className="wx-admin-party-sub">UID: {(rep.targetUserId || '').slice(0, 8)}</span>
                      </div>
                      <div className="wx-admin-party-box">
                        <span className="wx-admin-party-label">Context</span>
                        <span className="wx-admin-party-name">
                          {rep.listingId ? 'Listing Case' : rep.bookingId ? 'Booking Case' : 'Chat / Profile'}
                        </span>
                        <span className="wx-admin-party-sub">
                          {rep.bookingId ? `Booking #${rep.bookingId.slice(0, 6)}` : rep.listingId ? `Listing #${rep.listingId.slice(0, 6)}` : 'Direct report'}
                        </span>
                      </div>
                    </div>

                    {rep.details && (
                      <p style={{ margin: 0, fontSize: 13, lineHeight: 1.55, color: '#6B6661' }}>{rep.details}</p>
                    )}

                    {rep.resolutionNote && (
                      <div className="wx-admin-chip is-gold" style={{ alignSelf: 'flex-start' }}>
                        Moderator note: {rep.resolutionNote}
                      </div>
                    )}

                    {(rep.status || 'open') === 'open' && (
                      <div className="wx-admin-action-row">
                        <input
                          type="text"
                          className="wx-admin-input"
                          placeholder="Moderator resolution note (logged to Firestore)..."
                          value={resolutionNotes[rep.id] || ''}
                          onChange={(e) => setResolutionNotes({ ...resolutionNotes, [rep.id]: e.target.value })}
                        />
                        <button
                          type="button"
                          className="wx-admin-btn wx-admin-btn--obsidian"
                          disabled={processingId === rep.id}
                          onClick={() => handleResolveReport(rep, 'resolved')}
                        >
                          <CheckCircle2 size={14} /> Mark Resolved
                        </button>
                      </div>
                    )}
                  </article>
                ))
              )}
            </>
          ) : section === 'users' ? (
            <>
              <div className="wx-admin-toolbar">
                <div className="wx-admin-tabs" style={{ flexWrap: 'wrap' }}>
                  {['all', 'Top Lender', 'ID Verified', 'Basic'].map((tierKey) => (
                    <button
                      key={tierKey}
                      type="button"
                      className={`wx-admin-tab ${tierFilter === tierKey ? 'is-active' : ''}`}
                      onClick={() => setTierFilter(tierKey)}
                    >
                      {tierKey === 'all' ? 'All' : tierKey} ({userTierCounts[tierKey] || 0})
                    </button>
                  ))}
                </div>

                <select
                  className="wx-admin-select"
                  value={instituteFilter}
                  onChange={(e) => setInstituteFilter(e.target.value)}
                  aria-label="Filter directory by institute"
                >
                  <option value="all">All Institutes</option>
                  {PU_INSTITUTE_GROUPS.map((group) => (
                    <optgroup key={group.label} label={group.label}>
                      {group.options.map((inst) => (
                        <option key={inst} value={inst}>{inst}</option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </div>

              <section className="wx-admin-table-wrap">
                <div className="wx-admin-table-head">
                  <div>
                    <span className="wx-admin-topbar-eyebrow">Campus Trust Registry</span>
                    <h2 className="wx-admin-card-title" style={{ marginTop: 4 }}>Verified &amp; Registered PU Students</h2>
                  </div>
                  <span className="wx-admin-meta" style={{ fontVariantNumeric: 'tabular-nums' }}>
                    Showing {filteredUsers.length} of {usersList.length} students
                  </span>
                </div>
                <div className="wx-admin-table-scroll">
                  <table className="wx-admin-table">
                    <thead>
                      <tr>
                        <th>Student</th>
                        <th>Institute &amp; Hostel</th>
                        <th>Enrollment</th>
                        <th>Activity</th>
                        <th>Trust Tier</th>
                        <th style={{ textAlign: 'right' }}>Moderation</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredUsers.map((u) => {
                        const tier = getTrustTier(u);
                        return (
                          <tr key={u.id}>
                            <td>
                              <div className="wx-admin-cell-user">
                                <span className="wx-admin-thumb">
                                  {u.photo ? <img src={u.photo} alt="" /> : (u.name || '?')[0].toUpperCase()}
                                </span>
                                <div>
                                  <div style={{ fontWeight: 500 }}>{u.name || 'Unnamed'}</div>
                                  <div style={{ fontSize: 11, color: '#6B6661' }}>{u.email}</div>
                                </div>
                              </div>
                            </td>
                            <td style={{ color: '#6B6661', fontSize: 12 }}>
                              <div>{u.institute || '—'}</div>
                              <div>{u.hostel || 'Not set'}</div>
                            </td>
                            <td style={{ fontFamily: 'ui-monospace, monospace', fontSize: 12 }}>
                              {u.enrollmentNo || '—'}
                            </td>
                            <td style={{ fontSize: 12, color: '#6B6661', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>
                              {u.completedRentals || 0} rentals · {u.rating || '0.0'}★
                            </td>
                            <td>
                              <span
                                className={`wx-admin-status wx-admin-status--${
                                  tier.tone === 'top' ? 'pending' : tier.tone === 'gold' ? 'approved' : 'basic'
                                }`}
                              >
                                {tier.shortLabel}
                              </span>
                            </td>
                            <td style={{ textAlign: 'right' }}>
                              <button
                                type="button"
                                className={`wx-admin-btn ${u.verified ? 'wx-admin-btn--crimson' : 'wx-admin-btn--obsidian'}`}
                                disabled={processingId === u.id}
                                onClick={() => handleToggleVerifyUser(u)}
                              >
                                {u.verified ? 'Revoke' : 'Grant Gold'}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          ) : (
            <section className="wx-admin-table-wrap">
              <div className="wx-admin-table-head">
                <div>
                  <span className="wx-admin-topbar-eyebrow">Campus Closets</span>
                  <h2 className="wx-admin-card-title" style={{ marginTop: 4 }}>Active Listings Monitor</h2>
                </div>
                <span className="wx-admin-meta" style={{ fontVariantNumeric: 'tabular-nums' }}>
                  {filteredListings.length} listings
                </span>
              </div>
              <div className="wx-admin-table-scroll">
                <table className="wx-admin-table">
                  <thead>
                    <tr>
                      <th>Outfit</th>
                      <th>Owner</th>
                      <th>Rate / Day</th>
                      <th>Pickup Point</th>
                      <th style={{ textAlign: 'right' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredListings.map((l) => (
                      <tr key={l.id}>
                        <td>
                          <div className="wx-admin-cell-user">
                            <span className="wx-admin-thumb is-square">
                              {l.images?.[0] ? <img src={l.images[0]} alt="" /> : 'W'}
                            </span>
                            <strong>{l.title}</strong>
                          </div>
                        </td>
                        <td>{l.ownerName || '—'}</td>
                        <td style={{ fontVariantNumeric: 'tabular-nums' }}>{formatPrice(l.pricePerDay || 0)}</td>
                        <td style={{ color: '#6B6661', fontSize: 12 }}>{l.location || 'Main Food Court'}</td>
                        <td style={{ textAlign: 'right' }}>
                          <div style={{ display: 'inline-flex', gap: 6 }}>
                            <button
                              type="button"
                              className="wx-admin-btn wx-admin-icon-btn"
                              onClick={() => window.open(`/listing/${l.id}`, '_blank')}
                              aria-label="Open listing"
                            >
                              <ExternalLink size={14} />
                            </button>
                            <button
                              type="button"
                              className="wx-admin-btn wx-admin-icon-btn wx-admin-btn--crimson"
                              disabled={processingId === l.id}
                              onClick={() => handleDeleteListing(l)}
                              aria-label="Delete listing"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </main>
      </div>

      {/* Enlarge Proof Lightbox Modal */}
      <AnimatePresence>
        {proofModal && (
          <motion.div
            className="wx-admin-modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label="Document Preview"
            onClick={() => setProofModal(null)}
            variants={modalBackdrop}
            initial="initial"
            animate="animate"
            exit="exit"
          >
            <motion.div
              className="wx-admin-modal"
              onClick={(e) => e.stopPropagation()}
              variants={modalPanel}
              initial="initial"
              animate="animate"
              exit="exit"
            >
              <div className="wx-admin-modal-head">
                <span>{proofModal.caption}</span>
                <button
                  type="button"
                  className="wx-admin-btn wx-admin-icon-btn"
                  onClick={() => setProofModal(null)}
                  aria-label="Close document preview"
                >
                  <X size={16} />
                </button>
              </div>
              <div className="wx-admin-modal-body">
                <img src={proofModal.url} alt={proofModal.caption} />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Action Feedback Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            className="wx-admin-toast"
            role="status"
            variants={toastVariants}
            initial="initial"
            animate="animate"
            exit="exit"
          >
            <ShieldCheck size={16} />
            <span>{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
