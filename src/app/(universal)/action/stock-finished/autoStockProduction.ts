"use server";
import { adminDb } from "@/lib/firebaseAdmin";
import { InventoryUnit } from "@/lib/types/InventoryItemType";
import { getStockLocation } from "../distribution/getStockLocation";
import { applyFinishedTransactionsRead } from "./finishedStockLedger/applyFinishedTransactionsRead";
import { readRawInventoryRecipes } from "../inventory/rawInventory/readRawInventoryRecipes";
import { applyFinishedTransactionsWrite } from "./finishedStockLedger/applyFinishedTransactionsWrite";
import { updateDepartmentStockTx } from "../production/departments/UpdateDepartmentStockTx";
import { getDepartmentStockDataForProduction } from "../production/departments/getDepartmentStockDataForProduction";
import { validateRawStockProduction } from "../inventory/rawInventory/validateRawStockProduction";
import { departmentStockTransaction } from "../production/departments/departmentStockTransaction";
import { addStockLocationTx } from "../distribution/addStockLocation";
import { updateDepartmentStockAutoProduction } from "../production/departments/production/updateDepartmentStockAutoProduction";
import { readRawInventoryRecipesFast } from "../inventory/rawInventory/readRawInventoryRecipesFast";



type AdjustStockType = {
  id: string;
  batchId?: string;
  productName: string;
  productImage: string;
  sellingPrice: number;
  wholesalePrice: number;
  costPrice: number;
  avgCost: number;
  direction: "IN" | "OUT";
  quantity: number;
  returnQty?: number;
  transactionUnit: InventoryUnit;
  note?: string;
  createdBy?: string;

  departmentId: string;
  departmentName: string;
  managerName?: string;
  employeeCount?: number;


  // BOX / PACKAGING DETAILS
  boxType?: string | null;
  boxCapacityGrams?: number;
  boxWeightGrams?: number;
  numberOfBoxes?: number;

  // NET / GROSS WEIGHT DETAILS
  grossQty?: number;
  netQty?: number;
  weightUnit?: string;
};


export async function autoStockProduction({
  id,
  //batchId,
  productName,
  productImage,
  sellingPrice,
  wholesalePrice,
  costPrice,
  avgCost,
  direction,

  quantity,
  returnQty = 0,
  transactionUnit,
  note,
  createdBy,
  // DPARTMENT
  departmentId,
  departmentName,
  managerName,
  employeeCount,

  // BOX / PACKAGING DETAILS
  boxType,
  boxCapacityGrams,
  boxWeightGrams,
  numberOfBoxes,

  // NET / GROSS WEIGHT DETAILS
  grossQty,
  netQty,
  weightUnit,
}: AdjustStockType) {

  console.log("qty to return---------------", returnQty)


  const db = adminDb;
  const now = new Date();
  try {
    if (!id) {
      return { success: false, message: "Product ID required" };
    }

    if (!quantity || quantity <= 0) {
      return { success: false, message: "Invalid quantity" };
    }

    const requestedReturnQty = Number(returnQty || 0);

    //CODE FOR RETURN QTY FROM RECIPE
    // =====================================
    // CALCULATE NEW PRODUCTION QUANTITY
    // =====================================

    // Return quantity is always received in KG.
    // Production quantity may be KG or GM.

    if (
      requestedReturnQty > 0 &&
      !["kg", "gm"].includes(transactionUnit)
    ) {
      return {
        success: false,
        message: "Returned quantity can only be used with KG or GM production units.",
      };
    }

    const totalQuantityInKg =
      transactionUnit === "gm"
        ? Number(quantity) / 1000
        : Number(quantity);

    if (requestedReturnQty > totalQuantityInKg + 0.000001) {
      return {
        success: false,
        message: "Returned quantity cannot exceed total production quantity.",
      };
    }

    const returnQtyInProductionUnit =
      transactionUnit === "gm"
        ? requestedReturnQty * 1000
        : requestedReturnQty;

    const newProductionQuantity = Math.max(
      0,
      Number(quantity) - returnQtyInProductionUnit
    );

    console.log("PRODUCTION QUANTITY BREAKDOWN:", {
      totalQuantity: quantity,
      transactionUnit,
      returnQty: requestedReturnQty,
      newProductionQuantity,
    });

    //END CODE FOR RETURN QTY FROM RECIPE

    if (
      !Number.isFinite(requestedReturnQty) ||
      requestedReturnQty < 0
    ) {
      return {
        success: false,
        message: "Invalid returned quantity.",
      };
    }

    const now = new Date();
    const datePart = now
      .toISOString()
      .slice(0, 10)
      .replace(/-/g, ""); // 20260710
    const timestamp = Date.now(); // unique
    const deptCode = departmentName?.replace(/\s+/g, "-").toUpperCase() || "DEPT";
    const batchId = `${deptCode}-${datePart}-${timestamp}`;

    await db.runTransaction(async (tx) => {
      // =========================
      // ✅ 1. READ
      // =========================
      let rawInventoryReads: any[] = [];

      // if (direction === "IN") {
      //   rawInventoryReads = await readRawInventoryRecipesFast(tx, [
      //     { productId: id, quantity }
      //   ]);
      // }

      if (direction === "IN" && newProductionQuantity > 0.000001) {
        rawInventoryReads = await readRawInventoryRecipesFast(tx, [
          {
            productId: id,
            quantity: newProductionQuantity,
          },
        ]);
      }

      //=============================
      // DEPARTMENT STOCK
      //=============================



      const departmentRecord =
        await getDepartmentStockDataForProduction(
          tx,
          departmentId,
          "OUT",
          rawInventoryReads
        );



      //=============================
      // READ STOCK 
      //=============================

      const finishedData = await applyFinishedTransactionsRead(tx, id);

      //=============================
      // READ STOCK LOCATION
      //=============================

      // =====================================
      // READ DEPARTMENT RETURN RECORDS
      // =====================================

      let returnRecordsSnap: FirebaseFirestore.QuerySnapshot =
        null as any;

      let availableReturnQty = 0;

      if (requestedReturnQty > 0) {
        returnRecordsSnap = await tx.get(
          db
            .collection("departmentStockReprocess")
            .where("departmentId", "==", departmentId)
        );

        availableReturnQty = returnRecordsSnap.docs.reduce(
          (total, doc) => {
            const item = doc.data();

            if (
              item.productId !== id ||
              item.status !== "PENDING_REPROCESS"
            ) {
              return total;
            }

            const remaining = Number(
              item.remainingQuantity ?? item.quantity ?? 0
            );

            return total + Math.max(0, remaining);
          },
          0
        );

        if (requestedReturnQty > availableReturnQty + 0.000001) {
          throw new Error(
            `Insufficient returned quantity. Available: ${availableReturnQty} kg`
          );
        }
      }

      // const storeLocation = await getStockLocation({
      //   tx,
      //   productId: id,
      //   locationType: "STORE",
      //   locationRef: "MAIN",
      // });




      // =========================
      // READ PRODUCT EXPENSE RECIPE
      // =========================

      const productExpenseRef = db
        .collection("productExpenseRecipes")
        .doc(id);

      const productExpenseSnap = await tx.get(
        productExpenseRef
      );

      const productExpenseData = productExpenseSnap.exists
        ? productExpenseSnap.data()
        : null;

      const productExpenses = Array.isArray(
        productExpenseData?.expenses
      )
        ? productExpenseData.expenses
        : [];

      // EXPENSE COST PER FINISHED PRODUCT UNIT

      const expenseCostPerUnit = Number(
        productExpenseData?.totalExpenseCost ??
        productExpenses.reduce(
          (total: number, expense: any) =>
            total + Number(expense.totalCost || 0),
          0
        )
      );

      // =========================
      // ✅ 2. VALIDATE
      // =========================

      // if (direction === "IN") {
      //   validateRawStockProduction(rawInventoryReads);
      // }

      // =========================
      // ✅ 4. CREATE BATCH
      // =========================



      const batchRef = db
        .collection("production_batches")
        .doc(batchId);


      // =========================
      // ✅ 5. SAVE ITEMS IN BATCH
      // =========================

      const departmentMap = new Map(
        departmentRecord.map((u) => [
          u.inventoryItemId,
          u,
        ])
      );


      // =========================
      // CALCULATE RAW MATERIAL COST
      // =========================

      let rawMaterialCost = 0;

      for (const update of departmentRecord) {

        rawMaterialCost +=
          (Number(update.quantityChange) || 0) *
          (Number(update.newAverageCost) || 0) /
          (Number(update.conversionFactor) || 1);

      }

      // =========================
      // CALCULATE PRODUCT EXPENSE
      // =========================

      // Expenses apply when producing finished stock.

      const batchExpenseCost =
        direction === "IN"
          ? expenseCostPerUnit * quantity
          : 0;

      // =========================
      // FINAL BATCH COST
      // =========================

      const batchCost =
        rawMaterialCost + batchExpenseCost;

      // AVERAGE COST PER FINISHED UNIT

      const avgCostPerUnitProduction =
        batchCost / quantity;

      tx.set(batchRef, {
        id: batchId,

        // PRODUCT DETAILS
        productId: id,
        productName,
        productImage,
        sellingPrice,
        wholesalePrice,
        costPrice,
        avgCost,
        direction,

        departmentId,
        departmentName,

        productUnit: transactionUnit,
        outputQty: quantity,

        // REMAINING QUANTITIES
        remainingNetQty: netQty,
        remainingGrossQty: grossQty,

        // BOX / PACKAGING DETAILS
        boxType: boxType || null,
        boxCapacityGrams: boxCapacityGrams || 0,
        boxWeightGrams: boxWeightGrams || 0,
        numberOfBoxes: numberOfBoxes || 0,

        // NET / GROSS WEIGHT DETAILS
        grossQty: grossQty ?? 0,
        netQty: netQty ?? 0,
        weightUnit: weightUnit || "gm",

        // COST BREAKDOWN
        rawMaterialCost,
        expenseCostPerUnit,
        batchExpenseCost,
        batchCost,
        avgCostPerUnit: avgCostPerUnitProduction,

        // RETURNED PRODUCT DETAILS
        returnQtyUsed: requestedReturnQty,
        returnQtyUnit: "kg",
        // EXPENSE SNAPSHOT
        expenses: direction === "IN"
          ? productExpenses.map((expense: any) => ({
            expenseMasterId: expense.expenseMasterId,
            expenseName: expense.expenseName,
            quantity: Number(expense.quantity || 0) * quantity,
            unit: expense.unit,
            cost: Number(expense.cost || 0),
            totalCost: Number(expense.totalCost || 0) * quantity,
          }))
          : [],

        createdAt: now,
        note: note || "",
        startTime: now,
        employeeCount,
        isClosed: false,
      });


      // =====================================
      // CONSUME DEPARTMENT RETURN QUANTITY
      // =====================================

      if (requestedReturnQty > 0 && returnRecordsSnap) {
        let remainingToConsume = requestedReturnQty;

        for (const returnDoc of returnRecordsSnap.docs) {
          if (remainingToConsume <= 0.000001) break;

          const returnData = returnDoc.data();

          if (
            returnData.productId !== id ||
            returnData.status !== "PENDING_REPROCESS"
          ) {
            continue;
          }

          const available = Number(
            returnData.remainingQuantity ?? returnData.quantity ?? 0
          );

          if (available <= 0) continue;

          const usedQty = Math.min(
            available,
            remainingToConsume
          );

          const newRemainingQty = Math.max(
            0,
            available - usedQty
          );

          const previousUsedQty = Number(
            returnData.usedQuantity || 0
          );

          tx.update(returnDoc.ref, {
            originalQuantity:
              Number(returnData.originalQuantity ?? returnData.quantity ?? 0),

            usedQuantity: previousUsedQty + usedQty,

            remainingQuantity: newRemainingQty,

            status:
              newRemainingQty <= 0.000001
                ? "PROCESSED"
                : "PENDING_REPROCESS",

            lastProcessedBatchId: batchId,
            lastProcessedAt: now,
            updatedAt: now,
          });

          remainingToConsume -= usedQty;
        }

        if (remainingToConsume > 0.000001) {
          throw new Error(
            "Could not allocate the complete returned quantity."
          );
        }
      }

      for (const item of rawInventoryReads) {

        // =========================
        // ✅ 6. CONSUME DEPARTMENT STOCK
        // =========================

        const update = departmentMap.get(
          item.inventoryItemId
        );


        if (!update) {
          throw new Error(
            `Department stock not found for ${item.inventoryItemName}`
          );
        }

        const ref = db.collection("production_batch_items").doc();

        const averageCost = Number(update.newAverageCost);

        tx.set(ref, {
          id: ref.id,
          batchId,

          inventoryItemId: item.inventoryItemId,
          inventoryItemName: item.inventoryItemName,

          quantity: Number(update.quantityChange), // TOTAL QTY USE OR INVERTORY

          averageCost,
          costPerUnit: averageCost, // THIS COST IS IN PURCHASE UNITS
          itemTotalCost: Number(update.quantityChange) * averageCost / update.conversionFactor,  //TOAL COST OF UDE ITEM

          purchaseUnit: update.purchaseUnit,
          consumptionUnit: update.consumptionUnit,
          conversionFactor: update.conversionFactor,

          createdAt: now,
        });




        await updateDepartmentStockAutoProduction({
          transaction: tx,
          update,

        });

      }


      // =========================
      // ✅ 3. WRITE
      // =========================

      // 1 ✅ Update stock (finished currentStock)
      await applyFinishedTransactionsWrite(tx, {
        productId: id,
        batchId: batchId,
        productName,
        type: "PRODUCTION",
        direction,
        quantity,
        transactionUnit,

        unitPrice: avgCostPerUnitProduction,
        totalAmount: batchCost,
        note,
        createdBy,
        source: "ADMIN",

        readResult: finishedData,

        // currentStock: finishedData.currentStock,
        // currentStockValue:finishedData.stockValue,
        // currentAvgCost: finishedData.avgCost,
      });

      // ==========================================
      // 6. WRITE DEPARTMENT LEDGER
      // ==========================================
      //  console.log("rawInventoryReads-----------------------", rawInventoryReads)
      for (const item of rawInventoryReads) {
        const update = departmentMap.get(item.inventoryItemId);

        if (!update) {
          throw new Error(
            `Department stock not found for ${item.inventoryItemName}`
          );
        }

        await departmentStockTransaction({
          transaction: tx,

          transferId: "kk",

          departmentId,
          departmentName,

          inventoryItemId: item.inventoryItemId,
          inventoryItemName: item.inventoryItemName,

          quantity: update.quantityChange!,

          purchaseUnit: update.purchaseUnit,
          consumptionUnit: update.consumptionUnit,
          conversionFactor: update.conversionFactor,

          averageCost: update.newAverageCost!,
          costPerUnit: update.newAverageCost!,
          totalCost:
            (update.quantityChange! * update.newAverageCost!) /
            update.conversionFactor,

          type: "PRODUCTION",
          direction: "OUT",
          referenceType: "DEPARTMENT_PRODUCTION",

          createdAt: now,
        });
      }

      // =========================
      // ✅ Update Factory Location
      // =========================

      // if (direction === "IN") {

      //   await addStockLocationTx({
      //     tx,
      //     stockLocation: storeLocation,

      //     productId: id,
      //     productName,
      //     productImage,
      //     sellingPrice,
      //     wholesalePrice,
      //     costPrice,
      //     avgCost,
      //     productMode: "finished_stock",

      //     locationType: "STORE",
      //     locationRef: "MAIN",

      //     quantity,
      //   });
      // }

      // await addStockMovement({
      //   tx,

      //   movementType: "TRANSFER",
      //   batchId: "ABC",
      //   productId: id,
      //   productName,
      //   name: "FACTORY",
      //   locationCode: "NA",
      //   responsiblePerson: "ADMIN",
      //   //productMode: row.factory.productMode,

      //   quantity,

      //   fromLocationType: "FACTORY",
      //   fromLocationRef: "MAIN",

      //   toLocationType: "STOCK",
      //   toLocationRef: "NA",

      //   remarks: "NA",

      //   createdBy,
      // });

      // 1 ✅ NO NEED TO UPDATE RAW INVENTORY PRODUCTION TAKE STOCK FROM DPT

    });



    // =====================================================
    // CACHE
    // =====================================================
    // revalidateTag("products", "max");
    // revalidatePath("/admin/products");
    // revalidatePath("/admin/products/dashboard");

    return {
      success: true,
      message: "Stock updated successfully",
    };
  } catch (error: any) {
    console.error("❌ autoStockProduction:", error);

    return {
      success: false,
      message: error.message || "Failed to update stock",
    };
  }
}

