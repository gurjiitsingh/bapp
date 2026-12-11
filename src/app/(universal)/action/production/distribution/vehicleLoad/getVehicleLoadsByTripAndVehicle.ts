
"use server";

import { adminDb } from "@/lib/firebaseAdmin";

export type ConsolidatedVehicleLoadItemType = {
  id: string;
  sortOrder?: number;
  productId: string;
  productName: string;
  quantity: number;
  unitCost: number;
  lineValue: number;
};

export type VehicleLoadSummaryType = {
  loadId: string;
  createdAt: any;
  totalQuantity: number;
  totalValue: number;
  remarks?: string;
};

export type ConsolidatedVehicleLoadType = {
  tripId: string;
  vehicleName: string;
  locationCode?: string;
  responsiblePerson?: string;

  totalLoads: number;
  totalItems: number;
  totalQuantity: number;
  totalValue: number;

  items: ConsolidatedVehicleLoadItemType[];
  loads: VehicleLoadSummaryType[];
  remarks: string[];
};

function getTime(value: any): number {
  if (!value) return 0;

  if (typeof value?.toMillis === "function") {
    return value.toMillis();
  }

  if (typeof value?.toDate === "function") {
    return value.toDate().getTime();
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 0 : date.getTime();
}

export async function getVehicleLoadsByTrip(
  tripId: string
): Promise<ConsolidatedVehicleLoadType | null> {
  // =========================================
  // GET TRIP DETAILS
  // =========================================

console.log("tripid-----------------------",tripId)

  const tripSnap = await adminDb
    .collection("distributionTrips")
    .doc(tripId)
    .get();

  const tripData = tripSnap.exists
    ? tripSnap.data() || {}
    : {};

  // =========================================
  // GET ALL LOADS FOR THIS TRIP
  // =========================================

  const loadsSnap = await adminDb
    .collection("vehicleLoads")
    .where("tripId", "==", tripId)
    .get();

  if (loadsSnap.empty) return null;

  // Sort loads by creation date
  const vehicleLoads = [...loadsSnap.docs].sort(
    (a, b) =>
      getTime(a.data().createdAt) -
      getTime(b.data().createdAt)
  );

  // =========================================
  // GET ITEMS FOR ALL LOADS
  // =========================================

  const loadResults = await Promise.all(
    vehicleLoads.map(async (loadDoc) => {
      const loadData = loadDoc.data();

      const itemsSnap = await adminDb
        .collection("vehicleLoadItems")
        .where("loadId", "==", loadDoc.id)
        .get();

      const items = itemsSnap.docs.map((itemDoc) => {
        const item = itemDoc.data();

        const quantity = Number(item.quantity || 0);

        const unitCost = Number(
          item.costPerUnit ?? item.unitCost ?? 0
        );

        const lineValue = Number(
          item.lineValue ?? quantity * unitCost
        );

        return {
          id: itemDoc.id,
          productId: item.productId || "",
          productName: item.productName || "",
          quantity,
          unitCost,
          lineValue,
        };
      });

      return {
        load: {
          loadId: loadData.loadId || loadDoc.id,
          createdAt: loadData.createdAt || null,
          totalQuantity: Number(loadData.totalQuantity || 0),
          totalValue: Number(loadData.totalValue || 0),
          remarks: loadData.remarks || "",
        },
        items,
        loadData,
      };
    })
  );
console.log("loadResults--------------", loadResults)
  // =========================================
  // AGGREGATE PRODUCTS FROM ALL LOADS
  // =========================================

  const productMap = new Map<
    string,
    ConsolidatedVehicleLoadItemType
  >();

  for (const result of loadResults) {
    for (const item of result.items) {
      const key = item.productId || item.productName;

      const existing = productMap.get(key);

      if (existing) {
        existing.quantity += item.quantity;
        existing.lineValue += item.lineValue;

        // Weighted average unit cost
        existing.unitCost =
          existing.quantity > 0
            ? existing.lineValue / existing.quantity
            : 0;
      } else {
        productMap.set(key, { ...item });
      }
    }
  }

  const items = Array.from(productMap.values()).sort(
    (a, b) => a.productName.localeCompare(b.productName)
  );

  // =========================================
  // TOTALS
  // =========================================

  const totalQuantity = items.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const totalValue = items.reduce(
    (sum, item) => sum + item.lineValue,
    0
  );

  // =========================================
  // COMMON DETAILS
  // =========================================

  const firstLoad = loadResults[0].loadData;

  const loads = loadResults.map((result) => result.load);

  const remarks = Array.from(
    new Set(
      loads
        .map((load) => load.remarks?.trim())
        .filter(
          (remark): remark is string => Boolean(remark)
        )
    )
  );

  return {
    tripId,

    vehicleName:
      tripData.vehicleName ||
      firstLoad.vehicleName ||
      "",

    locationCode:
      tripData.locationCode ||
      firstLoad.locationCode ||
      "",

    responsiblePerson:
      tripData.responsiblePerson ||
      tripData.salesman ||
      tripData.saleman ||
      firstLoad.responsiblePerson ||
      firstLoad.salesman ||
      firstLoad.saleman ||
      "",

    totalLoads: vehicleLoads.length,
    totalItems: items.length,
    totalQuantity,
    totalValue,

    items,
    loads,
    remarks,
  };
}
