import { reactive } from "vue";
import { enablePersistence } from "./persistence";

// Reactive store for Promotions & Discount Management (SRS FR-11)
export const promotionStore = reactive({
  promotions: [
    {
      id: 1,
      code: "CARTEL10",
      name: "Year-End Tech Clearance",
      discountType: "Percentage",
      discountValue: 10,
      minOrderAmount: 50000,
      startDate: "2026-12-01",
      endDate: "2026-12-31",
      applicableCategory: "All Categories",
      usageCount: 38,
      status: "Active",
    },
    {
      id: 2,
      code: "LAPTOP25K",
      name: "Pro Laptop Bundle Discount",
      discountType: "Fixed",
      discountValue: 25000,
      minOrderAmount: 300000,
      startDate: "2026-12-05",
      endDate: "2026-12-25",
      applicableCategory: "Computers & Laptops",
      usageCount: 14,
      status: "Active",
    },
    {
      id: 3,
      code: "AUDIO15",
      name: "Wireless Audio Week",
      discountType: "Percentage",
      discountValue: 15,
      minOrderAmount: 40000,
      startDate: "2026-11-15",
      endDate: "2026-11-30",
      applicableCategory: "Mobile & Audio",
      usageCount: 52,
      status: "Expired",
    },
    {
      id: 4,
      code: "NEWYEAR2027",
      name: "New Year Early Bird",
      discountType: "Fixed",
      discountValue: 12000,
      minOrderAmount: 100000,
      startDate: "2027-01-01",
      endDate: "2027-01-15",
      applicableCategory: "All Categories",
      usageCount: 0,
      status: "Scheduled",
    },
  ],
});

export function addPromotion(payload) {
  const nextId = promotionStore.promotions.length
    ? Math.max(...promotionStore.promotions.map((p) => p.id)) + 1
    : 1;
  promotionStore.promotions.unshift({
    id: nextId,
    code: String(payload.code || "").toUpperCase().trim(),
    name: payload.name,
    discountType: payload.discountType || "Percentage",
    discountValue: Number(payload.discountValue || 0),
    minOrderAmount: Number(payload.minOrderAmount || 0),
    startDate: payload.startDate,
    endDate: payload.endDate,
    applicableCategory: payload.applicableCategory || "All Categories",
    usageCount: 0,
    status: payload.status || "Active",
  });
}

export function updatePromotion(id, payload) {
  const idx = promotionStore.promotions.findIndex((p) => p.id === id);
  if (idx !== -1) {
    promotionStore.promotions[idx] = {
      ...promotionStore.promotions[idx],
      ...payload,
      code: String(payload.code || "").toUpperCase().trim(),
      discountValue: Number(payload.discountValue || 0),
      minOrderAmount: Number(payload.minOrderAmount || 0),
    };
  }
}

export function deletePromotion(id) {
  const idx = promotionStore.promotions.findIndex((p) => p.id === id);
  if (idx !== -1) {
    promotionStore.promotions.splice(idx, 1);
  }
}

enablePersistence("cartel_store_promotions", promotionStore);
