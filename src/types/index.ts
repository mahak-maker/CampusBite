export type UserRole = 'admin' | 'canteen' | 'ngo' | 'volunteer';

export type VerificationStatus = 'pending' | 'approved' | 'rejected';

export type FoodCategory =
  | 'cooked_meals'
  | 'bakery_snacks'
  | 'raw_produce'
  | 'dairy_beverages'
  | 'packaged_food';

export type ListingStatus =
  | 'pending_approval'
  | 'approved'
  | 'rejected'
  | 'partially_reserved'
  | 'fully_reserved'
  | 'completed'
  | 'expired';

export type RequestStatus =
  | 'pending_canteen_verification'
  | 'pending_admin_review'
  | 'approved'
  | 'rejected'
  | 'volunteer_assigned'
  | 'in_transit'
  | 'delivered'
  | 'cancelled';

export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  role: UserRole;
  verificationStatus: VerificationStatus;
  avatarUrl?: string;
  phone: string;
  createdAt: string;
  // Canteen specific
  canteenName?: string;
  campusLocation?: string;
  fssaiOrLicenseNo?: string;
  contactPerson?: string;
  // NGO specific
  ngoName?: string;
  registrationNo?: string;
  address?: string;
  capacityMealsPerDay?: number;
  documentName?: string;
  documentUrl?: string;
  // Volunteer specific
  studentId?: string;
  department?: string;
  vehicleType?: 'bicycle' | 'motorcycle' | 'car' | 'on_foot';
  availability?: 'available' | 'busy' | 'offline';
  deliveriesCompleted?: number;
  idProofDoc?: string;
  // Admin specific
  adminLevel?: string;
}

export interface FoodListing {
  id: string;
  providerId: string;
  providerName: string;
  providerLocation: string;
  title: string;
  category: FoodCategory;
  description: string;
  isVegetarian: boolean;
  quantity: number;
  availableQuantity: number;
  unit: 'meals' | 'kg';
  imageUrl: string;
  prepDateTime: string;
  expiryDateTime: string;
  storageCondition: string;
  allergens: string[];
  pickupLocation: string;
  pickupDeadline: string;
  status: ListingStatus;
  approvalNotes?: string;
  createdAt: string;
}

export interface FoodRequest {
  id: string;
  listingId: string;
  listingTitle: string;
  providerId: string;
  providerName: string;
  pickupLocation?: string;
  ngoId: string;
  ngoName: string;
  ngoPhone: string;
  ngoAddress: string;
  requestedQuantity: number;
  unit: 'meals' | 'kg';
  beneficiaryCount: number;
  intendedDistributionTime: string;
  status: RequestStatus;
  assignedVolunteerId?: string;
  assignedVolunteerName?: string;
  assignedVolunteerPhone?: string;
  pickupProofImage?: string;
  canteenRequestOtp?: string;
  pickupOtp: string;
  deliveryOtp: string;
  canteenVerifiedAt?: string;
  pickedUpAt?: string;
  rejectionReason?: string;
  createdAt: string;
  completedAt?: string;
}

export interface AppNotification {
  id: string;
  targetUserId: string | 'all' | 'admin';
  title: string;
  message: string;
  type: 'verification' | 'listing' | 'request' | 'delivery' | 'urgent' | 'system';
  timestamp: string;
  read: boolean;
  linkTab?: string;
}

export interface FeedbackComplaint {
  id: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  userEmail: string;
  type: 'complaint' | 'feedback' | 'food_quality_issue' | 'delivery_delay';
  subject: string;
  description: string;
  status: 'open' | 'investigating' | 'resolved';
  resolutionNotes?: string;
  createdAt: string;
}

export interface ImpactStats {
  totalKgSaved: number;
  totalMealsRedistributed: number;
  co2EmissionsSavedKg: number;
  waterSavedLiters: number;
  activeCanteens: number;
  verifiedNGOs: number;
  activeVolunteers: number;
}
