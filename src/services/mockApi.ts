import type {
  DeliveryOrder,
  DeliveryStage,
  Medicine,
  Paybill,
  PaymentMode,
  SearchResultRow,
  StockHold,
  UserRole,
  WardRequest,
  WardUrgency,
} from '../types/medilink';
import { HOSPITAL_ANCHORS } from '../data/seedData';
import { useMediLinkStore } from '../store/useMediLinkStore';
import { estimateEtaMinutes, haversineMeters } from '../utils/geo';

const delay = (ms = 220) => new Promise((resolve) => setTimeout(resolve, ms));

export interface SearchFilters {
  openNow: boolean;
  only24x7: boolean;
  sameSalt: boolean;
  icuOnly: boolean;
  coldChainOnly: boolean;
}

export interface SearchResponse {
  searchedQuery: string;
  matchedMedicine: Medicine | null;
  exactInStockCount: number;
  bestAlternative: SearchResultRow | null;
  priceSavings: number;
  rows: SearchResultRow[];
}

export const mockApi = {
  async searchMedicines(
    query: string,
    hospitalId: string,
    filters: SearchFilters
  ): Promise<SearchResponse> {
    await delay(200);
    const { medicines, stores } = useMediLinkStore.getState();
    const anchor = HOSPITAL_ANCHORS.find((h) => h.id === hospitalId) ?? HOSPITAL_ANCHORS[0];
    const q = query.trim().toLowerCase();

    const matchedMedicine =
      medicines.find((m) => m.brand.toLowerCase() === q) ??
      medicines.find((m) => q.length > 0 && (m.brand.toLowerCase().includes(q) || m.salt.toLowerCase().includes(q))) ??
      medicines.find(
        (m) => q.split(' ')[0].length >= 4 && m.brand.toLowerCase().includes(q.split(' ')[0].slice(0, 4))
      ) ??
      medicines[0];

    const canonicalSalt = matchedMedicine.salt;
    let exactInStockCount = 0;

    const rows: SearchResultRow[] = stores
      .filter((s) => {
        if (filters.openNow && !s.isOpen) return false;
        if (filters.only24x7 && !s.is24x7) return false;
        return true;
      })
      .map((store) => {
        const distanceMeters = haversineMeters(anchor.lat, anchor.lng, store.lat, store.lng);
        const etaMinutes = estimateEtaMinutes(distanceMeters);
        const exactStock = store.stock[matchedMedicine.brand] ?? 0;

        let matchBrand = matchedMedicine.brand;
        let price = matchedMedicine.price;
        let stockQty = exactStock;
        let exactMatch = true;
        let aiNote: string | undefined;

        if (exactStock > 0) {
          exactInStockCount += 1;
        } else if (filters.sameSalt) {
          const saltAlt = medicines
            .filter((m) => m.salt === canonicalSalt && m.brand !== matchedMedicine.brand)
            .sort((a, b) => a.price - b.price)
            .find((m) => (store.stock[m.brand] ?? 0) > 0);
          if (saltAlt) {
            matchBrand = saltAlt.brand;
            price = saltAlt.price;
            stockQty = store.stock[saltAlt.brand] ?? 0;
            exactMatch = false;
            aiNote = `Same salt (${saltAlt.salt.split(' ')[0]}) in ${saltAlt.brand}`;
          }
        }

        return {
          store,
          matchBrand,
          salt: canonicalSalt,
          schedule: matchedMedicine.schedule,
          coldChain: matchedMedicine.coldChain,
          icuCritical: matchedMedicine.icuCritical,
          price,
          stockQty,
          exactMatch,
          aiNote,
          distanceMeters,
          etaMinutes,
        };
      })
      .filter((row) => {
        if (filters.icuOnly && !row.icuCritical) return false;
        if (filters.coldChainOnly && !row.coldChain) return false;
        if (!filters.sameSalt && !row.exactMatch && row.stockQty > 0) return false;
        return true;
      })
      .sort((a, b) => {
        if ((a.stockQty > 0) !== (b.stockQty > 0)) return a.stockQty > 0 ? -1 : 1;
        if (a.exactMatch !== b.exactMatch) return a.exactMatch ? -1 : 1;
        return a.distanceMeters - b.distanceMeters;
      });

    // Best AI alternative (either cheaper identical salt or stocked alternative when exact is missing)
    const altCandidates = rows.filter((r) => !r.exactMatch && r.stockQty > 0);
    const cheaperSameSaltFromCatalog = medicines
      .filter((m) => m.salt === canonicalSalt && m.brand !== matchedMedicine.brand && m.price < matchedMedicine.price)
      .sort((a, b) => a.price - b.price)[0];

    let bestAlternative: SearchResultRow | null = altCandidates[0] ?? null;
    if (!bestAlternative && cheaperSameSaltFromCatalog && filters.sameSalt) {
      const storeWithCheaper = stores
        .filter((s) => (s.stock[cheaperSameSaltFromCatalog.brand] ?? 0) > 0)
        .map((store) => ({
          store,
          matchBrand: cheaperSameSaltFromCatalog.brand,
          salt: canonicalSalt,
          schedule: cheaperSameSaltFromCatalog.schedule,
          coldChain: cheaperSameSaltFromCatalog.coldChain,
          icuCritical: cheaperSameSaltFromCatalog.icuCritical,
          price: cheaperSameSaltFromCatalog.price,
          stockQty: store.stock[cheaperSameSaltFromCatalog.brand] ?? 0,
          exactMatch: false,
          aiNote: `Lower-cost identical salt generic`,
          distanceMeters: haversineMeters(anchor.lat, anchor.lng, store.lat, store.lng),
          etaMinutes: estimateEtaMinutes(haversineMeters(anchor.lat, anchor.lng, store.lat, store.lng)),
        }))
        .sort((a, b) => a.distanceMeters - b.distanceMeters)[0];
      bestAlternative = storeWithCheaper ?? null;
    }

    const priceSavings =
      bestAlternative && matchedMedicine.price > bestAlternative.price
        ? matchedMedicine.price - bestAlternative.price
        : 0;

    return {
      searchedQuery: query,
      matchedMedicine,
      exactInStockCount,
      bestAlternative,
      priceSavings,
      rows,
    };
  },

  async createHold(storeId: string, medicineBrand: string, qty = 2): Promise<StockHold> {
    await delay(240);
    const hold = useMediLinkStore.getState().createHold({ storeId, medicineBrand, qty });
    if (!hold) throw new Error('Insufficient stock to create a hold.');
    return hold;
  },

  async createOrder(payload: {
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
  }): Promise<DeliveryOrder> {
    await delay(260);
    const order = useMediLinkStore.getState().createOrder(payload);
    if (!order) throw new Error('Unable to place order — check available stock.');
    return order;
  },

  async advanceOrder(orderId: string, stage?: DeliveryStage): Promise<DeliveryOrder> {
    await delay(180);
    const updated = useMediLinkStore.getState().advanceOrderStage(orderId, stage);
    if (!updated) throw new Error('Order not found.');
    return updated;
  },

  async recordPaybill(payload: {
    storeId: string;
    type: 'SALE' | 'PURCHASE';
    medicineBrand: string;
    qty: number;
    partyName: string;
    paymentMode: PaymentMode;
  }): Promise<Paybill> {
    await delay(220);
    const bill = useMediLinkStore.getState().recordPaybill(payload);
    if (!bill) throw new Error('Insufficient stock for sale paybill.');
    return bill;
  },

  async createWardRequest(payload: {
    hospitalName: string;
    ward: string;
    medicineBrand: string;
    qty: number;
    urgency: WardUrgency;
    requestedBy: string;
    dispatchNow?: boolean;
  }): Promise<WardRequest> {
    await delay(240);
    return useMediLinkStore.getState().createWardRequest(payload);
  },

  async sendQuickPing(query: string, hospitalName: string, targetStoreIds: string[]) {
    await delay(300);
    return useMediLinkStore.getState().logQuickPing(query, hospitalName, targetStoreIds);
  },
};
