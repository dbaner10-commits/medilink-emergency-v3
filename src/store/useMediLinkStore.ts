import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { safeStorage } from './safeStorage';
import type {
  DeliveryOrder,
  DeliveryStage,
  LicenseApplication,
  Medicine,
  Paybill,
  PaymentMode,
  PharmacyStore,
  QuickPingLog,
  StockHold,
  UserRole,
  WardRequest,
  WardUrgency,
} from '../types/medilink';
import {
  buildPharmacyStock,
  DELIVERY_STAGES,
  HOSPITAL_ANCHORS,
  SEED_APPLICATIONS,
  SEED_HOLDS,
  SEED_MEDICINES,
  SEED_ORDERS,
  SEED_PAYBILLS,
  SEED_STORES,
  SEED_WARD_REQUESTS,
} from '../data/seedData';

interface CreateHoldInput {
  storeId: string;
  medicineBrand: string;
  qty: number;
}

interface CreateOrderInput {
  storeId: string;
  medicineBrand: string;
  qty: number;
  destination: string;
  destLat: number;
  destLng: number;
  paymentMode: PaymentMode;
  orderedByRole: UserRole;
  prescriptionFileName?: string;
  fromHoldId?: string;
}

interface RecordPaybillInput {
  storeId: string;
  type: 'SALE' | 'PURCHASE';
  medicineBrand: string;
  qty: number;
  partyName: string;
  paymentMode: PaymentMode;
}

interface CreateWardRequestInput {
  hospitalName: string;
  ward: string;
  medicineBrand: string;
  qty: number;
  urgency: WardUrgency;
  requestedBy: string;
  dispatchNow?: boolean;
}

interface MediLinkState {
  medicines: Medicine[];
  stores: PharmacyStore[];
  holds: StockHold[];
  orders: DeliveryOrder[];
  paybills: Paybill[];
  wardRequests: WardRequest[];
  applications: LicenseApplication[];
  pingLogs: QuickPingLog[];
  selectedHospitalId: string;
  hospitalCreditUsed: number;
  hospitalCreditLimit: number;

  setHospitalAnchor: (hospitalId: string) => void;
  toggleStoreOpen: (storeId: string) => void;
  toggleStore24x7: (storeId: string) => void;
  restockMedicine: (storeId: string, brand: string, addQty: number) => void;
  createHold: (input: CreateHoldInput) => StockHold | null;
  cancelHold: (holdId: string) => void;
  expireHold: (holdId: string) => void;
  createOrder: (input: CreateOrderInput) => DeliveryOrder | null;
  advanceOrderStage: (orderId: string, targetStage?: DeliveryStage) => DeliveryOrder | null;
  verifyOrderOtpAndDeliver: (orderId: string, otp: string) => boolean;
  recordPaybill: (input: RecordPaybillInput) => Paybill | null;
  createWardRequest: (input: CreateWardRequestInput) => WardRequest;
  reviewApplication: (appId: string, decision: 'APPROVED' | 'REJECTED', reviewNote?: string) => void;
  addMedicine: (med: Omit<Medicine, 'id'>) => Medicine;
  logQuickPing: (query: string, hospitalName: string, targetStoreIds: string[]) => QuickPingLog;
  resetDemoData: () => void;
}

function getInitialData() {
  return {
    medicines: JSON.parse(JSON.stringify(SEED_MEDICINES)) as Medicine[],
    stores: JSON.parse(JSON.stringify(SEED_STORES)) as PharmacyStore[],
    holds: JSON.parse(JSON.stringify(SEED_HOLDS)) as StockHold[],
    orders: JSON.parse(JSON.stringify(SEED_ORDERS)) as DeliveryOrder[],
    paybills: JSON.parse(JSON.stringify(SEED_PAYBILLS)) as Paybill[],
    wardRequests: JSON.parse(JSON.stringify(SEED_WARD_REQUESTS)) as WardRequest[],
    applications: JSON.parse(JSON.stringify(SEED_APPLICATIONS)) as LicenseApplication[],
    pingLogs: [] as QuickPingLog[],
    selectedHospitalId: HOSPITAL_ANCHORS[0].id,
    hospitalCreditUsed: 42500,
    hospitalCreditLimit: 250000,
  };
}

export const useMediLinkStore = create<MediLinkState>()(
  persist(
    (set, get) => ({
      ...getInitialData(),

      setHospitalAnchor: (hospitalId) => set({ selectedHospitalId: hospitalId }),

      toggleStoreOpen: (storeId) =>
        set((state) => ({
          stores: state.stores.map((s) => (s.id === storeId ? { ...s, isOpen: !s.isOpen } : s)),
        })),

      toggleStore24x7: (storeId) =>
        set((state) => ({
          stores: state.stores.map((s) => (s.id === storeId ? { ...s, is24x7: !s.is24x7, hoursLabel: !s.is24x7 ? 'Open 24×7' : '8 AM – 11 PM' } : s)),
        })),

      restockMedicine: (storeId, brand, addQty) =>
        set((state) => ({
          stores: state.stores.map((s) =>
            s.id === storeId
              ? { ...s, stock: { ...s.stock, [brand]: Math.max(0, (s.stock[brand] ?? 0) + addQty) } }
              : s
          ),
        })),

      createHold: ({ storeId, medicineBrand, qty }) => {
        const state = get();
        const store = state.stores.find((s) => s.id === storeId);
        const med = state.medicines.find((m) => m.brand === medicineBrand);
        if (!store || !med) return null;
        const available = store.stock[medicineBrand] ?? 0;
        if (available < qty || qty <= 0) return null;

        const nowMs = Date.now();
        const hold: StockHold = {
          id: `ML-${4100 + state.holds.length * 7 + Math.floor(Math.random() * 6)}`,
          storeId: store.id,
          storeName: store.name,
          medicineBrand: med.brand,
          salt: med.salt,
          schedule: med.schedule,
          qty,
          unitPrice: med.price,
          createdAt: new Date(nowMs).toISOString(),
          expiresAt: new Date(nowMs + 15 * 60 * 1000).toISOString(),
          status: 'ACTIVE',
        };

        set((prev) => ({
          holds: [hold, ...prev.holds],
          stores: prev.stores.map((s) =>
            s.id === storeId ? { ...s, stock: { ...s.stock, [medicineBrand]: Math.max(0, (s.stock[medicineBrand] ?? 0) - qty) } } : s
          ),
        }));
        return hold;
      },

      cancelHold: (holdId) =>
        set((state) => {
          const target = state.holds.find((h) => h.id === holdId);
          if (!target || target.status !== 'ACTIVE') return state;
          return {
            holds: state.holds.map((h) => (h.id === holdId ? { ...h, status: 'CANCELLED' } : h)),
            stores: state.stores.map((s) =>
              s.id === target.storeId
                ? { ...s, stock: { ...s.stock, [target.medicineBrand]: (s.stock[target.medicineBrand] ?? 0) + target.qty } }
                : s
            ),
          };
        }),

      expireHold: (holdId) =>
        set((state) => {
          const target = state.holds.find((h) => h.id === holdId);
          if (!target || target.status !== 'ACTIVE') return state;
          return {
            holds: state.holds.map((h) => (h.id === holdId ? { ...h, status: 'EXPIRED' } : h)),
            stores: state.stores.map((s) =>
              s.id === target.storeId
                ? { ...s, stock: { ...s.stock, [target.medicineBrand]: (s.stock[target.medicineBrand] ?? 0) + target.qty } }
                : s
            ),
          };
        }),

      createOrder: (input) => {
        const state = get();
        const store = state.stores.find((s) => s.id === input.storeId);
        const med = state.medicines.find((m) => m.brand === input.medicineBrand);
        if (!store || !med) return null;

        const isFromHold = Boolean(input.fromHoldId);
        if (!isFromHold && (store.stock[input.medicineBrand] ?? 0) < input.qty) return null;

        const billNo = `INV-2026-${4820 + state.paybills.length}`;
        const orderId = `ORD-2026-${8810 + state.orders.length}`;
        const otp = String(1000 + Math.floor(Math.random() * 8999));
        const subTotal = med.price * input.qty;
        const gst = Math.round(subTotal * 0.12);
        const deliveryFee = input.orderedByRole === 'HOSPITAL' ? 0 : 49;
        const total = subTotal + gst + deliveryFee;
        const nowIso = new Date().toISOString();

        const order: DeliveryOrder = {
          id: orderId,
          status: 'ORDER_PLACED',
          storeId: store.id,
          storeName: store.name,
          storeLat: store.lat,
          storeLng: store.lng,
          destLat: input.destLat,
          destLng: input.destLng,
          destination: input.destination,
          medicineBrand: med.brand,
          salt: med.salt,
          schedule: med.schedule,
          coldChain: med.coldChain,
          qty: input.qty,
          unitPrice: med.price,
          gst,
          deliveryFee,
          total,
          paymentMode: input.paymentMode,
          billNo,
          otp,
          etaMinutes: store.etaMinutes + 10,
          riderName: input.orderedByRole === 'HOSPITAL' ? 'Rohan Desai' : 'Vikram Singh',
          riderRating: 4.9,
          riderPhone: '+91 98204 11223',
          vehicleNo: 'MH-01-EM-4092',
          coldChainTempC: med.coldChain ? 4.1 : 24.0,
          prescriptionFileName: input.prescriptionFileName,
          createdAt: nowIso,
          orderedByRole: input.orderedByRole,
          timeline: [
            {
              stage: 'ORDER_PLACED',
              label: 'Order Placed',
              note: `Bill #${billNo} generated (${input.paymentMode}) · awaiting pharmacy confirmation.`,
              timestamp: nowIso,
            },
          ],
        };

        const prevStock = store.stock[input.medicineBrand] ?? 0;
        const nextStock = isFromHold ? prevStock : Math.max(0, prevStock - input.qty);
        const paybill: Paybill = {
          billNo,
          storeId: store.id,
          type: 'SALE',
          medicineBrand: med.brand,
          qty: input.qty,
          prevStock,
          nextStock,
          partyName: input.destination,
          paymentMode: input.paymentMode,
          unitPrice: med.price,
          gst,
          total: subTotal + gst,
          timestamp: nowIso,
        };

        set((prev) => ({
          orders: [order, ...prev.orders],
          paybills: [paybill, ...prev.paybills],
          holds: input.fromHoldId
            ? prev.holds.map((h) => (h.id === input.fromHoldId ? { ...h, status: 'CONVERTED' } : h))
            : prev.holds,
          stores: prev.stores.map((s) =>
            s.id === store.id
              ? {
                  ...s,
                  lastSyncedBill: billNo,
                  stock: isFromHold ? s.stock : { ...s.stock, [med.brand]: nextStock },
                }
              : s
          ),
          hospitalCreditUsed:
            input.paymentMode === 'Hospital Credit' ? prev.hospitalCreditUsed + total : prev.hospitalCreditUsed,
        }));

        return order;
      },

      advanceOrderStage: (orderId, targetStage) => {
        const state = get();
        const order = state.orders.find((o) => o.id === orderId);
        if (!order) return null;
        const currentIdx = DELIVERY_STAGES.findIndex((s) => s.key === order.status);
        const nextIdx = targetStage
          ? DELIVERY_STAGES.findIndex((s) => s.key === targetStage)
          : Math.min(DELIVERY_STAGES.length - 1, currentIdx + 1);
        if (nextIdx <= currentIdx) return order;

        const nextMeta = DELIVERY_STAGES[nextIdx];
        const updated: DeliveryOrder = {
          ...order,
          status: nextMeta.key,
          etaMinutes: Math.max(0, (DELIVERY_STAGES.length - 1 - nextIdx) * 4),
          timeline: [
            ...order.timeline,
            {
              stage: nextMeta.key,
              label: nextMeta.title,
              note: nextMeta.description,
              timestamp: new Date().toISOString(),
            },
          ],
        };

        set((prev) => ({
          orders: prev.orders.map((o) => (o.id === orderId ? updated : o)),
          wardRequests:
            nextMeta.key === 'DELIVERED'
              ? prev.wardRequests.map((w) => (w.linkedOrderId === orderId ? { ...w, status: 'FULFILLED' } : w))
              : prev.wardRequests,
        }));

        return updated;
      },

      verifyOrderOtpAndDeliver: (orderId, otp) => {
        const order = get().orders.find((o) => o.id === orderId);
        if (!order || order.otp !== otp.trim()) return false;
        get().advanceOrderStage(orderId, 'DELIVERED');
        return true;
      },

      recordPaybill: (input) => {
        const state = get();
        const store = state.stores.find((s) => s.id === input.storeId);
        const med = state.medicines.find((m) => m.brand === input.medicineBrand);
        if (!store || !med) return null;

        const prevStock = store.stock[input.medicineBrand] ?? 0;
        if (input.type === 'SALE' && prevStock < input.qty) return null;
        const nextStock = input.type === 'SALE' ? prevStock - input.qty : prevStock + input.qty;
        const billNo = `INV-2026-${4820 + state.paybills.length}`;
        const sub = med.price * input.qty;
        const gst = Math.round(sub * 0.12);
        const bill: Paybill = {
          billNo,
          storeId: store.id,
          type: input.type,
          medicineBrand: med.brand,
          qty: input.qty,
          prevStock,
          nextStock,
          partyName: input.partyName,
          paymentMode: input.paymentMode,
          unitPrice: med.price,
          gst,
          total: sub + gst,
          timestamp: new Date().toISOString(),
        };

        set((prev) => ({
          paybills: [bill, ...prev.paybills],
          stores: prev.stores.map((s) =>
            s.id === store.id
              ? { ...s, lastSyncedBill: billNo, stock: { ...s.stock, [med.brand]: nextStock } }
              : s
          ),
        }));
        return bill;
      },

      createWardRequest: (input) => {
        const state = get();
        let linkedOrderId: string | undefined;
        let status: WardRequest['status'] = 'PENDING';

        if (input.dispatchNow) {
          const anchor = HOSPITAL_ANCHORS.find((h) => h.name === input.hospitalName) ?? HOSPITAL_ANCHORS[0];
          const eligibleStore = state.stores.find((s) => (s.stock[input.medicineBrand] ?? 0) >= input.qty);
          if (eligibleStore) {
            const ord = get().createOrder({
              storeId: eligibleStore.id,
              medicineBrand: input.medicineBrand,
              qty: input.qty,
              destination: `${input.hospitalName} — ${input.ward}`,
              destLat: anchor.lat,
              destLng: anchor.lng,
              paymentMode: 'Hospital Credit',
              orderedByRole: 'HOSPITAL',
              prescriptionFileName: `${input.ward.replace(/\s+/g, '_')}_Indent.pdf`,
            });
            if (ord) {
              linkedOrderId = ord.id;
              status = 'DISPATCHED';
            }
          }
        }

        const wr: WardRequest = {
          id: `WR-${305 + state.wardRequests.length}`,
          hospitalName: input.hospitalName,
          ward: input.ward,
          medicineBrand: input.medicineBrand,
          qty: input.qty,
          urgency: input.urgency,
          requestedBy: input.requestedBy,
          status,
          linkedOrderId,
          createdAt: new Date().toISOString(),
        };

        set((prev) => ({ wardRequests: [wr, ...prev.wardRequests] }));
        return wr;
      },

      reviewApplication: (appId, decision, reviewNote) =>
        set((state) => {
          const app = state.applications.find((a) => a.id === appId);
          if (!app) return state;
          const existsInStores = state.stores.some((s) => s.licenseNo === app.licenseNo);
          const newStore: PharmacyStore | null =
            decision === 'APPROVED' && !existsInStores
              ? {
                  id: `store-${app.id}`,
                  name: app.pharmacyName,
                  licenseNo: app.licenseNo,
                  distanceMeters: 850,
                  etaMinutes: 7,
                  hoursLabel: app.hours,
                  is24x7: app.is24x7,
                  isOpen: true,
                  address: app.address,
                  phone: app.phone,
                  lat: app.lat,
                  lng: app.lng,
                  lastSyncedBill: 'INV-2026-INIT',
                  stock: buildPharmacyStock(state.stores.length % 3, state.medicines),
                }
              : null;

          return {
            applications: state.applications.map((a) =>
              a.id === appId ? { ...a, status: decision, reviewNote: reviewNote || a.reviewNote } : a
            ),
            stores: newStore ? [...state.stores, newStore] : state.stores,
          };
        }),

      addMedicine: (medInput) => {
        const med: Medicine = {
          ...medInput,
          id: `med-${String(get().medicines.length + 1).padStart(2, '0')}`,
        };
        set((prev) => ({
          medicines: [med, ...prev.medicines],
          stores: prev.stores.map((s, idx) => ({
            ...s,
            stock: { ...s.stock, [med.brand]: idx === 3 ? 0 : 4 + idx * 2 },
          })),
        }));
        return med;
      },

      logQuickPing: (query, hospitalName, targetStoreIds) => {
        const ping: QuickPingLog = {
          id: `PING-${780 + get().pingLogs.length + 1}`,
          query,
          hospitalName,
          targetStoreIds,
          createdAt: new Date().toISOString(),
        };
        set((prev) => ({ pingLogs: [ping, ...prev.pingLogs] }));
        return ping;
      },

      resetDemoData: () => set(getInitialData()),
    }),
    {
      name: 'medilink-v3-state',
      storage: createJSONStorage(() => safeStorage),
    }
  )
);
