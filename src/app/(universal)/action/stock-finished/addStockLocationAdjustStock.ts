
"use server";

import { StockLocationType } from "@/lib/types/distribution/StockLocationType";
import { StorageType } from "@/lib/types/distribution/StorageType";

type AddStockLocationProps = {
  tx: FirebaseFirestore.Transaction;

  stockLocation: FirebaseFirestore.DocumentSnapshot;

  productId: string;
  productName: string;

  sellingPrice?: number;
  wholesalePrice?: number;
  costPrice?: number;
  avgCost?: number;

  productMode: "raw_stock" | "finished_stock" | "simple";

  locationType: StorageType;
  locationRef: string;

  mode: "SET" | "INCREASE" | "DECREASE";
  quantity: number;
};

export async function addStockLocationAdjustStock({
  tx,
  stockLocation,

  productId,
  productName,

  sellingPrice = 0,
  wholesalePrice = 0,
  costPrice = 0,
  avgCost = 0,

  productMode,

  locationType,
  locationRef,

  mode,
  quantity,
}: AddStockLocationProps) {

  if (!Number.isFinite(quantity) || quantity < 0) {
    throw new Error("Invalid stock quantity");
  }

  const id = `${productId}_${locationType}_${locationRef}`;

  const ref = stockLocation.ref;

  // New stock location
  if (!stockLocation.exists) {

    if (mode === "DECREASE" && quantity > 0) {
      throw new Error(
        "Cannot decrease stock: location stock does not exist"
      );
    }

    const data: StockLocationType = {
      id,
      productId,
      productName,
      sellingPrice,
      wholesalePrice,
      costPrice,
      avgCost,
      productMode,
      locationType,
      locationRef,
      quantity: mode === "SET" ? quantity : quantity,
      updatedAt: Date.now(),
    };

    tx.set(ref, data);
    return;
  }

  // Existing stock location
  const currentQuantity = Number(
    stockLocation.data()?.quantity ?? 0
  );

  if (!Number.isFinite(currentQuantity) || currentQuantity < 0) {
    throw new Error("Invalid existing location stock");
  }

  let finalQuantity = currentQuantity;

  switch (mode) {
    case "SET":
      finalQuantity = quantity;
      break;

    case "INCREASE":
      finalQuantity = currentQuantity + quantity;
      break;

    case "DECREASE":
      finalQuantity = currentQuantity - quantity;
      break;
  }

  if (finalQuantity < 0) {
    throw new Error(
      `Insufficient location stock. Available: ${currentQuantity}`
    );
  }

  tx.update(ref, {
    quantity: finalQuantity,
    updatedAt: Date.now(),
  });
}
