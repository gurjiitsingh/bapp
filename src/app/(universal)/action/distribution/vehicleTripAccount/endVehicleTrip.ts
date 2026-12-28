
"use server";

import admin from "firebase-admin";
import { adminDb } from "@/lib/firebaseAdmin";
import { getActiveVehicleTrip } from "./getActiveVehicleTrip";

type ReturnAllocationInput = {
  returnId: string;
  departmentId: string;
  departmentName: string;
  departmentQty: number;
  wasteQty: number;
};
type EndVehicleTripProps = {
  vehicleId: string;
  actualCashHandedOver: number;
  additionalExpenses: number;
  returnAllocations: ReturnAllocationInput[];
};


export async function endVehicleTrip({
  vehicleId,
  actualCashHandedOver,
  additionalExpenses,
  returnAllocations,
}: EndVehicleTripProps) {
  try {
    if (!vehicleId) {
      return {
        success: false,
        message: "Vehicle is required.",
      };
    }

    if (
      actualCashHandedOver == null ||
      !Number.isFinite(actualCashHandedOver) ||
      actualCashHandedOver < 0
    ) {
      return {
        success: false,
        message: "Please enter a valid cash handover amount.",
      };
    }

const closingExpenses = Number(additionalExpenses ?? 0);

if (
  !Number.isFinite(closingExpenses) ||
  closingExpenses < 0
) {
  return {
    success: false,
    message: "Please enter valid additional expenses.",
  };
}

if (!Array.isArray(returnAllocations)) {
  return {
    success: false,
    message: "Return allocations are required.",
  };
}

const allocationIds = new Set<string>();

for (const item of returnAllocations) {
  if (!item.returnId || allocationIds.has(item.returnId)) {
    return {
      success: false,
      message: "Invalid or duplicate return allocation.",
    };
  }

  allocationIds.add(item.returnId);

  if (
    !Number.isFinite(item.departmentQty) ||
    !Number.isFinite(item.wasteQty) ||
    item.departmentQty < 0 ||
    item.wasteQty < 0
  ) {
    return {
      success: false,
      message: "Invalid return allocation quantity.",
    };
  }

  if (item.departmentQty > 0 && !item.departmentId) {
    return {
      success: false,
      message: "Please select a department for allocated stock.",
    };
  }

  if (item.departmentQty > 0 && !item.departmentName) {
    return {
      success: false,
      message: "Department name is missing.",
    };
  }
}
    const result = await adminDb.runTransaction(async (tx) => {

      // =============================================
      // 1. FIND ACTIVE TRIP
      // =============================================

      const activeTrip = await getActiveVehicleTrip(
        tx,
        vehicleId
      );

      if (!activeTrip) {
        throw new Error("No active trip found for this vehicle.");
      }

      const tripId = activeTrip.tripId;

      if (!activeTrip.locationCode) {
        throw new Error("Vehicle location code is missing from the trip.");
      }

      const tripRef = adminDb
        .collection("distributionTrips")
        .doc(tripId);

      const accountRef = adminDb
        .collection("vehicleTripAccounts")
        .doc(tripId);

      // =============================================
      // 2. READ LAST TRIP SUMMARY
      // =============================================

      const vehicleLastTripRef = adminDb
        .collection("vehicleLastTrips")
        .doc(activeTrip.locationCode);

      const lastTripSnap = await tx.get(vehicleLastTripRef);

      const previousTripSrNo = lastTripSnap.exists
        ? Number(lastTripSnap.data()?.tripSrNo || 0)
        : 0;

      const tripSrNo = previousTripSrNo + 1;

      // =============================================
      // 3. READ ACCOUNT AND PRODUCT SUMMARIES
      // All reads before writes
      // =============================================

      const accountSnap = await tx.get(accountRef);

      if (!accountSnap.exists) {
        throw new Error("Vehicle trip account not found.");
      }

      const accountData = accountSnap.data()!;

 

// =============================================
// CASH HANDOVER AND EXPENSE CALCULATION
// =============================================

// Total sales
const totalSales = Number(accountData.totalSalesAmount || 0);

// Payment collections
const totalCashCollected = Number(accountData.totalCashCollected || 0);
const cardAmount = Number(accountData.totalCardCollected || 0);
const upiAmount = Number(accountData.totalUPICollected || 0);
const chequeAmount = Number(accountData.totalChequeCollected || 0);
const walletAmount = Number(accountData.totalWalletCollected || 0);

// Existing trip expenses
const existingExpenses = Number(accountData.totalExpenses || 0);

// Additional expenses at closing
const totalExpenses = existingExpenses + closingExpenses;

// Expected cash after expenses
const expectedCashHandOver =
  totalSales -
  cardAmount -
  upiAmount -
  chequeAmount -
  walletAmount -
  totalExpenses;

 

// Positive = cash shortage
// Negative = extra cash handed over
const cashHandoverDifference =
  expectedCashHandOver - actualCashHandedOver;
   console.log("totalSales-----------------------",totalSales)
    console.log("chequeAmount-----------------------",chequeAmount)
    console.log("totalExpenses-----------------------",totalExpenses)
 console.log("expectedCashHandOver-----------------------",expectedCashHandOver)
  console.log("actualCashHandedOver-----------------------",actualCashHandedOver)
// Separate shortage and excess values
const cashShortAmount = Math.max(cashHandoverDifference, 0);
const cashExcessAmount = Math.max(-cashHandoverDifference, 0);


 




      const remainingStockQuantity = Number(
        accountData.remainingStockQuantity || 0
      );

      const remainingStockValue = Number(
        accountData.remainingStockValue || 0
      );

      const summaryQuery = adminDb
        .collection("tripProductSummary")
        .where("tripId", "==", tripId);

      const summarySnap = await tx.get(summaryQuery);

      // =============================================
// READ RETURN DOCUMENTS
// =============================================

const returnRefs = returnAllocations.map((item) =>
  adminDb.collection("truckProductReturns").doc(item.returnId)
);

const returnSnaps = await Promise.all(
  returnRefs.map((ref) => tx.get(ref))
);

const returnDataMap = new Map<string, any>();

returnSnaps.forEach((snap, index) => {
  const allocation = returnAllocations[index];

  if (!snap.exists) {
    throw new Error(
      `Return record not found: ${allocation.returnId}`
    );
  }

  const returnData = snap.data()!;

  if (returnData.tripId !== tripId) {
    throw new Error(
      `Return record ${allocation.returnId} does not belong to this trip.`
    );
  }

  const returnQty = Number(returnData.returnQty || 0);

  if (
    allocation.departmentQty + allocation.wasteQty >
    returnQty
  ) {
    throw new Error(
      `${returnData.productName}: allocated quantity exceeds returned quantity.`
    );
  }

  returnDataMap.set(allocation.returnId, returnData);
});


// =============================================
// VALIDATE ALL RETURN QUANTITIES ARE MANAGED
// =============================================

for (const allocation of returnAllocations) {
  const returnData = returnDataMap.get(allocation.returnId);

  if (!returnData) {
    throw new Error(
      `Return data missing: ${allocation.returnId}`
    );
  }

  const returnQty = Number(returnData.returnQty || 0);
  const departmentQty = Number(allocation.departmentQty || 0);
  const wasteQty = Number(allocation.wasteQty || 0);

  const remainingQty =
    returnQty - departmentQty - wasteQty;

  if (remainingQty > 0.000001) {
    throw new Error(
      `${returnData.productName}: ${remainingQty.toFixed(3)} kg return quantity is still not managed. Allocate the full returned quantity to department or waste before closing the trip.`
    );
  }
}

      // =============================================
      // 4. CALCULATE CLOSING STOCK
      // =============================================

      let closingStockQuantity = 0;
      let closingStockValue = 0;

      summarySnap.docs.forEach((doc) => {
        const data = doc.data();

        const balanceQuantity =
          data.balanceQuantity != null
            ? Number(data.balanceQuantity)
            : Number(data.totalLoadedQuantity || 0) -
            Number(data.totalUnloadedQuantity || 0) -
            Number(data.totalSoldQuantity || 0);

        const wholesalePrice = Number(data.wholesalePrice || 0);

        closingStockQuantity += balanceQuantity;
        closingStockValue += balanceQuantity * wholesalePrice;
      });

      // =============================================
      // 5. CLOSE DISTRIBUTION TRIP
      // =============================================

      const now = new Date();

      tx.update(tripRef, {
        status: "COMPLETED",
        tripSrNo,
        closingStockQuantity,
        closingStockValue,
         endedAt: admin.firestore.FieldValue.serverTimestamp(),
  updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      // =============================================
      // 6. CLOSE CONSOLIDATED TRIP ACCOUNT
      // =============================================

  tx.set(
  accountRef,
  {
    tripId,
    tripNo: activeTrip.tripNo,
    tripSrNo,
    vehicleId,
    vehicleName: activeTrip.vehicleName,

    status: "COMPLETED",

    closingStockQuantity,
    closingStockValue,

   // EXPENSES
totalExpenses,
additionalExpensesAtClosing: additionalExpenses,
// CASH HANDOVER
totalAmountHandedOver: actualCashHandedOver,
expectedCashHandOver,
cashHandoverDifference,
cashHandedOverAt: now,

 

      endedAt: now,
      updatedAt: now,

    ...(!accountSnap.exists
      ? { createdAt: now }
      : {}),
  },
  { merge: true }
);

      // =============================================
      // 7. SAVE LAST TRIP SUMMARY FOR THIS VEHICLE
      // =============================================

      tx.set(
        vehicleLastTripRef,
        {
          vehicleId,
          vehicleName: activeTrip.vehicleName,
          locationCode: activeTrip.locationCode,

          tripSrNo,
          tripId,
          tripNo: activeTrip.tripNo,

          remainingStockQuantity: remainingStockQuantity,
          remainingStockValue,

          lastTripId: tripId,
          lastTripDate: now,
          updatedAt: now,
        },
        { merge: true }
      );



// =============================================
// 8. PROCESS RETURN ALLOCATIONS
// =============================================

for (const allocation of returnAllocations) {
  const returnData = returnDataMap.get(allocation.returnId);

  if (!returnData) {
    throw new Error(
      `Return data missing: ${allocation.returnId}`
    );
  }

  const departmentQty = Number(allocation.departmentQty || 0);
  const wasteQty = Number(allocation.wasteQty || 0);

  const returnQty = Number(returnData.returnQty || 0);

  const remainingQty = Math.max(
    0,
    returnQty - departmentQty - wasteQty
  );

  // ---------------------------------------------
  // A. DEPARTMENT STOCK REPROCESS
  // ---------------------------------------------

  if (departmentQty > 0) {
    const departmentReprocessId =
      `${allocation.returnId}_DEPARTMENT_REPROCESS`;

    const departmentReprocessRef = adminDb
      .collection("departmentStockReprocess")
      .doc(departmentReprocessId);

    tx.set(departmentReprocessRef, {
      id: departmentReprocessId,

      returnId: allocation.returnId,
      tripId,
      tripNo: activeTrip.tripNo,

      vehicleId,
      vehicleName: activeTrip.vehicleName,

      productId: returnData.productId,
      productName: returnData.productName,

      departmentId: allocation.departmentId,
      departmentName: allocation.departmentName,

      quantity: departmentQty,
      unit: returnData.returnUnit || "kg",

      source: "VEHICLE_TRIP_RETURN",
      status: "PENDING_REPROCESS",

      createdAt: now,
      updatedAt: now,
    });
  }

  // ---------------------------------------------
  // B. WASTE COLLECTION
  // ---------------------------------------------

  if (wasteQty > 0) {
    const wasteId = `${allocation.returnId}_WASTE`;

    const wasteRef = adminDb
      .collection("waste")
      .doc(wasteId);

    tx.set(wasteRef, {
      id: wasteId,

      returnId: allocation.returnId,
      tripId,
      tripNo: activeTrip.tripNo,

      vehicleId,
      vehicleName: activeTrip.vehicleName,

      productId: returnData.productId,
      productName: returnData.productName,

      departmentId: returnData.departmentId || "",
      departmentName: returnData.departmentName || "",

      quantity: wasteQty,
      unit: returnData.returnUnit || "kg",

      wasteSource: "VEHICLE_TRIP_RETURN",
      status: "RECORDED",

      createdAt: now,
      updatedAt: now,
    });
  }

  // ---------------------------------------------
  // C. UPDATE ORIGINAL RETURN DOCUMENT
  // ---------------------------------------------

  const returnRef = adminDb
    .collection("truckProductReturns")
    .doc(allocation.returnId);

  tx.update(returnRef, {
    departmentId: allocation.departmentId || "",
    departmentName: allocation.departmentName || "",

    departmentQty,
    wasteQty,
    remainingQty,

    allocationStatus:
      remainingQty > 0 ? "PARTIAL" : "COMPLETED",

    allocatedAt: now,
    updatedAt: now,
  });
}







return {
  tripId,
  tripNo: activeTrip.tripNo,
  tripSrNo,
  closingStockQuantity,
  closingStockValue,

  totalCashCollected,
  totalExpenses,
  additionalExpenses,
  expectedCashHandOver,
  actualCashHandedOver,
  cashHandoverDifference,
};
    });

    return {
      success: true,
      ...result,
      message: "Vehicle trip completed successfully.",
    };

  } catch (error: any) {
    console.error("endVehicleTrip error:", error);

    return {
      success: false,
      message:
        error?.message || "Failed to end vehicle trip.",
    };
  }
}


