/**
 * Constants
 * Categories, sizes, colors, conditions, and other options for WardrobeX.
 */

export const CATEGORIES = [
  { id: 'wedding', label: 'Wedding', icon: '💍' },
  { id: 'party', label: 'Party Wear', icon: '🎉' },
  { id: 'traditional', label: 'Traditional', icon: '🪔' },
  { id: 'western', label: 'Western', icon: '👗' },
  { id: 'casual', label: 'Casual', icon: '👕' },
  { id: 'formal', label: 'Formal', icon: '🤵' },
  { id: 'luxury', label: 'Luxury', icon: '✨' },
  { id: 'designer', label: 'Designer', icon: '🏷️' },
  { id: 'vintage', label: 'Vintage', icon: '🕰️' },
  { id: 'sportswear', label: 'Sportswear', icon: '🏃' },
  { id: 'ethnic', label: 'Ethnic', icon: '🎭' },
  { id: 'accessories', label: 'Accessories', icon: '👜' },
];

export const GENDERS = [
  { id: 'women', label: 'Women' },
  { id: 'men', label: 'Men' },
  { id: 'kids', label: 'Kids' },
  { id: 'unisex', label: 'Unisex' },
];

export const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL', 'Free Size'];

export const COLORS = [
  { id: 'black', label: 'Black', hex: '#1A1A1A' },
  { id: 'white', label: 'White', hex: '#FFFFFF' },
  { id: 'red', label: 'Red', hex: '#C75A5A' },
  { id: 'blue', label: 'Blue', hex: '#5A7AC7' },
  { id: 'green', label: 'Green', hex: '#6B9E7A' },
  { id: 'pink', label: 'Pink', hex: '#D4A0A7' },
  { id: 'yellow', label: 'Yellow', hex: '#D4C443' },
  { id: 'purple', label: 'Purple', hex: '#8B6BB7' },
  { id: 'orange', label: 'Orange', hex: '#D4843A' },
  { id: 'brown', label: 'Brown', hex: '#8B6B4E' },
  { id: 'beige', label: 'Beige', hex: '#D4C4A0' },
  { id: 'gold', label: 'Gold', hex: '#C9A96E' },
  { id: 'silver', label: 'Silver', hex: '#B0B0B0' },
  { id: 'navy', label: 'Navy', hex: '#2B3A67' },
  { id: 'maroon', label: 'Maroon', hex: '#6B2D3E' },
  { id: 'multicolor', label: 'Multi-Color', hex: 'linear-gradient(135deg, #C75A5A, #5A7AC7, #6B9E7A)' },
];

export const CONDITIONS = [
  { id: 'new', label: 'Brand New with Tags' },
  { id: 'like-new', label: 'Like New' },
  { id: 'excellent', label: 'Excellent' },
  { id: 'good', label: 'Good' },
  { id: 'fair', label: 'Fair' },
];

export const OCCASIONS = [
  'Wedding', 'Reception', 'Engagement', 'Party', 'Festival',
  'Prom', 'Formal Event', 'Cocktail', 'Casual Outing',
  'Photo Shoot', 'Date Night', 'Office', 'Interview'
];

export const MATERIALS = [
  'Silk', 'Cotton', 'Linen', 'Chiffon', 'Georgette',
  'Velvet', 'Satin', 'Crepe', 'Net', 'Lace',
  'Denim', 'Polyester', 'Wool', 'Leather', 'Organza'
];

export const LISTING_STATUSES = {
  DRAFT: 'draft',
  ACTIVE: 'active',
  BOOKED: 'booked',
  COMPLETED: 'completed',
  EXPIRED: 'expired',
};

export const BOOKING_STATUSES = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  ACTIVE: 'active',
  COMPLETED: 'completed',
  RETURNED: 'returned',
  CANCELLED: 'cancelled',
};

export const NOTIFICATION_TYPES = {
  BOOKING_REQUEST: 'booking_request',
  BOOKING_ACCEPTED: 'booking_accepted',
  BOOKING_REJECTED: 'booking_rejected',
  NEW_MESSAGE: 'message',
  NEW_REVIEW: 'review',
  PAYMENT_REMINDER: 'payment_reminder',
  RETURN_REMINDER: 'return_reminder',
};
