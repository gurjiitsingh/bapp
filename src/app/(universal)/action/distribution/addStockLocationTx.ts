
"use server";

import { adminDb } from "@/lib/firebaseAdmin";
import { StockLocationType } from "@/lib/types/distribution/StockLocationType";
import admin from "firebase-admin";

type AddStockLocationProps = {
  tx: FirebaseFirestore.Transaction;
  existing: StockLocationType | null | undefined;

  // Trip information
  tripId?: string;
  tripNo?: string;

  // Product sorting
  sortOrder?: number;
} & Omit<StockLocationType, "id" | "updatedAt">;

export async function addStockLocation({
  tx,
  existing,
  productId,
  productName,
  nameL1,
  nameL2,
  image,
  sellingPrice,
  wholesalePrice,
  costPrice,
  avgCost,
  locationType,
  locationRef,
  quantity,
  tripId,
  tripNo,
  sortOrder,
}: AddStockLocationProps) {
  const id = `${productId}_${locationType}_${locationRef}`;

  const ref = adminDb.collection("stockLocation").doc(id);

  // =========================================
  // UPDATE EXISTING STOCK LOCATION
  // =========================================

  if (existing) {
    tx.update(ref, {
      quantity: admin.firestore.FieldValue.increment(quantity),

      productName,
      nameL1: nameL1 ?? "",
      nameL2: nameL2 ?? "",
      image: image ?? "",

      sellingPrice,
      wholesalePrice,
      costPrice,
      avgCost,

      // Sort order copied from MAIN stock
      ...(sortOrder !== undefined ? { sortOrder } : {}),

      // Trip information
      ...(tripId ? { tripId } : {}),
      ...(tripNo ? { tripNo } : {}),

      updatedAt: Date.now(),
    });

    return;
  }

  // =========================================
  // CREATE NEW STOCK LOCATION
  // =========================================

  const data: StockLocationType = {
    id,
    productId,
    productName,

    nameL1: nameL1 ?? "",
    nameL2: nameL2 ?? "",
    image: image ?? "",

    sellingPrice,
    wholesalePrice,
    costPrice,
    avgCost,

    locationType,
    locationRef,
    quantity,

    // Sort order copied from MAIN stock
    ...(sortOrder !== undefined ? { sortOrder } : {}),

    // Trip information
    tripId,
    tripNo,

    updatedAt: Date.now(),
  };

  tx.set(ref, data);
}
