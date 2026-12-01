
"use server";

import { adminDb } from "@/lib/firebaseAdmin";

function serializeDate(value: any): string | null {
  if (!value) return null;

  if (typeof value.toDate === "function") {
    return value.toDate().toISOString();
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  return null;
}


export async function getVehicleTripAccounts() {
  try {
    const snapshot = await adminDb
      .collection("vehicleTripAccounts")
      .orderBy("updatedAt", "desc")
      .get();

    const accounts = snapshot.docs.map((doc) => {
      const data = doc.data();

      return {
        id: doc.id,
        tripId: data.tripId ?? doc.id,
        tripNo: data.tripNo ?? "",

        vehicleId: data.vehicleId ?? "",
        vehicleName: data.vehicleName ?? "",
        locationCode: data.locationCode ?? "",

        routeId: data.routeId ?? "",
        routeName: data.routeName ?? "",

        salesmanId: data.salesmanId ?? "",
        salesmanName: data.salesmanName ?? "",

        // Opening stock carried forward from previous trip
        openingStockValue: Number(data.openingStockValue ?? 0),

        totalLoadedQuantity: Number(data.totalLoadedQuantity ?? 0),
        totalLoadedValue: Number(data.totalLoadedValue ?? 0),
        totalLoadCount: Number(data.totalLoadCount ?? 0),

        totalSoldQuantity: Number(data.totalSoldQuantity ?? 0),
        totalSalesAmount: Number(data.totalSalesAmount ?? 0),
        totalSalesCount: Number(data.totalSalesCount ?? 0),

        remainingStockQuantity: Number(data.remainingStockQuantity ?? 0),
        remainingStockValue: Number(data.remainingStockValue ?? 0),

        totalReturnQuantity: Number(data.totalReturnQuantity ?? 0),
        totalReturnAmount: Number(data.totalReturnAmount ?? 0),
        totalReturnCount: Number(data.totalReturnCount ?? 0),

        totalUnloadedQuantity: Number(data.totalUnloadedQuantity ?? 0),
        totalUnloadedValue: Number(data.totalUnloadedValue ?? 0),
        totalUnloadCount: Number(data.totalUnloadCount ?? 0),

        totalExpenses: Number(data.totalExpenses ?? 0),
        totalExpenseCount: Number(data.totalExpenseCount ?? 0),

        totalCashCollected: Number(data.totalCashCollected ?? 0),
        totalCardCollected: Number(data.totalCardCollected ?? 0),
        totalUPICollected: Number(data.totalUPICollected ?? 0),

        totalCreditAmount: Number(data.totalCreditAmount ?? 0),
        totalPreviousCreditCollected: Number(
          data.totalPreviousCreditCollected ?? 0
        ),

        totalAmountHandedOver: Number(data.totalAmountHandedOver ?? 0),
        settlementDifference: Number(data.settlementDifference ?? 0),

        accountStatus: data.status ?? "OPEN",

        createdAt: serializeDate(data.createdAt),
        updatedAt: serializeDate(data.updatedAt),
      };
    });

    return {
      success: true,
      data: accounts,
    };
  } catch (error) {
    console.error("getVehicleTripAccounts error:", error);

    return {
      success: false,
      data: [],
      error: "Failed to load vehicle trip accounts.",
    };
  }
}

