import type {
  DemoUser,
  DeliveryOrder,
  DeliveryStage,
  HospitalAnchor,
  LicenseApplication,
  Medicine,
  Paybill,
  PharmacyStore,
  StockHold,
  WardRequest,
} from '../types/medilink';

export const DELIVERY_STAGES: {
  key: DeliveryStage;
  title: string;
  description: string;
  progress: number;
}[] = [
  { key: 'ORDER_PLACED', title: 'Order Placed', description: 'GST bill generated & stock reserved', progress: 0.08 },
  { key: 'PHARMACY_ACCEPTED', title: 'Pharmacy Accepted', description: 'Verified by duty pharmacist', progress: 0.24 },
  { key: 'PACKED_COLD_CHAIN', title: 'Packed & Sealed', description: '2–8°C tamper-evident cold box', progress: 0.42 },
  { key: 'RIDER_DISPATCHED', title: 'Rider Dispatched', description: 'Courier departed pharmacy gate', progress: 0.62 },
  { key: 'OUT_FOR_DELIVERY', title: 'Out for Delivery', description: 'Approaching hospital / drop gate', progress: 0.84 },
  { key: 'DELIVERED', title: 'Delivered', description: '4-digit handover OTP verified', progress: 1.0 },
];

export const DEMO_USERS: DemoUser[] = [
  {
    id: 'usr-patient',
    name: 'Rahul Sharma',
    email: 'patient@medilink.in',
    password: 'User@123',
    role: 'USER',
    organization: 'Patient Portal',
    phone: '+91 98200 11220',
  },
  {
    id: 'usr-hospital',
    name: 'Dr. Ananya Rao',
    email: 'er@cityhospital.in',
    password: 'Hospital@123',
    role: 'HOSPITAL',
    organization: 'City General Hospital',
    ward: 'ICU Ward 3',
    licenseNo: 'NMC-MH-88210',
    phone: '+91 22 2410 7011',
  },
  {
    id: 'usr-pharmacy',
    name: 'Dr. S. Nair',
    email: 'apollo@medilink.in',
    password: 'Pharmacy@123',
    role: 'PHARMACY',
    organization: 'Apollo Care Pharmacy',
    storeId: 'apollo',
    licenseNo: 'DL-4821',
    phone: '+91 98201 44120',
  },
  {
    id: 'usr-admin',
    name: 'Dr. A. Verma',
    email: 'admin@medilink.in',
    password: 'Admin@123',
    role: 'ADMIN',
    organization: 'MediLink Compliance Desk',
    phone: '+91 98209 00101',
  },
];

export const HOSPITAL_ANCHORS: HospitalAnchor[] = [
  {
    id: 'hosp-city',
    name: 'City General Hospital',
    zone: 'Parel ER Corridor',
    address: '18 Station Road, Parel, Mumbai 400012',
    phone: '+91 22 2410 7000',
    lat: 19.076,
    lng: 72.8777,
  },
  {
    id: 'hosp-apex',
    name: 'Apex Trauma Center',
    zone: 'North Ring Wing',
    address: '42 Ring Road Junction, Dadar East, Mumbai 400014',
    phone: '+91 22 2419 8200',
    lat: 19.0825,
    lng: 72.8832,
  },
];

export const SEED_MEDICINES: Medicine[] = [
  { id: 'med-01', brand: 'Meropenem 1g Injection', salt: 'Meropenem IP 1000mg', price: 2450, category: 'ICU Antibiotic', schedule: 'Schedule H1', coldChain: true, icuCritical: true },
  { id: 'med-02', brand: 'Meronem 1g', salt: 'Meropenem IP 1000mg', price: 2832, category: 'ICU Antibiotic', schedule: 'Schedule H1', coldChain: true, icuCritical: true },
  { id: 'med-03', brand: 'Meromac 1g', salt: 'Meropenem IP 1000mg', price: 1980, category: 'ICU Antibiotic', schedule: 'Schedule H1', coldChain: true, icuCritical: true },
  { id: 'med-04', brand: 'Mero-1g Generic', salt: 'Meropenem IP 1000mg', price: 1861, category: 'ICU Antibiotic', schedule: 'Schedule H1', coldChain: true, icuCritical: true },
  { id: 'med-05', brand: 'Tazact 4.5g', salt: 'Piperacillin 4g + Tazobactam 0.5g', price: 365, category: 'ICU Antibiotic', schedule: 'Schedule H1', coldChain: false, icuCritical: true },
  { id: 'med-06', brand: 'Zosyn 4.5g', salt: 'Piperacillin 4g + Tazobactam 0.5g', price: 428, category: 'ICU Antibiotic', schedule: 'Schedule H1', coldChain: false, icuCritical: true },
  { id: 'med-07', brand: 'Augmentin 625 Duo', salt: 'Amoxycillin 500mg + Clavulanic Acid 125mg', price: 223, category: 'Antibiotic', schedule: 'Schedule H', coldChain: false, icuCritical: false },
  { id: 'med-08', brand: 'Clavam 625', salt: 'Amoxycillin 500mg + Clavulanic Acid 125mg', price: 169, category: 'Antibiotic', schedule: 'Schedule H', coldChain: false, icuCritical: false },
  { id: 'med-09', brand: 'Adrenor 1mg IV', salt: 'Noradrenaline Bitartrate 2mg/2ml', price: 64, category: 'ICU Injectable', schedule: 'Schedule H', coldChain: true, icuCritical: true },
  { id: 'med-10', brand: 'Norad 2mg', salt: 'Noradrenaline Bitartrate 2mg/2ml', price: 52, category: 'ICU Injectable', schedule: 'Schedule H', coldChain: true, icuCritical: true },
  { id: 'med-11', brand: 'Clexane 40mg', salt: 'Enoxaparin Sodium 40mg', price: 490, category: 'Cardiac / ICU', schedule: 'Schedule H', coldChain: true, icuCritical: true },
  { id: 'med-12', brand: 'Lomoh 40', salt: 'Enoxaparin Sodium 40mg', price: 375, category: 'Cardiac / ICU', schedule: 'Schedule H', coldChain: true, icuCritical: true },
  { id: 'med-13', brand: 'Lantus SoloStar', salt: 'Insulin Glargine 100 IU/ml', price: 685, category: 'Diabetes', schedule: 'Schedule H', coldChain: true, icuCritical: false },
  { id: 'med-14', brand: 'Basalog One', salt: 'Insulin Glargine 100 IU/ml', price: 560, category: 'Diabetes', schedule: 'Schedule H', coldChain: true, icuCritical: false },
  { id: 'med-15', brand: 'Human Actrapid', salt: 'Insulin Regular 40 IU/ml', price: 178, category: 'Diabetes / ICU', schedule: 'Schedule H', coldChain: true, icuCritical: true },
  { id: 'med-16', brand: 'Azithral 500', salt: 'Azithromycin IP 500mg', price: 132, category: 'Antibiotic', schedule: 'Schedule H', coldChain: false, icuCritical: false },
  { id: 'med-17', brand: 'Azee 500', salt: 'Azithromycin IP 500mg', price: 118, category: 'Antibiotic', schedule: 'Schedule H', coldChain: false, icuCritical: false },
  { id: 'med-18', brand: 'Pan 40', salt: 'Pantoprazole IP 40mg', price: 155, category: 'GI Care', schedule: 'Schedule H', coldChain: false, icuCritical: false },
  { id: 'med-19', brand: 'Pantocid 40', salt: 'Pantoprazole IP 40mg', price: 138, category: 'GI Care', schedule: 'Schedule H', coldChain: false, icuCritical: false },
  { id: 'med-20', brand: 'Zofer 4mg IV', salt: 'Ondansetron IP 2mg/ml', price: 36, category: 'Emergency GI', schedule: 'Schedule H', coldChain: false, icuCritical: true },
  { id: 'med-21', brand: 'Dolo 650', salt: 'Paracetamol IP 650mg', price: 34, category: 'Fever / OTC', schedule: 'OTC', coldChain: false, icuCritical: false },
  { id: 'med-22', brand: 'Calpol 650', salt: 'Paracetamol IP 650mg', price: 31, category: 'Fever / OTC', schedule: 'OTC', coldChain: false, icuCritical: false },
  { id: 'med-23', brand: 'Atorva 20', salt: 'Atorvastatin IP 20mg', price: 182, category: 'Cardiac', schedule: 'Schedule H', coldChain: false, icuCritical: false },
  { id: 'med-24', brand: 'Ecosprin AV 75', salt: 'Aspirin 75mg + Atorvastatin 10mg', price: 58, category: 'Cardiac', schedule: 'Schedule H', coldChain: false, icuCritical: false },
  { id: 'med-25', brand: 'Lasix 40 IV', salt: 'Furosemide 20mg/2ml', price: 28, category: 'Cardiac / ICU', schedule: 'Schedule H', coldChain: false, icuCritical: true },
  { id: 'med-26', brand: 'Asthalin Inhaler', salt: 'Salbutamol 100mcg', price: 162, category: 'Respiratory', schedule: 'Schedule H', coldChain: false, icuCritical: false },
  { id: 'med-27', brand: 'Budecort 0.5mg Respule', salt: 'Budesonide 0.5mg/2ml', price: 124, category: 'Respiratory / ICU', schedule: 'Schedule H', coldChain: false, icuCritical: true },
  { id: 'med-28', brand: 'Deriphyllin IV', salt: 'Etofylline + Theophylline', price: 42, category: 'Emergency Resp', schedule: 'Schedule H', coldChain: false, icuCritical: true },
  { id: 'med-29', brand: 'Monocef 1g IV', salt: 'Ceftriaxone IP 1000mg', price: 68, category: 'Antibiotic / ICU', schedule: 'Schedule H', coldChain: false, icuCritical: true },
  { id: 'med-30', brand: 'ORS Electral Sachet', salt: 'Oral Rehydration Salts IP', price: 22, category: 'Hydration / OTC', schedule: 'OTC', coldChain: false, icuCritical: false },
];

export function buildPharmacyStock(storeIndex: number, medicines: Medicine[]): Record<string, number> {
  const stock: Record<string, number> = {};
  medicines.forEach((med, i) => {
    // Intentional out-of-stock scenarios to showcase AI Salt-Match
    if (storeIndex === 3 && med.salt.includes('Meropenem')) {
      stock[med.brand] = 0;
      return;
    }
    if (storeIndex === 0 && med.brand === 'Meronem 1g') {
      stock[med.brand] = 0;
      return;
    }
    if (storeIndex === 1 && med.brand === 'Meropenem 1g Injection') {
      stock[med.brand] = 0;
      return;
    }
    if (storeIndex === 2 && med.brand === 'Augmentin 625 Duo') {
      stock[med.brand] = 0;
      return;
    }
    stock[med.brand] = ((i * 5 + storeIndex * 7 + 3) % 15) + (storeIndex === 0 ? 2 : 0);
  });

  if (storeIndex === 0) {
    stock['Meropenem 1g Injection'] = 4;
    stock['Meromac 1g'] = 2; // low stock warning
    stock['Adrenor 1mg IV'] = 8;
    stock['Clexane 40mg'] = 1; // low stock warning
  }
  if (storeIndex === 1) {
    stock['Mero-1g Generic'] = 9;
    stock['Meromac 1g'] = 5;
  }
  if (storeIndex === 2) {
    stock['Clavam 625'] = 14;
    stock['Meropenem 1g Injection'] = 6;
  }
  return stock;
}

export const SEED_STORES: PharmacyStore[] = [
  {
    id: 'apollo',
    name: 'Apollo Care Pharmacy',
    licenseNo: 'DL-4821',
    distanceMeters: 420,
    etaMinutes: 4,
    hoursLabel: 'Open 24×7',
    is24x7: true,
    isOpen: true,
    address: 'Ground Floor, Medical Enclave, Gate 2, Parel',
    phone: '+91 98201 44120',
    lat: 19.0778,
    lng: 72.8809,
    lastSyncedBill: 'INV-2026-4810',
    stock: buildPharmacyStock(0, SEED_MEDICINES),
  },
  {
    id: 'medplus',
    name: 'MedPlus Hospital Gate',
    licenseNo: 'DL-5190',
    distanceMeters: 680,
    etaMinutes: 6,
    hoursLabel: 'Open 24×7',
    is24x7: true,
    isOpen: true,
    address: 'Shop 4, Opposite Trauma Gate, Parel East',
    phone: '+91 98202 33190',
    lat: 19.0802,
    lng: 72.8758,
    lastSyncedBill: 'INV-2026-4798',
    stock: buildPharmacyStock(1, SEED_MEDICINES),
  },
  {
    id: 'citymed',
    name: 'City Medico Store',
    licenseNo: 'DL-3912',
    distanceMeters: 940,
    etaMinutes: 8,
    hoursLabel: 'Open till 11 PM',
    is24x7: false,
    isOpen: true,
    address: '12 Station Road, Near Dadar Flyover, Mumbai',
    phone: '+91 98203 77812',
    lat: 19.0728,
    lng: 72.8732,
    lastSyncedBill: 'INV-2026-4771',
    stock: buildPharmacyStock(2, SEED_MEDICINES),
  },
  {
    id: 'lifecare',
    name: 'Lifecare Medical Hall',
    licenseNo: 'DL-6044',
    distanceMeters: 1250,
    etaMinutes: 10,
    hoursLabel: 'Open 24×7',
    is24x7: true,
    isOpen: true,
    address: '88 Main Market Cross Lane, Lower Parel',
    phone: '+91 98205 19022',
    lat: 19.0736,
    lng: 72.8852,
    lastSyncedBill: 'INV-2026-4740',
    stock: buildPharmacyStock(3, SEED_MEDICINES),
  },
];

const now = Date.now();

export const SEED_HOLDS: StockHold[] = [
  {
    id: 'ML-4092',
    storeId: 'apollo',
    storeName: 'Apollo Care Pharmacy',
    medicineBrand: 'Meropenem 1g Injection',
    salt: 'Meropenem IP 1000mg',
    schedule: 'Schedule H1',
    qty: 2,
    unitPrice: 2450,
    createdAt: new Date(now - 3 * 60 * 1000).toISOString(),
    expiresAt: new Date(now + 12 * 60 * 1000).toISOString(),
    status: 'ACTIVE',
  },
  {
    id: 'ML-4087',
    storeId: 'medplus',
    storeName: 'MedPlus Hospital Gate',
    medicineBrand: 'Clexane 40mg',
    salt: 'Enoxaparin Sodium 40mg',
    schedule: 'Schedule H',
    qty: 1,
    unitPrice: 490,
    createdAt: new Date(now - 10 * 60 * 1000).toISOString(),
    expiresAt: new Date(now + 5 * 60 * 1000).toISOString(),
    status: 'ACTIVE',
  },
];

export const SEED_ORDERS: DeliveryOrder[] = [
  {
    id: 'ORD-2026-8801',
    status: 'OUT_FOR_DELIVERY',
    storeId: 'apollo',
    storeName: 'Apollo Care Pharmacy',
    storeLat: 19.0778,
    storeLng: 72.8809,
    destLat: 19.076,
    destLng: 72.8777,
    destination: 'City General Hospital — Ward 4B (Gate 2)',
    medicineBrand: 'Meropenem 1g Injection',
    salt: 'Meropenem IP 1000mg',
    schedule: 'Schedule H1',
    coldChain: true,
    qty: 2,
    unitPrice: 2450,
    gst: 588,
    deliveryFee: 49,
    total: 5537,
    paymentMode: 'UPI',
    billNo: 'INV-2026-4810',
    otp: '4821',
    etaMinutes: 6,
    riderName: 'Vikram Singh',
    riderRating: 4.9,
    riderPhone: '+91 98204 11223',
    vehicleNo: 'MH-01-EM-4092',
    coldChainTempC: 4.2,
    prescriptionFileName: 'Dr_Rao_ICU_Rx_4810.pdf',
    createdAt: new Date(now - 14 * 60 * 1000).toISOString(),
    orderedByRole: 'USER',
    timeline: [
      { stage: 'ORDER_PLACED', label: 'Order Placed', note: 'Schedule H1 Rx verified & stock deducted.', timestamp: new Date(now - 14 * 60 * 1000).toISOString() },
      { stage: 'PHARMACY_ACCEPTED', label: 'Pharmacy Accepted', note: 'Apollo Care confirmed 2 cold-chain vials.', timestamp: new Date(now - 12 * 60 * 1000).toISOString() },
      { stage: 'PACKED_COLD_CHAIN', label: 'Packed & Sealed', note: 'Sealed at 4.2°C · Bill #INV-2026-4810.', timestamp: new Date(now - 9 * 60 * 1000).toISOString() },
      { stage: 'RIDER_DISPATCHED', label: 'Rider Dispatched', note: 'Vikram Singh departed Gate 2.', timestamp: new Date(now - 5 * 60 * 1000).toISOString() },
      { stage: 'OUT_FOR_DELIVERY', label: 'Out for Delivery', note: 'Approaching City General Hospital Gate 2.', timestamp: new Date(now - 2 * 60 * 1000).toISOString() },
    ],
  },
  {
    id: 'ORD-2026-8802',
    status: 'PACKED_COLD_CHAIN',
    storeId: 'medplus',
    storeName: 'MedPlus Hospital Gate',
    storeLat: 19.0802,
    storeLng: 72.8758,
    destLat: 19.0825,
    destLng: 72.8832,
    destination: 'Apex Trauma Center — ICU Bay 2',
    medicineBrand: 'Adrenor 1mg IV',
    salt: 'Noradrenaline Bitartrate 2mg/2ml',
    schedule: 'Schedule H',
    coldChain: true,
    qty: 5,
    unitPrice: 64,
    gst: 38,
    deliveryFee: 0,
    total: 358,
    paymentMode: 'Hospital Credit',
    billNo: 'INV-2026-4811',
    otp: '7390',
    etaMinutes: 12,
    riderName: 'Rohan Desai',
    riderRating: 4.8,
    riderPhone: '+91 98207 22411',
    vehicleNo: 'MH-01-EM-5188',
    coldChainTempC: 3.8,
    prescriptionFileName: 'Apex_ER_Indent_302.pdf',
    createdAt: new Date(now - 7 * 60 * 1000).toISOString(),
    orderedByRole: 'HOSPITAL',
    timeline: [
      { stage: 'ORDER_PLACED', label: 'Order Placed', note: 'Hospital credit indent submitted.', timestamp: new Date(now - 7 * 60 * 1000).toISOString() },
      { stage: 'PHARMACY_ACCEPTED', label: 'Pharmacy Accepted', note: 'MedPlus allocated 5 ICU ampoules.', timestamp: new Date(now - 5 * 60 * 1000).toISOString() },
      { stage: 'PACKED_COLD_CHAIN', label: 'Packed & Sealed', note: 'Cold box sealed at 3.8°C · awaiting rider.', timestamp: new Date(now - 2 * 60 * 1000).toISOString() },
    ],
  },
  {
    id: 'ORD-2026-8795',
    status: 'DELIVERED',
    storeId: 'citymed',
    storeName: 'City Medico Store',
    storeLat: 19.0728,
    storeLng: 72.8732,
    destLat: 19.076,
    destLng: 72.8777,
    destination: 'City General Hospital — OPD Block',
    medicineBrand: 'Augmentin 625 Duo',
    salt: 'Amoxycillin 500mg + Clavulanic Acid 125mg',
    schedule: 'Schedule H',
    coldChain: false,
    qty: 3,
    unitPrice: 223,
    gst: 80,
    deliveryFee: 49,
    total: 798,
    paymentMode: 'Card',
    billNo: 'INV-2026-4771',
    otp: '6142',
    etaMinutes: 0,
    riderName: 'Karan Yadav',
    riderRating: 4.9,
    riderPhone: '+91 98208 66102',
    vehicleNo: 'MH-01-EM-3921',
    coldChainTempC: 24.0,
    createdAt: new Date(now - 85 * 60 * 1000).toISOString(),
    orderedByRole: 'USER',
    timeline: DELIVERY_STAGES.map((st, idx) => ({
      stage: st.key,
      label: st.title,
      note: st.description,
      timestamp: new Date(now - (85 - idx * 4) * 60 * 1000).toISOString(),
    })),
  },
];

export const SEED_PAYBILLS: Paybill[] = [
  {
    billNo: 'INV-2026-4810',
    storeId: 'apollo',
    type: 'SALE',
    medicineBrand: 'Meropenem 1g Injection',
    qty: 2,
    prevStock: 6,
    nextStock: 4,
    partyName: 'City General ER',
    paymentMode: 'UPI',
    unitPrice: 2450,
    gst: 588,
    total: 5488,
    timestamp: new Date(now - 14 * 60 * 1000).toISOString(),
  },
  {
    billNo: 'INV-2026-4809',
    storeId: 'apollo',
    type: 'PURCHASE',
    medicineBrand: 'Adrenor 1mg IV',
    qty: 10,
    prevStock: 0,
    nextStock: 10,
    partyName: 'Cipla Critical Care Dist.',
    paymentMode: 'Hospital Credit',
    unitPrice: 64,
    gst: 77,
    total: 717,
    timestamp: new Date(now - 52 * 60 * 1000).toISOString(),
  },
  {
    billNo: 'INV-2026-4798',
    storeId: 'medplus',
    type: 'SALE',
    medicineBrand: 'Lantus SoloStar',
    qty: 1,
    prevStock: 9,
    nextStock: 8,
    partyName: 'Walk-in Patient',
    paymentMode: 'Card',
    unitPrice: 685,
    gst: 82,
    total: 767,
    timestamp: new Date(now - 110 * 60 * 1000).toISOString(),
  },
];

export const SEED_WARD_REQUESTS: WardRequest[] = [
  {
    id: 'WR-301',
    hospitalName: 'City General Hospital',
    ward: 'ICU Ward 3',
    medicineBrand: 'Meropenem 1g Injection',
    qty: 2,
    urgency: 'STAT_CRITICAL',
    requestedBy: 'Dr. Ananya Rao',
    status: 'DISPATCHED',
    linkedOrderId: 'ORD-2026-8801',
    createdAt: new Date(now - 18 * 60 * 1000).toISOString(),
  },
  {
    id: 'WR-302',
    hospitalName: 'Apex Trauma Center',
    ward: 'Trauma Bay 1',
    medicineBrand: 'Adrenor 1mg IV',
    qty: 5,
    urgency: 'STAT_CRITICAL',
    requestedBy: 'Dr. K. Iyer',
    status: 'DISPATCHED',
    linkedOrderId: 'ORD-2026-8802',
    createdAt: new Date(now - 9 * 60 * 1000).toISOString(),
  },
  {
    id: 'WR-303',
    hospitalName: 'City General Hospital',
    ward: 'NICU',
    medicineBrand: 'Budecort 0.5mg Respule',
    qty: 6,
    urgency: 'URGENT',
    requestedBy: 'Dr. Meera Kulkarni',
    status: 'PENDING',
    createdAt: new Date(now - 4 * 60 * 1000).toISOString(),
  },
  {
    id: 'WR-304',
    hospitalName: 'City General Hospital',
    ward: 'Emergency Bay',
    medicineBrand: 'Zofer 4mg IV',
    qty: 10,
    urgency: 'ROUTINE',
    requestedBy: 'Nurse Priya S.',
    status: 'FULFILLED',
    createdAt: new Date(now - 140 * 60 * 1000).toISOString(),
  },
];

export const SEED_APPLICATIONS: LicenseApplication[] = [
  {
    id: 'app-1',
    pharmacyName: 'LifeLine 24×7 Medicos',
    licenseNo: 'DL-99301',
    ownerName: 'Rajesh Kumar',
    phone: '+91 98765 43210',
    hours: 'Open 24×7',
    is24x7: true,
    address: 'Ground Floor, City Hospital Lane, Mumbai 400012',
    lat: 19.0751,
    lng: 72.8828,
    form20DocUrl: 'Form20_DL-99301_LifeLine.pdf',
    form21DocUrl: 'Form21_DL-99301_LifeLine.pdf',
    submittedAt: new Date(now - 3 * 3600 * 1000).toISOString(),
    status: 'PENDING',
  },
  {
    id: 'app-2',
    pharmacyName: 'Sunrise Care Chemists',
    licenseNo: 'DL-98114',
    ownerName: 'Meera Joshi',
    phone: '+91 98211 50420',
    hours: 'Open 24×7',
    is24x7: true,
    address: 'Block B, Prabhadevi Medical Hub, Mumbai 400025',
    lat: 19.0794,
    lng: 72.8712,
    form20DocUrl: 'Form20_DL-98114_Sunrise.pdf',
    form21DocUrl: 'Form21_DL-98114_Sunrise.pdf',
    submittedAt: new Date(now - 6 * 3600 * 1000).toISOString(),
    status: 'PENDING',
  },
  {
    id: 'app-3',
    pharmacyName: 'HealthyWay Wellness',
    licenseNo: 'DL-77290',
    ownerName: 'Suresh Patel',
    phone: '+91 98206 31290',
    hours: '8 AM – 11 PM',
    is24x7: false,
    address: '21 Gokhale Road, Dadar West, Mumbai 400028',
    lat: 19.0714,
    lng: 72.8804,
    form20DocUrl: 'Form20_DL-77290_HealthyWay.pdf',
    form21DocUrl: 'Form21_DL-77290_HealthyWay.pdf',
    submittedAt: new Date(now - 36 * 3600 * 1000).toISOString(),
    status: 'APPROVED',
    reviewNote: 'FDA Maharashtra registry matched and verified.',
  },
];

export const DAILY_DISPATCH_SERIES = [
  { day: 'Mon', dispatches: 18, saltMatches: 6 },
  { day: 'Tue', dispatches: 24, saltMatches: 9 },
  { day: 'Wed', dispatches: 21, saltMatches: 7 },
  { day: 'Thu', dispatches: 32, saltMatches: 12 },
  { day: 'Fri', dispatches: 29, saltMatches: 11 },
  { day: 'Sat', dispatches: 37, saltMatches: 15 },
  { day: 'Sun', dispatches: 41, saltMatches: 16 },
];
