# Alloy Wheels Co. — E-Commerce Store

A full e-commerce application for alloy wheels built with vanilla HTML/CSS/JS, Firebase Firestore, and Google Authentication.

---

## Project Structure

```
alloy-wheels/
├── index.html              # Main shop page (product listing, cart, checkout)
├── css/
│   └── style.css           # Global styles
├── js/
│   ├── firebase-config.js  # Firebase init + Firestore API helpers
│   ├── auth.js             # Google Auth module
│   ├── cart.js             # Cart management
│   ├── payment.js          # Payment blackbox + modal UI
│   └── utils.js            # Shared utilities (toast, loader, bill printer)
└── pages/
    ├── admin.html          # Admin panel (products CRUD, orders, users, dashboard)
    └── history.html        # User order history + bill printing
```

---

## Firebase Setup

### 1. Create Firebase Project
1. Go to https://console.firebase.google.com
2. Create a new project (e.g. "alloy-wheels-store")
3. Enable **Google Analytics** (optional)

### 2. Enable Authentication
1. Firebase Console → **Authentication** → **Sign-in method**
2. Enable **Google** provider
3. Add your domain to Authorized Domains

### 3. Enable Firestore
1. Firebase Console → **Firestore Database** → **Create database**
2. Choose **production mode** (we'll add rules below)
3. Select a region

### 4. Firestore Security Rules
Paste these rules in Firestore → Rules tab:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Helper functions
    function isAuth() { return request.auth != null; }
    function isAdmin() {
      return isAuth() && get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    function isOwner(uid) { return isAuth() && request.auth.uid == uid; }

    // Products — anyone authenticated can read; only admins can write
    match /products/{productId} {
      allow read: if isAuth();
      allow write: if isAdmin();
    }

    // Users — users can read/write their own doc; admins can read all
    match /users/{userId} {
      allow read: if isOwner(userId) || isAdmin();
      allow create: if isOwner(userId);
      allow update: if isAdmin();
    }

    // Carts — users can only access their own cart
    match /carts/{userId} {
      allow read, write: if isOwner(userId);
    }

    // Orders — users can create and read their own orders; admins can read all
    match /orders/{orderId} {
      allow create: if isAuth();
      allow read: if isAuth() && (resource.data.userId == request.auth.uid || isAdmin());
      allow update: if isAdmin();
    }
  }
}
```

### 5. Get Firebase Config
1. Firebase Console → **Project Settings** (gear icon)
2. Under **Your apps** → **Web app** → **Add app** → register
3. Copy the `firebaseConfig` object

### 6. Update Config in Code
Open `js/firebase-config.js` and replace:

```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

### 7. Set Admin Emails
In `js/firebase-config.js`, add your admin Gmail(s):

```javascript
const ADMIN_EMAILS = ["your-admin@gmail.com"];
```

---

## Running the App

**Option A — VS Code Live Server:**
1. Install the "Live Server" extension
2. Right-click `index.html` → Open with Live Server

**Option B — Python HTTP server:**
```bash
cd alloy-wheels
python3 -m http.server 8080
# Open http://localhost:8080
```

**Option C — Node.js:**
```bash
npx serve alloy-wheels
```

---

## Features

### User Features
- ✅ Google Sign-In / Sign-Out
- ✅ Browse products with search, filter by category/size, sort
- ✅ Add to cart with quantity controls
- ✅ Persistent cart (saved to Firestore per user)
- ✅ Checkout with payment modal (card/UPI/net banking)
- ✅ GST (18%) auto-calculated
- ✅ Order history with printable invoices
- ✅ Products soft-deleted by admin remain invisible to users

### Admin Features
- ✅ Dashboard with stats (products, orders, revenue, users)
- ✅ Full product CRUD (create, read, update, soft-delete, restore)
- ✅ Product image via URL with live preview
- ✅ Soft delete: product removed from user view but preserved in DB
- ✅ View all orders with full details
- ✅ Print any customer invoice
- ✅ User management view

### Technical
- ✅ Firebase Firestore (no custom backend)
- ✅ Google Authentication
- ✅ Axios loaded from CDN (wraps Firestore calls)
- ✅ Payment blackbox (simulated gateway, extensible to Razorpay/Stripe)
- ✅ Firestore Security Rules
- ✅ Auto-seeds sample products on first run

---

## Sample Products (Auto-seeded)
On first login with an admin account, call `seedProductsIfEmpty()` in browser console to add 8 sample products.

---

## Payment Integration
The `Payment` module in `js/payment.js` is a blackbox. To integrate a real gateway:
1. Replace `_simulateGateway()` with actual API calls to Razorpay/Stripe
2. The interface (`processPayment`, `generateBill`) remains the same

---

## Admin Access
1. Add your email to `ADMIN_EMAILS` in `js/firebase-config.js`
2. Sign in with that Google account
3. The "Admin" button appears in the header
4. Navigate directly to `pages/admin.html`
