
"use server";

import admin from "firebase-admin";

type UpdateTripAccountOnUnloadProps = {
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

  now: Date;
};

export async function updateTripAccountOnUnload({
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
  now,
}: UpdateTripAccountOnUnloadProps) {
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

      // Correct originally loaded stock
      totalLoadedQuantity:
        admin.firestore.FieldValue.increment(-totalQuantity),

      totalLoadedValue:
        admin.firestore.FieldValue.increment(-totalValue),

      // Correct remaining stock
      remainingStockQuantity:
        admin.firestore.FieldValue.increment(-totalQuantity),

      remainingStockValue:
        admin.firestore.FieldValue.increment(-totalValue),

      updatedAt: now,
    },
    { merge: true }
  );
}
