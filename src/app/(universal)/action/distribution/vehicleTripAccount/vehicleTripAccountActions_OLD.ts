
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


export async function getVehicleTripAccounts_OLD() {
  try {
    const snapshot = await adminDb
      .collection("vehicleTripAccounts")
      .orderBy("updatedAt", "desc")
      .get();

   const accounts = snapshot.docs.map((doc) => {
  const data = doc.data();
  console.log("te-----------------te",data)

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

    // STOCK QUANTITIES
    totalLoadedQuantity: Number(data.totalLoadedQuantity ?? 0),
    totalSoldQuantity: Number(data.totalSoldQuantity ?? 0),
    remainingStockQuantity: Number(data.remainingStockQuantity ?? 0),

    // ACTUAL SALES
    totalSalesAmount: Number(data.totalSalesAmount ?? 0),

    // RETURNS AND EXPENSES
    totalReturnAmount: Number(data.totalReturnAmount ?? 0),
    totalExpenses: Number(data.totalExpenses ?? 0),

    // COLLECTIONS
    totalCashCollected: Number(data.totalCashCollected ?? 0),
    totalCardCollected: Number(data.totalCardCollected ?? 0),
    totalUPICollected: Number(data.totalUPICollected ?? 0),
    totalChequeCollected: Number(data.totalChequeCollected ?? 0),
    openingStockQuantity: Number(data.openingStockQuantity ?? 0),
    totalCreditAmount: Number(data.totalCreditAmount ?? 0),
    totalAmountHandedOver: Number(data.totalAmountHandedOver ?? 0),
    cashHandoverDifference: Number(data.cashHandoverDifference ?? 0),
    status: data.status,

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

