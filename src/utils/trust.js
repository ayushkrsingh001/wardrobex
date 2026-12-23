/**
 * Parul University Campus Trust Utilities
 * Single source of truth for trust badge tiers, handover spots, safety rules, and PIN helpers.
 */

export const PU_HANDOVER_SPOTS = [
  'Main Food Court',
  'Grenzy Food Court',
  'Capitol Crust',
  'Utopia Food Court',
  'PPT',
  'Krishna Food Court',
];

/**
 * Official Parul University Hostels & Residences (from paruluniversity.ac.in)
 */
export const PU_HOSTEL_GROUPS = [
  {
    label: 'Boys Hostels',
    options: [
      'Shastri Bhawan-A',
      'Shastri Bhawan-B',
      'Shastri Bhawan-C',
      'Kalam Bhawan-A',
      'Kalam Bhawan-B',
      'Kalam Bhawan-C',
      'Tagore Bhawan-A',
      'Tagore Bhawan-B',
      'Tagore Bhawan-C',
      'Dhyan Bhawan',
      'Sardar Bhawan-A',
      'Sardar Bhawan-B',
      'Sardar Bhawan-C',
      'Milkha Bhawan-A',
      'Atal Bhawan-A1',
      'Atal Bhawan-A2',
      'Atal Bhawan-B',
      'Azad Bhawan-A',
      'Tilak Bhawan-A',
      'Ratan Tata Bhawan-B',
    ],
  },
  {
    label: 'Girls Hostels',
    options: [
      'Sarojini Bhawan-A',
      'Sarojini Bhawan-B',
      'Sarojini Bhawan-C',
      'Indira Bhawan-A',
      'Indira Bhawan-B',
      'Indira Bhawan-C',
      'Teresa Bhawan-A',
      'Teresa Bhawan-B',
      'Teresa Bhawan-C',
      'Teresa Bhawan-D',
      'Janki Bhawan',
      'Kalpana Bhawan-A',
      'Kalpana Bhawan-B',
      'Shakuntala Bhawan-A',
      'Shakuntala Bhawan-B',
      'Rani Laxmibai Bhawan-A',
      'Rani Laxmibai Bhawan-B',
      'Abraham Lincoln-B',
      'Ratan Tata Bhawan-A',
    ],
  },
  {
    label: 'Co-ed / PG Medical',
    options: ['Ratan Tata Bhawan-C'],
  },
  {
    label: 'Off-Campus',
    options: ['Day Scholar (Vadodara)', 'PG / Off-Campus'],
  },
];

export const PU_HOSTELS = PU_HOSTEL_GROUPS.flatMap((g) => g.options);

/**
 * Official Parul University Constituent Institutes & Faculties (from paruluniversity.ac.in)
 */
export const PU_INSTITUTE_GROUPS = [
  {
    label: 'Engineering, IT & Design',
    options: [
      'Parul Institute of Technology (PIT)',
      'Parul Institute of Engineering & Technology (PIET)',
      'Parul Institute of Engineering & Technology (Diploma Studies)',
      'Parul Polytechnic Institute',
      'Parul Institute of Computer Application (PICA)',
      'Faculty of IT & Computer Sciences',
      'Parul Institute of Architecture & Research (PIAR)',
      'Parul Institute of Design (PID)',
    ],
  },
  {
    label: 'Health & Life Sciences',
    options: [
      'Parul Institute of Medical Sciences & Research (PIMSR)',
      'Parul Institute of Ayurved (PIA)',
      'Parul Institute of Nursing (PIN)',
      'Parul Institute of Pharmacy (PIP)',
      'Parul Institute of Pharmacy & Research (PIPR)',
      'Jawaharlal Nehru Homoeopathic Medical College (JNHMC)',
      'Parul Institute of Homoeopathy & Research',
      'Parul Institute of Physiotherapy',
      'Parul Institute of Paramedical & Health Sciences',
      'Parul Institute of Applied Sciences (PIAS)',
      'College of Agriculture, Parul University',
    ],
  },
  {
    label: 'Management, Commerce, Law & Hospitality',
    options: [
      'Parul Institute of Management & Research (PIMR)',
      'Parul Institute of Business Administration (PIBA)',
      'Faculty of Commerce',
      'Parul Institute of Law',
      'Faculty of Hotel Management & Catering Technology',
    ],
  },
  {
    label: 'Arts, Humanities & Education',
    options: [
      'Parul Institute of Arts (Liberal Arts)',
      'Parul Institute of Fine Arts',
      'Faculty of Performing Arts',
      'Parul Institute of Social Work',
      'Parul Institute of Library & Information Science',
      'Faculty of Education',
    ],
  },
  {
    label: 'Other',
    options: ['Centre for Distance & Online Education', 'Other PU Institute'],
  },
];

export const PU_INSTITUTES = PU_INSTITUTE_GROUPS.flatMap((g) => g.options);

export const HANDOVER_SAFETY_RULES = [
  'Always meet at a public campus spot: Main Food Court, Grenzy Food Court, Capitol Crust, Utopia Food Court, PPT, or Krishna Food Court.',
  'Inspect outfit condition and upload 2–3 before/after photos before sharing your 4-digit handover PIN.',
  'Ask to view the other student’s Parul University ID card during pickup and return.',
  'Keep all chats, booking confirmations, and deposit records inside WardrobeX.',
  'Agree on pickup spot, dates, and refundable deposit clearly in chat before handover.',
];

export const REPORT_REASONS = [
  'Suspected fake profile / invalid PU ID',
  'No-show at campus handover spot',
  'Outfit damage or missing items',
  'Deposit or payment dispute',
  'Harassment or inappropriate behavior',
  'Other safety concern',
];

export const RENTER_TERMS = [
  {
    title: 'Care & Timely Return',
    body: 'Treat the rented outfit with care and return it on or before the agreed return date at the selected campus spot (Main Food Court, Grenzy Food Court, Capitol Crust, Utopia Food Court, PPT, or Krishna Food Court).',
  },
  {
    title: 'Refundable Security Deposit',
    body: 'The security deposit is refundable after the lender inspects the outfit at return. Any repair, major stain, missing item, or late-return fee must be documented transparently with photos.',
  },
  {
    title: 'ID Check, Photos & 4-Digit PIN',
    body: 'Carry your Parul University Student ID during pickup and return. Upload before/after condition photos and exchange the 4-digit Pickup & Return PIN inside WardrobeX to record handover accurately.',
  },
  {
    title: 'No Alterations or Sub-Renting',
    body: 'Do not cut, stitch, permanently alter, wash harshly, or lend the outfit to a third party without the owner’s written approval in chat.',
  },
  {
    title: 'Disputes & Safety',
    body: 'Report any issue immediately through WardrobeX’s Report Student button before marking a booking completed. Keep all agreements inside the app chat.',
  },
];

export const LENDER_TERMS = [
  {
    title: 'Ownership & Honest Listing',
    body: 'Only list outfits you own and have the right to lend. Photos, size, brand, condition, and any existing flaws must be accurately disclosed.',
  },
  {
    title: 'Transparent Pricing & Delivery',
    body: 'Your listed daily rate, refundable deposit, and optional Hostel Delivery fee (+₹50) must match the booking checkout. Do not demand undisclosed extra charges later.',
  },
  {
    title: 'Honoring Accepted Bookings',
    body: 'Once you accept a booking request, keep the outfit clean, complete, and ready for handover at the agreed campus pickup spot and time.',
  },
  {
    title: 'Timely Deposit Return',
    body: 'Inspect the outfit on return with the renter present, capture after-return photos if needed, verify the 4-digit Return PIN, and refund the deposit promptly if no damage occurred.',
  },
  {
    title: 'Prohibited Items & Safety',
    body: 'Do not list counterfeit, stolen, or unsafe items. WardrobeX admins reserve the right to remove listings that violate campus community guidelines.',
  },
];

/**
 * Compute real user trust tier strictly from Firestore profile & booking stats.
 * Tiers:
 *   1. top_lender: verified + 5+ completed rentals + 4.5★+ rating
 *   2. id_verified: verified === true (Gold Shield)
 *   3. email_verified: Basic signed-in account
 */
export function getTrustTier(userData, overrides = {}) {
  const isIdVerified = Boolean(userData?.verified);
  const completedRentals = Number(
    overrides.completedRentals ?? userData?.completedRentals ?? 0
  );
  const rating = Number(overrides.rating ?? userData?.rating ?? 0);

  if (isIdVerified && completedRentals >= 5 && rating >= 4.5) {
    return {
      id: 'top_lender',
      label: 'Top Campus Lender',
      shortLabel: 'Top Lender',
      description: 'ID verified with 5+ completed campus rentals & 4.5★+ rating.',
      tone: 'top',
      canTransact: true,
    };
  }

  if (isIdVerified) {
    return {
      id: 'id_verified',
      label: 'ID Verified',
      shortLabel: 'ID Verified',
      description: 'Gold Shield — verified to rent high-value outfits & lend on campus.',
      tone: 'gold',
      canTransact: true,
    };
  }

  return {
    id: 'email_verified',
    label: 'Email Verified',
    shortLabel: 'Basic',
    description: 'Browse & wishlist enabled. Complete PU ID verification to book or list.',
    tone: 'basic',
    canTransact: false,
  };
}

/**
 * Extract campus pickup spot written in booking.note by BookingScreen.
 */
export function extractPickupPoint(note) {
  if (!note || typeof note !== 'string') return 'Main Food Court';
  const match = note.match(/Campus Pickup:\s*([^|]+)/i);
  return match && match[1]?.trim() ? match[1].trim() : 'Main Food Court';
}

/**
 * Generate a 4-digit handover PIN (0000-9999 padded, avoiding weak leading zeros).
 */
export function generateHandoverPin() {
  return String(Math.floor(1000 + Math.random() * 9000));
}

export function getHandoverPassCode(bookingId) {
  if (!bookingId) return 'WX-PU-000000';
  return `WX-PU-${bookingId.slice(0, 6).toUpperCase()}`;
}
