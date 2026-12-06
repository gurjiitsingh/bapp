
"use server";

import admin from "firebase-admin";
import { adminDb } from "@/lib/firebaseAdmin";

import { InventoryLedgerType } from "@/lib/types/inventory/InventoryLedgerType";
import { updateSupplierAccount } from "../../inventorySupplier/updateSupplierAccount";
import { applySupplierTransaction } from "../../inventorySupplier/applySupplierTransaction";

type ReversePurchaseType = {
  originalPurchaseLedgerId: string;
  supplierDueAmount?: number;
  note?: string;
  createdBy?: string;
};

export async function reversePurchase({
  originalPurchaseLedgerId,
  supplierDueAmount = 0,
  note,
  createdBy = "system",
}: ReversePurchaseType) {

  console.log("Reverse Purchase Called");

  try {

    if (!originalPurchaseLedgerId) {
      return {
        success: false,
        message: "Original purchase transaction required",
      };
    }

    if (
      !Number.isFinite(supplierDueAmount) ||
      supplierDueAmount < 0
    ) {
      return {
        success: false,
        message: "Invalid supplier due amount",
      };
    }

    const reversalId =
      adminDb.collection("stockLedgerInventory").doc().id;

    await adminDb.runTransaction(async (tx) => {

      // =====================================================
      // 1. ALL READS FIRST
      // =====================================================

      const originalRef = adminDb
        .collection("stockLedgerInventory")
        .doc(originalPurchaseLedgerId);

      const originalSnap = await tx.get(originalRef);

      if (!originalSnap.exists) {
        throw new Error("Original purchase not found");
      }

      const original = originalSnap.data()!;

      if (
        original.type !== "PURCHASE" ||
        original.direction !== "IN"
      ) {
        throw new Error("Selected transaction is not a purchase");
      }

      if (original.reversalStatus === "REVERSED") {
        throw new Error("This purchase has already been reversed");
      }

      if (original.isReversal) {
        throw new Error("Cannot reverse a reversal transaction");
      }

      // =====================================================
      // ORIGINAL PURCHASE DETAILS
      // =====================================================

      const inventoryItemId = original.inventoryItemId;

      const quantity = Number(original.quantity);

      const purchaseUnitCost =
        Number(original.purchaseUnitCost);

      const conversionFactor =
        Number(original.conversionFactor) || 1;

      const purchaseUnit =
        original.purchaseUnit || "";

      const purchaseQuantity =
        quantity / conversionFactor;

      const totalAmount =
        Number(original.totalAmount) ||
        purchaseQuantity * purchaseUnitCost;

      const supplierId = original.partyId || "";

      const supplierName = original.partyName || "";

      if (
        !inventoryItemId ||
        !Number.isFinite(quantity) ||
        quantity <= 0 ||
        !Number.isFinite(totalAmount) ||
        totalAmount <= 0
      ) {
        throw new Error("Invalid original purchase details");
      }

      if (supplierDueAmount > totalAmount) {
        throw new Error(
          "Supplier due cannot exceed purchase value"
        );
      }

      if (!supplierId && supplierDueAmount > 0) {
        throw new Error("Supplier not found for this purchase");
      }

      // =====================================================
      // READ INVENTORY
      // =====================================================

      const inventoryRef = adminDb
        .collection("inventoryItems")
        .doc(inventoryItemId);

      const inventorySnap = await tx.get(inventoryRef);

      if (!inventorySnap.exists) {
        throw new Error("Inventory item not found");
      }

      const inventory = inventorySnap.data()!;

      // =====================================================
      // READ SUPPLIER ACCOUNT BEFORE WRITES
      // =====================================================

      let currentBalance = 0;
      let currentCreditBalance = 0;

      if (supplierId && supplierDueAmount > 0) {

        const supplierAccountRef = adminDb
          .collection("supplierAccounts")
          .doc(supplierId);

        const supplierAccountSnap =
          await tx.get(supplierAccountRef);

        if (supplierAccountSnap.exists) {

          const supplierData =
            supplierAccountSnap.data()!;

          currentBalance =
            Number(supplierData.balance) || 0;

          currentCreditBalance =
            Number(supplierData.creditBalance) || 0;
        }
      }

      // =====================================================
      // 2. CALCULATIONS
      // =====================================================

      const beforeStock =
        Number(inventory.currentStock) || 0;

      const beforeStockValue =
        Number(inventory.stockValue) || 0;

      if (beforeStock < quantity) {
        throw new Error(
          "Cannot reverse purchase. Available stock is less than purchased quantity."
        );
      }

      if (beforeStockValue + 0.001 < totalAmount) {
        throw new Error(
          "Cannot reverse purchase. Available stock value is insufficient."
        );
      }

      const afterStock =
        beforeStock - quantity;

      const afterStockValue = Math.max(
        0,
        beforeStockValue - totalAmount
      );

      const currentConversionFactor =
        Number(inventory.conversionFactor) ||
        conversionFactor;

      const afterAverageCost =
        afterStock > 0
          ? Number(
              (
                afterStockValue /
                (afterStock / currentConversionFactor)
              ).toFixed(2)
            )
          : 0;

      const now =
        admin.firestore.FieldValue.serverTimestamp();

      // =====================================================
      // 3. WRITES START HERE
      // NO MORE tx.get() AFTER THIS POINT
      // =====================================================

      // UPDATE INVENTORY

      tx.update(inventoryRef, {
        currentStock: afterStock,
        stockValue: afterStockValue,
        averageCost: afterAverageCost,
        updatedAt: now,
      });

      // =====================================================
      // UPDATE SUPPLIER ACCOUNT
      // =====================================================

      if (supplierId && supplierDueAmount > 0) {

        await updateSupplierAccount(tx, {
          supplierId,
          supplierName,

          type: "SUPPLIER_RETURN",

          totalAmount: supplierDueAmount,
          paidAmount: 0,
          dueAmount: 0,

          creditAmount: supplierDueAmount,

          currentBalance,
          currentCreditBalance,
        });

        await applySupplierTransaction(tx, {
          supplierId,
          supplierName,

          type: "SUPPLIER_RETURN",

          totalAmount: supplierDueAmount,
          paidAmount: 0,
          dueAmount: 0,

          currentBalance,
          currentCreditBalance,

          referenceType: "MANUAL",
          referenceId: reversalId,

          note: note || "Purchase reversed",

          createdBy,
          source: "WEB_ADMIN",
        });
      }

      // =====================================================
      // CREATE REVERSAL STOCK LEDGER
      // =====================================================

      const reversalRef = adminDb
        .collection("stockLedgerInventory")
        .doc(reversalId);

      const reversalLedger = {

        transactionId: reversalId,

        inventoryItemId,
        inventoryItemName: inventory.name || "",

        partyId: supplierId,
        partyName: supplierName,
        partyType: supplierId ? "SUPPLIER" : "SYSTEM",

        purchaseQuantity,
        purchaseUnit,
        purchaseUnitCost,

        quantity,
        consumptionUnit: inventory.consumptionUnit,

        conversionFactor,

        transactionQuantity: quantity,
        transactionUnit:
          inventory.consumptionUnit || "gm",

        transactionUnitCost: purchaseUnitCost,

        beforeStock,
        afterStock,

        totalAmount,

        referenceType: "MANUAL",
        referenceId: reversalId,

        type: "PURCHASE",
        direction: "OUT",

        note: note || "Purchase reversed",

        sourceModule: "WEB_ADMIN",

        createdById: createdBy,

        createdAt: now,

        reversedTransactionId: originalPurchaseLedgerId,

        isReversal: true,

      } as InventoryLedgerType;

      tx.set(reversalRef, reversalLedger);

      // =====================================================
      // MARK ORIGINAL PURCHASE AS REVERSED
      // =====================================================

      tx.update(originalRef, {
        reversalStatus: "REVERSED",
        reversalId,
        reversedAt: now,
        reversedBy: createdBy,
      });

    });

    return {
      success: true,
      message: "Purchase reversed successfully",
      reversalId,
    };

  } catch (error) {

    console.error("❌ reversePurchase failed:", error);

    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to reverse purchase",
    };
  }
}
