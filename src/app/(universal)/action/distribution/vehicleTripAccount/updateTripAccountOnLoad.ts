
"use server";

import admin from "firebase-admin";

type UpdateTripAccountOnLoadProps = {
  tx: FirebaseFirestore.Transaction;
  tripId: string;
  tripNo: string;

  vehicleId: string;
  vehicleName: string;
  locationCode: string;

  routeId: string;
  routeName: string;

  salesmanId: string;
  salesmanName: string;

  totalQuantity: number;
  totalValue: number;

  carryForwardQuantity: number;
  carryForwardValue: number;

  isNewAccount: boolean;

  businessDate: string;
  now: Date;
};

export async function updateTripAccountOnLoad({
  tx,
  tripId,
  tripNo,
  vehicleId,
  vehicleName,
  locationCode,
  routeId,
  routeName,
  salesmanId,
  salesmanName,
  totalQuantity,
  totalValue,
  carryForwardQuantity,
  carryForwardValue,
  isNewAccount,
  businessDate,
  now,
}: UpdateTripAccountOnLoadProps) {

  console.log("kkjk", totalQuantity,
  totalValue,
  carryForwardQuantity,
  carryForwardValue,)
  const ref = admin.firestore()
    .collection("vehicleTripAccounts")
    .doc(tripId);

  tx.set(
    ref,
    {
      tripId,
      tripNo,

      vehicleId,
      vehicleName,
      locationCode,

      routeId,
      routeName,

      salesmanId,
      salesmanName,

      ...(isNewAccount
        ? {
            openingStockQuantity: carryForwardQuantity,
            openingStockValue: carryForwardValue,

            totalSoldQuantity: 0,
            totalSalesAmount: 0,
            totalSalesCount: 0,

            totalReturnQuantity: 0,
            totalReturnAmount: 0,
            totalReturnCount: 0,

            totalUnloadedQuantity: 0,
            totalUnloadedValue: 0,
            totalUnloadCount: 0,

            totalExpenses: 0,
            totalExpenseCount: 0,
            totalCashCollected: 0,
            totalCardCollected: 0,
            totalUPICollected: 0,
            totalCreditAmount: 0,
            totalPreviousCreditCollected: 0,

            totalAmountHandedOver: 0,
            settlementDifference: 0,

            accountStatus: "OPEN",
            // createdAt: now,
            createdAt: businessDate,
            businessDate,
          }
        : {}),

      // New stock loaded during this operation
      totalLoadedQuantity: admin.firestore.FieldValue.increment(
        totalQuantity
      ),

      totalLoadedValue: admin.firestore.FieldValue.increment(
        totalValue
      ),

      // Previous remaining stock + newly loaded stock
      remainingStockQuantity: admin.firestore.FieldValue.increment(
        totalQuantity + (isNewAccount ? carryForwardQuantity : 0)
      ),

      remainingStockValue: admin.firestore.FieldValue.increment(
        totalValue + (isNewAccount ? carryForwardValue : 0)
      ),

      totalLoadCount: admin.firestore.FieldValue.increment(1),

      // updatedAt: now,
      updatedAt: businessDate,
      businessDate,
      
    },
    { merge: true }
  );
}
