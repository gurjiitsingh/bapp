
import admin from "firebase-admin";
import { adminDb } from "@/lib/firebaseAdmin";

export type VehicleLastTrip = {
  vehicleId: string;
  vehicleName: string;
  locationCode: string;

  tripSrNo: number;
  tripNo: string;
  lastTripId: string;

  remainingStockQuantity: number;
  remainingStockValue: number;
};

export async function getVehicleLastTrip(
  tx: admin.firestore.Transaction,
  locationCode: string
): Promise<VehicleLastTrip | null> {
  if (!locationCode) {
    throw new Error("Vehicle location code is required.");
  }

  const lastTripRef = adminDb
    .collection("vehicleLastTrips")
    .doc(locationCode);

  const snapshot = await tx.get(lastTripRef);

  if (!snapshot.exists) {
    return null;
  }

  const data = snapshot.data()!;

  return {
    vehicleId: data.vehicleId || "",
    vehicleName: data.vehicleName || "",
    locationCode: data.locationCode || locationCode,

    tripSrNo: Number(data.tripSrNo || 0),
    tripNo: data.tripNo || "",
    lastTripId: data.lastTripId || data.tripId || "",

    remainingStockQuantity: Number(
      data.remainingStockQuantity || 0
    ),

    remainingStockValue: Number(
      data.remainingStockValue || 0
    ),
  };
}
