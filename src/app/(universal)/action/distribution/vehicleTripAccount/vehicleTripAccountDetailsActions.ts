
"use server";

import { adminDb } from "@/lib/firebaseAdmin";

function serializeValue(value: any): any {
  if (value === null || value === undefined) return null;

  if (value instanceof Date) {
    return value.toISOString();
  }

  if (typeof value?.toDate === "function") {
    return value.toDate().toISOString();
  }

  if (Array.isArray(value)) {
    return value.map(serializeValue);
  }

  if (typeof value === "object") {
    // Avoid sending Firestore internal objects to the client.
    if (typeof value.path === "string" && value.firestore) {
      return value.path;
    }

    const result: Record<string, any> = {};

    for (const [key, item] of Object.entries(value)) {
      result[key] = serializeValue(item);
    }

    return result;
  }

  if (
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean"
  ) {
    return value;
  }

  return String(value);
}

async function getTripTransactions(
  collectionName: string,
  tripId: string
) {
  const snapshot = await adminDb
    .collection(collectionName)
    .where("tripId", "==", tripId)
    .get();

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...serializeValue(doc.data()),
  }));
}

async function getDocument(
  collectionName: string,
  documentId: string
) {
  const snapshot = await adminDb
    .collection(collectionName)
    .doc(documentId)
    .get();

  if (!snapshot.exists) return null;

  return {
    id: snapshot.id,
    ...serializeValue(snapshot.data()),
  };
}

export async function getVehicleTripAccountDetails(
  tripId: string
) {
  try {
    if (!tripId?.trim()) {
      return {
        success: false,
        message: "Trip ID is required.",
        data: null,
      };
    }

    const [
      account,
      trip,
      settlement,
      loads,
      sales,
      returns,
      expenses,
      productSummary,
    ] = await Promise.all([
      getDocument("vehicleTripAccounts", tripId),
      getDocument("distributionTrips", tripId),
      getDocument("salemanSettlements", tripId),

      getTripTransactions("vehicleLoads", tripId),
      getTripTransactions("truckSales", tripId),
      getTripTransactions("truckReturns", tripId),
      getTripTransactions("vehicleExpenses", tripId),
      getTripTransactions("tripProductSummary", tripId),
    ]);

    if (!account && !trip) {
      return {
        success: false,
        message: "Trip account was not found.",
        data: null,
      };
    }

    return {
      success: true,
      data: {
        account,
        trip,
        settlement,
        loads,
        sales,
        returns,
        expenses,
        productSummary,
      },
    };
  } catch (error) {
    console.error(
      "getVehicleTripAccountDetails error:",
      error
    );

    return {
      success: false,
      message: "Failed to load trip account details.",
      data: null,
    };
  }
}
