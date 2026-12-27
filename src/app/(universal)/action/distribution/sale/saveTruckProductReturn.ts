import admin from "firebase-admin";
import { adminDb } from "@/lib/firebaseAdmin";

export type SaveTruckProductReturnProps = {
  vehicleId: string;
  vehicleName: string;

  customerId: string;
  customerName: string;

  productId: string;
  productName: string;

  returnQty: number;
  returnUnit: string;

  returnReason?: string;
  remarks?: string;
  createdBy?: string;
};

type TripInfo = {
  tripId: string;
  tripNo: string;
};

export async function writeTruckProductReturn(
  tx: FirebaseFirestore.Transaction,
  props: SaveTruckProductReturnProps,
  trip: TripInfo
) {
  const {
    vehicleId,
    vehicleName,
    customerId,
    customerName,
    productId,
    productName,
    returnQty,
    returnUnit,
    returnReason,
    remarks,
    createdBy,
  } = props;

  if (!vehicleId || !customerId || !productId) {
    throw new Error("Vehicle, shop and product are required.");
  }

  if (!Number.isFinite(Number(returnQty)) || Number(returnQty) <= 0) {
    throw new Error("Return quantity must be greater than zero.");
  }

  if (!returnUnit) {
    throw new Error("Return unit is required.");
  }

  const returnId = crypto.randomUUID();

  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  const returnNo =
    `RET-${year}${month}${day}-${vehicleName}-${returnId
      .slice(0, 6)
      .toUpperCase()}`;

  const returnRef = adminDb
    .collection("truckProductReturns")
    .doc(returnId);

  tx.set(returnRef, {
    returnId,
    returnNo,

    tripId: trip.tripId,
    tripNo: trip.tripNo,

    vehicleId,
    vehicleName,

    customerId,
    customerName,

    productId,
    productName,

    returnQty: Number(returnQty),
    returnUnit,

    returnReason: returnReason || "UNSOLD",
    remarks: remarks || "",

    status: "PENDING_RECEIPT",
    disposition: "PENDING",

    receivedQty: 0,
    receivedBy: null,
    receivedAt: null,

    createdBy: createdBy || "admin",

    createdAt: admin.firestore.FieldValue.serverTimestamp(),
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  });

  return {
    returnId,
    returnNo,
  };
}