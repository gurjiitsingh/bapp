
"use server";

import type { InventoryHandlerInput } from "./handleAdjustmentOut";

export async function handleWastage({
  tx,
  inventoryRef,
  currentStock,
  currentAverageCost,
  inputQuantity,
  inputPrice,
  purchaseUnit,
  conversionFactor,
  now,
}: InventoryHandlerInput) {
  // VALIDATION
  if (inputQuantity <= 0) {
    throw new Error("Wastage quantity must be greater than zero");
  }

  if (conversionFactor <= 0) {
    throw new Error("Invalid conversion factor");
  }

  if (currentStock < 0) {
    throw new Error("Invalid current stock quantity");
  }

  // 1. CONVERT WASTAGE QUANTITY TO CONSUMPTION UNIT
  const wastageStockQty = inputQuantity * conversionFactor;

  // 2. CHECK AVAILABLE STOCK
  if (wastageStockQty > currentStock) {
    throw new Error("Insufficient stock for wastage");
  }

  // 3. CURRENT STOCK VALUE
  const currentStockValue =
    (currentAverageCost * currentStock) / conversionFactor;

  // 4. WASTAGE VALUE
  // Existing average purchase-unit cost × wastage purchase quantity.
  const wastageValue = inputPrice * inputQuantity;

// 5. REMAINING STOCK
const newStockQty = Math.max(
  0,
  currentStock - wastageStockQty
);

// 6. CHECK WHETHER ALL STOCK IS WASTED
const isStockEmpty = newStockQty === 0;

// 7. REMAINING STOCK VALUE
const totalAmount = isStockEmpty
  ? 0
  : Math.max(0, currentStockValue - wastageValue);

// 8. UPDATE AVERAGE COST
const averageCost = isStockEmpty
  ? 0
  : currentAverageCost;

const purchaseUnitCost = averageCost;

console.log("totalAmount----------------",totalAmount)

// 9. UPDATE INVENTORY
tx.update(inventoryRef, {
  currentStock: newStockQty,
  stockValue: totalAmount,

  averageCost,
  costPrice: averageCost,
  purchaseUnitCost,

  purchaseUnit,
  conversionFactor,
  updatedAt: now,
});

return {
  quantity: newStockQty,
  totalAmount,
  averageCost,
  purchaseUnitCost,
};
}
