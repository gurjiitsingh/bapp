
"use server";

import admin from "firebase-admin";
import { adminDb } from "@/lib/firebaseAdmin";
import { getActiveVehicleTrip } from "./getActiveVehicleTrip";

type EndVehicleTripProps = {
  vehicleId: string;
  actualCashHandedOver: number;
  additionalExpenses: number;
};


export async function endVehicleTrip({
  vehicleId,
  actualCashHandedOver,
  additionalExpenses,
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


