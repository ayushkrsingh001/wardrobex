/**
 * Formatter Utilities
 * Date, currency, and text formatting helpers.
 */

/**
 * Format a Firestore timestamp or Date to readable string.
 */
export function formatDate(timestamp, format = 'short') {
  if (!timestamp) return '';
  const date = timestamp?.toDate ? timestamp.toDate() : new Date(timestamp);
  
  if (format === 'short') {
    return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  }
  if (format === 'long') {
    return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  }
  if (format === 'relative') {
    return getRelativeTime(date);
  }
  return date.toLocaleDateString('en-IN');
}

/**
 * Get relative time string (e.g., "2 hours ago").
 */
export function getRelativeTime(date) {
  const now = new Date();
  const diff = now - date;
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (seconds < 60) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  if (days < 30) return `${Math.floor(days / 7)}w ago`;
  return formatDate(date, 'short');
}

/**
 * Format currency in INR.
 */
export function formatPrice(amount) {
  if (amount === undefined || amount === null) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Truncate text with ellipsis.
 */
export function truncateText(text, maxLength = 100) {
  if (!text || text.length <= maxLength) return text || '';
  return text.substring(0, maxLength).trim() + '…';
}

/**
 * Calculate number of days between two dates.
 */
export function daysBetween(startDate, endDate) {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diff = end - start;
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

/**
 * Calculate total rental cost.
 */
export function calculateRentalCost(pricePerDay, startDate, endDate, deposit = 0, deliveryCharge = 0) {
  const days = daysBetween(startDate, endDate);
  const rentalAmount = pricePerDay * Math.max(days, 1);
  return {
    days: Math.max(days, 1),
    rentalAmount,
    deposit,
    deliveryCharge,
    totalAmount: rentalAmount + deposit + deliveryCharge,
  };
}

/**
 * Generate initials from a name.
 */
export function getInitials(name) {
  if (!name) return '?';
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
}
