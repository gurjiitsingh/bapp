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

  isNewAccount: boolean;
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

  isNewAccount,
  now,
}: UpdateTripAccountOnLoadProps) {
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

      // Initialize only when this account is first created.
      ...(isNewAccount
        ? {
            totalLoadedQuantity: 0,
            totalLoadedValue: 0,
            totalLoadCount: 0,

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
            createdAt: now,
          }
        : {}),

      // Current loading operation
      totalLoadedQuantity: admin.firestore.FieldValue.increment(
        totalQuantity
      ),

      totalLoadedValue: admin.firestore.FieldValue.increment(
        totalValue
      ),

      totalLoadCount: admin.firestore.FieldValue.increment(1),

      updatedAt: now,
    },
    { merge: true }
  );
}