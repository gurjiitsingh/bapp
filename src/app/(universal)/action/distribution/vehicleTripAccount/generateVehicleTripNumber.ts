
import admin from "firebase-admin";
import { adminDb } from "@/lib/firebaseAdmin";

export async function generateVehicleTripNumber(
  tx: admin.firestore.Transaction,
  vehicleId: string,
  vehicleCode: string,
  now: Date
): Promise<string> {
  if (!vehicleId || !vehicleCode) {
    throw new Error("Vehicle ID and vehicle code are required");
  }

  // Use the business-local date (India)
  const dateKey = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  })
    .format(now)
    .replace(/-/g, "");

  const formattedDate = dateKey.slice(0, 6) + "-" + dateKey.slice(6, 8);

  const counterRef = adminDb
    .collection("vehicleTripSequences")
    .doc(`${vehicleId}_${dateKey}`);

  const counterSnap = await tx.get(counterRef);

  const lastSequence = counterSnap.exists
    ? Number(counterSnap.data()?.lastSequence ?? 0)
    : 0;

  const nextSequence = lastSequence + 1;

  tx.set(
    counterRef,
    {
      vehicleId,
      vehicleCode,
      dateKey,
      lastSequence: nextSequence,
      updatedAt: now,
    },
    { merge: true }
  );

  return `TRIP-${formattedDate}-${vehicleCode}-${String(
    nextSequence
  ).padStart(2, "0")}`;
}
