
"use server";

import { adminDb } from "@/lib/firebaseAdmin";
import { applyFinishedTransactionsRead } from "../../stock-finished/finishedStockLedger/applyFinishedTransactionsRead";
import { getStockLocation } from "../../distribution/getStockLocation";
import { addStockLocationTx } from "../../distribution/addStockLocation";
import { applyStockTransferTransactionsWrite } from "../../stock-finished/finishedStockLedger/applyStockTransferTransactionsWrite";



type TransferProductionBatchInput = {
  batchId: string;
  netDeductionGrams: number;
  grossDeductionGrams: number;
  departmentId: string;
};

// Convert grams into the product's stock unit.
function convertGramsToProductUnit(
  grams: number,
  productUnit: string
): number {
  const unit = productUnit.toLowerCase().trim();

  if (["gm", "g", "gram", "grams"].includes(unit)) {
    return grams;
  }

  if (["kg", "kilogram", "kilograms"].includes(unit)) {
    return grams / 1000;
  }

  throw new Error(
    `Unsupported product unit for gram conversion: ${productUnit}`
  );
}

export async function transferProductionBatchQty({
  batchId,
  netDeductionGrams,
  grossDeductionGrams,
  departmentId,
}: TransferProductionBatchInput) {

  console.log(
    "TRANSFER PRODUCTION BATCH",
    batchId,
    netDeductionGrams,
    grossDeductionGrams
  );

  try {
    // =========================
    // BASIC VALIDATION
    // =========================

    if (!batchId) {
      throw new Error("Batch ID is required.");
    }

    if (
      !Number.isFinite(netDeductionGrams) ||
      !Number.isFinite(grossDeductionGrams) ||
      netDeductionGrams <= 0 ||
      grossDeductionGrams <= 0
    ) {
      throw new Error("Invalid transfer quantity.");
    }

    if (grossDeductionGrams < netDeductionGrams) {
      throw new Error(
        "Gross quantity cannot be less than net quantity."
      );
    }

    const batchRef = adminDb
      .collection("production_batches")
      .doc(batchId);

    const result = await adminDb.runTransaction(async (tx) => {

      // =========================
      // 1. READ BATCH
      // =========================

      const batchSnap = await tx.get(batchRef);

      if (!batchSnap.exists) {
        throw new Error("Production batch not found.");
      }

      const batch = batchSnap.data()!;


      if (!batch.departmentId) {
        throw new Error(
          "Department ID missing in production batch."
        );
      }

      if (departmentId !== batch.departmentId) {
        throw new Error(
          "Selected department does not match the production batch department."
        );
      }

      if (batch.isClosed) {
        throw new Error(
          "This production batch is already closed."
        );
      }

      if (!batch.productId) {
        throw new Error(
          "Product ID missing in production batch."
        );
      }

      // =========================
      // 2. REMAINING QUANTITIES
      // =========================

      const currentRemainingNet = Number(
        batch.remainingNetQty ?? batch.netQty ?? 0
      );

      const currentRemainingGross = Number(
        batch.remainingGrossQty ?? batch.grossQty ?? 0
      );

      if (netDeductionGrams > currentRemainingNet + 0.001) {
        throw new Error(
          `Insufficient net quantity. Available: ${currentRemainingNet} gm.`
        );
      }

      // if (grossDeductionGrams > currentRemainingGross + 0.001) {
      //   throw new Error(
      //     `Insufficient gross quantity. Available: ${currentRemainingGross} gm.`
      //   );
      // }

      // =========================
      // 3. CONVERT TRANSFER QTY
      // =========================

   

      // const transferQuantity = convertGramsToProductUnit(
      //   grossDeductionGrams,
      //   String(batch.productUnit)
      // );

const productUnit = String(batch.productUnit)
  .toLowerCase()
  .trim();

const transferGrams = grossDeductionGrams;

const transferQuantity = convertGramsToProductUnit(
  transferGrams,
  productUnit
);

if (transferGrams <= 0) {
  throw new Error(
    "Transfer quantity must be at least 1 kg."
  );
}

 

      console.log("data--------------", batch.productUnit, transferQuantity, grossDeductionGrams)


      const unitPrice = Number(batch.avgCostPerUnit || 0);

      const totalAmount = unitPrice * transferQuantity;

      // =========================
      // 4. READ FINISHED STOCK
      // =========================

      const finishedData =
        await applyFinishedTransactionsRead(
          tx,
          batch.productId
        );

      // =========================
      // 5. READ MAIN STOCK LOCATION
      // =========================

      const storeLocation = await getStockLocation({
        tx,
        productId: batch.productId,
        locationType: "STORE",
        locationRef: "MAIN",
      });

      // =========================
      // 6. UPDATE FINISHED PRODUCT STOCK
      // =========================

      await applyStockTransferTransactionsWrite(tx, {
        productId: batch.productId,
        batchId: batchId,
        productName: batch.productName,

        type: "PRODUCTION",
        direction: batch.direction,


        quantity: transferQuantity,
        transactionUnit: batch.productUnit,

        unitPrice,
        totalAmount,

        note: `Production batch transfer: ${batchId}`,
        createdBy: "ADMIN",
        source: "ADMIN",

        readResult: finishedData,
      });

      // =========================
      // 7. UPDATE MAIN STORE LOCATION
      // =========================

      if (batch.direction === "IN") {
        await addStockLocationTx({
          tx,
          stockLocation: storeLocation,

          productId: batch.productId,
          productName: batch.productName,
          productImage: batch.productImage || "",

           departmentId: batch.departmentId,
  departmentName: batch.departmentName || "",

          sellingPrice: Number(batch.sellingPrice || 0),
          wholesalePrice: Number(batch.wholesalePrice || 0),
          costPrice: unitPrice,
          avgCost: unitPrice,

          productMode: "finished_stock",

          locationType: "STORE",
          locationRef: "MAIN",

          quantity: transferQuantity,
        });
      }

      // =========================
      // 8. UPDATE BATCH REMAINING QTY
      // =========================

  const newRemainingNet = Math.max(
  0,
  currentRemainingNet - netDeductionGrams
);

// const newRemainingGross = Math.max(
//   0,
//   currentRemainingGross - grossDeductionGrams
// );
const newRemainingGross = Math.max(
  0,
  currentRemainingGross - transferGrams
);

      const isClosed =
        newRemainingNet <= 0.001 &&
        newRemainingGross <= 0.001;

      tx.update(batchRef, {
        remainingNetQty: newRemainingNet,
        remainingGrossQty: newRemainingGross,
         departmentId: batch.departmentId,
  departmentName: batch.departmentName || "",
        isClosed,
        lastTransferAt: new Date(),
      });

      return {
        productId: batch.productId,
        transferredQuantity: transferQuantity,
        transactionUnit: batch.productUnit,
        departmentId: batch.departmentId,
        departmentName: batch.departmentName || "",
        remainingNetQty: newRemainingNet,
        remainingGrossQty: newRemainingGross,

        isClosed,
      };
    });

    return {
      success: true,
      message: "Production quantity transferred successfully.",
      data: result,
    };

  } catch (error: any) {
    console.error(
      "transferProductionBatchQty:",
      error
    );

    return {
      success: false,
      message:
        error.message ||
        "Failed to transfer production quantity.",
    };
  }
}
