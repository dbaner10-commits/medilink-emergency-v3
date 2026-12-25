export type UserRole = 'USER' | 'HOSPITAL' | 'PHARMACY' | 'ADMIN';

export type MedicineSchedule = 'OTC' | 'Schedule H' | 'Schedule H1';

export type DeliveryStage =
  | 'ORDER_PLACED'
  | 'PHARMACY_ACCEPTED'
  | 'PACKED_COLD_CHAIN'
  | 'RIDER_DISPATCHED'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED';

export type HoldStatus = 'ACTIVE' | 'CONVERTED' | 'EXPIRED' | 'CANCELLED';

export type PaymentMode = 'UPI' | 'Card' | 'Hospital Credit' | 'Cash' | 'Insurance';

export type WardUrgency = 'STAT_CRITICAL' | 'URGENT' | 'ROUTINE';

export type ApplicationStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface DemoUser {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  organization: string;
  ward?: string;
  storeId?: string;
  licenseNo?: string;
  phone: string;
}

export interface HospitalAnchor {
  id: string;
  name: string;
  zone: string;
  address: string;
  phone: string;
  lat: number;
  lng: number;
}

export interface Medicine {
  id: string;
  brand: string;
  salt: string;
  price: number;
  category: string;
  schedule: MedicineSchedule;
  coldChain: boolean;
  icuCritical: boolean;
}

export interface PharmacyStore {
  id: string;
  name: string;
  licenseNo: string;
  distanceMeters: number;
  etaMinutes: number;
  hoursLabel: string;
  is24x7: boolean;
  isOpen: boolean;
  address: string;
  phone: string;
  lat: number;
  lng: number;
  lastSyncedBill: string;
  stock: Record<string, number>;
}

export interface StockHold {
  id: string;
  storeId: string;
  storeName: string;
  medicineBrand: string;
  salt: string;
  schedule: MedicineSchedule;
  qty: number;
  unitPrice: number;
  createdAt: string;
  expiresAt: string;
  status: HoldStatus;
}

export interface DeliveryTimelineEvent {
  stage: DeliveryStage;
  label: string;
  note: string;
  timestamp: string;
}

export interface DeliveryOrder {
  id: string;
  status: DeliveryStage;
  storeId: string;
  storeName: string;
  storeLat: number;
  storeLng: number;
  destLat: number;
  destLng: number;
  destination: string;
  medicineBrand: string;
  salt: string;
  schedule: MedicineSchedule;
  coldChain: boolean;
  qty: number;
  unitPrice: number;
  gst: number;
  deliveryFee: number;
  total: number;
  paymentMode: PaymentMode;
  billNo: string;
  otp: string;
  etaMinutes: number;
  riderName: string;
  riderRating: number;
  riderPhone: string;
  vehicleNo: string;
  coldChainTempC: number;
  prescriptionFileName?: string;
  timeline: DeliveryTimelineEvent[];
  createdAt: string;
  orderedByRole: UserRole;
}

export interface Paybill {
  billNo: string;
  storeId: string;
  type: 'SALE' | 'PURCHASE';
  medicineBrand: string;
  qty: number;
  prevStock: number;
  nextStock: number;
  partyName: string;
  paymentMode: PaymentMode;
  unitPrice: number;
  gst: number;
  total: number;
  timestamp: string;
}

export interface WardRequest {
  id: string;
  hospitalName: string;
  ward: string;
  medicineBrand: string;
  qty: number;
  urgency: WardUrgency;
  requestedBy: string;
  status: 'PENDING' | 'DISPATCHED' | 'FULFILLED';
  linkedOrderId?: string;
  createdAt: string;
}

export interface LicenseApplication {
  id: string;
  pharmacyName: string;
  licenseNo: string;
  ownerName: string;
  phone: string;
  hours: string;
  is24x7: boolean;
  address: string;
  lat: number;
  lng: number;
  form20DocUrl: string;
  form21DocUrl: string;
  submittedAt: string;
  status: ApplicationStatus;
  reviewNote?: string;
}

export interface QuickPingLog {
  id: string;
  query: string;
  hospitalName: string;
  targetStoreIds: string[];
  createdAt: string;
}

export interface SearchResultRow {
  store: PharmacyStore;
  matchBrand: string;
  salt: string;
  schedule: MedicineSchedule;
  coldChain: boolean;
  icuCritical: boolean;
  price: number;
  stockQty: number;
  exactMatch: boolean;
  aiNote?: string;
  distanceMeters: number;
  etaMinutes: number;
}
