<div align="center">

<!-- Animated Hero Banner -->
<img src="https://capsule-render.vercel.app/api?type=waving&color=0:111111,50:1f1a12,100:856834&height=210&section=header&text=WARDROBEX&fontSize=62&fontColor=FAF7F2&fontAlignY=38&desc=Parul%20University%20Peer-to-Peer%20Fashion%20Rental%20Platform&descAlignY=62&descSize=17&descColor=C9A96E&animation=fadeIn" width="100%" alt="WardrobeX Banner" />

<!-- Animated Brand Emblem -->
<p align="center">
  <img src="src/assets/pu/wardrobex-pu-emblem.svg" width="96" height="96" alt="WardrobeX PU Emblem" />
</p>

<!-- Animated Typing Tagline -->
<a href="#-how-to-use-user--admin-guide">
  <img src="https://readme-typing-svg.demolab.com?font=Plus+Jakarta+Sans&weight=600&size=20&duration=2800&pause=1000&color=C9A96E&center=true&vCenter=true&width=720&lines=Rent+Ethnic%2C+Fest+%26+Formal+Outfits+Across+Campus;ID-Verified+Students+%E2%80%A2+4-Digit+Handover+PIN+%E2%80%A2+Photos;iPhone+Liquid+Glass+UI+%E2%80%A2+60fps+Motion+System;Standalone+Admin+Console+%E2%80%A2+Real-Time+Firestore" alt="WardrobeX Typing Animation" />
</a>

<br/>

<!-- Status & Tech Badges -->
<p align="center">
  <img src="https://img.shields.io/badge/React-19.2-111111?style=for-the-badge&logo=react&logoColor=C9A96E" alt="React 19" />
  <img src="https://img.shields.io/badge/Vite-8.1-111111?style=for-the-badge&logo=vite&logoColor=C9A96E" alt="Vite 8" />
  <img src="https://img.shields.io/badge/Firebase-10.7-111111?style=for-the-badge&logo=firebase&logoColor=C9A96E" alt="Firebase v10" />
  <img src="https://img.shields.io/badge/Framer_Motion-12.41-111111?style=for-the-badge&logo=framer&logoColor=C9A96E" alt="Framer Motion" />
  <img src="https://img.shields.io/badge/Cloudinary-Media-111111?style=for-the-badge&logo=cloudinary&logoColor=C9A96E" alt="Cloudinary" />
  <img src="https://img.shields.io/badge/Lint-oxlint-2D6A4F?style=for-the-badge" alt="oxlint" />
</p>

<p align="center">
  <b>Built for Parul University students</b> to safely rent designer, ethnic, fest, and formal outfits or monetize their hostel closets — complete with <b>Student ID verification</b>, <b>4-digit handover PINs</b>, <b>before/after condition photos</b>, <b>real-time chat</b>, and a <b>standalone Admin Console</b>.
</p>

<p align="center">
  <a href="#-key-features">Features</a> •
  <a href="#-system-architecture">Architecture</a> •
  <a href="#-end-to-end-workflows">Workflows</a> •
  <a href="#-tech-stack">Tech Stack</a> •
  <a href="#-parul-university-campus-data">PU Campus Data</a> •
  <a href="#-installation--setup">Setup</a> •
  <a href="#-how-to-use-user--admin-guide">How to Use</a>
</p>

</div>

---

## 📋 Table of Contents

- [About WardrobeX](#-about-wardrobex)
- [Key Features](#-key-features)
- [System Architecture](#-system-architecture)
- [End-to-End Workflows](#-end-to-end-workflows)
- [Tech Stack](#-tech-stack)
- [Parul University Campus Data](#-parul-university-campus-data)
- [Application Route Map](#-application-route-map)
- [Firestore Database & Security Rules](#-firestore-database--security-rules)
- [Design System, Liquid Glass & Motion](#-design-system-liquid-glass--motion)
- [Project Structure](#-project-structure)
- [Installation & Setup](#-installation--setup)
- [How to Use (User & Admin Guide)](#-how-to-use-user--admin-guide)
- [Scripts & Verification](#-scripts--verification)
- [Security & Production Hardening Notes](#-security--production-hardening-notes)

---

## 🌟 About WardrobeX

**WardrobeX** is a luxury-editorial, peer-to-peer fashion rental marketplace designed specifically for the **Parul University** student community. Instead of buying expensive outfits for a single Ethnic Day, Freshers, Farewell, Dhoom, or placement interview, students can **rent verified looks right on campus** or **earn pocket money** by listing outfits from their hostel closet with **₹0 listing fee**.

### Why It Stands Out
- **Real Trust Layer** — Not just listings: students verify with their **PU Enrollment No., ID card, and live selfie**, earn **real trust tiers**, exchange **4-digit Pickup/Return PINs**, upload **before/after condition photos**, and leave **two-way reviews**.
- **Campus-Native Logistics** — Built around Parul University’s **6 real campus pickup points**, **40 official hostels**, and **32 constituent institutes**, plus optional **Hostel Delivery (`+₹50`)**.
- **Dedicated Admin Console** — Completely isolated `/admin` and `/admin/verifications` back-office workspace with live KPIs, ID review queue, safety report triage, user directory, and listings monitor.
- **Tactile Modern UI** — **Playfair Display + Plus Jakarta Sans**, soft-cornered editorial rectangles (`6–10px`), **iPhone-style Liquid Glass** surfaces, **60fps Framer Motion** transitions, and a **circular View Transitions API theme ripple**.

---

## ✨ Key Features

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>🛍️ Marketplace & Discovery</h3>
      <ul>
        <li>Curated <b>Home Dashboard</b> with dynamic search, category filtering & active rental snapshot</li>
        <li><b>Explore Marketplace</b> with multi-facet filters (category, gender, size, condition, price, grid/list toggle)</li>
        <li><b>Product Detail View</b> with animated gallery carousel, lender profile card, pickup point chips & lender’s other closet items</li>
        <li><b>Wishlist</b> with animated spring heart toggle</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3>🛡️ Trust, Safety & Verification</h3>
      <ul>
        <li><b>3 Real Trust Tiers</b>: <code>Email Verified</code> → <code>ID Verified</code> (Gold Shield) → <code>Top Campus Lender</code> (5+ rentals & 4.5★+)</li>
        <li><b>ID Verification Gate</b>: Unverified users can browse/save freely; booking & listing require Gold Shield approval</li>
        <li><b>Student ID Verification (<code>/verify-student</code>)</b>: Enrollment No., Institute, Hostel, Phone, ID Card & Selfie upload</li>
        <li><b>Report & Block</b> modal on listings, chat headers & user profiles + Campus Safety Rules card</li>
      </ul>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>🤝 Booking, PIN Handover & Reviews</h3>
      <ul>
        <li><b>3-Step Checkout</b> with live cost calculator, date overlap check, optional Hostel Delivery (<code>+₹50</code>), and Extra Damage Cover (<code>+₹150</code>)</li>
        <li><b>Terms & Conditions Gate</b>: Separate Renter & Lender checkboxes with portal-rendered reader modal</li>
        <li><b>4-Digit Pickup & Return PINs</b> generated on acceptance inside <code>HandoverFlowModal</code></li>
        <li><b>Before/After Condition Photos</b> uploaded via Cloudinary to prevent stain/damage disputes</li>
        <li><b>Two-Way Post-Rental Reviews</b> unlocked strictly on completed bookings</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3>💬 Chat, Profiles & Notifications</h3>
      <ul>
        <li><b>Real-Time Messaging</b> powered by Firestore <code>onSnapshot</code> with image attachments, seen ticks, quick replies & embedded Handover Pass</li>
        <li><b>Public User Profiles (<code>/profile/:userId</code>)</b> showing Trust Tier, Institute, Hostel, pickup point, listings, reviews & optional privacy-gated phone number</li>
        <li><b>Edit Profile (<code>/profile/edit</code>)</b> with photo upload, bio, hostel/institute selectors & public phone toggle</li>
        <li><b>Real-Time Notifications</b> with unread badge, Mark Read, <b>Single Delete</b> & <b>Clear All</b></li>
      </ul>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>🔐 Authentication & Account Security</h3>
      <ul>
        <li>Email & Password Signup with <b>6-digit EmailJS OTP verification</b></li>
        <li>Google OAuth Sign-In via Firebase Popup</li>
        <li>Forgot Password → Verify Reset OTP → Reset Password flow</li>
        <li>Splash screen refresh-gate with smooth exit transition into Login</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3>🧭 Standalone Admin Console</h3>
      <ul>
        <li>Detached from student Navbar/BottomNav on <code>/admin</code> & <code>/admin/verifications</code></li>
        <li><b>Overview</b>: Live KPIs, Top Handover Spots progress bars, Institute distribution & action queue</li>
        <li><b>ID Verifications</b>: Filter by status/institute, enlargeable ID + Selfie lightbox, Approve Gold Shield or Reject with reason</li>
        <li><b>Safety Reports</b>: Open/Resolved filter, 3-column parties grid & resolution notes</li>
        <li><b>Users Directory & Listings Monitor</b>: Search, Grant/Revoke Gold Shield & remove listings</li>
      </ul>
    </td>
  </tr>
</table>

---

## 🏗️ System Architecture

```mermaid
flowchart TB
    subgraph Client["React 19 + Vite 8 Client (Browser)"]
        UI["Screens & Editorial Liquid Glass UI<br/>(Home, Explore, PDP, Checkout, Chat, Profile, Admin)"]
        Motion["Motion Layer<br/>(Framer Motion 12 + View Transitions API)"]
        State["Context Providers<br/>(AuthContext • ThemeContext)"]
        Services["Service Layer<br/>(auth • listings • bookings • chat • reviews • trust • notifications)"]
    end

    subgraph External["Cloud Services & Backend"]
        FBAuth["Firebase Authentication<br/>(Email/Password + Google OAuth)"]
        Firestore["Cloud Firestore<br/>(Real-time DB + Security Rules)"]
        Cloudinary["Cloudinary<br/>(Outfit, Avatar, ID, Selfie & Condition Photos)"]
        EmailJS["EmailJS<br/>(Signup OTP, Reset OTP & Booking Emails)"]
    end

    UI --> Motion
    UI --> State
    State --> Services
    UI --> Services

    Services --> FBAuth
    Services --> Firestore
    Services --> Cloudinary
    Services --> EmailJS
```

### Key Architectural Decisions
- **Service-Layer Separation:** All Firebase, Cloudinary, and EmailJS calls live under `src/services/` — screens stay focused on state and presentation.
- **Single Source of Truth:** Campus data (6 handover points, 40 hostels, 32 institutes), safety rules, trust tier calculation, and terms content are centralized in `src/utils/trust.js`.
- **Portal-Rendered Modals:** All critical dialogs (`HandoverFlowModal`, `ReportUserModal`, `TwoWayReviewModal`, `TermsAgreementField`) render via `createPortal(..., document.body)` at `z-index: 1000` so page transition transforms never clip them behind the sticky navbar.
- **Isolated Admin Routes:** `/admin` and `/admin/verifications` sit outside `<AppLayout>` so moderators never see student marketplace chrome.
- **Resilient Queries:** Product Detail and Public Profile use `Promise.allSettled` with listing-based owner fallback data so an unavailable sub-query never hides the lender profile or message button.

---

## 🔄 End-to-End Workflows

### 1. Rental Lifecycle & 4-Digit PIN Handover Flow

```mermaid
sequenceDiagram
    actor Renter
    participant App as WardrobeX App
    participant FS as Cloud Firestore
    actor Lender

    Renter->>App: Select dates, pickup spot & accept Rental T&C
    App->>FS: Create booking (status: "pending")
    FS-->>Lender: Notification (booking_request)

    Lender->>App: Click "Accept & Generate PIN"
    App->>FS: Update status: "accepted", save pickupPin + returnPin
    App->>FS: Auto-create real-time chat thread
    FS-->>Renter: Notification (booking_accepted)

    Note over Renter,Lender: Meet at campus food court & check PU Student ID
    Renter->>App: Upload Before-Pickup Photos (Cloudinary)
    Lender-->>Renter: Shares 4-digit Pickup PIN face-to-face
    Renter->>App: Enter Pickup PIN -> Confirm Pickup
    App->>FS: Update status: "active" + pickupConfirmedAt

    Note over Renter,Lender: Return day at agreed campus spot
    Lender->>App: Upload After-Return Photos (Cloudinary)
    Renter-->>Lender: Shares 4-digit Return PIN face-to-face
    Lender->>App: Enter Return PIN -> Confirm Return
    App->>FS: Update status: "completed" + increment completedRentals

    Renter->>App: Submit Two-Way Review (condition, punctuality, deposit speed)
    Lender->>App: Submit Two-Way Review (care, punctuality, communication)
    App->>FS: Recalculate ratings & update Trust Tier
```

### 2. Student ID Verification & Gold Shield Flow

```mermaid
flowchart LR
    A["New User Signup<br/>(Email OTP / Google)"] --> B["Email Verified (Basic)<br/>Browse & Wishlist Only"]
    B --> C["Submit /verify-student<br/>(Enrollment + ID Card + Selfie)"]
    C --> D["Admin Review Queue<br/>(/admin/verifications)"]
    D -->|Approve| E["ID Verified (Gold Shield)<br/>Can Book & List Outfits"]
    D -->|Reject + Reason| F["Rejected Notification<br/>Resubmit Allowed"]
    F --> C
    E -->|"5+ Rentals & 4.5★+"| G["Top Campus Lender<br/>Premium Badge Tier"]
```

---

## 🛠️ Tech Stack

| Layer | Technology | Version | Purpose |
| :--- | :--- | :--- | :--- |
| **Frontend** | React | `^19.2.7` | UI architecture & hooks |
| **Build Tool** | Vite | `^8.1.0` | Lightning-fast HMR & production bundling |
| **Routing** | React Router DOM | `^6.30.4` | SPA routing, protected routes & dynamic params |
| **Animations** | Framer Motion | `^12.41.0` | Route transitions, `layoutId` pills, springs, modals |
| **Theme FX** | View Transitions API | Native | Circular ripple dark/light reveal from click origin |
| **Styling** | Vanilla CSS + Variables | Modern CSS | Liquid Glass tokens, dark/light themes, responsive grids |
| **Icons** | Lucide React | `^1.21.0` | Crisp minimal iconography |
| **Auth & DB** | Firebase | `^10.7.1` | Authentication (Email/Google) & Cloud Firestore |
| **Media CDN** | Cloudinary | REST API | Outfit, avatar, ID card, selfie & condition photos |
| **Email** | EmailJS | `^3.2.0` | Signup OTP, password reset OTP & booking emails |
| **Linter** | oxlint | `^1.69.0` | Fast static analysis & code hygiene |

---

## 🏫 Parul University Campus Data

All campus data is centralized in [`src/utils/trust.js`](src/utils/trust.js):

### 📍 6 Official Campus Handover Points
`Main Food Court` • `Grenzy Food Court` • `Capitol Crust` • `Utopia Food Court` • `PPT` • `Krishna Food Court`

### 🏠 40 Official Hostels & Residences (Grouped)
- **Boys Hostels (20):** Shastri Bhawan (A/B/C), Kalam Bhawan (A/B/C), Tagore Bhawan (A/B/C), Dhyan Bhawan, Sardar Bhawan (A/B/C), Milkha Bhawan-A, Atal Bhawan (A1/A2/B), Azad Bhawan-A, Tilak Bhawan-A, Ratan Tata Bhawan-B
- **Girls Hostels (19):** Sarojini Bhawan (A/B/C), Indira Bhawan (A/B/C), Teresa Bhawan (A/B/C/D), Janki Bhawan, Kalpana Bhawan (A/B), Shakuntala Bhawan (A/B), Rani Laxmibai Bhawan (A/B), Abraham Lincoln-B, Ratan Tata Bhawan-A
- **Co-ed / PG Medical (1):** Ratan Tata Bhawan-C
- **Off-Campus:** Day Scholar (Vadodara), PG / Off-Campus

### 🎓 32 Constituent Institutes & Faculties (Grouped)
- **Engineering, IT & Design (8):** PIT, PIET, PIET (Diploma Studies), Parul Polytechnic Institute, PICA, Faculty of IT & Computer Sciences, PIAR, Parul Institute of Design (PID)
- **Health & Life Sciences (11):** PIMSR, Parul Institute of Ayurved (PIA), Nursing (PIN), Pharmacy (PIP), Pharmacy & Research (PIPR), JNHMC, Parul Institute of Homoeopathy & Research, Physiotherapy, Paramedical & Health Sciences, Applied Sciences (PIAS), College of Agriculture
- **Management, Commerce, Law & Hospitality (5):** PIMR, PIBA, Faculty of Commerce, Parul Institute of Law, Hotel Management & Catering Technology
- **Arts, Humanities & Education (6):** Parul Institute of Arts (Liberal Arts), Fine Arts, Performing Arts, Social Work, Library & Information Science, Faculty of Education
- **Other (2):** Centre for Distance & Online Education, Other PU Institute

---

## 🗺️ Application Route Map

| Route | Screen | Access | Layout |
| :--- | :--- | :--- | :--- |
| `/` | `SplashScreen` | Public | Standalone (refresh-gated) |
| `/onboarding` | `OnboardingScreen` | Public | Standalone |
| `/login` | `LoginScreen` | Public | Split PU Hero (gated by splash on refresh) |
| `/signup` | `SignupScreen` | Public | Split PU Hero + Email OTP |
| `/verify-email` | `VerifyEmailScreen` | Public | Split PU Hero |
| `/forgot-password` | `ForgotPasswordScreen` | Public | Split PU Hero |
| `/verify-reset-otp` | `VerifyResetOtpScreen` | Public | Split PU Hero |
| `/reset-password` | `ResetPasswordScreen` | Public | Split PU Hero |
| `/home` | `HomeScreen` | Protected | Navbar + BottomNav |
| `/explore` | `ExploreScreen` | Protected | Navbar + BottomNav |
| `/listing/new` | `AddListingScreen` | Protected (ID-Gated) | Navbar + BottomNav |
| `/listing/:id/edit` | `AddListingScreen` | Protected (Owner) | Navbar + BottomNav |
| `/listing/:id` | `ProductDetailScreen` | Protected | Focused Header |
| `/listing/:id/book` | `BookingScreen` | Protected (ID-Gated) | Focused Checkout Header |
| `/chat` | `ChatListScreen` | Protected | Navbar + BottomNav |
| `/chat/:chatId` | `ChatScreen` | Protected | Focused Chat Shell |
| `/profile` | `ProfileScreen` | Protected | Navbar + BottomNav |
| `/profile/edit` | `EditProfileScreen` | Protected | Navbar + BottomNav |
| `/profile/:userId` | `ProfileScreen` | Protected | Navbar + BottomNav |
| `/verify-student` | `StudentVerificationScreen` | Protected | Navbar + BottomNav |
| `/notifications` | `NotificationsScreen` | Protected | Navbar + BottomNav |
| `/settings` | `SettingsScreen` | Protected | Focused Settings Header |
| `/admin` | `AdminVerificationsScreen` | Admin Only | **Standalone Admin Console** |
| `/admin/verifications` | `AdminVerificationsScreen` | Admin Only | **Standalone Admin Console** |

---

## 🔒 Firestore Database & Security Rules

Rules live in [`firestore.rules`](firestore.rules) and protect sensitive flows:

| Collection | Purpose | Access Summary |
| :--- | :--- | :--- |
| `users/{userId}` | Profiles, trust tiers, hostel/institute, `blockedUsers` | Users edit own profile (**cannot self-grant `verified` or `isAdmin`**); admins manage verification; others can only update `rating`, `ratingCount`, `completedRentals` |
| `users/{userId}/notifications` | Real-time user notifications | Owner read/update/delete; authenticated create |
| `users/{userId}/trustReviews` | Received two-way booking reviews | Public read; authenticated create |
| `verificationRequests/{userId}` | ID card & selfie submissions | **Private**: Owner & Admin read/write only (`status: "pending"` on user write) |
| `listings/{listingId}` | Outfit rental listings | Public read; authenticated create/update; owner or admin delete |
| `listings/{listingId}/reviews` | Outfit reviews | Public read; authenticated create/update; author delete |
| `bookings/{bookingId}` | Rental bookings, PINs & condition photos | Accessible strictly to `renterId` and `ownerId` |
| `bookings/{bookingId}/reviews` | Per-booking one-review-per-user guard | Authenticated read; reviewer-only write |
| `chats/{chatId}/messages` | Real-time conversations | Participants only |
| `reports/{reportId}` | Student safety reports & disputes | Reporter create/read; Admin read/update |
| `wishlist/{itemId}` | Saved outfits | Owner only |
| `emailVerification` / `passwordResetOTP` | OTP records | Dev/demo client-side OTP flow (see Security Notes) |

---

## 🎨 Design System, Liquid Glass & Motion

### Typography — Modern Editorial Pairing
- **Display / Headings / Brand:** `Playfair Display` (`500`, `600`, `700` + italic)
- **Body / UI / Tabular `₹` Prices:** `Plus Jakarta Sans` (`400`, `500`, `600`, `700`)

### Color Palette
| Token | Light Mode | Dark Mode | Role |
| :--- | :--- | :--- | :--- |
| `--bg-primary` | `#FAFAFA` | `#0F0F0F` | Canvas background |
| `--bg-secondary` | `#FAF7F2` | `#1A1A1A` | Soft warm ivory surfaces |
| `--text-primary` | `#111111` | `#F5F0E8` | Deep obsidian / warm chalk ink |
| `--accent-gold` | `#C9A96E` | `#C9A96E` | Champagne gold accent |
| `--accent-gold-dark` | `#856834` | `#C9A96E` | Antique gold labels & shields |
| `--accent-rose` | `#B76E79` | `#B76E79` | Focus rings, wishlist & alerts |

### Shape, Glass & Motion Tokens
- **Soft Editorial Rectangles:** `6px` tags/badges • `8px` category chips & tabs • `10px–12px` buttons, inputs & search • `18px` floating bottom dock (circles reserved strictly for avatars, dots & round icon buttons).
- **iPhone Liquid Glass:** `backdrop-filter: blur(24px) saturate(185%)`, specular inner top-edge highlights, crisp translucent modal token (`--liquid-glass-modal`), and subtle warm ambient radial orbs behind the canvas.
- **60fps Motion (`src/utils/motion.js`):** GPU-only (`transform`, `opacity`, `clip-path`), `<MotionConfig reducedMotion="user">`, `LUXURY_EASE` (`[0.22, 1, 0.36, 1]`), `SILK_SPRING`, `POP_SPRING`, `layoutId` sliding tab indicators, staggered grids, `whileInView` reveals, portal-animated modals, and circular View Transitions API theme toggle ripple with rotating Sun/Moon morph.

---

## 📂 Project Structure

```text
wardrobex/
├── public/
│   └── favicon.svg                     # Official PU Circle Emblem favicon
├── src/
│   ├── assets/
│   │   └── pu/                         # Real PU photos & SVG brand emblems
│   ├── components/
│   │   ├── auth/
│   │   │   └── PuCampusHero.jsx        # Shared split-panel auth showcase
│   │   ├── common/
│   │   │   ├── BrandMonogram.jsx       # PU Circle Emblem + serif wordmark
│   │   │   ├── Button.jsx              # Shared button primitive
│   │   │   ├── TrustComponents.jsx     # TrustBadge, SafetyRules, Terms, Handover, Report, Review modals
│   │   │   └── TrustComponents.css
│   │   ├── layout/
│   │   │   ├── Navbar.jsx / .css       # Liquid Glass sticky header + theme morph toggle
│   │   │   └── BottomNav.jsx / .css    # Floating squircle mobile dock
│   │   ├── listing/
│   │   │   └── ListingCard.jsx / .css  # Card with image reveal, heart pop & clickable owner link
│   │   └── profile/
│   │       └── RequestsTab.jsx / .css  # Owner booking manager + Accept & Generate PIN
│   ├── context/
│   │   ├── AuthContext.jsx             # Firebase auth state + Firestore userData & refreshUserData()
│   │   └── ThemeContext.jsx            # Light/Dark persistence + circular View Transitions ripple
│   ├── hooks/
│   │   └── useDebounce.js
│   ├── screens/
│   │   ├── SplashScreen.jsx / .css
│   │   ├── OnboardingScreen.jsx / .css
│   │   ├── LoginScreen.jsx / .css
│   │   ├── SignupScreen.jsx
│   │   ├── VerifyEmailScreen.jsx
│   │   ├── ForgotPasswordScreen.jsx
│   │   ├── VerifyResetOtpScreen.jsx
│   │   ├── ResetPasswordScreen.jsx
│   │   ├── HomeScreen.jsx / .css
│   │   ├── ExploreScreen.jsx / .css
│   │   ├── ProductDetailScreen.jsx / .css
│   │   ├── BookingScreen.jsx / .css
│   │   ├── AddListingScreen.jsx / .css
│   │   ├── ChatListScreen.jsx
│   │   ├── ChatScreen.jsx / .css
│   │   ├── ProfileScreen.jsx / .css
│   │   ├── EditProfileScreen.jsx
│   │   ├── StudentVerificationScreen.jsx
│   │   ├── AdminVerificationsScreen.jsx / .css
│   │   ├── NotificationsScreen.jsx / .css
│   │   └── SettingsScreen.jsx / .css
│   ├── services/
│   │   ├── firebase.js                 # Firebase app, Auth & Firestore init
│   │   ├── auth.js                     # Signup, Login, Google OAuth, Logout
│   │   ├── listings.js                 # Listing CRUD, filters & view counter
│   │   ├── bookings.js                 # Bookings, handover PINs, condition photos & stats
│   │   ├── chat.js                     # Real-time Firestore chat & user lookup
│   │   ├── reviews.js                  # Listing reviews & average rating aggregation
│   │   ├── trust.js                    # Reports, block/unblock & two-way booking reviews
│   │   ├── wishlist.js                 # Save / unsave outfits
│   │   ├── notifications.js            # Subscribe, read, single delete & clear all
│   │   ├── cloudinary.js               # Single & multi-image uploads
│   │   └── email.js                    # EmailJS OTP & booking confirmation emails
│   ├── theme/
│   │   ├── variables.css               # Colors, fonts, Liquid Glass & dark mode tokens
│   │   ├── global.css                  # Base resets, ambient orbs, glass layer & theme ripple CSS
│   │   └── animations.css              # Shimmer skeleton, tactile press & reduced-motion guard
│   ├── utils/
│   │   ├── constants.js                # Categories, sizes, colors, conditions, occasions
│   │   ├── formatters.js               # Currency (₹), date & rental cost helpers
│   │   ├── motion.js                   # Centralized Framer Motion presets & PageTransition
│   │   └── trust.js                    # PU hostels, institutes, pickup spots, tiers, safety & T&C
│   ├── App.jsx                         # MotionConfig, AnimatePresence routes & protected gates
│   └── main.jsx                        # React entry point
├── .gitattributes                      # LF line-ending normalization
├── firestore.rules                     # Hardened Firestore security rules
├── index.html                          # Google Fonts (Playfair Display + Plus Jakarta Sans)
├── package.json
└── vite.config.js
```

---

## 🚀 Installation & Setup

### 1. Prerequisites
- **Node.js** `v18+`
- **npm** (On Windows PowerShell with restricted script policy, use `npm.cmd` / `npx.cmd`)
- A **Firebase** project with **Authentication** (Email/Password + Google) & **Cloud Firestore** enabled

### 2. Install Dependencies
```bash
git clone <your-repo-url>
cd wardrobex
npm install
```

### 3. Configure `.env.local` (Admin Console Access)
`.env.local` is already ignored by `.gitignore` (`*.local`). Add your admin email(s) here — **never put passwords in `.env.local` or source code**:

```env
VITE_ADMIN_EMAILS=your-admin-email@gmail.com
```

### 4. Configure External Services
- **Firebase:** Verify project config in [`src/services/firebase.js`](src/services/firebase.js) (for Google Sign-In, ensure your OAuth Web Client Secret in Google Cloud Console matches Firebase Auth → Google → Web SDK configuration and `localhost` is listed under **Authorized domains**).
- **Firestore Rules:** Copy [`firestore.rules`](firestore.rules) into **Firebase Console → Firestore Database → Rules** and click **Publish**.
- **Cloudinary & EmailJS:** Verify your upload preset / service IDs in [`src/services/cloudinary.js`](src/services/cloudinary.js) and [`src/services/email.js`](src/services/email.js).

### 5. Grant Admin Write Permission in Firestore
1. Sign in once in the app using your admin email.
2. Open **Firebase Console → Firestore Database → Data → `users` → `<your-uid>`**.
3. Add field:
   - **Field:** `isAdmin`
   - **Type:** `boolean`
   - **Value:** `true`

### 6. Start the Development Server
```bash
npm run dev
```
- **Student App:** `http://localhost:5173/`
- **Admin Console:** `http://localhost:5173/admin` or `http://localhost:5173/admin/verifications`

---

## 📖 How to Use (User & Admin Guide)

### For Students (Renters & Lenders)
1. **Enter & Sign Up:** Open `/` → click **`Enter the Atelier`** → create an account with Email OTP or Google Sign-In.
2. **Complete Profile (`/profile/edit`):** Add your photo, bio, **Institute**, **Semester**, **Hostel / Residence**, **Preferred Pickup Point**, and optional phone number (choose whether it's visible publicly or only after booking approval).
3. **Verify Student ID (`/verify-student`):** Upload your **PU Student ID card front photo** and a **live selfie holding your ID** to unlock **Gold Shield** booking & lending access.
4. **Browse & Reserve:** Filter outfits on **Home** or **Explore**, check the lender's profile card & reviews, choose a campus pickup spot, optionally enable **Hostel Delivery (`+₹50`)**, accept **Rental Terms & Conditions**, and send your booking request.
5. **Lend an Outfit (`/listing/new`):** Upload up to 6 photos, enter fit/rate/deposit details, select pickup spot + optional Hostel Delivery, accept **Lending Terms & Conditions**, and publish (`₹0` listing fee).
6. **Handover Safely:** Once accepted, open the **Handover Pass** (from **My Rentals**, **Requests**, or **Chat**), upload **Before-Pickup / After-Return photos**, verify the **4-digit Pickup & Return PIN**, and submit your **Two-Way Review** after completion.
7. **Manage Alerts & Theme:** Click the **Moon/Sun** icon for the circular ripple theme switch, and manage notifications with **Mark Read**, **Single Delete**, or **Clear All**.

### For Admins
1. Sign in with an account configured with `isAdmin: true` in Firestore (and listed in `VITE_ADMIN_EMAILS`).
2. Open **Settings → Admin: Review ID Requests** or go directly to **`/admin`**.
3. Use the 5 isolated sidebar sections:
   - **Overview:** Monitor live KPIs, Top Handover Spots bars, Institute distribution, and today's action queue.
   - **ID Verifications:** Filter by status/institute, click **enlarge** on ID card & selfie proofs, add optional rejection notes, and click **Approve Gold Shield** or **Reject**.
   - **Safety Reports:** Triage open reports, review reporter/respondent context, add a moderator note, and **Mark Resolved**.
   - **Users Directory:** Filter by Trust Tier or Institute, inspect rental activity, and **Grant Gold / Revoke** access.
   - **Listings Monitor:** Search all active listings, preview in a new tab, or remove policy-violating posts.

---

## 🧪 Scripts & Verification

```bash
npm run dev      # Start Vite dev server with HMR (http://localhost:5173)
npm run lint     # Run oxlint across the entire codebase
npm run build    # Create production bundle in dist/
npm run preview  # Preview the built production app locally
```

---

## 🔐 Security & Production Hardening Notes

- **EmailJS OTP Flow:** Current `emailVerification` and `passwordResetOTP` rules in `firestore.rules` allow client-side reads/writes for fast demo/dev iteration. Before large-scale public launch, move OTP generation/verification into **Firebase Cloud Functions**.
- **Public Booking Availability:** Listing cards call `getListingBookings()` to show availability badges; if Firestore restricts `/bookings` reads to renter/owner only, consider syncing a public `bookedDates` array onto `listings/{id}` via Cloud Functions for zero permission errors in browser logs.
- **Credentials Hygiene:** Never commit passwords, API secrets, or `.env.local` to Git. Keep `*.local` ignored and rotate any credential that is ever exposed.
- **Line Endings:** [`.gitattributes`](.gitattributes) enforces `LF` normalization across Windows, macOS, and Linux.

---

<div align="center">

**Crafted with precision for Parul University students** • Built on React 19, Vite 8, Firebase & Framer Motion

<br/>

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:856834,50:1f1a12,100:111111&height=110&section=footer" width="100%" alt="WardrobeX Footer" />

</div>
