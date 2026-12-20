import React, { useState, useEffect } from 'react';
import {
  ArrowRight,
  ShieldCheck,
  KeyRound,
  Leaf,
  Clock,
  ChevronDown,
  CheckCircle2,
  Send,
  Droplets,
  CloudSun,
  Shield,
  HeartHandshake,
  Bike,
  Utensils,
  Camera,
  MapPin,
} from 'lucide-react';
import { calculateImpactStats, getListings, subscribeToStore } from '../../services/storage';
import { FoodListing, ImpactStats, UserRole } from '../../types';

interface LandingPageProps {
  onNavigate: (view: 'landing' | 'dashboard' | 'marketplace' | 'analytics') => void;
  onOpenAuth: (mode?: 'login' | 'register', role?: UserRole) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onNavigate, onOpenAuth }) => {
  const [stats, setStats] = useState<ImpactStats>(calculateImpactStats());
  const [listings, setListings] = useState<FoodListing[]>([]);
  const [calculatorMeals, setCalculatorMeals] = useState<number>(60);

  // FAQ accordion state
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Contact form state
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactOrg, setContactOrg] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactSuccess, setContactSuccess] = useState(false);

  const syncData = () => {
    setStats(calculateImpactStats());
    const live = getListings().filter(
      (l) => (l.status === 'approved' || l.status === 'partially_reserved') && l.availableQuantity > 0
    );
    setListings(live.slice(0, 3));
  };

  useEffect(() => {
    syncData();
    const unsub = subscribeToStore(syncData);
    return unsub;
  }, []);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setContactSuccess(true);
    setTimeout(() => {
      setContactSuccess(false);
      setContactName('');
      setContactEmail('');
      setContactOrg('');
      setContactMessage('');
    }, 3500);
  };

  const calculatedKg = Math.round(calculatorMeals * 0.45);
  const calculatedCo2 = Math.round(calculatedKg * 2.5);
  const calculatedWater = Math.round(calculatedKg * 1200);

  const faqs = [
    {
      q: 'How does CampusBite guarantee food safety and hygiene?',
      a: 'All food providers must enter cooking timestamps, maximum safe holding temperature, and allergen warnings. Only verified canteens and licensed hostels can post listings. The campus food safety admin inspects listings before they are made available to NGOs.',
    },
    {
      q: 'How does the secure pickup and delivery verification work?',
      a: 'CampusBite uses a multi-stage OTP chain of custody. Canteen staff verify incoming NGO requests with a 4-digit Request OTP, volunteers verify kitchen pickup with a Canteen Pickup OTP, and NGOs confirm shelter arrival with a private 4-digit Delivery OTP.',
    },
    {
      q: 'Can students volunteer without having a motor vehicle?',
      a: 'Yes! Volunteers can register with bicycles or as walking couriers for on-campus quad transfers between dining halls and campus community centers.',
    },
    {
      q: 'How does the platform handle race conditions or double bookings?',
      a: 'Our transaction-safe reservation logic decrements available inventory atomically upon reservation. If two NGOs request the remaining portions simultaneously, the system validates remaining stock before assigning the batch.',
    },
  ];

  return (
    <div className="space-y-24 pb-20">
      {/* HERO SECTION */}
      <section className="relative pt-8 sm:pt-12 pb-6 bg-gradient-to-b from-emerald-50/70 via-white to-neutral-50 border-b border-neutral-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Column: Headline and Call to Actions */}
            <div className="lg:col-span-6 flex flex-col justify-center">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700 mb-3">
                <Leaf className="w-4 h-4 text-emerald-600" />
                <span>Zero Food Waste Campus Initiative</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-[3.1rem] font-extrabold text-neutral-900 tracking-tight leading-[1.1] text-balance">
                Transform campus dining surplus into community nourishment.
              </h1>

              <p className="mt-5 text-base sm:text-lg text-neutral-600 leading-relaxed max-w-xl">
                CampusBite unites university canteens, hostel messes, accredited NGOs, and student volunteers inside one verified food rescue pipeline.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <button
                  onClick={() => onNavigate('marketplace')}
                  className="px-6 py-3.5 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-all shadow-sm hover:shadow-md flex items-center gap-2 whitespace-nowrap"
                >
                  <span>Explore Live Surplus</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onOpenAuth('register', 'ngo')}
                  className="px-6 py-3.5 text-sm font-semibold text-neutral-900 bg-white border border-neutral-300 hover:bg-neutral-50 rounded-xl transition-colors whitespace-nowrap shadow-2xs"
                >
                  Create Account
                </button>
              </div>

              {/* Clean Trust Indicators */}
              <div className="mt-9 pt-6 border-t border-neutral-200/80 grid grid-cols-3 gap-4 text-xs text-neutral-600">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="font-medium">Verified Partners</span>
                </div>
                <div className="flex items-center gap-2">
                  <KeyRound className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="font-medium">Canteen OTP Verification</span>
                </div>
                <div className="flex items-center gap-2">
                  <KeyRound className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="font-medium">Shelter Delivery OTP</span>
                </div>
              </div>
            </div>

            {/* Right Column: Editorial Hero Visual Collage */}
            <div className="lg:col-span-6">
              <div className="grid grid-cols-12 gap-3.5">
                <div className="col-span-12 rounded-3xl overflow-hidden border border-neutral-200 shadow-lg relative group h-72 sm:h-80">
                  <img
                    src="/src/assets/images/hero_food_redistribution_1793810712056.jpg"
                    alt="Campus dining staff and student volunteers packaging fresh surplus food"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-neutral-950/85 via-neutral-950/25 to-transparent flex flex-col justify-end p-6 text-white">
                    <span className="text-[11px] uppercase tracking-wider font-bold text-emerald-300">
                      Live Campus Operations
                    </span>
                    <p className="text-lg font-bold mt-1 text-balance leading-snug">
                      Central Dining Hall & Student Couriers in Action
                    </p>
                    <p className="text-xs text-neutral-200 mt-1">
                      Freshly cooked trays sealed in insulated food-grade crates within 20 minutes of meal service.
                    </p>
                  </div>
                </div>

                <div className="col-span-6 rounded-2xl overflow-hidden border border-neutral-200 shadow-sm relative group h-36">
                  <img
                    src="/src/assets/images/canteen_food_spread_1793810727403.jpg"
                    alt="Warm nutritious Indian vegetarian meals prepared at campus mess"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent flex items-end p-3.5">
                    <span className="text-xs font-semibold text-white">Hot Dining Surplus</span>
                  </div>
                </div>

                <div className="col-span-6 rounded-2xl overflow-hidden border border-neutral-200 shadow-sm relative group h-36">
                  <img
                    src="/src/assets/images/ngo_community_kitchen_1795021958987.jpg"
                    alt="Community kitchen receiving and serving rescued campus meals"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent flex items-end p-3.5">
                    <span className="text-xs font-semibold text-white">Community Distribution</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Full-width 4-column KPI Impact Strip */}
          <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-neutral-100 bg-white rounded-2xl border border-neutral-200 shadow-xs overflow-hidden">
            <div className="p-6 space-y-1">
              <div className="text-2xl sm:text-3xl font-extrabold text-neutral-900 tabular-nums">
                {stats.totalMealsRedistributed.toLocaleString()}
              </div>
              <div className="text-xs text-neutral-500 font-medium">Meals Delivered to People</div>
            </div>

            <div className="p-6 space-y-1">
              <div className="text-2xl sm:text-3xl font-extrabold text-emerald-700 tabular-nums">
                {stats.totalKgSaved.toLocaleString()} kg
              </div>
              <div className="text-xs text-neutral-500 font-medium">Food Waste Diverted</div>
            </div>

            <div className="p-6 space-y-1">
              <div className="text-2xl sm:text-3xl font-extrabold text-neutral-900 tabular-nums">
                {stats.co2EmissionsSavedKg.toLocaleString()} kg
              </div>
              <div className="text-xs text-neutral-500 font-medium">CO₂e Emissions Prevented</div>
            </div>

            <div className="p-6 space-y-1">
              <div className="text-2xl sm:text-3xl font-extrabold text-blue-700 tabular-nums">
                {stats.waterSavedLiters.toLocaleString()} L
              </div>
              <div className="text-xs text-neutral-500 font-medium">Embedded Water Conserved</div>
            </div>
          </div>
        </div>
      </section>

      {/* DEDICATED SEPARATE ROLE ACCESS PORTALS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            Dedicated Role Portals
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 mt-1.5 tracking-tight">
            Separate Access for Every Campus Stakeholder
          </h2>
          <p className="text-xs sm:text-sm text-neutral-600 mt-2">
            CampusBite enforces strict separation of duties. Choose your role portal below to sign in or register with a secure password.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* 1. NGO Portal Card */}
          <div className="bg-white rounded-2xl border border-neutral-200 overflow-hidden shadow-2xs hover:shadow-lg transition-all flex flex-col justify-between group">
            <div>
              <div className="h-1.5 w-full bg-blue-600" />
              <div className="p-6">
                <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center font-bold mb-4 border border-blue-100">
                  <HeartHandshake className="w-6 h-6" />
                </div>
                <div className="text-[11px] font-bold text-blue-700 uppercase tracking-wider">
                  Accredited Relief
                </div>
                <h3 className="text-lg font-bold text-neutral-900 mt-1">NGO Partner Portal</h3>
                <p className="text-xs text-neutral-600 mt-2 leading-relaxed">
                  For registered NGOs, orphanages, youth shelters, and community pantries requesting surplus food batches.
                </p>
              </div>
            </div>
            <div className="px-6 pb-6 pt-4 border-t border-neutral-100 space-y-2">
              <button
                onClick={() => onOpenAuth('login', 'ngo')}
                className="w-full py-2.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors shadow-2xs"
              >
                NGO Sign In
              </button>
              <button
                onClick={() => onOpenAuth('register', 'ngo')}
                className="w-full py-2 text-xs font-semibold text-blue-700 hover:bg-blue-50 rounded-xl transition-colors"
              >
                Register New NGO
              </button>
            </div>
          </div>

          {/* 2. Admin Portal Card */}
          <div className="bg-white rounded-2xl border border-neutral-200 overflow-hidden shadow-2xs hover:shadow-lg transition-all flex flex-col justify-between group">
            <div>
              <div className="h-1.5 w-full bg-purple-700" />
              <div className="p-6">
                <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-700 flex items-center justify-center font-bold mb-4 border border-purple-100">
                  <Shield className="w-6 h-6" />
                </div>
                <div className="text-[11px] font-bold text-purple-700 uppercase tracking-wider">
                  Restricted Clearance
                </div>
                <h3 className="text-lg font-bold text-neutral-900 mt-1">Admin Security Console</h3>
                <p className="text-xs text-neutral-600 mt-2 leading-relaxed">
                  For university sustainability officers and food safety auditors to verify filings and assign couriers.
                </p>
              </div>
            </div>
            <div className="px-6 pb-6 pt-4 border-t border-neutral-100 space-y-2">
              <button
                onClick={() => onOpenAuth('login', 'admin')}
                className="w-full py-2.5 text-xs font-semibold text-white bg-purple-700 hover:bg-purple-800 rounded-xl transition-colors shadow-2xs"
              >
                Admin Security Login
              </button>
              <div className="text-center py-2 text-[11px] text-neutral-400">
                Faculty Passkey Required
              </div>
            </div>
          </div>

          {/* 3. Canteen Portal Card */}
          <div className="bg-white rounded-2xl border border-neutral-200 overflow-hidden shadow-2xs hover:shadow-lg transition-all flex flex-col justify-between group">
            <div>
              <div className="h-1.5 w-full bg-amber-600" />
              <div className="p-6">
                <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center font-bold mb-4 border border-amber-100">
                  <Utensils className="w-6 h-6" />
                </div>
                <div className="text-[11px] font-bold text-amber-700 uppercase tracking-wider">
                  Food Providers
                </div>
                <h3 className="text-lg font-bold text-neutral-900 mt-1">Canteen & Mess Portal</h3>
                <p className="text-xs text-neutral-600 mt-2 leading-relaxed">
                  For dining hall chefs, hostel mess supervisors, and caterers posting or managing surplus meals.
                </p>
              </div>
            </div>
            <div className="px-6 pb-6 pt-4 border-t border-neutral-100 space-y-2">
              <button
                onClick={() => onOpenAuth('login', 'canteen')}
                className="w-full py-2.5 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-xl transition-colors shadow-2xs"
              >
                Canteen Staff Login
              </button>
              <button
                onClick={() => onOpenAuth('register', 'canteen')}
                className="w-full py-2 text-xs font-semibold text-amber-700 hover:bg-amber-50 rounded-xl transition-colors"
              >
                Register Dining Mess
              </button>
            </div>
          </div>

          {/* 4. Volunteer Portal Card */}
          <div className="bg-white rounded-2xl border border-neutral-200 overflow-hidden shadow-2xs hover:shadow-lg transition-all flex flex-col justify-between group">
            <div>
              <div className="h-1.5 w-full bg-emerald-600" />
              <div className="p-6">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold mb-4 border border-emerald-100">
                  <Bike className="w-6 h-6" />
                </div>
                <div className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider">
                  Student Network
                </div>
                <h3 className="text-lg font-bold text-neutral-900 mt-1">Volunteer Courier Portal</h3>
                <p className="text-xs text-neutral-600 mt-2 leading-relaxed">
                  For university students executing insulated pickups, Canteen OTP handovers, and OTP verified deliveries.
                </p>
              </div>
            </div>
            <div className="px-6 pb-6 pt-4 border-t border-neutral-100 space-y-2">
              <button
                onClick={() => onOpenAuth('login', 'volunteer')}
                className="w-full py-2.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-colors shadow-2xs"
              >
                Volunteer Sign In
              </button>
              <button
                onClick={() => onOpenAuth('register', 'volunteer')}
                className="w-full py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 rounded-xl transition-colors"
              >
                Join as Student Courier
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* CAMPUS ECOSYSTEM PHOTO GALLERY */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 flex items-center gap-1.5">
              <Camera className="w-3.5 h-3.5" />
              <span>Across the Campus Network</span>
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 mt-1 tracking-tight">
              From Kitchen Counter to Community Table
            </h2>
          </div>
          <p className="text-xs text-neutral-600 max-w-md">
            Every batch is photographed, temperature-checked, and transported safely across our university dining halls and local relief shelters.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          {/* Large Left Photo */}
          <div className="md:col-span-5 rounded-3xl overflow-hidden relative group min-h-[280px] md:min-h-[380px] border border-neutral-200 shadow-sm">
            <img
              src="/src/assets/images/volunteer_campus_delivery_1793810750858.jpg"
              alt="Student courier delivering thermal food containers by campus bicycle"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent flex flex-col justify-end p-6 text-white">
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                Rapid Eco-Transit
              </span>
              <h3 className="text-lg font-bold mt-1">Student Bicycle & Quad Couriers</h3>
              <p className="text-xs text-neutral-200 mt-1">
                Student volunteers pick up sealed batches between classes using thermal backpacks and 4-digit OTP verification.
              </p>
            </div>
          </div>

          {/* Right 2x2 Mosaic */}
          <div className="md:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-2xl overflow-hidden relative group h-44 sm:h-46 border border-neutral-200 shadow-sm">
              <img
                src="/src/assets/images/bakery_sandwiches_spread_1795021957323.jpg"
                alt="Freshly packaged sandwiches and artisan bakery surplus from campus cafe"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-4 text-white">
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                  Bakery & Cafes
                </span>
                <div className="text-sm font-bold">Artisan Wraps & Pastries</div>
              </div>
            </div>

            <div className="rounded-2xl overflow-hidden relative group h-44 sm:h-46 border border-neutral-200 shadow-sm">
              <img
                src="/src/assets/images/fresh_fruit_dairy_1795021957926.jpg"
                alt="Fresh produce crates, fruit bowls, and chilled campus dairy"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-4 text-white">
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-300">
                  Cold-Chain Fresh
                </span>
                <div className="text-sm font-bold">Fruits, Salads & Chilled Dairy</div>
              </div>
            </div>

            <div className="rounded-2xl overflow-hidden relative group h-44 sm:h-46 border border-neutral-200 shadow-sm">
              <img
                src="/src/assets/images/canteen_food_spread_1793810727403.jpg"
                alt="Central dining hall hot lunch trays ready for rescue"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-4 text-white">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                  Hostel Messes
                </span>
                <div className="text-sm font-bold">Hot Nutritious Cooked Meals</div>
              </div>
            </div>

            <div className="rounded-2xl overflow-hidden relative group h-44 sm:h-46 border border-neutral-200 shadow-sm">
              <img
                src="/src/assets/images/ngo_community_kitchen_1795021958987.jpg"
                alt="Local NGO volunteers organizing meal distribution"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-4 text-white">
                <span className="text-[10px] font-bold uppercase tracking-wider text-purple-300">
                  Accredited NGOs
                </span>
                <div className="text-sm font-bold">Verified Shelter Meal Service</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* LIVE SURPLUS PREVIEW STRIP */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              Live Campus Board
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 mt-1 tracking-tight">
              Active Surplus Batches Ready for Rescue
            </h2>
          </div>
          <button
            onClick={() => onNavigate('marketplace')}
            className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1.5 self-start sm:self-auto px-4 py-2 bg-emerald-50 rounded-xl border border-emerald-200/70 transition-colors"
          >
            <span>View all active listings</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {listings.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl border border-neutral-200 overflow-hidden shadow-2xs hover:shadow-lg transition-all flex flex-col group"
            >
              <div className="h-48 relative bg-neutral-100 overflow-hidden">
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent flex items-end justify-between p-4 text-white">
                  <span className="text-xs font-bold tabular-nums">
                    {item.availableQuantity} {item.unit} remaining
                  </span>
                  <span className="text-[11px] font-medium text-emerald-200 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    By{' '}
                    {new Date(item.pickupDeadline).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="text-[11px] text-neutral-500 font-medium flex items-center gap-1.5">
                    <span className="font-semibold text-neutral-700">{item.providerName}</span>
                    <span>·</span>
                    <span className="truncate">{item.providerLocation}</span>
                  </div>
                  <h3 className="text-base font-bold text-neutral-900 mt-1 line-clamp-1">
                    {item.title}
                  </h3>
                  <p className="text-xs text-neutral-600 mt-2 line-clamp-2 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="mt-4 pt-4 border-t border-neutral-100 flex items-center justify-between">
                  <div className="text-xs text-neutral-500">
                    {item.isVegetarian ? 'Vegetarian' : 'Non-Veg'} · {item.storageCondition}
                  </div>
                  <button
                    onClick={() => onNavigate('marketplace')}
                    className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
                  >
                    <span>Reserve</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* HOW CAMPUSBITE WORKS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            System Workflow
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 mt-1.5 tracking-tight">
            How Campus Surplus Reaches Those in Need
          </h2>
          <p className="text-xs sm:text-sm text-neutral-600 mt-2">
            A closed-loop, accountable redistribution pipeline engineered for university operations.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="p-6 bg-white rounded-2xl border border-neutral-200 space-y-3 shadow-2xs">
            <div className="w-10 h-10 rounded-xl bg-neutral-900 text-white flex items-center justify-center font-bold text-sm">
              01
            </div>
            <h3 className="text-base font-bold text-neutral-900">Surplus Logged</h3>
            <p className="text-xs text-neutral-600 leading-relaxed">
              Canteen staff upload food photos, portions, temperature conditions, allergens, and pickup windows after meal shifts.
            </p>
          </div>

          <div className="p-6 bg-white rounded-2xl border border-neutral-200 space-y-3 shadow-2xs">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold text-sm">
              02
            </div>
            <h3 className="text-base font-bold text-neutral-900">Safety & Review</h3>
            <p className="text-xs text-neutral-600 leading-relaxed">
              Sustainability admins verify cooking timestamps and facility hygiene clearance before publishing batches live.
            </p>
          </div>

          <div className="p-6 bg-white rounded-2xl border border-neutral-200 space-y-3 shadow-2xs">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-sm">
              03
            </div>
            <h3 className="text-base font-bold text-neutral-900">NGO Reservation</h3>
            <p className="text-xs text-neutral-600 leading-relaxed">
              Verified NGOs reserve full or partial meal batches safely with atomic inventory locking to prevent double booking.
            </p>
          </div>

          <div className="p-6 bg-white rounded-2xl border border-neutral-200 space-y-3 shadow-2xs">
            <div className="w-10 h-10 rounded-xl bg-purple-600 text-white flex items-center justify-center font-bold text-sm">
              04
            </div>
            <h3 className="text-base font-bold text-neutral-900">Dual-OTP Delivery</h3>
            <p className="text-xs text-neutral-600 leading-relaxed">
              Once canteen staff approve a request, student volunteers and NGOs verify kitchen pickup and final shelter delivery with 4-digit OTPs.
            </p>
          </div>
        </div>
      </section>

      {/* INTERACTIVE CARBON & WATER REDUCTION CALCULATOR */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="bg-neutral-900 text-white rounded-3xl p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center overflow-hidden">
          <div className="lg:col-span-7">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              Interactive Sustainability Model
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold mt-1.5 tracking-tight">
              Calculate Your Dining Hall’s Ecological Impact
            </h2>
            <p className="text-xs sm:text-sm text-neutral-300 mt-2 leading-relaxed">
              Slide to estimate the direct carbon and agricultural water savings generated when campus meals are rescued instead of landfilled.
            </p>

            <div className="mt-8 space-y-4">
              <div className="flex items-center justify-between text-xs">
                <span className="text-neutral-300 font-medium">Meals Diverted from Waste:</span>
                <span className="text-xl font-bold text-emerald-400 tabular-nums">
                  {calculatorMeals} meals
                </span>
              </div>
              <input
                type="range"
                min="10"
                max="500"
                step="10"
                value={calculatorMeals}
                onChange={(e) => setCalculatorMeals(parseInt(e.target.value, 10))}
                className="w-full accent-emerald-500 h-2 bg-neutral-800 rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-neutral-500 font-mono">
                <span>10 meals</span>
                <span>250 meals</span>
                <span>500 meals</span>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-neutral-800">
              <div className="p-4 bg-neutral-800/80 rounded-2xl border border-neutral-700/60">
                <div className="flex items-center gap-2 text-neutral-400 text-xs mb-1">
                  <Leaf className="w-4 h-4 text-emerald-400" />
                  <span>Food Weight</span>
                </div>
                <div className="text-2xl font-bold text-white tabular-nums">{calculatedKg} kg</div>
                <div className="text-[11px] text-neutral-400 mt-0.5">Kept out of landfill</div>
              </div>

              <div className="p-4 bg-neutral-800/80 rounded-2xl border border-neutral-700/60">
                <div className="flex items-center gap-2 text-neutral-400 text-xs mb-1">
                  <CloudSun className="w-4 h-4 text-amber-400" />
                  <span>CO₂e Avoided</span>
                </div>
                <div className="text-2xl font-bold text-emerald-400 tabular-nums">
                  {calculatedCo2} kg
                </div>
                <div className="text-[11px] text-neutral-400 mt-0.5">GHG emissions prevented</div>
              </div>

              <div className="p-4 bg-neutral-800/80 rounded-2xl border border-neutral-700/60">
                <div className="flex items-center gap-2 text-neutral-400 text-xs mb-1">
                  <Droplets className="w-4 h-4 text-blue-400" />
                  <span>Water Conserved</span>
                </div>
                <div className="text-2xl font-bold text-blue-400 tabular-nums">
                  {calculatedWater.toLocaleString()} L
                </div>
                <div className="text-[11px] text-neutral-400 mt-0.5">Agricultural water saved</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 h-72 lg:h-full min-h-[280px] rounded-2xl overflow-hidden border border-neutral-700/60 relative">
            <img
              src="/src/assets/images/fresh_fruit_dairy_1795021957926.jpg"
              alt="Fresh rescued produce and campus groceries"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-neutral-950/90 via-neutral-950/20 to-transparent flex flex-col justify-end p-6">
              <div className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                Verified Climate Action
              </div>
              <p className="text-sm font-semibold text-white mt-1">
                Every rescued portion reduces methane emissions and supports campus zero-waste targets.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* COMMUNITY TESTIMONIALS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-xl mx-auto mb-10">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            Field Testimonials
          </span>
          <h2 className="text-2xl font-extrabold text-neutral-900 mt-1.5">
            Real Voices from the Campus Ecosystem
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 bg-white rounded-2xl border border-neutral-200 flex flex-col justify-between shadow-2xs">
            <p className="text-xs sm:text-sm text-neutral-700 leading-relaxed">
              "Before CampusBite, our dining staff had to discard up to 30 trays of fresh lunch buffer every single day. Now, within 20 minutes of service ending, volunteers arrive with insulated crates and the food feeds residents at Hope Shelter."
            </p>
            <div className="mt-6 pt-4 border-t border-neutral-100 flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-amber-100 text-amber-800 font-bold text-xs flex items-center justify-center">
                MM
              </div>
              <div>
                <div className="font-bold text-xs text-neutral-900">Chef Marcus Miller</div>
                <div className="text-[11px] text-neutral-500">Head Caterer, Central Campus Dining Hall</div>
              </div>
            </div>
          </div>

          <div className="p-6 bg-white rounded-2xl border border-neutral-200 flex flex-col justify-between shadow-2xs">
            <p className="text-xs sm:text-sm text-neutral-700 leading-relaxed">
              "The OTP verification provides complete trust for our shelter board. We know exact timestamps, volunteer identity, and allergen details before the van arrives. It has transformed our evening feeding program."
            </p>
            <div className="mt-6 pt-4 border-t border-neutral-100 flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-800 font-bold text-xs flex items-center justify-center">
                AC
              </div>
              <div>
                <div className="font-bold text-xs text-neutral-900">Amina Chen</div>
                <div className="text-[11px] text-neutral-500">Program Director, FeedHope Community Network</div>
              </div>
            </div>
          </div>

          <div className="p-6 bg-white rounded-2xl border border-neutral-200 flex flex-col justify-between shadow-2xs">
            <p className="text-xs sm:text-sm text-neutral-700 leading-relaxed">
              "As a student volunteer, picking up packaged meal containers between classes is smooth. The canteen Pickup OTP confirms handover instantly and the NGO receiving team is always so grateful."
            </p>
            <div className="mt-6 pt-4 border-t border-neutral-100 flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center justify-center">
                RS
              </div>
              <div>
                <div className="font-bold text-xs text-neutral-900">Rahul Sharma</div>
                <div className="text-[11px] text-neutral-500">B.Tech Student, Lead Volunteer Courier</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ ACCORDION */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-8">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            Answers & Policies
          </span>
          <h2 className="text-2xl font-extrabold text-neutral-900 mt-1.5">Frequently Asked Questions</h2>
        </div>

        <div className="divide-y divide-neutral-200 bg-white rounded-2xl border border-neutral-200 overflow-hidden shadow-2xs">
          {faqs.map((faq, index) => (
            <div key={index} className="p-5">
              <button
                onClick={() => setOpenFaq(openFaq === index ? null : index)}
                className="w-full flex items-center justify-between text-left gap-4 font-semibold text-sm text-neutral-900"
              >
                <span>{faq.q}</span>
                <ChevronDown
                  className={`w-4 h-4 text-neutral-500 shrink-0 transition-transform ${
                    openFaq === index ? 'rotate-180 text-emerald-700' : ''
                  }`}
                />
              </button>
              {openFaq === index && (
                <div className="mt-3 text-xs sm:text-sm text-neutral-600 leading-relaxed">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* CONTACT US FORM */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6">
        <div className="bg-white rounded-3xl border border-neutral-200 p-8 shadow-xs">
          <div className="max-w-xl">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              Get in Touch
            </span>
            <h2 className="text-2xl font-extrabold text-neutral-900 mt-1.5">
              Contact Campus Sustainability Committee
            </h2>
            <p className="text-xs text-neutral-600 mt-1">
              Have questions about onboarding your hostel mess, registering your community pantry, or volunteering?
            </p>
          </div>

          {contactSuccess ? (
            <div className="mt-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>Thank you! Your inquiry has been sent to the University Food Recovery Officer.</span>
            </div>
          ) : (
            <form onSubmit={handleContactSubmit} className="mt-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-neutral-700 mb-1">
                    Your Name
                  </label>
                  <input
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Prof. or Student Name"
                    className="w-full text-xs px-3.5 py-2.5 border border-neutral-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-700 mb-1">
                    Official Email
                  </label>
                  <input
                    type="email"
                    required
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="name@university.edu"
                    className="w-full text-xs px-3.5 py-2.5 border border-neutral-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-700 mb-1">
                  Department / Hostel / Organization
                </label>
                <input
                  type="text"
                  required
                  value={contactOrg}
                  onChange={(e) => setContactOrg(e.target.value)}
                  placeholder="e.g. South Hostel Committee or Metro Shelter Trust"
                  className="w-full text-xs px-3.5 py-2.5 border border-neutral-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-700 mb-1">
                  Message / Inquiries
                </label>
                <textarea
                  required
                  rows={3}
                  value={contactMessage}
                  onChange={(e) => setContactMessage(e.target.value)}
                  placeholder="Tell us about your kitchen capacity or volunteer availability..."
                  className="w-full text-xs px-3.5 py-2.5 border border-neutral-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 resize-none"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="px-6 py-2.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-colors shadow-sm flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send Message</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </section>
    </div>
  );
};
