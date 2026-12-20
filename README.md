# CampusBite – Campus Food Waste Management and Redistribution System

CampusBite is a university-grade web application that connects college canteens, hostels, event organizers, accredited NGOs, and student volunteer couriers to eliminate campus food waste and redistribute surplus meals to local communities.

---

## 🚀 Quick Start Guide (Run Locally in VS Code)

### Prerequisites
- **Node.js**: Version 18.0.0 or higher ([Download Node.js](https://nodejs.org/))
- **npm**: (Included with Node.js)
- **VS Code**: Recommended code editor

### Step-by-Step Setup

1. **Extract and Open the Project**:
   ```bash
   # Extract the zip file and navigate into the folder:
   cd campusbite-project
   ```
   Open the folder in VS Code (`code .`).

2. **Install Dependencies**:
   Open the integrated terminal in VS Code (`Ctrl + ~` on Windows/Linux or `Cmd + ~` on Mac) and run:
   ```bash
   npm install
   ```

3. **Start the Development Server**:
   ```bash
   npm run dev
   ```

4. **Open in Your Browser**:
   Open your browser and navigate to:
   ```
   http://localhost:3000
   ```
   *(Or the local port displayed in your terminal)*

---

## 🔑 Dedicated Role Portals & Demo Credentials

CampusBite enforces strict Role-Based Access Control (RBAC). Use the **"Role Portals"** menu in the top-right header or on the landing page to access any role:

### 1. 🛡️ Admin Security Console
- **Role**: Sustainability Committee & Food Safety Authority
- **Email**: `admin@campusbite.edu`
- **Password**: `adminSecure2026`
- **Security PIN**: `9924-CB`
- **Capabilities**: Verify pending NGO and volunteer applications, review food safety compliance, certify surplus food batches, assign volunteer couriers to NGO requests, monitor live deliveries, and manage complaints.

### 2. 🤝 NGO Partner Portal
- **Role**: Food Banks, Youth Shelters & Community Pantries
- **Email**: `contact@feedhope.org` *(FeedHope Community)* or `care@havenhouse.org` *(Haven House)*
- **Password**: `ngoSecure2026`
- **Capabilities**: Request available surplus meals, view delivery tracking, receive their private 4-digit Delivery OTP, confirm food receipts, and submit feedback.

### 3. 🍳 Canteen Staff Portal
- **Role**: Campus Dining Halls, Hostel Kitchens & Caterers
- **Email**: `canteen.central@campusbite.edu` *(Central Dining Hall)*
- **Password**: `canteen2026`
- **Capabilities**: Post surplus food batches with temperature specs, allergen tags, and expiry timers; display the dynamic **Canteen Handover QR Code** for volunteer physical pickup.

### 4. 🚴 Student Volunteer Courier Portal
- **Role**: Student Food Rescue Courier Network
- **Email**: `rahul.sharma@campusbite.edu` *(Rahul Sharma - Lead Courier)*
- **Password**: `volunteer2026`
- **Capabilities**: Toggle availability (`Available` / `Busy` / `Offline`), accept delivery assignments, scan Canteen QR code to verify pickup, upload handover proof, and enter the NGO's 4-digit Delivery OTP to confirm receipt.

*(Note: Each login portal also features a convenient **"Fill Sample Login"** button for quick demonstration testing!)*

---

## 📁 Project Architecture

```
├── index.html                   # HTML entry with font preloads & meta tags
├── package.json                 # Project dependencies & scripts
├── vite.config.ts               # Vite bundler configuration
├── tsconfig.json                # TypeScript compiler configuration
├── metadata.json                # AI Studio manifest
├── public/                      # Static assets & downloadable bundle
└── src/
    ├── main.tsx                 # React DOM mount entry
    ├── App.tsx                  # Main application router & role view coordinator
    ├── index.css                # Tailwind CSS v4 styling & typography
    ├── types/
    │   └── index.ts             # TypeScript definitions for Users, Listings, Requests
    ├── services/
    │   ├── authContext.tsx      # Authentication context with role checks
    │   └── storage.ts           # Reactive local storage & transaction-safe inventory
    ├── assets/
    │   └── images/              # High-fidelity photography for canteens & volunteers
    └── components/
        ├── layout/
        │   ├── Header.tsx       # Top bar navigation & role portals menu
        │   └── Footer.tsx       # System footer & legal notice
        ├── landing/
        │   └── LandingPage.tsx  # Hero, Live board, Impact calculator, Portals
        ├── marketplace/
        │   └── FoodMarketplace.tsx # Surplus food listings & reservation modal
        ├── admin/
        │   └── AdminDashboard.tsx  # Verifications, Approvals, Dispatch & Complaints
        ├── canteen/
        │   └── CanteenDashboard.tsx# Surplus post form & Handover QR code modal
        ├── ngo/
        │   └── NgoDashboard.tsx    # NGO request tracking & Delivery OTP display
        ├── volunteer/
        │   └── VolunteerDashboard.tsx # Pickup mission steps, QR scan, OTP verification
        ├── analytics/
        │   └── AnalyticsView.tsx   # Environmental carbon/water metrics & CSV export
        └── common/
            ├── FeedbackModal.tsx   # Issue reporting & feedback submission
            └── NotificationBell.tsx# Real-time alert center
```

---

## 🛠️ Build for Production

To create an optimized production build:
```bash
npm run build
```
Preview the production build locally:
```bash
npm run preview
```

---
*Developed for University Software Engineering Group Project Demonstration.*
