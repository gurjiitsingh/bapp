"use server";

import admin from "firebase-admin";
import { adminDb } from "@/lib/firebaseAdmin";

type ReverseProductionInput = {
  batchId: string;
  note?: string;
  createdBy?: string;
};

export async function reverseProduction({
  batchId,
  note = "Production reversed",
  createdBy = "ADMIN",
}: ReverseProductionInput) {
  try {
    if (!batchId) {
      throw new Error("Production batch ID is required");
    }

    const reversalId = adminDb
      .collection("production_batches")
      .doc().id;

    await adminDb.runTransaction(async (tx) => {
      // =========================================
      // 1. ALL READS FIRST
      // =========================================

      const batchRef = adminDb
        .collection("production_batches")
        .doc(batchId);

      const batchSnap = await tx.get(batchRef);

      if (!batchSnap.exists) {
        throw new Error("Production batch not found");
      }

      const batch = batchSnap.data()!;

      if (batch.reversalStatus === "REVERSED") {
        throw new Error("This production batch is already reversed");
      }

      if (batch.isReversal) {
        throw new Error("Cannot reverse a reversal batch");
      }

      const productId = batch.productId;
      const productName = batch.productName || "";
      const departmentId = batch.departmentId;
      const departmentName = batch.departmentName || "";

      const outputQty = Number(batch.outputQty);
      const batchCost = Number(batch.batchCost);

      if (!productId) {
        throw new Error(
          "Product ID missing in production batch. Save productId in the batch document."
        );
      }

      if (!departmentId) {
        throw new Error("Department ID missing in production batch");
      }

      if (!Number.isFinite(outputQty) || outputQty <= 0) {
        throw new Error("Invalid production output quantity");
      }

      if (!Number.isFinite(batchCost) || batchCost < 0) {
        throw new Error("Invalid production batch cost");
      }

      // Read production batch items
      const itemsQuery = adminDb
        .collection("production_batch_items")
        .where("batchId", "==", batchId);

      const itemsSnap = await tx.get(itemsQuery);

      if (itemsSnap.empty) {
        throw new Error("No raw-material records found for this batch");
      }

      const items = itemsSnap.docs.map((doc) => ({
        ref: doc.ref,
        id: doc.id,
        ...doc.data(),
      })) as any[];

      // Prevent duplicate item calculations against the same stock document.
      const itemIds = items.map((item) => item.inventoryItemId);

      if (new Set(itemIds).size !== itemIds.length) {
        throw new Error(
          "Duplicate raw-material items found in this batch. Combine duplicate items before reversal."
        );
      }

      // Read finished product
      const productRef = adminDb
        .collection("productStock")
        .doc(productId);

      const productSnap = await tx.get(productRef);

      if (!productSnap.exists) {
        throw new Error("Finished product not found");
      }

      const product = productSnap.data()!;

      // MAIN store location
      // This collection name must match the collection used by your
      // addStockLocationTx caller.
      const locationId = `${productId}_STORE_MAIN`;

      const locationRef = adminDb
        .collection("stockLocations")
        .doc(locationId);

      const locationSnap = await tx.get(locationRef);

      if (!locationSnap.exists) {
        throw new Error("MAIN store stock location not found");
      }

      const location = locationSnap.data()!;

      // Read department stock for every raw material
      const departmentRecords: any[] = [];

      for (const item of items) {
        const inventoryItemId = item.inventoryItemId;

        if (!inventoryItemId) {
          throw new Error("Inventory item ID missing in batch item");
        }

        const departmentQuery = adminDb
          .collection("departmentStock")
          .where("departmentId", "==", departmentId)
          .where("inventoryItemId", "==", inventoryItemId)
          .limit(1);

        const departmentSnap = await tx.get(departmentQuery);

        if (departmentSnap.empty) {
          throw new Error(
            `Department stock not found for ${item.inventoryItemName || inventoryItemId}`
          );
        }

        const departmentDoc = departmentSnap.docs[0];
        const departmentData = departmentDoc.data();

        const quantity = Number(
          item.quantity ?? item.requiredQty
        );

        const conversionFactor = Number(
          item.conversionFactor ??
          departmentData.conversionFactor ??
          1
        );

        const totalCost = Number(item.totalCost);

        if (
          !Number.isFinite(quantity) ||
          quantity <= 0 ||
          !Number.isFinite(conversionFactor) ||
          conversionFactor <= 0 ||
          !Number.isFinite(totalCost) ||
          totalCost < 0
        ) {
          throw new Error(
            `Invalid production item data for ${item.inventoryItemName || inventoryItemId}`
          );
        }

        departmentRecords.push({
          item,
          ref: departmentDoc.ref,
          data: departmentData,
          quantity,
          conversionFactor,
          totalCost,
        });
      }

      // =========================================
      // 2. CALCULATIONS AND VALIDATIONS
      // =========================================

      const currentProductStock =
        Number(product.currentStock) || 0;

      const currentProductStockValue =
        Number(product.stockValue) || 0;

      const currentLocationQty =
        Number(location.quantity) || 0;

      // Entire batch must still be available.
      if (currentProductStock < outputQty) {
        throw new Error(
          `Cannot reverse production. Finished stock is ${currentProductStock}, but ${outputQty} is required.`
        );
      }

      if (currentLocationQty < outputQty) {
        throw new Error(
          `Cannot reverse production. MAIN store stock is ${currentLocationQty}, but ${outputQty} is required.`
        );
      }

      if (currentProductStockValue + 0.001 < batchCost) {
        throw new Error(
          "Cannot reverse production. Finished product stock value is insufficient."
        );
      }

      const afterProductStock =
        currentProductStock - outputQty;

      const afterProductStockValue = Math.max(
        0,
        currentProductStockValue - batchCost
      );

      const afterProductAvgCost =
        afterProductStock > 0
          ? Number(
              (
                afterProductStockValue /
                afterProductStock
              ).toFixed(2)
            )
          : 0;

      const afterLocationQty =
        currentLocationQty - outputQty;

      const departmentUpdates = departmentRecords.map(
        ({ item, ref, data, quantity, conversionFactor, totalCost }) => {
          const currentStock =
            Number(data.currentStock) || 0;

          const currentStockValue =
            Number(data.stockValue) || 0;

          const currentAverageCost =
            Number(data.averageCost) || 0;

          const afterStock = currentStock + quantity;

          const afterStockValue =
            currentStockValue + totalCost;

          // averageCost is purchase-unit based in your department stock logic.
          const afterAverageCost =
            afterStock > 0
              ? Number(
                  (
                    afterStockValue /
                    (afterStock / conversionFactor)
                  ).toFixed(2)
                )
              : currentAverageCost;

          return {
            item,
            ref,
            data,
            quantity,
            conversionFactor,
            totalCost,
            beforeStock: currentStock,
            afterStock,
            beforeStockValue: currentStockValue,
            afterStockValue,
            afterAverageCost,
          };
        }
      );

      const now =
        admin.firestore.FieldValue.serverTimestamp();

      // =========================================
      // 3. WRITES START HERE
      // NO MORE tx.get() AFTER THIS POINT
      // =========================================

      // Restore raw materials to department stock
      for (const update of departmentUpdates) {
        tx.update(update.ref, {
          currentStock: update.afterStock,
          stockValue: Number(
            update.afterStockValue.toFixed(2)
          ),
          averageCost: update.afterAverageCost,
          updatedAt: now,
        });

        // Department stock reversal ledger
        const departmentLedgerRef = adminDb
          .collection("departmentStockTransactions")
          .doc();

        tx.set(departmentLedgerRef, {
          id: departmentLedgerRef.id,

          transferId: batchId,

          departmentId,
          departmentName,

          inventoryItemId: update.item.inventoryItemId,
          inventoryItemName:
            update.item.inventoryItemName || "",

          quantity: update.quantity,

          purchaseUnit:
            update.data.purchaseUnit ||
            update.item.purchaseUnit ||
            "",

          consumptionUnit:
            update.data.consumptionUnit ||
            update.item.consumptionUnit ||
            "",

          conversionFactor: update.conversionFactor,

          averageCost: update.afterAverageCost,

          costPerUnit:
            update.totalCost / update.quantity,

          totalCost: update.totalCost,

          type: "PRODUCTION_REVERSAL",
          direction: "IN",

          referenceType: "PRODUCTION_BATCH_REVERSAL",
          referenceId: reversalId,

          originalBatchId: batchId,
          isReversal: true,

          note,
          createdBy,
          createdAt: now,
        });
      }

      // Remove finished product stock
      tx.update(productRef, {
        currentStock: afterProductStock,

        stockValue: Number(
          afterProductStockValue.toFixed(2)
        ),

        avgCost: afterProductAvgCost,

        stockStatus:
          afterProductStock > 0
            ? "in_stock"
            : "out_of_stock",

        updatedAt: now,
      });

      // Remove finished product quantity from MAIN location
      tx.update(locationRef, {
        quantity: afterLocationQty,
        updatedAt: Date.now(),
      });

      // Finished stock reversal ledger
      const finishedLedgerRef = adminDb
        .collection("stockLedgerFinished")
        .doc();

      tx.set(finishedLedgerRef, {
        transactionId: finishedLedgerRef.id,

        productId,
        productName,

        type: "PRODUCTION_REVERSAL",
        direction: "OUT",

        quantity: outputQty,
        transactionUnit: batch.productUnit || "",

        unitPrice:
          outputQty > 0 ? batchCost / outputQty : 0,

        totalAmount: batchCost,

        beforeStock: currentProductStock,
        afterStock: afterProductStock,

        referenceType: "PRODUCTION_BATCH_REVERSAL",
        referenceId: reversalId,

        originalBatchId: batchId,
        isReversal: true,

        note,
        createdBy,
        createdAt: now,
        source: "WEB_ADMIN",
      });

      // Mark original production batch as reversed
      tx.update(batchRef, {
        reversalStatus: "REVERSED",
        reversalId,
        reversedAt: now,
        reversedBy: createdBy,
        reversalNote: note,
      });

      // Save reversal audit document
      const reversalRef = adminDb
        .collection("production_batches")
        .doc(reversalId);

      tx.set(reversalRef, {
        id: reversalId,

        productId,
        productName,

        departmentId,
        departmentName,

        outputQty,
        productUnit: batch.productUnit || "",

        batchCost,

        type: "PRODUCTION_REVERSAL",
        isReversal: true,

        originalBatchId: batchId,
        reversalStatus: "COMPLETED",

        note,
        createdBy,
        createdAt: now,
      });
    });

    return {
      success: true,
      message: "Production reversed successfully",
      reversalId,
    };

  } catch (error) {
    console.error("❌ reverseProduction failed:", error);

    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to reverse production",
    };
  }
}