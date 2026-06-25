# 🌟 WardrobeX

**The Premier Peer-to-Peer Luxury Fashion Rental Marketplace**

![WardrobeX Logo](src/assets/logo.svg)

WardrobeX is a high-end, responsive React web application that allows users to rent out their designer clothing, luxury accessories, and exclusive fashion pieces, while offering renters an affordable way to wear premium fashion. 

Built with modern web technologies, WardrobeX offers a seamless, animated, and highly polished user experience similar to leading luxury fashion platforms.

---

## ✨ Key Features

### 🛍️ Core Marketplace
- **Explore & Discover**: Browse high-quality fashion listings categorized by Dresses, Bags, Accessories, and more.
- **Smart Search**: Filter items based on categories, price, and popularity.
- **Dynamic Hero Gallery**: Cross-fading, high-quality image carousels showcasing premium fashion.

### 🔐 Secure Authentication (Firebase & EmailJS)
- **Email & Password Login**: Secure login and signup flows.
- **OTP Verification**: Email-based OTP verification using EmailJS.
- **Secure Password Reset**: Full forgot-password flow with OTP verification.
- **Profile Management**: Editable profiles with avatars, bios, and location.

### 📅 Booking & Rentals
- **Rent Items**: Seamlessly request to rent an item for specific dates.
- **Manage Requests**: Owners can Accept, Reject, or Complete rental requests in real-time.
- **Rental Dashboard**: Track active rentals, past bookings, and wishlists.

### 💬 Real-Time Chat
- **Firebase Firestore Integration**: Real-time messaging between owners and renters.
- **Chat List**: View all active conversations with unread indicators.

### 🎨 Premium UI/UX & Theming
- **Framer Motion Animations**: Smooth page transitions, staggered list appearances, and interactive micro-animations.
- **Glassmorphism**: Elegant frosted-glass components tailored for luxury aesthetics.
- **Dark Mode Support**: Built-in, fully customizable dark and light themes with a state-persistent toggle.
- **Responsive Design**: Flawless experience across Mobile, Tablet, and Desktop displays.

---

## 🛠️ Technology Stack

- **Frontend Framework**: React 19 + Vite
- **Styling**: Vanilla CSS with CSS Variables & Glassmorphism
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **Backend/Database**: Firebase v10 (Authentication & Firestore)
- **Email Services**: EmailJS (For OTPs & Notifications)

---

## 📂 Project Structure

```text
wardrobex/
├── public/                 # Static public assets
├── src/
│   ├── assets/             # Images, SVGs, and Logos (logo.svg)
│   ├── components/         # Reusable UI components
│   │   ├── common/         # Buttons, Inputs, Loaders
│   │   ├── layout/         # Navbar, BottomNav
│   │   ├── listing/        # Listing cards, Grids
│   │   └── profile/        # RequestsTab, Profile widgets
│   ├── context/            # React Context (AuthContext, ThemeContext)
│   ├── screens/            # Full Page Views (Home, Explore, Chat, Profile, Settings)
│   ├── services/           # API and Firebase wrappers (auth, db, storage, email)
│   ├── theme/              # Global CSS, animations, and variables
│   ├── App.jsx             # Main Router and Layout Wrapper
│   └── main.jsx            # React Entry Point
├── package.json            # Dependencies
└── vite.config.js          # Vite Configuration
```

---

## 🚀 Getting Started

### 1. Prerequisites
Ensure you have the following installed:
- [Node.js](https://nodejs.org/) (v18 or higher)
- npm or yarn

### 2. Installation
Clone the repository and install dependencies:
```bash
cd wardrobex
npm install
```

### 3. Environment Setup
Create a `.env` file in the root directory and add your Firebase and EmailJS credentials:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
VITE_FIREBASE_APP_ID=your_app_id

VITE_EMAILJS_SERVICE_ID=your_emailjs_service_id
VITE_EMAILJS_TEMPLATE_ID=your_emailjs_template_id
VITE_EMAILJS_PUBLIC_KEY=your_emailjs_public_key
```

### 4. Run the Development Server
Start the local Vite development server:
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) to view the app in your browser.

---

## 🎨 Design System

WardrobeX uses a meticulously crafted CSS variables-based design system located in `src/theme/variables.css`.

- **Primary Colors**: Deep Navy, Rose Gold (`--accent-rose`), and Luxury Gold (`--accent-gold`).
- **Typography**: Playfair Display / Didot for headings (Luxury feel), Montserrat / Inter for body (Readability).
- **Surfaces**: Extensive use of `backdrop-filter: blur()` for premium floating elements.

---

## 📄 License
This project is proprietary and confidential. All rights reserved.
