
"use server";

"use server";

import admin from "firebase-admin";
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



export async function getVehicleTripAccounts(date: string) {
  try {
    // Validate date: YYYY-MM-DD
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      throw new Error("Invalid date format.");
    }

    // India timezone: start of selected day
    const startDate = new Date(`${date}T00:00:00+05:30`);

    if (Number.isNaN(startDate.getTime())) {
      throw new Error("Invalid date.");
    }

    // Start of next day
    const endDate = new Date(
      startDate.getTime() + 24 * 60 * 60 * 1000
    );

    const snapshot = await adminDb
      .collection("vehicleTripAccounts")
      .where(
        "createdAt",
        ">=",
        admin.firestore.Timestamp.fromDate(startDate)
      )
      .where(
        "createdAt",
        "<",
        admin.firestore.Timestamp.fromDate(endDate)
      )
      .orderBy("createdAt", "desc")
      .get();

    const accounts = snapshot.docs.map((doc) => {
      const data = doc.data();
      // console.log("get return-------------------------------", data)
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

        totalLoadedQuantity: Number(data.totalLoadedQuantity ?? 0),
        totalSoldQuantity: Number(data.totalSoldQuantity ?? 0),
        replacedQty: Number(data.replacedQty ?? 0), 
        remainingStockQuantity: Number(data.remainingStockQuantity ?? 0),

        totalSalesAmount: Number(data.totalSalesAmount ?? 0),

        totalReturnQuantity: Number(data.totalReturnQuantity ?? 0),
        totalReturnCount: Number(data.totalReturnCount ?? 0),
        totalReturnAmount: Number(data.totalReturnAmount ?? 0),
        totalExpenses: Number(data.totalExpenses ?? 0),

        totalCashCollected: Number(data.totalCashCollected ?? 0),
        totalCardCollected: Number(data.totalCardCollected ?? 0),
        totalUPICollected: Number(data.totalUPICollected ?? 0),
        totalChequeCollected: Number(data.totalChequeCollected ?? 0),
        totalWalletCollected: Number(data.totalWalletCollected ?? 0),

        openingStockQuantity: Number(data.openingStockQuantity ?? 0),
        totalCreditAmount: Number(data.totalCreditAmount ?? 0),
        totalAmountHandedOver: Number(data.totalAmountHandedOver ?? 0),
        cashHandoverDifference: Number(data.cashHandoverDifference ?? 0),
        settlementDifference: Number(data.settlementDifference ?? 0),

        status: data.status ?? "UNKNOWN",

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
      error:
        error instanceof Error
          ? error.message
          : "Failed to load vehicle trip accounts.",
    };
  }
}


