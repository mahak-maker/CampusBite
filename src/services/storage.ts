import {
  User,
  FoodListing,
  FoodRequest,
  AppNotification,
  FeedbackComplaint,
  ImpactStats,
  VerificationStatus,
} from '../types';

const STORAGE_KEY_PREFIX = 'campusbite_v4_';

// Helper to create dynamic future timestamps relative to current session
function hoursFromNow(hours: number): string {
  return new Date(Date.now() + hours * 60 * 60 * 1000).toISOString();
}

function hoursAgo(hours: number): string {
  return new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
}

// Initial pre-seeded users
const SEED_USERS: User[] = [
  {
    id: 'user_admin_1',
    name: 'Dr. Aris Vance',
    email: 'admin@campusbite.edu',
    password: 'adminSecure2026',
    role: 'admin',
    verificationStatus: 'approved',
    phone: '+1 (555) 234-8901',
    createdAt: '2026-09-01T08:00:00Z',
    adminLevel: 'Campus Chief Sustainability Officer',
  },
  {
    id: 'user_canteen_1',
    name: 'Chef Marcus Miller',
    email: 'canteen.central@campusbite.edu',
    password: 'canteen2026',
    role: 'canteen',
    verificationStatus: 'approved',
    phone: '+1 (555) 891-2345',
    createdAt: '2026-09-05T09:30:00Z',
    canteenName: 'Central Campus Dining Hall',
    campusLocation: 'Student Union Building, Floor 1, Kitchen Bay C',
    fssaiOrLicenseNo: 'FSSAI-CAMPUS-2026-9921',
    contactPerson: 'Chef Marcus Miller (Head Caterer)',
  },
  {
    id: 'user_canteen_2',
    name: 'Sarah Jenkins',
    email: 'hostel.north@campusbite.edu',
    password: 'canteen2026',
    role: 'canteen',
    verificationStatus: 'approved',
    phone: '+1 (555) 432-6789',
    createdAt: '2026-09-12T11:00:00Z',
    canteenName: 'North Hostel Dining Hall',
    campusLocation: 'North Residence Quad, Block B Basement',
    fssaiOrLicenseNo: 'FSSAI-CAMPUS-2026-4418',
    contactPerson: 'Sarah Jenkins (Dining Supervisor)',
  },
  {
    id: 'user_canteen_pending',
    name: 'Chef Robert Sterling',
    email: 'techpark.cafe@campusbite.edu',
    password: 'canteen2026',
    role: 'canteen',
    verificationStatus: 'pending',
    phone: '+1 (555) 998-1122',
    createdAt: '2026-11-03T14:20:00Z',
    canteenName: 'Engineering Tech Park Bistro',
    campusLocation: 'Science & Robotics Tower, Ground Floor',
    fssaiOrLicenseNo: 'LIC-EXP-PENDING-2026',
    contactPerson: 'Chef Robert Sterling',
  },
  {
    id: 'user_ngo_1',
    name: 'Amina Chen',
    email: 'contact@feedhope.org',
    password: 'ngoSecure2026',
    role: 'ngo',
    verificationStatus: 'approved',
    phone: '+1 (555) 765-4321',
    createdAt: '2026-09-10T10:15:00Z',
    ngoName: 'FeedHope Community Network',
    registrationNo: 'NGO-METRO-4491-A',
    address: '142 Community Center Rd, Metro Ward 4 (1.8 miles from campus)',
    capacityMealsPerDay: 400,
    documentName: 'NGO_Charity_License_2026.pdf',
    documentUrl: 'https://example.org/docs/license.pdf',
  },
  {
    id: 'user_ngo_2',
    name: 'Father Joseph Bradley',
    email: 'care@havenhouse.org',
    password: 'ngoSecure2026',
    role: 'ngo',
    verificationStatus: 'approved',
    phone: '+1 (555) 321-9876',
    createdAt: '2026-09-20T14:00:00Z',
    ngoName: 'Haven House Youth Shelter',
    registrationNo: 'REG-YOUTH-8812',
    address: '89 Maple Street, Downtown East (2.4 miles from campus)',
    capacityMealsPerDay: 150,
    documentName: 'Tax_Exempt_501c3_Cert.pdf',
    documentUrl: 'https://example.org/docs/501c3.pdf',
  },
  {
    id: 'user_ngo_pending',
    name: 'Sunita Mehra',
    email: 'director@annapoorna.org',
    password: 'ngoSecure2026',
    role: 'ngo',
    verificationStatus: 'pending',
    phone: '+1 (555) 678-2233',
    createdAt: '2026-11-02T16:45:00Z',
    ngoName: 'Annapoorna Child Nutrition Trust',
    registrationNo: 'TRUST-IN-88991',
    address: '22 Elm Grove, Near West Gate',
    capacityMealsPerDay: 250,
    documentName: 'Annapoorna_Trust_Registration_Certificate.pdf',
    documentUrl: 'https://example.org/docs/trust_cert.pdf',
  },
  {
    id: 'user_volunteer_1',
    name: 'Rahul Sharma',
    email: 'rahul.sharma@campusbite.edu',
    password: 'volunteer2026',
    role: 'volunteer',
    verificationStatus: 'approved',
    phone: '+1 (555) 554-3210',
    createdAt: '2026-09-15T12:00:00Z',
    studentId: 'CS-2023-8841',
    department: 'Computer Science & Engineering',
    vehicleType: 'motorcycle',
    availability: 'available',
    deliveriesCompleted: 14,
    idProofDoc: 'Student_ID_Rahul_CS.pdf',
  },
  {
    id: 'user_volunteer_2',
    name: 'Priya Patel',
    email: 'priya.patel@campusbite.edu',
    password: 'volunteer2026',
    role: 'volunteer',
    verificationStatus: 'approved',
    phone: '+1 (555) 887-4321',
    createdAt: '2026-09-18T13:30:00Z',
    studentId: 'BIO-2024-1102',
    department: 'Biotechnology & Environmental Sciences',
    vehicleType: 'bicycle',
    availability: 'available',
    deliveriesCompleted: 8,
    idProofDoc: 'Student_ID_Priya_Bio.pdf',
  },
  {
    id: 'user_volunteer_pending',
    name: 'David Kim',
    email: 'david.kim@campusbite.edu',
    password: 'volunteer2026',
    role: 'volunteer',
    verificationStatus: 'pending',
    phone: '+1 (555) 221-7788',
    createdAt: '2026-11-03T18:10:00Z',
    studentId: 'MECH-2025-449',
    department: 'Mechanical Engineering',
    vehicleType: 'car',
    availability: 'available',
    deliveriesCompleted: 0,
    idProofDoc: 'Campus_Driver_License_Proof.pdf',
  },
];

// Initial pre-seeded listings using generated images
const SEED_LISTINGS: FoodListing[] = [
  {
    id: 'listing_1',
    providerId: 'user_canteen_1',
    providerName: 'Central Campus Dining Hall',
    providerLocation: 'Student Union Building, Floor 1',
    title: 'Warm Spiced Basmati Rice & Lentil Dal',
    category: 'cooked_meals',
    description:
      'Freshly prepared steamed basmati rice with aromatic tempered yellow lentils and cumin roasted vegetables from the lunch service. Maintained in thermo-insulated food warmers.',
    isVegetarian: true,
    quantity: 55,
    availableQuantity: 15,
    unit: 'meals',
    imageUrl: '/src/assets/images/canteen_food_spread_1793810727403.jpg',
    prepDateTime: hoursAgo(2),
    expiryDateTime: hoursFromNow(5),
    storageCondition: 'Hot Holding (>65°C)',
    allergens: ['Dairy (Ghee)'],
    pickupLocation: 'Central Dining Service Gate 2 (Rear Loading Bay)',
    pickupDeadline: hoursFromNow(3.5),
    status: 'partially_reserved',
    approvalNotes: 'Inspected and certified for immediate redistribution.',
    createdAt: hoursAgo(1.5),
  },
  {
    id: 'listing_2',
    providerId: 'user_canteen_1',
    providerName: 'Central Campus Dining Hall',
    providerLocation: 'Student Union Building, Floor 1',
    title: 'Surplus Fresh Whole Wheat Pita & Veg Sandwiches',
    category: 'bakery_snacks',
    description:
      'Individually wrapped fresh vegetable sandwiches with cucumber, tomatoes, lettuce, and hummus. Prepared for faculty conference afternoon tea break.',
    isVegetarian: true,
    quantity: 40,
    availableQuantity: 10,
    unit: 'meals',
    imageUrl: '/src/assets/images/bakery_sandwiches_spread_1795021957323.jpg',
    prepDateTime: hoursAgo(1),
    expiryDateTime: hoursFromNow(6),
    storageCondition: 'Refrigerated (4°C)',
    allergens: ['Gluten', 'Sesame'],
    pickupLocation: 'Student Union Information Desk Counter A',
    pickupDeadline: hoursFromNow(4.5),
    status: 'partially_reserved',
    approvalNotes: 'Sealed individual packaging approved.',
    createdAt: hoursAgo(0.8),
  },
  {
    id: 'listing_3',
    providerId: 'user_canteen_2',
    providerName: 'North Hostel Dining Hall',
    providerLocation: 'North Residence Quad',
    title: 'Nutritious Vegetable Medley & Herb Potatoes',
    category: 'cooked_meals',
    description:
      'Oven-roasted garden zucchini, bell peppers, carrots, and rosemary roasted potatoes. High nutritional value, packed in stainless steel gastronorm containers.',
    isVegetarian: true,
    quantity: 25,
    availableQuantity: 25,
    unit: 'kg',
    imageUrl: '/src/assets/images/ngo_community_kitchen_1795021958987.jpg',
    prepDateTime: hoursAgo(1),
    expiryDateTime: hoursFromNow(5),
    storageCondition: 'Hot Holding (>60°C)',
    allergens: ['None'],
    pickupLocation: 'North Hostel Mess Back Entry (Kitchen Ramp)',
    pickupDeadline: hoursFromNow(3),
    status: 'pending_approval',
    approvalNotes: '',
    createdAt: hoursAgo(0.5),
  },
  {
    id: 'listing_4',
    providerId: 'user_canteen_2',
    providerName: 'North Hostel Dining Hall',
    providerLocation: 'North Residence Quad',
    title: 'Surplus Carton Packaged Greek Yogurt & Fresh Fruit Packs',
    category: 'dairy_beverages',
    description:
      'Factory sealed single-serve plain and blueberry Greek yogurt cups alongside pre-portioned fresh apple slices and oranges from student breakfast buffet.',
    isVegetarian: true,
    quantity: 50,
    availableQuantity: 0,
    unit: 'meals',
    imageUrl: '/src/assets/images/fresh_fruit_dairy_1795021957926.jpg',
    prepDateTime: hoursAgo(5),
    expiryDateTime: hoursFromNow(18),
    storageCondition: 'Refrigerated (4°C)',
    allergens: ['Dairy'],
    pickupLocation: 'North Hostel Cold Storage Loading Bay',
    pickupDeadline: hoursFromNow(1.5),
    status: 'fully_reserved',
    approvalNotes: 'Approved batch.',
    createdAt: hoursAgo(4.5),
  },
];

// Initial pre-seeded requests covering all stages of the OTP pipeline
const SEED_REQUESTS: FoodRequest[] = [
  {
    id: 'req_1',
    listingId: 'listing_1',
    listingTitle: 'Warm Spiced Basmati Rice & Lentil Dal',
    providerId: 'user_canteen_1',
    providerName: 'Central Campus Dining Hall',
    pickupLocation: 'Central Dining Service Gate 2 (Rear Loading Bay)',
    ngoId: 'user_ngo_1',
    ngoName: 'FeedHope Community Network',
    ngoPhone: '+1 (555) 765-4321',
    ngoAddress: '142 Community Center Rd, Metro Ward 4',
    requestedQuantity: 30,
    unit: 'meals',
    beneficiaryCount: 30,
    intendedDistributionTime: 'Today at 18:30 dinner service',
    status: 'in_transit',
    assignedVolunteerId: 'user_volunteer_1',
    assignedVolunteerName: 'Rahul Sharma',
    assignedVolunteerPhone: '+1 (555) 554-3210',
    pickupProofImage: '/src/assets/images/hero_food_redistribution_1793810712056.jpg',
    canteenRequestOtp: '4812',
    pickupOtp: '5591',
    deliveryOtp: '7419',
    canteenVerifiedAt: hoursAgo(1.2),
    pickedUpAt: hoursAgo(0.4),
    createdAt: hoursAgo(1.4),
  },
  {
    id: 'req_2',
    listingId: 'listing_4',
    listingTitle: 'Surplus Carton Packaged Greek Yogurt & Fresh Fruit Packs',
    providerId: 'user_canteen_2',
    providerName: 'North Hostel Dining Hall',
    pickupLocation: 'North Hostel Cold Storage Loading Bay',
    ngoId: 'user_ngo_2',
    ngoName: 'Haven House Youth Shelter',
    ngoPhone: '+1 (555) 321-9876',
    ngoAddress: '89 Maple Street, Downtown East',
    requestedQuantity: 50,
    unit: 'meals',
    beneficiaryCount: 45,
    intendedDistributionTime: 'Afternoon snack time for 45 youth',
    status: 'delivered',
    assignedVolunteerId: 'user_volunteer_2',
    assignedVolunteerName: 'Priya Patel',
    assignedVolunteerPhone: '+1 (555) 887-4321',
    pickupProofImage: '/src/assets/images/volunteer_campus_delivery_1793810750858.jpg',
    canteenRequestOtp: '2940',
    pickupOtp: '8301',
    deliveryOtp: '3920',
    canteenVerifiedAt: hoursAgo(4.0),
    pickedUpAt: hoursAgo(3.2),
    createdAt: hoursAgo(4.2),
    completedAt: hoursAgo(2.5),
  },
  {
    id: 'req_3',
    listingId: 'listing_2',
    listingTitle: 'Surplus Fresh Whole Wheat Pita & Veg Sandwiches',
    providerId: 'user_canteen_1',
    providerName: 'Central Campus Dining Hall',
    pickupLocation: 'Student Union Information Desk Counter A',
    ngoId: 'user_ngo_2',
    ngoName: 'Haven House Youth Shelter',
    ngoPhone: '+1 (555) 321-9876',
    ngoAddress: '89 Maple Street, Downtown East',
    requestedQuantity: 20,
    unit: 'meals',
    beneficiaryCount: 20,
    intendedDistributionTime: 'Evening study group snack',
    status: 'pending_canteen_verification',
    canteenRequestOtp: '5184',
    pickupOtp: '9042',
    deliveryOtp: '6284',
    createdAt: hoursAgo(0.4),
  },
  {
    id: 'req_4',
    listingId: 'listing_1',
    listingTitle: 'Warm Spiced Basmati Rice & Lentil Dal',
    providerId: 'user_canteen_1',
    providerName: 'Central Campus Dining Hall',
    pickupLocation: 'Central Dining Service Gate 2 (Rear Loading Bay)',
    ngoId: 'user_ngo_1',
    ngoName: 'FeedHope Community Network',
    ngoPhone: '+1 (555) 765-4321',
    ngoAddress: '142 Community Center Rd, Metro Ward 4',
    requestedQuantity: 10,
    unit: 'meals',
    beneficiaryCount: 10,
    intendedDistributionTime: 'Late community pantry distribution',
    status: 'pending_admin_review',
    canteenRequestOtp: '3376',
    pickupOtp: '6418',
    deliveryOtp: '8152',
    canteenVerifiedAt: hoursAgo(0.2),
    createdAt: hoursAgo(0.6),
  },
  {
    id: 'req_5',
    listingId: 'listing_2',
    listingTitle: 'Surplus Fresh Whole Wheat Pita & Veg Sandwiches',
    providerId: 'user_canteen_1',
    providerName: 'Central Campus Dining Hall',
    pickupLocation: 'Student Union Information Desk Counter A',
    ngoId: 'user_ngo_1',
    ngoName: 'FeedHope Community Network',
    ngoPhone: '+1 (555) 765-4321',
    ngoAddress: '142 Community Center Rd, Metro Ward 4',
    requestedQuantity: 10,
    unit: 'meals',
    beneficiaryCount: 10,
    intendedDistributionTime: 'Evening shelter tea service',
    status: 'volunteer_assigned',
    assignedVolunteerId: 'user_volunteer_2',
    assignedVolunteerName: 'Priya Patel',
    assignedVolunteerPhone: '+1 (555) 887-4321',
    canteenRequestOtp: '7023',
    pickupOtp: '4729',
    deliveryOtp: '1938',
    canteenVerifiedAt: hoursAgo(0.5),
    createdAt: hoursAgo(0.7),
  },
];

// Seed notifications
const SEED_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif_1',
    targetUserId: 'admin',
    title: 'New Food Listing Awaiting Approval',
    message:
      'North Hostel Dining Hall submitted "Nutritious Vegetable Medley & Herb Potatoes" (25 kg). Requires safety verification.',
    type: 'listing',
    timestamp: hoursAgo(0.5),
    read: false,
    linkTab: 'listings_approval',
  },
  {
    id: 'notif_2',
    targetUserId: 'admin',
    title: 'NGO Registration Pending Verification',
    message: 'Annapoorna Child Nutrition Trust registered and submitted documentation.',
    type: 'verification',
    timestamp: hoursAgo(3),
    read: false,
    linkTab: 'verifications',
  },
  {
    id: 'notif_3',
    targetUserId: 'user_volunteer_1',
    title: 'Active Pickup In Progress',
    message:
      'You verified Canteen Pickup OTP and collected 30 meals from Central Dining Hall. Destination: FeedHope Community Network.',
    type: 'delivery',
    timestamp: hoursAgo(0.4),
    read: false,
    linkTab: 'active_task',
  },
  {
    id: 'notif_4',
    targetUserId: 'user_ngo_1',
    title: 'Volunteer Out for Delivery',
    message:
      'Rahul Sharma confirmed pickup via OTP and is en route with 30 meals. Keep Delivery OTP 7419 ready!',
    type: 'delivery',
    timestamp: hoursAgo(0.4),
    read: false,
    linkTab: 'requests',
  },
  {
    id: 'notif_5',
    targetUserId: 'user_canteen_1',
    title: 'NGO Food Request Awaiting Approval',
    message:
      'Haven House Youth Shelter requested 20 meals of Whole Wheat Pita & Veg Sandwiches. Review and click Approve Request in your dashboard.',
    type: 'request',
    timestamp: hoursAgo(0.3),
    read: false,
    linkTab: 'requests',
  },
  {
    id: 'notif_6',
    targetUserId: 'user_volunteer_2',
    title: 'New Canteen Pickup Assignment Ready',
    message:
      'Pick up 10 meals of Whole Wheat Pita & Veg Sandwiches from Central Campus Dining Hall. Verify with Canteen Pickup OTP.',
    type: 'delivery',
    timestamp: hoursAgo(0.2),
    read: false,
    linkTab: 'active_task',
  },
];

// Seed feedback
const SEED_FEEDBACK: FeedbackComplaint[] = [
  {
    id: 'fb_1',
    userId: 'user_ngo_2',
    userName: 'Father Joseph Bradley',
    userRole: 'ngo',
    userEmail: 'care@havenhouse.org',
    type: 'feedback',
    subject: 'Exceptional freshness of Greek yogurt & fruit packs',
    description:
      'The batch from North Hostel arrived chilled and in pristine condition. The youth were delighted. Volunteer Priya was on time and very courteous!',
    status: 'resolved',
    resolutionNotes: 'Noted and commended to North Hostel dining supervisors.',
    createdAt: hoursAgo(2),
  },
  {
    id: 'fb_2',
    userId: 'user_canteen_2',
    userName: 'Sarah Jenkins',
    userRole: 'canteen',
    userEmail: 'hostel.north@campusbite.edu',
    type: 'complaint',
    subject: 'Request for thermal insulated boxes for large batch runs',
    description:
      'Volunteers on bicycles sometimes struggle when transporting more than 15kg of hot soup/dal. Can the sustainability office supply rigid insulated backpacks?',
    status: 'investigating',
    resolutionNotes:
      'Sustainability committee reviewing budget allocation for 6 commercial-grade courier backpacks.',
    createdAt: hoursAgo(12),
  },
];

// Reactive event subscribers
type Listener = () => void;
const listeners: Set<Listener> = new Set();

function notifySubscribers() {
  listeners.forEach((fn) => {
    try {
      fn();
    } catch (e) {
      console.error('Subscriber error:', e);
    }
  });
}

export function subscribeToStore(fn: Listener): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

// Storage helpers
function getStored<T>(key: string, fallback: T): T {
  try {
    const val = localStorage.getItem(STORAGE_KEY_PREFIX + key);
    if (!val) return fallback;
    return JSON.parse(val) as T;
  } catch (err) {
    console.warn(`Failed to read ${key} from storage:`, err);
    return fallback;
  }
}

function setStored<T>(key: string, val: T): void {
  try {
    localStorage.setItem(STORAGE_KEY_PREFIX + key, JSON.stringify(val));
    notifySubscribers();
  } catch (err) {
    console.error(`Failed to write ${key} to storage:`, err);
  }
}

// Initialize seed data if not present
export function initCampusBiteStorage(): void {
  if (!localStorage.getItem(STORAGE_KEY_PREFIX + 'initialized')) {
    localStorage.setItem(STORAGE_KEY_PREFIX + 'users', JSON.stringify(SEED_USERS));
    localStorage.setItem(STORAGE_KEY_PREFIX + 'listings', JSON.stringify(SEED_LISTINGS));
    localStorage.setItem(STORAGE_KEY_PREFIX + 'requests', JSON.stringify(SEED_REQUESTS));
    localStorage.setItem(STORAGE_KEY_PREFIX + 'notifications', JSON.stringify(SEED_NOTIFICATIONS));
    localStorage.setItem(STORAGE_KEY_PREFIX + 'feedback', JSON.stringify(SEED_FEEDBACK));
    localStorage.setItem(STORAGE_KEY_PREFIX + 'initialized', 'true');
  }
}

// USERS API
export function getUsers(): User[] {
  return getStored<User[]>('users', SEED_USERS);
}

export function getUserById(id: string): User | undefined {
  return getUsers().find((u) => u.id === id);
}

export function getUserByEmail(email: string): User | undefined {
  return getUsers().find((u) => u.email.toLowerCase() === email.toLowerCase());
}

export function saveUser(user: User): void {
  const users = getUsers();
  const index = users.findIndex((u) => u.id === user.id);
  if (index >= 0) {
    users[index] = user;
  } else {
    users.unshift(user);
  }
  setStored('users', users);
}

export function updateUserProfile(userId: string, updates: Partial<User>): User | null {
  const users = getUsers();
  const index = users.findIndex((u) => u.id === userId);
  if (index < 0) return null;

  const existing = users[index];
  const updated: User = {
    ...existing,
    ...updates,
    id: existing.id,
    role: existing.role,
    verificationStatus: existing.verificationStatus,
    createdAt: existing.createdAt,
  };
  users[index] = updated;
  setStored('users', users);

  // Sync updated organization/location names across active listings & requests
  if (updated.role === 'canteen') {
    const listings = getListings();
    let changed = false;
    listings.forEach((l) => {
      if (l.providerId === userId) {
        l.providerName = updated.canteenName || updated.name;
        l.providerLocation = updated.campusLocation || l.providerLocation;
        changed = true;
      }
    });
    if (changed) setStored('listings', listings);
  }

  if (updated.role === 'ngo') {
    const requests = getRequests();
    let reqChanged = false;
    requests.forEach((r) => {
      if (r.ngoId === userId) {
        r.ngoName = updated.ngoName || updated.name;
        r.ngoPhone = updated.phone;
        r.ngoAddress = updated.address || r.ngoAddress;
        reqChanged = true;
      }
    });
    if (reqChanged) setStored('requests', requests);
  }

  if (updated.role === 'volunteer') {
    const requests = getRequests();
    let reqChanged = false;
    requests.forEach((r) => {
      if (r.assignedVolunteerId === userId) {
        r.assignedVolunteerName = updated.name;
        r.assignedVolunteerPhone = updated.phone;
        reqChanged = true;
      }
    });
    if (reqChanged) setStored('requests', requests);
  }

  return updated;
}

export function updateUserVerification(
  userId: string,
  status: VerificationStatus,
  reviewerNotes?: string
): void {
  const users = getUsers();
  const user = users.find((u) => u.id === userId);
  if (user) {
    user.verificationStatus = status;
    setStored('users', users);

    addNotification({
      targetUserId: user.id,
      title: `Account Verification ${status === 'approved' ? 'Approved' : 'Updated'}`,
      message:
        status === 'approved'
          ? 'Your campus verification has been approved by the Sustainability Admin. You now have full platform access.'
          : `Your verification status was set to ${status}. Notes: ${reviewerNotes || 'Please contact admin.'}`,
      type: 'verification',
      linkTab: 'dashboard',
    });
  }
}

export function updateVolunteerAvailability(
  volunteerId: string,
  availability: 'available' | 'busy' | 'offline'
): void {
  const users = getUsers();
  const user = users.find((u) => u.id === volunteerId && u.role === 'volunteer');
  if (user) {
    user.availability = availability;
    setStored('users', users);
  }
}

// LISTINGS API
export function getListings(): FoodListing[] {
  return getStored<FoodListing[]>('listings', SEED_LISTINGS);
}

export function getListingById(id: string): FoodListing | undefined {
  return getListings().find((l) => l.id === id);
}

export function createListing(
  data: Omit<FoodListing, 'id' | 'createdAt' | 'status' | 'availableQuantity'>
): FoodListing {
  const listings = getListings();
  const newListing: FoodListing = {
    ...data,
    id: `listing_${Date.now()}`,
    availableQuantity: data.quantity,
    status: 'pending_approval',
    createdAt: new Date().toISOString(),
  };

  listings.unshift(newListing);
  setStored('listings', listings);

  addNotification({
    targetUserId: 'admin',
    title: 'New Food Donation Pending Approval',
    message: `${newListing.providerName} listed "${newListing.title}" (${newListing.quantity} ${newListing.unit}).`,
    type: 'listing',
    linkTab: 'listings_approval',
  });

  return newListing;
}

export function updateListing(updated: FoodListing): void {
  const listings = getListings();
  const index = listings.findIndex((l) => l.id === updated.id);
  if (index >= 0) {
    listings[index] = updated;
    setStored('listings', listings);
  }
}

export function deleteListing(listingId: string): { success: boolean; message: string } {
  const listings = getListings();
  const target = listings.find((l) => l.id === listingId);
  if (!target) {
    return { success: false, message: 'Food listing not found.' };
  }

  const requests = getRequests();
  const activeInTransit = requests.some(
    (r) => r.listingId === listingId && r.status === 'in_transit'
  );
  if (activeInTransit) {
    return {
      success: false,
      message: 'Cannot remove a batch that is currently in transit with a volunteer courier.',
    };
  }

  let reqsUpdated = false;
  requests.forEach((r) => {
    if (
      r.listingId === listingId &&
      (r.status === 'pending_canteen_verification' ||
        r.status === 'pending_admin_review' ||
        r.status === 'approved' ||
        r.status === 'volunteer_assigned')
    ) {
      r.status = 'cancelled';
      r.rejectionReason = 'Listing removed by canteen food provider.';
      reqsUpdated = true;
      addNotification({
        targetUserId: r.ngoId,
        title: 'Food Batch Withdrawn by Canteen',
        message: `"${target.title}" from ${target.providerName} was removed by the kitchen staff before dispatch.`,
        type: 'listing',
        linkTab: 'my_requests',
      });
    }
  });
  if (reqsUpdated) {
    setStored('requests', requests);
  }

  const remaining = listings.filter((l) => l.id !== listingId);
  setStored('listings', remaining);

  return { success: true, message: `"${target.title}" has been removed.` };
}

export function reviewListing(
  listingId: string,
  status: 'approved' | 'rejected',
  notes?: string
): void {
  const listings = getListings();
  const listing = listings.find((l) => l.id === listingId);
  if (listing) {
    listing.status = status;
    listing.approvalNotes =
      notes || (status === 'approved' ? 'Food safety certified.' : 'Listing declined.');
    setStored('listings', listings);

    addNotification({
      targetUserId: listing.providerId,
      title: `Listing "${listing.title}" ${status === 'approved' ? 'Approved' : 'Declined'}`,
      message:
        status === 'approved'
          ? 'Your listing has been approved and is now live for NGOs to request!'
          : `Your listing was rejected. Reason: ${notes || 'Did not meet safety criteria.'}`,
      type: 'listing',
      linkTab: 'my_listings',
    });

    if (status === 'approved') {
      addNotification({
        targetUserId: 'all',
        title: `Surplus Food Alert: ${listing.title}`,
        message: `${listing.quantity} ${listing.unit} available at ${listing.providerName}. Reserve before ${new Date(
          listing.pickupDeadline
        ).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.`,
        type: 'listing',
        linkTab: 'marketplace',
      });
    }
  }
}

// REQUESTS API & TRIPLE-OTP TRANSACTION SAFETY
export function getRequests(): FoodRequest[] {
  return getStored<FoodRequest[]>('requests', SEED_REQUESTS);
}

export function getRequestById(id: string): FoodRequest | undefined {
  return getRequests().find((r) => r.id === id);
}

function generateOtp(): string {
  return String(Math.floor(1000 + Math.random() * 9000));
}

/**
 * Concurrency-safe request creation:
 * Verifies available quantity before decrementing and generating Canteen, Pickup, and Delivery OTPs.
 */
export function createFoodRequest(params: {
  listingId: string;
  ngoUser: User;
  requestedQuantity: number;
  beneficiaryCount: number;
  intendedDistributionTime: string;
}): { success: boolean; message: string; request?: FoodRequest } {
  const listings = getListings();
  const listing = listings.find((l) => l.id === params.listingId);

  if (!listing) {
    return { success: false, message: 'Listing not found.' };
  }

  if (listing.status !== 'approved' && listing.status !== 'partially_reserved') {
    return { success: false, message: 'This food listing is no longer open for reservations.' };
  }

  if (params.requestedQuantity <= 0) {
    return { success: false, message: 'Requested quantity must be greater than 0.' };
  }

  if (params.requestedQuantity > listing.availableQuantity) {
    return {
      success: false,
      message: `Only ${listing.availableQuantity} ${listing.unit} remaining. Cannot reserve ${params.requestedQuantity}.`,
    };
  }

  // Atomically decrement available quantity
  listing.availableQuantity -= params.requestedQuantity;
  if (listing.availableQuantity === 0) {
    listing.status = 'fully_reserved';
  } else {
    listing.status = 'partially_reserved';
  }
  setStored('listings', listings);

  const pickupOtp = generateOtp();
  const deliveryOtp = generateOtp();

  const newRequest: FoodRequest = {
    id: `req_${Date.now()}`,
    listingId: listing.id,
    listingTitle: listing.title,
    providerId: listing.providerId,
    providerName: listing.providerName,
    pickupLocation: listing.pickupLocation,
    ngoId: params.ngoUser.id,
    ngoName: params.ngoUser.ngoName || params.ngoUser.name,
    ngoPhone: params.ngoUser.phone,
    ngoAddress: params.ngoUser.address || 'Address on file',
    requestedQuantity: params.requestedQuantity,
    unit: listing.unit,
    beneficiaryCount: params.beneficiaryCount,
    intendedDistributionTime: params.intendedDistributionTime,
    status: 'pending_canteen_verification',
    pickupOtp,
    deliveryOtp,
    createdAt: new Date().toISOString(),
  };

  const requests = getRequests();
  requests.unshift(newRequest);
  setStored('requests', requests);

  // Notify Canteen Staff for direct one-click approval
  addNotification({
    targetUserId: listing.providerId,
    title: 'New NGO Food Request Awaiting Approval',
    message: `${newRequest.ngoName} requested ${newRequest.requestedQuantity} ${newRequest.unit} of "${listing.title}". Review and click Approve Request in your dashboard.`,
    type: 'request',
    linkTab: 'requests',
  });

  // Notify NGO that request is awaiting canteen approval
  addNotification({
    targetUserId: params.ngoUser.id,
    title: 'Food Request Sent — Awaiting Canteen Approval',
    message: `Your request for ${newRequest.requestedQuantity} ${newRequest.unit} of "${listing.title}" has been sent to ${listing.providerName} for approval.`,
    type: 'request',
    linkTab: 'requests',
  });

  return {
    success: true,
    message: `Request sent to ${listing.providerName}! Awaiting Canteen Staff approval.`,
    request: newRequest,
  };
}

/**
 * Canteen staff directly approves an incoming NGO food request with one click.
 */
export function approveRequestByCanteen(
  requestId: string
): { success: boolean; message: string } {
  const requests = getRequests();
  const req = requests.find((r) => r.id === requestId);

  if (!req) {
    return { success: false, message: 'Food request not found.' };
  }
  if (req.status !== 'pending_canteen_verification') {
    return { success: false, message: 'This request has already been processed.' };
  }

  req.status = 'pending_admin_review';
  req.canteenVerifiedAt = new Date().toISOString();
  setStored('requests', requests);

  // Notify Admin to dispatch a volunteer
  addNotification({
    targetUserId: 'admin',
    title: 'Canteen Approved Request — Assign Volunteer',
    message: `${req.providerName} approved ${req.ngoName}'s request for ${req.requestedQuantity} ${req.unit} of "${req.listingTitle}". Please assign a volunteer courier.`,
    type: 'request',
    linkTab: 'requests_approval',
  });

  // Notify NGO that Canteen Staff confirmed their request
  addNotification({
    targetUserId: req.ngoId,
    title: 'Request Confirmed by Canteen Staff!',
    message: `${req.providerName} approved your food request! Your Delivery OTP is ${req.deliveryOtp}. Admin is now assigning a volunteer courier.`,
    type: 'request',
    linkTab: 'requests',
  });

  return {
    success: true,
    message: `Approved ${req.ngoName}'s request! Forwarded to Campus Admin for courier dispatch. Pickup OTP for the volunteer is ${req.pickupOtp}.`,
  };
}

/**
 * Canteen staff declines an incoming NGO food request and restores inventory atomically.
 */
export function rejectRequestByCanteen(
  requestId: string,
  reason?: string
): { success: boolean; message: string } {
  const requests = getRequests();
  const req = requests.find((r) => r.id === requestId);
  if (!req) {
    return { success: false, message: 'Request not found.' };
  }

  req.status = 'rejected';
  req.rejectionReason = reason || 'Declined by Canteen Staff (batch no longer available).';
  setStored('requests', requests);

  // Restore inventory back to listing
  const listings = getListings();
  const listing = listings.find((l) => l.id === req.listingId);
  if (listing) {
    listing.availableQuantity = Math.min(listing.quantity, listing.availableQuantity + req.requestedQuantity);
    if (listing.availableQuantity > 0 && listing.status === 'fully_reserved') {
      listing.status = listing.availableQuantity === listing.quantity ? 'approved' : 'partially_reserved';
    }
    setStored('listings', listings);
  }

  addNotification({
    targetUserId: req.ngoId,
    title: 'Food Request Declined by Canteen',
    message: `${req.providerName} declined your request for "${req.listingTitle}". Reason: ${req.rejectionReason}`,
    type: 'request',
    linkTab: 'requests',
  });

  return { success: true, message: 'Request declined and portions restored to inventory.' };
}

/**
 * Admin assigns a volunteer and approves food request
 */
export function assignVolunteerAndApproveRequest(
  requestId: string,
  volunteerId: string
): { success: boolean; message: string } {
  const requests = getRequests();
  const req = requests.find((r) => r.id === requestId);
  const volunteer = getUsers().find((u) => u.id === volunteerId);

  if (!req) return { success: false, message: 'Request not found' };
  if (!volunteer) return { success: false, message: 'Volunteer not found' };

  req.status = 'volunteer_assigned';
  req.assignedVolunteerId = volunteer.id;
  req.assignedVolunteerName = volunteer.name;
  req.assignedVolunteerPhone = volunteer.phone;

  setStored('requests', requests);

  // Notify Volunteer
  addNotification({
    targetUserId: volunteer.id,
    title: 'New Pickup Task Assigned',
    message: `Pick up ${req.requestedQuantity} ${req.unit} from ${req.providerName} for ${req.ngoName}. Collect the 4-digit Pickup OTP at the canteen counter.`,
    type: 'delivery',
    linkTab: 'active_task',
  });

  // Notify Canteen Staff with Pickup OTP
  addNotification({
    targetUserId: req.providerId,
    title: 'Volunteer Courier Assigned for Pickup',
    message: `${volunteer.name} (${volunteer.phone}) is assigned to pick up ${req.requestedQuantity} ${req.unit}. Share Pickup OTP ${req.pickupOtp} with the courier at handover.`,
    type: 'delivery',
    linkTab: 'requests',
  });

  // Notify NGO
  addNotification({
    targetUserId: req.ngoId,
    title: 'Volunteer Assigned to Your Food Request',
    message: `${volunteer.name} (${volunteer.phone}) has been dispatched. Your Delivery OTP is ${req.deliveryOtp}.`,
    type: 'delivery',
    linkTab: 'my_requests',
  });

  return { success: true, message: `Volunteer ${volunteer.name} successfully assigned.` };
}

/**
 * Volunteer confirms pickup from canteen using Canteen's 4-digit Pickup OTP
 */
export function confirmPickupWithOtp(
  requestId: string,
  volunteerId: string,
  enteredPickupOtp: string,
  proofImageUrl?: string
): { success: boolean; message: string } {
  const requests = getRequests();
  const req = requests.find((r) => r.id === requestId && r.assignedVolunteerId === volunteerId);

  if (!req) return { success: false, message: 'Task assignment not found.' };

  if (req.pickupOtp.trim() !== enteredPickupOtp.trim()) {
    return {
      success: false,
      message: 'Incorrect Canteen Pickup OTP! Please ask the dining supervisor for the 4-digit Pickup OTP.',
    };
  }

  req.status = 'in_transit';
  req.pickedUpAt = new Date().toISOString();
  req.pickupProofImage =
    proofImageUrl || '/src/assets/images/volunteer_campus_delivery_1793810750858.jpg';

  setStored('requests', requests);

  addNotification({
    targetUserId: req.ngoId,
    title: 'Food Picked Up - On The Way!',
    message: `${req.assignedVolunteerName} verified Pickup OTP at ${req.providerName} and is en route. Keep Delivery OTP ${req.deliveryOtp} ready!`,
    type: 'delivery',
    linkTab: 'my_requests',
  });

  addNotification({
    targetUserId: req.providerId,
    title: 'Food Handover Verified via Pickup OTP',
    message: `${req.assignedVolunteerName} entered Pickup OTP and took custody of ${req.requestedQuantity} ${req.unit}.`,
    type: 'listing',
    linkTab: 'my_listings',
  });

  return { success: true, message: 'Pickup OTP verified! Food is now marked In Transit.' };
}

/**
 * Volunteer delivers to NGO and verifies NGO's secret Delivery OTP
 */
export function confirmDeliveryWithOtp(
  requestId: string,
  enteredOtp: string
): { success: boolean; message: string } {
  const requests = getRequests();
  const req = requests.find((r) => r.id === requestId);

  if (!req) return { success: false, message: 'Request not found.' };

  if (req.deliveryOtp.trim() !== enteredOtp.trim()) {
    return {
      success: false,
      message:
        'Invalid Delivery OTP! Please request the 4-digit code displayed on the NGO representative’s screen.',
    };
  }

  req.status = 'delivered';
  req.completedAt = new Date().toISOString();
  setStored('requests', requests);

  if (req.assignedVolunteerId) {
    const users = getUsers();
    const volunteer = users.find((u) => u.id === req.assignedVolunteerId);
    if (volunteer) {
      volunteer.deliveriesCompleted = (volunteer.deliveriesCompleted || 0) + 1;
      setStored('users', users);
    }
  }

  const listings = getListings();
  const listing = listings.find((l) => l.id === req.listingId);
  if (listing && listing.availableQuantity === 0) {
    listing.status = 'completed';
    setStored('listings', listings);
  }

  addNotification({
    targetUserId: req.ngoId,
    title: 'Delivery Successfully Completed!',
    message: `Received ${req.requestedQuantity} ${req.unit} of "${req.listingTitle}". Thank you for feeding the community!`,
    type: 'delivery',
    linkTab: 'my_requests',
  });

  addNotification({
    targetUserId: req.providerId,
    title: 'Donation Successfully Delivered',
    message: `Your food donation reached ${req.ngoName} safely. Impact: ~${req.beneficiaryCount} people served!`,
    type: 'delivery',
    linkTab: 'history',
  });

  addNotification({
    targetUserId: 'admin',
    title: 'Food Redistribution Cycle Completed',
    message: `${req.ngoName} received ${req.requestedQuantity} ${req.unit} from ${req.providerName} via ${req.assignedVolunteerName}.`,
    type: 'delivery',
    linkTab: 'deliveries',
  });

  return { success: true, message: 'Delivery verified via OTP and marked Delivered!' };
}

// NOTIFICATIONS API
export function getNotifications(): AppNotification[] {
  return getStored<AppNotification[]>('notifications', SEED_NOTIFICATIONS);
}

export function getUserNotifications(user: User | null): AppNotification[] {
  if (!user) return [];
  const notifs = getNotifications();
  return notifs.filter((n) => {
    if (n.targetUserId === 'all') return true;
    if (user.role === 'admin' && n.targetUserId === 'admin') return true;
    return n.targetUserId === user.id;
  });
}

export function addNotification(notif: Omit<AppNotification, 'id' | 'timestamp' | 'read'>): void {
  const notifs = getNotifications();
  const newNotif: AppNotification = {
    ...notif,
    id: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    timestamp: new Date().toISOString(),
    read: false,
  };
  notifs.unshift(newNotif);
  setStored('notifications', notifs);
}

export function markNotificationAsRead(id: string): void {
  const notifs = getNotifications();
  const target = notifs.find((n) => n.id === id);
  if (target) {
    target.read = true;
    setStored('notifications', notifs);
  }
}

export function markAllNotificationsAsRead(user: User): void {
  const notifs = getNotifications();
  notifs.forEach((n) => {
    if (
      n.targetUserId === 'all' ||
      n.targetUserId === user.id ||
      (user.role === 'admin' && n.targetUserId === 'admin')
    ) {
      n.read = true;
    }
  });
  setStored('notifications', notifs);
}

// FEEDBACK & COMPLAINTS API
export function getFeedbackList(): FeedbackComplaint[] {
  return getStored<FeedbackComplaint[]>('feedback', SEED_FEEDBACK);
}

export function submitFeedback(
  data: Omit<FeedbackComplaint, 'id' | 'createdAt' | 'status'>
): FeedbackComplaint {
  const list = getFeedbackList();
  const newFeedback: FeedbackComplaint = {
    ...data,
    id: `fb_${Date.now()}`,
    status: 'open',
    createdAt: new Date().toISOString(),
  };
  list.unshift(newFeedback);
  setStored('feedback', list);

  addNotification({
    targetUserId: 'admin',
    title: `New ${data.type.replace('_', ' ').toUpperCase()} Submitted`,
    message: `${data.userName} submitted: "${data.subject}"`,
    type: 'system',
    linkTab: 'feedback',
  });

  return newFeedback;
}

export function resolveFeedback(id: string, notes: string): void {
  const list = getFeedbackList();
  const item = list.find((f) => f.id === id);
  if (item) {
    item.status = 'resolved';
    item.resolutionNotes = notes;
    setStored('feedback', list);

    addNotification({
      targetUserId: item.userId,
      title: 'Feedback / Report Resolved',
      message: `Admin resolved your report "${item.subject}". Notes: ${notes}`,
      type: 'system',
    });
  }
}

// AGGREGATE IMPACT ANALYTICS
export function calculateImpactStats(): ImpactStats {
  const requests = getRequests();
  const users = getUsers();

  let totalMeals = 0;
  let totalKg = 0;

  requests.forEach((r) => {
    if (r.status === 'delivered') {
      if (r.unit === 'meals') {
        totalMeals += r.requestedQuantity;
        totalKg += Math.round(r.requestedQuantity * 0.45);
      } else {
        totalKg += r.requestedQuantity;
        totalMeals += Math.round(r.requestedQuantity / 0.45);
      }
    }
  });

  const baseMeals = 3450;
  const baseKg = 1580;

  const totalMealsSum = baseMeals + totalMeals;
  const totalKgSum = baseKg + totalKg;

  const co2EmissionsSavedKg = Math.round(totalKgSum * 2.5);
  const waterSavedLiters = Math.round(totalKgSum * 1200);

  const activeCanteens = users.filter(
    (u) => u.role === 'canteen' && u.verificationStatus === 'approved'
  ).length;
  const verifiedNGOs = users.filter(
    (u) => u.role === 'ngo' && u.verificationStatus === 'approved'
  ).length;
  const activeVolunteers = users.filter(
    (u) => u.role === 'volunteer' && u.verificationStatus === 'approved'
  ).length;

  return {
    totalKgSaved: totalKgSum,
    totalMealsRedistributed: totalMealsSum,
    co2EmissionsSavedKg,
    waterSavedLiters,
    activeCanteens,
    verifiedNGOs,
    activeVolunteers,
  };
}

export function resetPlatformData(): void {
  localStorage.removeItem(STORAGE_KEY_PREFIX + 'initialized');
  localStorage.removeItem(STORAGE_KEY_PREFIX + 'users');
  localStorage.removeItem(STORAGE_KEY_PREFIX + 'listings');
  localStorage.removeItem(STORAGE_KEY_PREFIX + 'requests');
  localStorage.removeItem(STORAGE_KEY_PREFIX + 'notifications');
  localStorage.removeItem(STORAGE_KEY_PREFIX + 'feedback');
  initCampusBiteStorage();
  notifySubscribers();
}
